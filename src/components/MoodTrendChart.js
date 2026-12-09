// Kayfiyat o'zgarishi grafigi (react-native-svg).
// X o'qi — sana, Y o'qi — kayfiyat darajasi (1 dan 5 gacha).

import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle, Line, Path } from 'react-native-svg';
import { getMood, MAX_MOOD, MIN_MOOD, MOODS } from '../constants/moods';
import { diffDays, formatDate } from '../utils/date';
import { colors, spacing } from '../theme';

const HEIGHT = 190;
const PADDING = { top: 14, right: 14, bottom: 14, left: 34 };

export default function MoodTrendChart({ entries, fromKey, toKey }) {
  const [width, setWidth] = useState(0);

  const plotWidth = Math.max(width - PADDING.left - PADDING.right, 1);
  const plotHeight = HEIGHT - PADDING.top - PADDING.bottom;
  const totalDays = Math.max(diffDays(fromKey, toKey), 1);

  const xFor = (dateKey) => PADDING.left + (diffDays(fromKey, dateKey) / totalDays) * plotWidth;
  const yFor = (mood) => PADDING.top + ((MAX_MOOD - mood) / (MAX_MOOD - MIN_MOOD)) * plotHeight;

  const points = entries.map((entry) => ({ x: xFor(entry.date), y: yFor(entry.mood), entry }));
  const path = points.map((point, i) => `${i === 0 ? 'M' : 'L'}${point.x.toFixed(1)},${point.y.toFixed(1)}`).join(' ');

  return (
    <View>
      <View style={{ height: HEIGHT }} onLayout={(event) => setWidth(event.nativeEvent.layout.width)}>
        {width > 0 ? (
          <Svg width={width} height={HEIGHT}>
            {MOODS.map((mood) => (
              <Line
                key={mood.value}
                x1={PADDING.left}
                x2={width - PADDING.right}
                y1={yFor(mood.value)}
                y2={yFor(mood.value)}
                stroke={colors.border}
                strokeDasharray="4 4"
                strokeWidth={1}
              />
            ))}
            {points.length > 1 ? (
              <Path d={path} stroke={colors.primary} strokeWidth={2.5} fill="none" strokeLinejoin="round" />
            ) : null}
            {points.map((point) => (
              <Circle
                key={point.entry.id}
                cx={point.x}
                cy={point.y}
                r={5}
                fill={getMood(point.entry.mood)?.color ?? colors.primary}
                stroke={colors.card}
                strokeWidth={2}
              />
            ))}
          </Svg>
        ) : null}

        {/* Y o'qi belgilari: emoji Svg ichida har doim ham to'g'ri chizilmaydi, shuning uchun oddiy Text. */}
        {MOODS.map((mood) => (
          <Text key={mood.value} style={[styles.axisEmoji, { top: yFor(mood.value) - 10 }]}>
            {mood.emoji}
          </Text>
        ))}
      </View>

      <View style={styles.xAxis}>
        <Text style={styles.axisText}>{formatDate(fromKey)}</Text>
        <Text style={styles.axisText}>{formatDate(toKey)}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  axisEmoji: {
    position: 'absolute',
    left: 4,
    fontSize: 16,
    lineHeight: 20,
  },
  xAxis: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingLeft: PADDING.left,
    marginTop: spacing.xs,
  },
  axisText: {
    fontSize: 11,
    color: colors.muted,
  },
});
