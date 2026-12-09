// PIN-kod kiritish: nuqtalar (necha raqam kiritilgani) va raqamli klaviatura.
// Xato kiritilganda nuqtalar "silkinadi" (shakeKey o'zgarganda).
// Brauzerda kompyuter klaviaturasidan ham raqam kiritish mumkin.

import { useEffect, useRef } from 'react';
import { Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, spacing } from '../theme';

const KEYS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['left', '0', 'delete'],
];

function PinDots({ length, filled, shakeKey, error }) {
  const offset = useRef(new Animated.Value(0)).current;
  const isFirstRender = useRef(true);

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    offset.setValue(0);
    Animated.sequence(
      [12, -12, 8, -8, 4, 0].map((toValue) =>
        Animated.timing(offset, { toValue, duration: 50, useNativeDriver: Platform.OS !== 'web' })
      )
    ).start();
  }, [shakeKey, offset]);

  return (
    <Animated.View style={[styles.dots, { transform: [{ translateX: offset }] }]}>
      {Array.from({ length }, (_, i) => (
        <View
          key={i}
          style={[styles.dot, i < filled && styles.dotFilled, error && styles.dotError, error && i < filled && styles.dotErrorFilled]}
        />
      ))}
    </Animated.View>
  );
}

export default function PinPad({
  value,
  length = 4,
  onDigit,
  onDelete,
  leftAction,
  disabled = false,
  shakeKey,
  error,
  keyboardEnabled = true,
  compact = false,
}) {
  // Ixcham rejimda tugmalar kichikroq — kichik ekranli telefonlarga sig'ishi uchun.
  const keySize = compact ? 60 : 72;
  const keyStyle = { width: keySize, height: keySize, borderRadius: keySize / 2 };
  // Klaviatura hodisasi uchun eng so'nggi qiymatlarni ref'da ushlaymiz.
  const latest = useRef({ onDigit, onDelete, disabled, keyboardEnabled });
  latest.current = { onDigit, onDelete, disabled, keyboardEnabled };

  useEffect(() => {
    if (Platform.OS !== 'web') return undefined;
    const handler = (event) => {
      if (latest.current.disabled || !latest.current.keyboardEnabled) return;
      if (/^[0-9]$/.test(event.key)) latest.current.onDigit(event.key);
      else if (event.key === 'Backspace') latest.current.onDelete();
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  const renderKey = (key) => {
    if (key === 'left') {
      if (!leftAction) return <View key={key} style={[styles.key, keyStyle]} />;
      return (
        <Pressable
          key={key}
          onPress={leftAction.onPress}
          disabled={disabled}
          accessibilityRole="button"
          accessibilityLabel={leftAction.label}
          style={({ pressed }) => [styles.key, keyStyle, pressed && styles.keyPressed]}
        >
          <Ionicons name={leftAction.icon} size={30} color={colors.primary} />
        </Pressable>
      );
    }

    if (key === 'delete') {
      return (
        <Pressable
          key={key}
          onPress={onDelete}
          disabled={disabled || value.length === 0}
          accessibilityRole="button"
          accessibilityLabel="O'chirish"
          style={({ pressed }) => [styles.key, keyStyle, pressed && styles.keyPressed]}
        >
          <Ionicons name="backspace-outline" size={28} color={value.length === 0 ? colors.border : colors.text} />
        </Pressable>
      );
    }

    return (
      <Pressable
        key={key}
        testID={`pin-key-${key}`}
        onPress={() => onDigit(key)}
        disabled={disabled}
        accessibilityRole="button"
        accessibilityLabel={key}
        style={({ pressed }) => [styles.key, keyStyle, styles.digitKey, pressed && styles.keyPressed, disabled && styles.keyDisabled]}
      >
        <Text style={styles.digit}>{key}</Text>
      </Pressable>
    );
  };

  return (
    <View style={[styles.container, compact && styles.containerCompact]}>
      <PinDots length={length} filled={value.length} shakeKey={shakeKey} error={error} />
      <View style={[styles.pad, compact && styles.padCompact]}>
        {KEYS.map((row, index) => (
          <View key={index} style={[styles.row, compact && styles.rowCompact]}>
            {row.map(renderKey)}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: spacing.xl,
  },
  containerCompact: {
    gap: spacing.lg,
  },
  padCompact: {
    gap: spacing.sm,
  },
  rowCompact: {
    gap: spacing.lg,
  },
  dots: {
    flexDirection: 'row',
    gap: spacing.lg,
    paddingVertical: spacing.sm,
  },
  dot: {
    width: 16,
    height: 16,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: colors.primary,
  },
  dotFilled: {
    backgroundColor: colors.primary,
  },
  dotError: {
    borderColor: colors.danger,
  },
  dotErrorFilled: {
    backgroundColor: colors.danger,
  },
  pad: {
    gap: spacing.md,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.xl,
  },
  key: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  digitKey: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  keyPressed: {
    backgroundColor: colors.primarySoft,
  },
  keyDisabled: {
    opacity: 0.4,
  },
  digit: {
    fontSize: 28,
    fontWeight: '500',
    color: colors.text,
  },
});
