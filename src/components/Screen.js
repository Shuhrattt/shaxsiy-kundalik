// Ekranlar uchun umumiy o'ram: aylantiriladigan (scroll) maydon,
// bir xil chekka masofalar va keng ekranlarda markazlashtirilgan kontent.

// safeBottom — tablarsiz ekranlarda (stack) pastki tizim paneli (Android navigatsiya tugmalari)
// ostida qolmaslik uchun qo'shimcha bo'sh joy.

import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors, MAX_CONTENT_WIDTH, spacing } from '../theme';

export default function Screen({ children, contentStyle, safeBottom = false, scrollRef, ...rest }) {
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      ref={scrollRef}
      style={styles.scroll}
      contentContainerStyle={{ paddingBottom: spacing.xxl + (safeBottom ? insets.bottom : 0) }}
      keyboardShouldPersistTaps="handled"
      automaticallyAdjustKeyboardInsets
      {...rest}
    >
      <View style={[styles.inner, contentStyle]}>{children}</View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  inner: {
    width: '100%',
    maxWidth: MAX_CONTENT_WIDTH,
    alignSelf: 'center',
    padding: spacing.lg,
    gap: spacing.lg,
  },
});
