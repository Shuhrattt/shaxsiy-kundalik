// Ilovaning kirish nuqtasi.
// Tartib: xavfsiz maydon -> SQLite bazasi -> qulf holati -> navigatsiya + qulf ekrani.

import { Component, Suspense } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { SQLiteProvider } from 'expo-sqlite';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import AppNavigator from './src/navigation/AppNavigator';
import LockScreen from './src/screens/LockScreen';
import LoadingView from './src/components/LoadingView';
import { LockProvider, useLock } from './src/context/LockContext';
import { DATABASE_NAME, initDatabase } from './src/db/database';
import { colors, spacing } from './src/theme';

// Kutilmagan xato bo'lsa, oq ekran o'rniga tushunarli xabar ko'rsatadi.
class ErrorBoundary extends Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error) {
    console.error('Ilovada xatolik:', error);
  }

  render() {
    if (this.state.error) {
      return (
        <View style={styles.errorBox}>
          <Text style={styles.errorTitle}>Xatolik yuz berdi</Text>
          <Text style={styles.errorText}>Ilovani yopib, qayta oching. Yozuvlaringiz saqlanib qolgan.</Text>
        </View>
      );
    }
    return this.props.children;
  }
}

function Root() {
  const { status, hasUnlockedOnce } = useLock();

  if (status === 'loading') return <LoadingView />;

  const isLocked = status !== 'unlocked';

  return (
    <View style={styles.root}>
      {hasUnlockedOnce ? (
        // Qulflanganda ostidagi ekranlar ekran o'quvchi (screen reader) uchun ham yashiriladi.
        <View
          style={styles.root}
          accessibilityElementsHidden={isLocked}
          importantForAccessibility={isLocked ? 'no-hide-descendants' : 'auto'}
          aria-hidden={isLocked}
        >
          <AppNavigator />
        </View>
      ) : null}
      {isLocked ? <LockScreen /> : null}
    </View>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <SafeAreaProvider>
        <StatusBar style="dark" />
        <Suspense fallback={<LoadingView />}>
          <SQLiteProvider databaseName={DATABASE_NAME} onInit={initDatabase} useSuspense>
            <LockProvider>
              <Root />
            </LockProvider>
          </SQLiteProvider>
        </Suspense>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  errorBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
    backgroundColor: colors.bg,
    gap: spacing.sm,
  },
  errorTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
  },
  errorText: {
    fontSize: 15,
    color: colors.muted,
    textAlign: 'center',
  },
});
