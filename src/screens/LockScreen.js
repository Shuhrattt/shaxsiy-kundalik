// Qulf ekrani. Ikki rejimda ishlaydi:
//  1) setup  — birinchi ishga tushirishda PIN-kod yaratish (kiritish + tasdiqlash);
//  2) locked — har safar ilovaga kirishda PIN-kod (yoki barmoq izi) so'rash.

import { useCallback, useEffect, useRef, useState } from 'react';
import { BackHandler, Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import PinPad from '../components/PinPad';
import { useLock } from '../context/LockContext';
import { getAttemptState } from '../security/pin';
import { PIN_LENGTH, validateNewPin } from '../utils/validation';
import { confirmAction } from '../utils/alert';
import { colors, spacing } from '../theme';

const TEXTS = {
  create: { title: "PIN-kod o'rnating", subtitle: "Kundaligingizni himoyalash uchun 4 xonali PIN-kod o'ylab toping" },
  confirm: { title: 'PIN-kodni tasdiqlang', subtitle: 'Xuddi shu PIN-kodni yana bir marta kiriting' },
  enter: { title: 'Shaxsiy kundalik', subtitle: 'Davom etish uchun PIN-kodni kiriting' },
};

export default function LockScreen() {
  const { status, unlockWithPin, unlockWithBiometric, createPin, biometricEnabled, resetEverything } = useLock();
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  // Kichik ekranli telefonlarda (masalan, 360x640) hamma narsa sig'ishi uchun ixcham ko'rinish.
  const compact = height - insets.top - insets.bottom < 720;
  const isSetup = status === 'setup';

  const [step, setStep] = useState(isSetup ? 'create' : 'enter');
  const [pin, setPin] = useState('');
  const [firstPin, setFirstPin] = useState('');
  const [errorText, setErrorText] = useState(null);
  const [shakeKey, setShakeKey] = useState(0);
  const [busy, setBusy] = useState(false);
  const [lockedUntil, setLockedUntil] = useState(0);
  const [now, setNow] = useState(Date.now());
  const busyRef = useRef(false);
  // Kiritilgan raqamlar ref'da ham saqlanadi: tez-tez bosilganda ham hech bir raqam yo'qolmaydi
  // (state yangilanishi keyingi renderda ko'rinadi, ref esa darhol).
  const pinRef = useRef('');

  const updatePin = (value) => {
    pinRef.current = value;
    setPin(value);
  };

  const isLockedOut = lockedUntil > now;
  const secondsLeft = Math.ceil((lockedUntil - now) / 1000);

  // Holat o'zgarganda (masalan, qayta qulflanganda) ekranni boshlang'ich holatga qaytaramiz.
  useEffect(() => {
    setStep(status === 'setup' ? 'create' : 'enter');
    updatePin('');
    setFirstPin('');
    setErrorText(null);
    // "PIN-kodni unutdim" dan keyin eski blok yangi PIN o'rnatishga xalaqit bermasligi kerak.
    // 'locked' holatida haqiqiy blok quyidagi effektda ombordan qayta o'qiladi.
    setLockedUntil(0);
    setNow(Date.now());
  }, [status]);

  // Avvalgi xato urinishlar tufayli blok bo'lsa (ilova qayta ochilgan bo'lsa ham), uni ko'rsatamiz.
  useEffect(() => {
    if (status !== 'locked') return;
    getAttemptState()
      .then((state) => {
        setLockedUntil(state.lockedUntil);
        setNow(Date.now());
      })
      .catch(() => {});
  }, [status]);

  // Blok vaqtida har soniyada qolgan vaqtni yangilaymiz.
  useEffect(() => {
    if (!isLockedOut) return undefined;
    const timer = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, [isLockedOut]);

  // Blok tugaganda xato xabarini tozalaymiz.
  useEffect(() => {
    if (lockedUntil > 0 && !isLockedOut) setErrorText(null);
  }, [isLockedOut, lockedUntil]);

  const tryBiometric = useCallback(async () => {
    if (busyRef.current) return;
    busyRef.current = true;
    try {
      await unlockWithBiometric();
    } finally {
      busyRef.current = false;
    }
  }, [unlockWithBiometric]);

  // Qulflanganda biometrika yoqilgan bo'lsa, darhol barmoq izini so'raymiz.
  useEffect(() => {
    if (status === 'locked' && biometricEnabled) {
      getAttemptState()
        .then((state) => {
          if (state.lockedUntil <= Date.now()) tryBiometric();
        })
        .catch(() => {});
    }
  }, [status, biometricEnabled, tryBiometric]);

  // Android "Orqaga" tugmasi qulf ekranini chetlab o'tmasligi kerak.
  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (step === 'confirm') {
        setStep('create');
        updatePin('');
        setFirstPin('');
        return true;
      }
      BackHandler.exitApp();
      return true;
    });
    return () => subscription.remove();
  }, [step]);

  const fail = (text) => {
    setErrorText(text);
    setShakeKey((key) => key + 1);
    updatePin('');
  };

  const submit = async (value) => {
    if (step === 'create') {
      const error = validateNewPin(value);
      if (error) {
        fail(error);
        return;
      }
      setFirstPin(value);
      updatePin('');
      setStep('confirm');
      return;
    }

    if (step === 'confirm') {
      if (value !== firstPin) {
        setStep('create');
        setFirstPin('');
        fail('PIN-kodlar mos kelmadi. Qaytadan boshlang');
        return;
      }
      setBusy(true);
      busyRef.current = true;
      try {
        await createPin(value);
      } catch {
        fail("PIN-kodni saqlab bo'lmadi. Qayta urinib ko'ring");
      } finally {
        busyRef.current = false;
        setBusy(false);
      }
      return;
    }

    setBusy(true);
    busyRef.current = true;
    try {
      const result = await unlockWithPin(value);
      if (result.ok) return;
      if (result.lockedUntil > Date.now()) {
        setLockedUntil(result.lockedUntil);
        setNow(Date.now());
        fail("Juda ko'p xato urinish");
      } else {
        fail(`Noto'g'ri PIN-kod. Yana ${result.attemptsLeft} ta urinish qoldi`);
      }
    } catch {
      fail("Tekshirishda xatolik yuz berdi. Qayta urinib ko'ring");
    } finally {
      busyRef.current = false;
      setBusy(false);
    }
  };

  const handleDigit = (digit) => {
    if (busyRef.current || isLockedOut || pinRef.current.length >= PIN_LENGTH) return;
    const next = pinRef.current + digit;
    updatePin(next);
    if (errorText) setErrorText(null);
    if (next.length === PIN_LENGTH) {
      // Oxirgi nuqta to'lganini ko'rish uchun qisqa pauza.
      busyRef.current = true;
      setTimeout(() => {
        busyRef.current = false;
        submit(next);
      }, 150);
    }
  };

  const handleDelete = () => {
    if (busyRef.current) return;
    updatePin(pinRef.current.slice(0, -1));
  };

  const handleForgot = () => {
    confirmAction({
      title: 'PIN-kodni tiklash',
      message:
        "Xavfsizlik uchun PIN-kodni tiklashda barcha yozuvlar o'chiriladi va bu amalni ortga qaytarib bo'lmaydi. Davom etasizmi?",
      confirmText: "O'chirish va tiklash",
      destructive: true,
      onConfirm: () => {
        resetEverything().catch(() => fail("Tiklashda xatolik yuz berdi"));
      },
    });
  };

  const text = TEXTS[step];
  const statusLine = isLockedOut ? `Juda ko'p xato urinish. ${secondsLeft} soniyadan keyin qayta urinib ko'ring` : errorText;

  return (
    <View style={[StyleSheet.absoluteFill, styles.root, { paddingTop: insets.top, paddingBottom: insets.bottom }]}>
      <ScrollView contentContainerStyle={[styles.content, compact && styles.contentCompact]} keyboardShouldPersistTaps="handled" bounces={false}>
        {compact ? null : (
          <View style={styles.iconCircle}>
            <Ionicons name={step === 'enter' ? 'lock-closed' : 'shield-checkmark'} size={34} color={colors.primary} />
          </View>
        )}
        <Text style={styles.title}>{text.title}</Text>
        <Text style={styles.subtitle}>{text.subtitle}</Text>

        <View style={[styles.statusBox, compact && styles.statusBoxCompact]}>
          {statusLine ? (
            <Text style={styles.error} accessibilityLiveRegion="polite">
              {statusLine}
            </Text>
          ) : null}
        </View>

        <PinPad
          value={pin}
          length={PIN_LENGTH}
          onDigit={handleDigit}
          onDelete={handleDelete}
          disabled={busy || isLockedOut}
          shakeKey={shakeKey}
          error={Boolean(statusLine)}
          compact={compact}
          leftAction={
            step === 'enter' && biometricEnabled
              ? { icon: 'finger-print', label: 'Barmoq izi bilan kirish', onPress: tryBiometric }
              : null
          }
        />

        <View style={[styles.footer, compact && styles.footerCompact]}>
          {step === 'enter' ? (
            <Pressable onPress={handleForgot} hitSlop={8} accessibilityRole="button">
              <Text style={styles.link}>PIN-kodni unutdingizmi?</Text>
            </Pressable>
          ) : null}
          {step === 'confirm' ? (
            <Pressable
              onPress={() => {
                setStep('create');
                updatePin('');
                setFirstPin('');
              }}
              hitSlop={8}
              accessibilityRole="button"
            >
              <Text style={styles.link}>Orqaga</Text>
            </Pressable>
          ) : null}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    backgroundColor: colors.bg,
    zIndex: 10,
  },
  content: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  contentCompact: {
    padding: spacing.lg,
  },
  statusBoxCompact: {
    minHeight: 40,
    marginVertical: spacing.xs,
  },
  footerCompact: {
    marginTop: spacing.md,
  },
  iconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.lg,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
    textAlign: 'center',
  },
  subtitle: {
    marginTop: spacing.sm,
    fontSize: 15,
    lineHeight: 21,
    color: colors.muted,
    textAlign: 'center',
    maxWidth: 300,
  },
  statusBox: {
    minHeight: 48,
    justifyContent: 'center',
    marginVertical: spacing.sm,
    maxWidth: 320,
  },
  error: {
    color: colors.danger,
    fontSize: 14,
    textAlign: 'center',
  },
  footer: {
    minHeight: 40,
    marginTop: spacing.xl,
    justifyContent: 'center',
  },
  link: {
    color: colors.primary,
    fontSize: 15,
    fontWeight: '600',
  },
});
