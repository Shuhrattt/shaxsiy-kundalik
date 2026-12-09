// Sanani bir kunga oldinga/orqaga surish. Kelajakka o'tib bo'lmaydi.

import { Pressable, StyleSheet, Text, View } from 'react-native';
import IconButton from './IconButton';
import { addDays, formatLongDate } from '../utils/date';
import { colors, radius, spacing } from '../theme';

export default function DateStepper({ value, max, onChange, error }) {
  const canGoForward = value < max;

  return (
    <View>
      <View style={[styles.container, error && styles.containerError]}>
        <IconButton icon="chevron-back" label="Oldingi kun" onPress={() => onChange(addDays(value, -1))} />
        <Pressable
          style={styles.center}
          onPress={() => onChange(max)}
          accessibilityRole="button"
          accessibilityHint="Bugungi sanaga qaytish"
        >
          <Text style={styles.date}>{formatLongDate(value)}</Text>
          {value !== max ? <Text style={styles.hint}>Bugunga qaytish uchun bosing</Text> : <Text style={styles.hint}>Bugun</Text>}
        </Pressable>
        <IconButton
          icon="chevron-forward"
          label="Keyingi kun"
          disabled={!canGoForward}
          onPress={() => onChange(addDays(value, 1))}
        />
      </View>
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.xs,
    paddingVertical: spacing.sm,
  },
  containerError: {
    borderColor: colors.danger,
  },
  center: {
    flex: 1,
    alignItems: 'center',
  },
  date: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
    textAlign: 'center',
  },
  hint: {
    fontSize: 12,
    color: colors.muted,
    marginTop: 2,
  },
  error: {
    marginTop: spacing.sm,
    color: colors.danger,
    fontSize: 13,
  },
});
