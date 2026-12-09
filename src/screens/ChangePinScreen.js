// PIN-kodni o'zgartirish: joriy PIN -> yangi PIN -> yangi PIN'ni tasdiqlash.
// Joriy PIN uchun ham qulf ekranidagi kabi 5 ta urinish cheklovi amal qiladi.

import { useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import PinPad from '../components/PinPad';
import { useLock } from '../context/LockContext';
import { PIN_LENGTH, validateNewPin } from '../utils/validation';
import { showMessage } from '../utils/alert';
import { colors, spacing } from '../theme';

const STEPS = {
  current: 'Joriy PIN-kodni kiriting',
  new: 'Yangi PIN-kodni kiriting',
  confirm: 'Yangi PIN-kodni tasdiqlang',
};

export default function ChangePinScreen({ navigation }) {
  const { status, checkPin, changePin, lock } = useLock();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const compact = height < 760;

  const [step, setStep] = useState('current');
  const [pin, setPin] = useState('');
  const [currentPin, setCurrentPin] = useState('');
  const [newPin, setNewPin] = useState('');
  const [errorText, setErrorText] = useState(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [busy, setBusy] = useState(false);
  // Ref'lar darhol yangilanadi: tez bosilganda raqamlar yo'qolmaydi va ikki marta yuborilmaydi.
  const pinRef = useRef('');
  const busyRef = useRef(false);

  const updatePin = (value) => {
    pinRef.current = value;
    setPin(value);
  };

  const setBusyState = (value) => {
    busyRef.current = value;
    setBusy(value);
  };

  const fail = (text) => {
    setErrorText(text);
    setShakeKey((key) => key + 1);
    updatePin('');
  };

  const submitCurrent = async (value) => {
    setBusyState(true);
    try {
      const result = await checkPin(value);
      if (result.ok) {
        setCurrentPin(value);
        updatePin('');
        setStep('new');
        return;
      }
      if (result.lockedUntil > Date.now()) {
        // Juda ko'p xato: ilovani qulflaymiz, qulf ekrani qolgan vaqtni ko'rsatadi.
        showMessage("Juda ko'p xato urinish", 'Xavfsizlik uchun ilova qulflandi.');
        navigation.goBack();
        lock();
        return;
      }
      fail(`Joriy PIN-kod noto'g'ri. Yana ${result.attemptsLeft} ta urinish qoldi`);
    } catch {
      fail("Tekshirishda xatolik yuz berdi. Qayta urinib ko'ring");
    } finally {
      setBusyState(false);
    }
  };

  const submit = async (value) => {
    if (step === 'current') {
      await submitCurrent(value);
      return;
    }

    if (step === 'new') {
      const error = validateNewPin(value);
      if (error) {
        fail(error);
        return;
      }
      if (value === currentPin) {
        fail('Yangi PIN-kod eskisidan farq qilishi kerak');
        return;
      }
      setNewPin(value);
      updatePin('');
      setStep('confirm');
      return;
    }

    if (value !== newPin) {
      setNewPin('');
      setStep('new');
      fail('PIN-kodlar mos kelmadi. Yangi PIN-kodni qaytadan kiriting');
      return;
    }

    setBusyState(true);
    try {
      const ok = await changePin(currentPin, value);
      if (!ok) {
        setStep('current');
        fail("Joriy PIN-kod noto'g'ri");
        return;
      }
      showMessage('Tayyor', "PIN-kod muvaffaqiyatli o'zgartirildi");
      navigation.goBack();
    } catch {
      fail("PIN-kodni saqlab bo'lmadi");
    } finally {
      setBusyState(false);
    }
  };

  const handleDigit = (digit) => {
    if (busyRef.current || pinRef.current.length >= PIN_LENGTH) return;
    const next = pinRef.current + digit;
    updatePin(next);
    if (errorText) setErrorText(null);
    if (next.length === PIN_LENGTH) {
      setBusyState(true);
      setTimeout(() => {
        setBusyState(false);
        submit(next);
      }, 150);
    }
  };

  const stepIndex = ['current', 'new', 'confirm'].indexOf(step) + 1;

  return (
    <ScrollView
      style={styles.root}
      contentContainerStyle={[styles.content, { paddingBottom: spacing.xl + insets.bottom }]}
    >
      <Text style={styles.stepText}>{stepIndex}-qadam / 3</Text>
      <Text style={styles.title}>{STEPS[step]}</Text>
      <View style={styles.statusBox}>{errorText ? <Text style={styles.error}>{errorText}</Text> : null}</View>
      <PinPad
        value={pin}
        length={PIN_LENGTH}
        onDigit={handleDigit}
        onDelete={() => {
          if (!busyRef.current) updatePin(pinRef.current.slice(0, -1));
        }}
        disabled={busy}
        shakeKey={shakeKey}
        error={Boolean(errorText)}
        keyboardEnabled={status === 'unlocked'}
        compact={compact}
      />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  stepText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: spacing.sm,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
  },
  statusBox: {
    minHeight: 44,
    justifyContent: 'center',
    marginVertical: spacing.md,
    maxWidth: 320,
  },
  error: {
    color: colors.danger,
    fontSize: 14,
    textAlign: 'center',
  },
});
