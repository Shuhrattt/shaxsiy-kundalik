// Bitta yozuvni to'liq ko'rish, tahrirlash va o'chirish.

import { useLayoutEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import Screen from '../components/Screen';
import Card from '../components/Card';
import MoodBadge from '../components/MoodBadge';
import IconButton from '../components/IconButton';
import EmptyState from '../components/EmptyState';
import LoadingView from '../components/LoadingView';
import ErrorView from '../components/ErrorView';
import { useFocusData } from '../hooks/useFocusData';
import { deleteEntry, getEntryById } from '../repositories/entryRepository';
import { getMood } from '../constants/moods';
import { formatDateTime, formatLongDate } from '../utils/date';
import { confirmAction, showMessage } from '../utils/alert';
import { colors, spacing, typography } from '../theme';

export default function EntryDetailScreen({ navigation, route }) {
  const db = useSQLiteContext();
  const { id } = route.params;

  const { data: entry, loading, error, reload } = useFocusData(() => getEntryById(db, id), [db, id]);

  useLayoutEffect(() => {
    if (!entry) {
      navigation.setOptions({ headerRight: undefined });
      return;
    }

    const handleDelete = () => {
      confirmAction({
        title: "Yozuvni o'chirish",
        message: "Bu yozuv butunlay o'chiriladi. Davom etasizmi?",
        confirmText: "O'chirish",
        destructive: true,
        onConfirm: async () => {
          try {
            await deleteEntry(db, entry.id);
            navigation.goBack();
          } catch {
            showMessage('Xatolik', "Yozuvni o'chirib bo'lmadi");
          }
        },
      });
    };

    navigation.setOptions({
      headerRight: () => (
        <View style={styles.headerActions}>
          <IconButton
            icon="create-outline"
            color={colors.primary}
            label="Tahrirlash"
            onPress={() => navigation.navigate('EntryEditor', { id: entry.id })}
          />
          <IconButton icon="trash-outline" color={colors.danger} label="O'chirish" onPress={handleDelete} />
        </View>
      ),
    });
  }, [navigation, entry, db]);

  if (loading && !entry) return <LoadingView />;
  if (error && !entry) return <ErrorView onRetry={reload} />;
  if (!entry) {
    return (
      <Screen>
        <EmptyState icon="document-outline" title="Yozuv topilmadi" message="Bu yozuv o'chirilgan bo'lishi mumkin." />
      </Screen>
    );
  }

  const mood = getMood(entry.mood);
  const wasEdited = entry.updatedAt !== entry.createdAt;

  return (
    <Screen safeBottom>
      <Card style={styles.headerCard}>
        <MoodBadge mood={entry.mood} size={64} />
        <View style={styles.headerTexts}>
          <Text style={styles.date}>{formatLongDate(entry.date)}</Text>
          <Text style={[styles.mood, { color: mood?.color ?? colors.text }]}>{mood?.label}</Text>
        </View>
      </Card>

      <Card style={styles.bodyCard}>
        {entry.title ? <Text style={styles.title}>{entry.title}</Text> : null}
        <Text style={styles.content} selectable>
          {entry.content}
        </Text>
      </Card>

      <View style={styles.meta}>
        <Text style={styles.metaText}>Yaratilgan: {formatDateTime(entry.createdAt)}</Text>
        {wasEdited ? <Text style={styles.metaText}>Tahrirlangan: {formatDateTime(entry.updatedAt)}</Text> : null}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerActions: {
    flexDirection: 'row',
    gap: spacing.xs,
  },
  headerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.lg,
  },
  headerTexts: {
    flex: 1,
    gap: spacing.xs,
  },
  date: {
    fontSize: 15,
    color: colors.muted,
  },
  mood: {
    fontSize: 20,
    fontWeight: '700',
  },
  bodyCard: {
    gap: spacing.md,
  },
  title: {
    ...typography.h2,
    fontSize: 20,
  },
  content: {
    ...typography.body,
    fontSize: 16,
    lineHeight: 24,
  },
  meta: {
    gap: spacing.xs,
    paddingHorizontal: spacing.xs,
  },
  metaText: {
    ...typography.caption,
  },
});
