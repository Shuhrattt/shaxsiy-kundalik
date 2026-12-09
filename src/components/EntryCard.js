// Ro'yxatlarda bitta kundalik yozuvining qisqa ko'rinishi.

import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import MoodBadge from './MoodBadge';
import { getMood } from '../constants/moods';
import { formatDate, formatWeekday } from '../utils/date';
import { colors, radius, shadow, spacing } from '../theme';

// Sarlavha bo'lmasa, matnning birinchi qatori sarlavha o'rnida ko'rsatiladi.
function splitPreview(entry) {
  if (entry.title) return { heading: entry.title, body: entry.content };
  const [firstLine, ...rest] = entry.content.split('\n');
  return { heading: firstLine, body: rest.join(' ').trim() };
}

export default function EntryCard({ entry, onPress }) {
  const mood = getMood(entry.mood);
  const { heading, body } = splitPreview(entry);

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${formatDate(entry.date)}, ${mood?.label ?? ''}: ${heading}`}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={[styles.stripe, { backgroundColor: mood?.color ?? colors.border }]} />
      <MoodBadge mood={entry.mood} size={44} />
      <View style={styles.texts}>
        <Text style={styles.date}>
          {formatDate(entry.date)} · {formatWeekday(entry.date)}
        </Text>
        <Text style={styles.heading} numberOfLines={1}>
          {heading}
        </Text>
        {body ? (
          <Text style={styles.body} numberOfLines={2}>
            {body}
          </Text>
        ) : null}
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.muted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.md,
    paddingRight: spacing.md,
    paddingLeft: spacing.lg,
    overflow: 'hidden',
    ...shadow,
  },
  pressed: {
    opacity: 0.85,
  },
  stripe: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
  },
  texts: {
    flex: 1,
    gap: 2,
  },
  date: {
    fontSize: 12,
    color: colors.muted,
  },
  heading: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  body: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.muted,
  },
});
