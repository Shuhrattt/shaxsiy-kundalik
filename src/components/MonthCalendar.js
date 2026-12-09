// Oylik kalendar. Yozuv bor kunlarda kayfiyat emojisi va rangi ko'rinadi.
// Kelajakdagi kunlarni tanlab bo'lmaydi.

import { Pressable, StyleSheet, Text, View } from 'react-native';
import IconButton from './IconButton';
import { getMood, softColor } from '../constants/moods';
import { formatMonthYear, getMonthGrid, WEEKDAYS_SHORT } from '../utils/date';
import { colors, radius, spacing } from '../theme';

export default function MonthCalendar({ year, month, entriesByDate, selectedKey, today, onSelectDay, onChangeMonth }) {
  const weeks = getMonthGrid(year, month);
  const now = new Date();
  const isCurrentOrFutureMonth = year > now.getFullYear() || (year === now.getFullYear() && month >= now.getMonth());

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <IconButton icon="chevron-back" label="Oldingi oy" onPress={() => onChangeMonth(-1)} />
        <Text style={styles.title}>{formatMonthYear(year, month)}</Text>
        <IconButton
          icon="chevron-forward"
          label="Keyingi oy"
          onPress={() => onChangeMonth(1)}
          disabled={isCurrentOrFutureMonth}
        />
      </View>

      <View style={styles.row}>
        {WEEKDAYS_SHORT.map((name) => (
          <Text key={name} style={styles.weekday}>
            {name}
          </Text>
        ))}
      </View>

      {weeks.map((week, weekIndex) => (
        <View key={weekIndex} style={styles.row}>
          {week.map((cell, cellIndex) => {
            if (!cell) return <View key={`empty-${cellIndex}`} style={styles.cell} />;

            const entry = entriesByDate[cell.key];
            const mood = entry ? getMood(entry.mood) : null;
            // Kelajakdagi kunni tanlab bo'lmaydi (agar u kunda yozuv bo'lmasa).
            const isFuture = cell.key > today && !entry;
            const isToday = cell.key === today;
            const isSelected = cell.key === selectedKey;

            return (
              <Pressable
                key={cell.key}
                testID={`day-${cell.key}`}
                disabled={isFuture}
                onPress={() => onSelectDay(cell.key)}
                accessibilityRole="button"
                accessibilityLabel={`${cell.day}${mood ? `, ${mood.label}` : ''}`}
                accessibilityState={{ selected: isSelected, disabled: isFuture }}
                style={styles.cell}
              >
                <View
                  style={[
                    styles.day,
                    mood && { backgroundColor: softColor(mood.color, 0.18) },
                    isToday && styles.today,
                    isSelected && styles.selected,
                    isFuture && styles.future,
                  ]}
                >
                  <Text style={[styles.dayNumber, isSelected && styles.selectedText, isToday && !isSelected && styles.todayText]}>
                    {cell.day}
                  </Text>
                  {mood ? <Text style={styles.emoji}>{mood.emoji}</Text> : null}
                </View>
              </Pressable>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.xs,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  row: {
    flexDirection: 'row',
  },
  weekday: {
    flex: 1,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
    color: colors.muted,
    paddingBottom: spacing.xs,
  },
  cell: {
    flex: 1,
    padding: 2,
  },
  day: {
    height: 52,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  today: {
    borderColor: colors.primary,
  },
  selected: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  future: {
    opacity: 0.3,
  },
  dayNumber: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  todayText: {
    color: colors.primary,
  },
  selectedText: {
    color: colors.onPrimary,
  },
  emoji: {
    fontSize: 16,
    marginTop: 1,
  },
});
