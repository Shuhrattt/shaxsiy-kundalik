// Kayfiyatni tanlash: 5 ta emoji tugmasi.

import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MOODS, softColor } from '../constants/moods';
import { colors, radius, spacing } from '../theme';

export default function MoodPicker({ value, onChange, error }) {
  return (
    <View>
      <View style={styles.row} accessibilityRole="radiogroup">
        {MOODS.map((mood) => {
          const selected = value === mood.value;
          return (
            <Pressable
              key={mood.value}
              testID={`mood-${mood.value}`}
              onPress={() => onChange(mood.value)}
              accessibilityRole="radio"
              accessibilityLabel={mood.label}
              accessibilityState={{ selected }}
              style={({ pressed }) => [
                styles.item,
                selected && { backgroundColor: softColor(mood.color, 0.16), borderColor: mood.color },
                pressed && styles.pressed,
              ]}
            >
              <Text style={[styles.emoji, !selected && value != null && styles.dimmed]}>{mood.emoji}</Text>
              <Text style={[styles.label, selected && { color: mood.color, fontWeight: '700' }]} numberOfLines={2}>
                {mood.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: 2,
    borderRadius: radius.md,
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: colors.card,
    gap: spacing.xs,
  },
  pressed: {
    opacity: 0.8,
  },
  emoji: {
    fontSize: 30,
  },
  dimmed: {
    opacity: 0.45,
  },
  // "Juda yomon" tor ekranlarda ikki qatorga o'tadi; hamma tugmalar bir xil balandlikda qolishi uchun minHeight.
  label: {
    fontSize: 11,
    lineHeight: 14,
    minHeight: 28,
    color: colors.muted,
    textAlign: 'center',
  },
  error: {
    marginTop: spacing.sm,
    color: colors.danger,
    fontSize: 13,
  },
});
