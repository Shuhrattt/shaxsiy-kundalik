// Kalendar: oy bo'yicha yozuvlar, kunni bosib yozuvni ko'rish yoki qo'shish.

import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import Screen from '../components/Screen';
import Card from '../components/Card';
import Button from '../components/Button';
import EntryCard from '../components/EntryCard';
import MonthCalendar from '../components/MonthCalendar';
import ErrorView from '../components/ErrorView';
import { useFocusData } from '../hooks/useFocusData';
import { listEntriesBetween } from '../repositories/entryRepository';
import { getMood } from '../constants/moods';
import { mostFrequentMood } from '../utils/stats';
import { firstDayOfMonthKey, formatLongDate, lastDayOfMonthKey, todayKey } from '../utils/date';
import { colors, spacing, typography } from '../theme';

function currentMonth() {
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() };
}

export default function CalendarScreen({ navigation }) {
  const db = useSQLiteContext();
  const today = todayKey();
  const [cursor, setCursor] = useState(currentMonth);
  const [selectedKey, setSelectedKey] = useState(today);

  const { data, error, reload } = useFocusData(
    () => listEntriesBetween(db, firstDayOfMonthKey(cursor.year, cursor.month), lastDayOfMonthKey(cursor.year, cursor.month)),
    [db, cursor.year, cursor.month]
  );

  const entries = data ?? [];
  const entriesByDate = useMemo(() => {
    const map = {};
    (data ?? []).forEach((entry) => {
      map[entry.date] = entry;
    });
    return map;
  }, [data]);

  const changeMonth = (delta) => {
    setCursor((prev) => {
      const date = new Date(prev.year, prev.month + delta, 1);
      return { year: date.getFullYear(), month: date.getMonth() };
    });
    setSelectedKey(null);
  };

  const goToToday = () => {
    setCursor(currentMonth());
    setSelectedKey(todayKey());
  };

  const now = currentMonth();
  const isCurrentMonth = cursor.year === now.year && cursor.month === now.month;
  const selectedEntry = selectedKey ? entriesByDate[selectedKey] : null;
  const topMood = getMood(mostFrequentMood(entries));

  if (error && !data) return <ErrorView onRetry={reload} />;

  return (
    <Screen>
      <Card>
        <MonthCalendar
          year={cursor.year}
          month={cursor.month}
          entriesByDate={entriesByDate}
          selectedKey={selectedKey}
          today={today}
          onSelectDay={setSelectedKey}
          onChangeMonth={changeMonth}
        />
        <View style={styles.summary}>
          <Text style={styles.summaryText}>
            Bu oyda: <Text style={styles.summaryStrong}>{entries.length} ta yozuv</Text>
            {topMood ? `  ·  ko'pincha ${topMood.emoji}` : ''}
          </Text>
          {!isCurrentMonth ? (
            <Pressable onPress={goToToday} hitSlop={8} accessibilityRole="button">
              <Text style={styles.link}>Bugunga qaytish</Text>
            </Pressable>
          ) : null}
        </View>
      </Card>

      {selectedKey ? (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>{formatLongDate(selectedKey)}</Text>
          {selectedEntry ? (
            <EntryCard entry={selectedEntry} onPress={() => navigation.navigate('EntryDetail', { id: selectedEntry.id })} />
          ) : (
            <Card style={styles.emptyCard}>
              <Text style={styles.emptyText}>Bu kun uchun yozuv yo'q</Text>
              <Button
                title="Yozuv qo'shish"
                icon="add"
                onPress={() => navigation.navigate('EntryEditor', { date: selectedKey })}
              />
            </Card>
          )}
        </View>
      ) : (
        <Text style={styles.hint}>Yozuvni ko'rish uchun kalendardan kunni tanlang</Text>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  summary: {
    marginTop: spacing.md,
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  summaryText: {
    flex: 1,
    fontSize: 14,
    color: colors.muted,
  },
  summaryStrong: {
    color: colors.text,
    fontWeight: '700',
  },
  link: {
    color: colors.primary,
    fontSize: 14,
    fontWeight: '600',
  },
  section: {
    gap: spacing.md,
  },
  sectionTitle: {
    ...typography.h3,
  },
  emptyCard: {
    gap: spacing.md,
  },
  emptyText: {
    fontSize: 15,
    color: colors.muted,
    textAlign: 'center',
  },
  hint: {
    textAlign: 'center',
    color: colors.muted,
    fontSize: 14,
  },
});
