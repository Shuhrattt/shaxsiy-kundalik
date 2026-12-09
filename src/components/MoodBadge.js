// Kayfiyat emojisi rangli doira ichida.

import { StyleSheet, Text, View } from 'react-native';
import { getMood, softColor } from '../constants/moods';

export default function MoodBadge({ mood, size = 44 }) {
  const info = getMood(mood);
  if (!info) return null;

  return (
    <View
      accessibilityLabel={`Kayfiyat: ${info.label}`}
      style={[
        styles.badge,
        { width: size, height: size, borderRadius: size / 2, backgroundColor: softColor(info.color, 0.16) },
      ]}
    >
      <Text style={{ fontSize: size * 0.55 }}>{info.emoji}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
