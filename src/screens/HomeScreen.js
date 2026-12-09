// Bosh sahifa: salomlashish, bugungi yozuv (yoki kayfiyatni tez tanlash),
// qisqa statistika va so'nggi yozuvlar.

import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import Screen from '../components/Screen';
import Card from '../components/Card';
import EntryCard from '../components/EntryCard';
import StatCard from '../components/StatCard';
import EmptyState from '../components/EmptyState';
import LoadingView from '../components/LoadingView';
import ErrorView from '../components/ErrorView';
import { useFocusData } from '../hooks/useFocusData';
import { getEntryByDate, listAllDates, listRecentEntries } from '../repositories/entryRepository';
import { MOODS } from '../constants/moods';
import { computeStreaks } from '../utils/stats';
import { formatLongDate, greeting, todayKey } from '../utils/date';
import { colors, radius, spacing, typography } from '../theme';

const RECENT_LIMIT = 5;

export default function HomeScreen({ navigation }) {
  const db = useSQLiteContext();

  const { data, loading, error, reload } = useFocusData(async () => {
    const today = todayKey();
    const [todayEntry, recent, dates] = await Promise.all([
      getEntryByDate(db, today),
      listRecentEntries(db, RECENT_LIMIT + 1),
      listAllDates(db),
    ]);
    const monthPrefix = today.slice(0, 7);
    return {
      today,
      todayEntry,
      recent: recent.filter((entry) => entry.date !== today).slice(0, RECENT_LIMIT),
      total: dates.length,
      monthCount: dates.filter((date) => date.startsWith(monthPrefix)).length,
      streak: computeStreaks(dates, today),
    };
  }, [db]);

  if (loading && !data) return <LoadingView />;
  if (error && !data) return <ErrorView onRetry={reload} />;

  const { today, todayEntry, recent, total, monthCount, streak } = data;

  return (
    <Screen>
      <View>
        <Text style={styles.greeting}>{greeting()}! 👋</Text>
        <Text style={styles.date}>{formatLongDate(today)}</Text>
      </View>

      {todayEntry ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Bugungi yozuv</Text>
          <EntryCard entry={todayEntry} onPress={() => navigation.navigate('EntryDetail', { id: todayEntry.id })} />
        </View>
      ) : (
        <Card style={styles.promptCard}>
          <Text style={styles.promptTitle}>Bugun kayfiyatingiz qanday?</Text>
          <Text style={styles.promptText}>Emojini tanlang va bugungi kuningiz haqida yozing</Text>
          <View style={styles.moodRow}>
            {MOODS.map((mood) => (
              <Pressable
                key={mood.value}
                testID={`quick-mood-${mood.value}`}
                onPress={() => navigation.navigate('EntryEditor', { date: today, mood: mood.value })}
                accessibilityRole="button"
                accessibilityLabel={mood.label}
                style={({ pressed }) => [styles.moodButton, pressed && styles.moodPressed]}
              >
                <Text style={styles.moodEmoji}>{mood.emoji}</Text>
              </Pressable>
            ))}
          </View>
        </Card>
      )}

      <View style={styles.stats}>
        <StatCard icon="flame" iconColor="#EA7A28" value={streak.current} label="Ketma-ket kunlar" />
        <StatCard icon="book" value={total} label="Jami yozuvlar" />
        <StatCard icon="calendar" iconColor={colors.success} value={monthCount} label="Shu oyda" />
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>So'nggi yozuvlar</Text>
          {recent.length > 0 ? (
            <Pressable onPress={() => navigation.navigate('Entries')} hitSlop={8} accessibilityRole="button">
              <Text style={styles.link}>Barchasi</Text>
            </Pressable>
          ) : null}
        </View>

        {recent.length > 0 ? (
          recent.map((entry) => (
            <EntryCard key={entry.id} entry={entry} onPress={() => navigation.navigate('EntryDetail', { id: entry.id })} />
          ))
        ) : (
          <Card>
            <EmptyState
              icon="journal-outline"
              title={total === 0 ? "Hali yozuvlar yo'q" : "Boshqa yozuvlar yo'q"}
              message={
                total === 0
                  ? "Birinchi yozuvingizni qo'shing — kundalik har kuni bir necha daqiqa vaqt oladi."
                  : "Oldingi kunlar haqida yozish uchun Kalendar bo'limidan kunni tanlang."
              }
              style={styles.empty}
            />
          </Card>
        )}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  greeting: {
    ...typography.title,
  },
  date: {
    marginTop: spacing.xs,
    fontSize: 15,
    color: colors.muted,
  },
  section: {
    gap: spacing.md,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    ...typography.h2,
  },
  link: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: '600',
  },
  promptCard: {
    gap: spacing.sm,
  },
  promptTitle: {
    ...typography.h2,
  },
  promptText: {
    ...typography.caption,
    fontSize: 14,
  },
  moodRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
    gap: spacing.sm,
  },
  moodButton: {
    flex: 1,
    aspectRatio: 1,
    maxHeight: 64,
    borderRadius: radius.md,
    backgroundColor: colors.cardAlt,
    alignItems: 'center',
    justifyContent: 'center',
  },
  moodPressed: {
    backgroundColor: colors.primarySoft,
    transform: [{ scale: 0.95 }],
  },
  moodEmoji: {
    fontSize: 30,
  },
  stats: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  empty: {
    paddingVertical: spacing.md,
  },
});
