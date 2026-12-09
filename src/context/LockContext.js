// Ilovaning qulf holatini boshqaradi.
//
// status:
//   'loading'  — xavfsiz ombor va sozlamalar o'qilmoqda;
//   'setup'    — PIN-kod hali o'rnatilmagan (birinchi ishga tushirish);
//   'locked'   — PIN-kod so'raladi;
//   'unlocked' — foydalanuvchi kirgan.
//
// Ilova fonga o'tganda (yoki belgilangan vaqtdan keyin qaytganda) avtomatik qulflanadi.

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { AppState, Keyboard, Platform } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import * as ScreenCapture from 'expo-screen-capture';
import {
  clearPin,
  getAttemptState,
  hasPin,
  resetAttempts,
  savePin,
  verifyPin,
  verifyPinWithLockout,
} from '../security/pin';
import { authenticateWithBiometric, isBiometricAvailable } from '../security/biometric';
import { bumpLockEpoch } from '../security/lockEpoch';
import { deleteAllEntries } from '../repositories/entryRepository';
import { deleteAllSettings, getSetting, SETTING_KEYS, setSetting } from '../repositories/settingsRepository';

const LockContext = createContext(null);
const SCREEN_CAPTURE_KEY = 'kundalik';

export const AUTO_LOCK_OPTIONS = [
  { value: 0, label: 'Darhol' },
  { value: 60, label: '1 daqiqa' },
  { value: 300, label: '5 daqiqa' },
];

function monotonicNow() {
  return globalThis.performance?.now ? globalThis.performance.now() : Date.now();
}

export function LockProvider({ children }) {
  const db = useSQLiteContext();
  const [status, setStatus] = useState('loading');
  // Navigatsiya faqat birinchi muvaffaqiyatli kirishdan keyin yaratiladi.
  // Qayta qulflanganda u o'chirilmaydi (ochiq ekran va kiritilgan matn yo'qolmasligi uchun),
  // ustidan qulf ekrani ko'rsatiladi.
  const [hasUnlockedOnce, setHasUnlockedOnce] = useState(false);
  const [autoLockSeconds, setAutoLockSecondsState] = useState(0);
  const [biometricEnabled, setBiometricEnabledState] = useState(false);
  const [biometricAvailable, setBiometricAvailable] = useState(false);
  const [screenProtection, setScreenProtectionState] = useState(true);

  const statusRef = useRef(status);
  const autoLockRef = useRef(autoLockSeconds);
  const backgroundAtRef = useRef(null);
  const biometricPromptRef = useRef(false);
  statusRef.current = status;
  autoLockRef.current = autoLockSeconds;

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const [pinExists, autoLock, biometric, protection, available] = await Promise.all([
          hasPin(),
          getSetting(db, SETTING_KEYS.autoLockSeconds, '0'),
          getSetting(db, SETTING_KEYS.biometricEnabled, '0'),
          getSetting(db, SETTING_KEYS.screenProtection, '1'),
          isBiometricAvailable(),
        ]);
        if (cancelled) return;
        setAutoLockSecondsState(Number(autoLock) || 0);
        setBiometricEnabledState(biometric === '1' && available);
        setBiometricAvailable(available);
        setScreenProtectionState(protection !== '0');
        setStatus(pinExists ? 'locked' : 'setup');
      } catch (error) {
        console.warn("Qulf holatini o'qib bo'lmadi", error);
        // Xavfsizlik uchun: xato bo'lsa ham ilova ochiq qolmaydi.
        if (!cancelled) setStatus('locked');
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [db]);

  // Ekran himoyasi (Android FLAG_SECURE): yoqilgan bo'lsa, "So'nggi ilovalar" ro'yxatida
  // ilova oynasi bo'sh ko'rinadi va skrinshot olib bo'lmaydi.
  useEffect(() => {
    if (Platform.OS === 'web') return;
    const action = screenProtection
      ? ScreenCapture.preventScreenCaptureAsync(SCREEN_CAPTURE_KEY)
      : ScreenCapture.allowScreenCaptureAsync(SCREEN_CAPTURE_KEY);
    action.catch(() => {});
  }, [screenProtection]);

  const lock = useCallback(() => {
    Keyboard.dismiss();
    if (statusRef.current === 'unlocked') {
      // Ochiq qolgan tasdiqlash oynalari endi ishlamaydi (src/security/lockEpoch.js).
      bumpLockEpoch();
      statusRef.current = 'locked';
    }
    setStatus((current) => (current === 'unlocked' ? 'locked' : current));
  }, []);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (nextState) => {
      if (nextState === 'background') {
        // Barmoq izi oynasi ba'zi telefonlarda ilovani qisqa vaqtga "fonga" o'tkazadi — buni hisobga olmaymiz.
        if (statusRef.current !== 'unlocked' || biometricPromptRef.current) return;
        if (autoLockRef.current === 0) {
          // "Darhol": fonga o'tishi bilanoq qulflaymiz, qaytganda yozuvlar bir lahza ham ko'rinmaydi.
          lock();
          return;
        }
        // Vaqtni ikki xil soat bilan eslab qolamiz: oddiy va monoton (telefon soatini surib aldab bo'lmaydi).
        backgroundAtRef.current = { wall: Date.now(), mono: monotonicNow() };
        return;
      }

      if (nextState === 'active') {
        const leftAt = backgroundAtRef.current;
        backgroundAtRef.current = null;
        if (leftAt === null || statusRef.current !== 'unlocked' || biometricPromptRef.current) return;
        const limit = autoLockRef.current * 1000;
        const wallElapsed = Date.now() - leftAt.wall;
        const monoElapsed = monotonicNow() - leftAt.mono;
        // Soat orqaga surilgan bo'lsa (wallElapsed < 0) ham qulflaymiz.
        if (wallElapsed < 0 || wallElapsed >= limit || monoElapsed >= limit) {
          lock();
        }
      }
    });
    return () => subscription.remove();
  }, [lock]);

  const markUnlocked = useCallback(() => {
    setStatus('unlocked');
    setHasUnlockedOnce(true);
  }, []);

  // Natija: { ok: true } yoki { ok: false, attemptsLeft, lockedUntil }
  const unlockWithPin = useCallback(
    async (pin) => {
      const result = await verifyPinWithLockout(pin);
      if (result.ok) markUnlocked();
      return result;
    },
    [markUnlocked]
  );

  const unlockWithBiometric = useCallback(async () => {
    const attempts = await getAttemptState();
    if (attempts.lockedUntil > Date.now()) return false;
    const success = await authenticateWithBiometric();
    if (success) {
      await resetAttempts();
      markUnlocked();
    }
    return success;
  }, [markUnlocked]);

  const createPin = useCallback(
    async (pin) => {
      await savePin(pin);
      markUnlocked();
    },
    [markUnlocked]
  );

  // PIN almashtirishda joriy PIN tekshiruvi ham xato urinishlar cheklovi bilan ishlaydi.
  const checkPin = useCallback((pin) => verifyPinWithLockout(pin), []);

  // Joriy PIN to'g'ri bo'lsa, yangisini saqlaydi.
  const changePin = useCallback(async (currentPin, newPin) => {
    if (!(await verifyPin(currentPin))) return false;
    await savePin(newPin);
    return true;
  }, []);

  const setAutoLockSeconds = useCallback(
    async (seconds) => {
      await setSetting(db, SETTING_KEYS.autoLockSeconds, seconds);
      setAutoLockSecondsState(seconds);
    },
    [db]
  );

  // Biometrikani yoqishdan oldin foydalanuvchi uni bir marta tasdiqlashi kerak.
  const setBiometricEnabled = useCallback(
    async (enabled) => {
      if (enabled) {
        biometricPromptRef.current = true;
        let success = false;
        try {
          success = await authenticateWithBiometric('Barmoq izi bilan kirishni yoqish');
        } finally {
          // 'active' hodisasi kelib bo'lishi uchun biroz kutib, keyin bayroqni tushiramiz.
          setTimeout(() => {
            biometricPromptRef.current = false;
          }, 1000);
        }
        if (!success) return false;
      }
      await setSetting(db, SETTING_KEYS.biometricEnabled, enabled ? '1' : '0');
      setBiometricEnabledState(enabled);
      return true;
    },
    [db]
  );

  const setScreenProtection = useCallback(
    async (enabled) => {
      await setSetting(db, SETTING_KEYS.screenProtection, enabled ? '1' : '0');
      setScreenProtectionState(enabled);
    },
    [db]
  );

  // "PIN-kodni unutdim": barcha yozuvlar, sozlamalar va PIN o'chiriladi.
  const resetEverything = useCallback(async () => {
    await deleteAllEntries(db);
    await deleteAllSettings(db);
    await clearPin();
    setAutoLockSecondsState(0);
    setBiometricEnabledState(false);
    setScreenProtectionState(true);
    setHasUnlockedOnce(false);
    setStatus('setup');
  }, [db]);

  const value = useMemo(
    () => ({
      status,
      hasUnlockedOnce,
      autoLockSeconds,
      biometricEnabled,
      biometricAvailable,
      screenProtection,
      lock,
      unlockWithPin,
      unlockWithBiometric,
      createPin,
      checkPin,
      changePin,
      setAutoLockSeconds,
      setBiometricEnabled,
      setScreenProtection,
      resetEverything,
    }),
    [
      status,
      hasUnlockedOnce,
      autoLockSeconds,
      biometricEnabled,
      biometricAvailable,
      screenProtection,
      lock,
      unlockWithPin,
      unlockWithBiometric,
      createPin,
      checkPin,
      changePin,
      setAutoLockSeconds,
      setBiometricEnabled,
      setScreenProtection,
      resetEverything,
    ]
  );

  return <LockContext.Provider value={value}>{children}</LockContext.Provider>;
}

export function useLock() {
  const context = useContext(LockContext);
  if (!context) throw new Error('useLock faqat LockProvider ichida ishlatiladi');
  return context;
}
