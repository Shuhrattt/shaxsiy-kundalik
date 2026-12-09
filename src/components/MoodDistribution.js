// Kayfiyatlar taqsimoti: har bir kayfiyat uchun gorizontal ustun.

import { StyleSheet, Text, View } from 'react-native';
import { MOODS, softColor } from '../constants/moods';
import { colors, radius, spacing } from '../theme';

export default function MoodDistribution({ counts, total }) {
  return (
    <View style={styles.container}>
      {MOODS.map((mood) => {
        const count = counts[mood.value] ?? 0;
        const percent = total > 0 ? Math.round((count / total) * 100) : 0;
        return (
          <View key={mood.value} style={styles.row} accessibilityLabel={`${mood.label}: ${count} ta, ${percent} foiz`}>
            <Text style={styles.emoji}>{mood.emoji}</Text>
            <View style={styles.labelBox}>
              <Text style={styles.label} numberOfLines={1}>
                {mood.label}
              </Text>
            </View>
            <View style={[styles.track, { backgroundColor: softColor(mood.color, 0.12) }]}>
              <View style={[styles.fill, { width: `${percent}%`, backgroundColor: mood.color }]} />
            </View>
            <Text style={styles.value}>
              {count} <Text style={styles.percent}>({percent}%)</Text>
            </Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  emoji: {
    fontSize: 20,
    width: 26,
  },
  labelBox: {
    width: 84,
  },
  label: {
    fontSize: 13,
    color: colors.text,
  },
  track: {
    flex: 1,
    height: 10,
    borderRadius: radius.pill,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: radius.pill,
  },
  value: {
    width: 64,
    textAlign: 'right',
    fontSize: 13,
    fontWeight: '600',
    color: colors.text,
  },
  percent: {
    fontWeight: '400',
    color: colors.muted,
  },
});
