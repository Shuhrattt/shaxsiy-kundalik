// Barcha yozuvlar: qidiruv, kayfiyat bo'yicha filtr, saralash va oylar bo'yicha guruhlash.

import { useMemo, useState } from 'react';
import { ScrollView, SectionList, StyleSheet, Text, View } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import EntryCard from '../components/EntryCard';
import SearchInput from '../components/SearchInput';
import Chip from '../components/Chip';
import IconButton from '../components/IconButton';
import EmptyState from '../components/EmptyState';
import ErrorView from '../components/ErrorView';
import LoadingView from '../components/LoadingView';
import FloatingButton from '../components/FloatingButton';
import { useFocusData } from '../hooks/useFocusData';
import { listEntries } from '../repositories/entryRepository';
import { MOODS } from '../constants/moods';
import { formatMonthYear, parseDateKey } from '../utils/date';
import { colors, MAX_CONTENT_WIDTH, spacing } from '../theme';

function groupByMonth(entries) {
  const sections = [];
  let current = null;
  entries.forEach((entry) => {
    const monthKey = entry.date.slice(0, 7);
    if (!current || current.key !== monthKey) {
      const date = parseDateKey(entry.date);
      current = { key: monthKey, title: formatMonthYear(date.getFullYear(), date.getMonth()), data: [] };
      sections.push(current);
    }
    current.data.push(entry);
  });
  return sections;
}

export default function EntriesScreen({ navigation }) {
  const db = useSQLiteContext();
  const [search, setSearch] = useState('');
  const [mood, setMood] = useState(null);
  const [order, setOrder] = useState('desc');

  const { data, loading, error, reload } = useFocusData(
    () => listEntries(db, { search, mood, order }),
    [db, search, mood, order]
  );

  const sections = useMemo(() => groupByMonth(data ?? []), [data]);
  const isFiltered = search.trim().length > 0 || mood !== null;

  if (loading && !data) return <LoadingView />;
  if (error && !data) return <ErrorView onRetry={reload} />;

  const header = (
    <View style={styles.header}>
      <SearchInput value={search} onChangeText={setSearch} placeholder="Sarlavha yoki matndan qidirish" />
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        <Chip label="Hammasi" selected={mood === null} onPress={() => setMood(null)} />
        {MOODS.map((item) => (
          <Chip
            key={item.value}
            label={`${item.emoji} ${item.label}`}
            selected={mood === item.value}
            color={item.color}
            onPress={() => setMood(mood === item.value ? null : item.value)}
          />
        ))}
      </ScrollView>
      <View style={styles.toolbar}>
        <Text style={styles.count}>{(data ?? []).length} ta yozuv</Text>
        <View style={styles.sort}>
          <Text style={styles.sortLabel}>{order === 'desc' ? 'Avval yangilari' : 'Avval eskilari'}</Text>
          <IconButton
            icon="swap-vertical"
            size={20}
            label="Saralash tartibini almashtirish"
            onPress={() => setOrder(order === 'desc' ? 'asc' : 'desc')}
          />
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.root}>
      <SectionList
        sections={sections}
        keyExtractor={(item) => String(item.id)}
        ListHeaderComponent={header}
        renderSectionHeader={({ section }) => <Text style={styles.sectionTitle}>{section.title}</Text>}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <EntryCard entry={item} onPress={() => navigation.navigate('EntryDetail', { id: item.id })} />
          </View>
        )}
        ListEmptyComponent={
          isFiltered ? (
            <EmptyState icon="search" title="Hech narsa topilmadi" message="Boshqa so'z yoki kayfiyat bilan qidirib ko'ring." />
          ) : (
            <EmptyState
              icon="journal-outline"
              title="Hali yozuvlar yo'q"
              message="Birinchi yozuvingizni qo'shing."
              actionTitle="Yozuv qo'shish"
              onAction={() => navigation.navigate('EntryEditor')}
            />
          )
        }
        stickySectionHeadersEnabled={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={styles.list}
      />
      <FloatingButton label="Yangi yozuv" onPress={() => navigation.navigate('EntryEditor')} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  list: {
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: 'center',
    padding: spacing.lg,
    paddingBottom: 100,
  },
  header: {
    gap: spacing.md,
    marginBottom: spacing.sm,
  },
  chips: {
    gap: spacing.sm,
    paddingRight: spacing.lg,
  },
  toolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  count: {
    fontSize: 14,
    color: colors.muted,
  },
  sort: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  sortLabel: {
    fontSize: 13,
    color: colors.muted,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.muted,
    marginTop: spacing.md,
    marginBottom: spacing.sm,
  },
  item: {
    marginBottom: spacing.md,
  },
});
