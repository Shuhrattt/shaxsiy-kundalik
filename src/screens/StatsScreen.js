// Statistika: tanlangan davr bo'yicha kayfiyat grafigi, taqsimot va ketma-ket kunlar.

import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import Screen from '../components/Screen';
import Card from '../components/Card';
import StatCard from '../components/StatCard';
import SegmentedControl from '../components/SegmentedControl';
import MoodTrendChart from '../components/MoodTrendChart';
import MoodDistribution from '../components/MoodDistribution';
import LoadingView from '../components/LoadingView';
import ErrorView from '../components/ErrorView';
import { useFocusData } from '../hooks/useFocusData';
import { listAllDates, listEntriesBetween } from '../repositories/entryRepository';
import { getMood } from '../constants/moods';
import { averageMood, computeStreaks, moodCounts, mostFrequentMood } from '../utils/stats';
import { addDays, todayKey } from '../utils/date';
import { colors, spacing, typography } from '../theme';

const PERIODS = [
  { value: 7, label: '7 kun' },
  { value: 30, label: '30 kun' },
  { value: 365, label: '1 yil' },
];

export default function StatsScreen() {
  const db = useSQLiteContext();
  const [period, setPeriod] = useState(30);

  const { data, loading, error, reload } = useFocusData(async () => {
    const to = todayKey();
    const from = addDays(to, -(period - 1));
    const [entries, dates] = await Promise.all([listEntriesBetween(db, from, to), listAllDates(db)]);
    return { from, to, entries, streak: computeStreaks(dates, to) };
  }, [db, period]);

  if (loading && !data) return <LoadingView />;
  if (error && !data) return <ErrorView onRetry={reload} />;

  const { from, to, entries, streak } = data;
  const average = averageMood(entries);
  const averageInfo = average !== null ? getMood(Math.round(average)) : null;
  const topMood = getMood(mostFrequentMood(entries));

  return (
    <Screen>
      <SegmentedControl options={PERIODS} value={period} onChange={setPeriod} />

      <View style={styles.grid}>
        <StatCard icon="document-text" value={entries.length} label="Yozuvlar soni" />
        <StatCard
          icon="happy"
          iconColor={averageInfo?.color ?? colors.muted}
          value={average !== null ? `${averageInfo.emoji} ${average.toFixed(1)}` : '—'}
          label="O'rtacha kayfiyat (5 dan)"
        />
      </View>
      <View style={styles.grid}>
        <StatCard icon="flame" iconColor="#EA7A28" value={streak.current} label="Joriy ketma-ketlik (kun)" />
        <StatCard icon="trophy" iconColor={colors.warning} value={streak.longest} label="Eng uzun ketma-ketlik" />
      </View>

      <Card style={styles.card}>
        <Text style={styles.cardTitle}>Kayfiyat o'zgarishi</Text>
        {entries.length > 0 ? (
          <MoodTrendChart entries={entries} fromKey={from} toKey={to} />
        ) : (
          <Text style={styles.empty}>Bu davrda yozuvlar yo'q</Text>
        )}
      </Card>

      <Card style={styles.card}>
        <Text style={styles.cardTitle}>Kayfiyatlar taqsimoti</Text>
        {topMood ? (
          <Text style={styles.caption}>
            Ko'pincha: {topMood.emoji} {topMood.label}
          </Text>
        ) : null}
        <MoodDistribution counts={moodCounts(entries)} total={entries.length} />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  card: {
    gap: spacing.md,
  },
  cardTitle: {
    ...typography.h2,
  },
  caption: {
    ...typography.caption,
    marginTop: -spacing.sm,
  },
  empty: {
    color: colors.muted,
    textAlign: 'center',
    paddingVertical: spacing.xl,
  },
});
