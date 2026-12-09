// Sozlamalar: PIN-kod, barmoq izi, avtomatik bloklash, ma'lumotlarni o'chirish.

import { useState } from 'react';
import { Platform, StyleSheet, Switch, Text, View } from 'react-native';
import { useSQLiteContext } from 'expo-sqlite';
import Screen from '../components/Screen';
import Card from '../components/Card';
import SettingRow from '../components/SettingRow';
import SegmentedControl from '../components/SegmentedControl';
import { AUTO_LOCK_OPTIONS, useLock } from '../context/LockContext';
import { countEntries, deleteAllEntries } from '../repositories/entryRepository';
import { insertDemoEntries } from '../db/demoData';
import { confirmAction, showMessage } from '../utils/alert';
import { colors, spacing } from '../theme';
import appConfig from '../../app.json';

export default function SettingsScreen({ navigation }) {
  const db = useSQLiteContext();
  const {
    lock,
    autoLockSeconds,
    setAutoLockSeconds,
    biometricAvailable,
    biometricEnabled,
    setBiometricEnabled,
    screenProtection,
    setScreenProtection,
  } = useLock();
  const [biometricBusy, setBiometricBusy] = useState(false);

  const toggleBiometric = async (enabled) => {
    setBiometricBusy(true);
    try {
      const ok = await setBiometricEnabled(enabled);
      if (!ok) showMessage('Bekor qilindi', "Barmoq izi tasdiqlanmadi, sozlama o'zgarmadi.");
    } catch {
      showMessage('Xatolik', "Sozlamani saqlab bo'lmadi");
    } finally {
      setBiometricBusy(false);
    }
  };

  const changeAutoLock = (seconds) => {
    setAutoLockSeconds(seconds).catch(() => showMessage('Xatolik', "Sozlamani saqlab bo'lmadi"));
  };

  const deleteAll = async () => {
    const total = await countEntries(db);
    if (total === 0) {
      showMessage("Yozuvlar yo'q", "O'chiriladigan yozuvlar mavjud emas.");
      return;
    }
    confirmAction({
      title: "Barcha yozuvlarni o'chirish",
      message: `${total} ta yozuv butunlay o'chiriladi. Bu amalni ortga qaytarib bo'lmaydi. Davom etasizmi?`,
      confirmText: "O'chirish",
      destructive: true,
      onConfirm: async () => {
        try {
          await deleteAllEntries(db);
          showMessage("O'chirildi", "Barcha yozuvlar o'chirildi.");
        } catch {
          showMessage('Xatolik', "Yozuvlarni o'chirib bo'lmadi");
        }
      },
    });
  };

  const addDemo = async () => {
    try {
      const inserted = await insertDemoEntries(db);
      showMessage('Tayyor', `${inserted} ta namuna yozuv qo'shildi.`);
    } catch {
      showMessage('Xatolik', "Namuna yozuvlarni qo'shib bo'lmadi");
    }
  };

  return (
    <Screen>
      <Text style={styles.groupTitle}>Xavfsizlik</Text>
      <Card style={styles.card}>
        <SettingRow
          icon="keypad"
          title="PIN-kodni o'zgartirish"
          subtitle="4 xonali kirish kodi"
          onPress={() => navigation.navigate('ChangePin')}
        />
        {biometricAvailable ? (
          <SettingRow
            icon="finger-print"
            title="Barmoq izi bilan kirish"
            subtitle="PIN-kod o'rniga biometrika"
            right={
              <Switch
                value={biometricEnabled}
                onValueChange={toggleBiometric}
                disabled={biometricBusy}
                trackColor={{ true: colors.primary, false: colors.border }}
              />
            }
          />
        ) : null}
        {Platform.OS !== 'web' ? (
          <SettingRow
            icon="eye-off"
            title="Ekranni yashirish"
            subtitle="So'nggi ilovalar ro'yxatida va skrinshotlarda yozuvlar ko'rinmaydi"
            right={
              <Switch
                value={screenProtection}
                onValueChange={(enabled) =>
                  setScreenProtection(enabled).catch(() => showMessage('Xatolik', "Sozlamani saqlab bo'lmadi"))
                }
                trackColor={{ true: colors.primary, false: colors.border }}
              />
            }
          />
        ) : null}
        <SettingRow icon="lock-closed" title="Hozir bloklash" subtitle="Ilovani darhol qulflash" onPress={lock} />
        <View style={styles.autoLock}>
          <SettingRow icon="timer" title="Avtomatik bloklash" subtitle="Ilova fonga o'tgandan keyin" />
          <View style={styles.segmented}>
            <SegmentedControl options={AUTO_LOCK_OPTIONS} value={autoLockSeconds} onChange={changeAutoLock} />
          </View>
        </View>
      </Card>

      <Text style={styles.groupTitle}>Ma'lumotlar</Text>
      <Card style={styles.card}>
        <SettingRow
          icon="trash"
          title="Barcha yozuvlarni o'chirish"
          subtitle="Kundalikni butunlay tozalash"
          onPress={deleteAll}
          danger
        />
        {__DEV__ ? (
          <SettingRow
            icon="sparkles"
            title="Namuna yozuvlar qo'shish"
            subtitle="Faqat sinash uchun (tayyor APK'da ko'rinmaydi)"
            onPress={addDemo}
          />
        ) : null}
      </Card>

      <Text style={styles.groupTitle}>Ilova haqida</Text>
      <Card style={styles.card}>
        <SettingRow icon="information-circle" title={appConfig.expo.name} subtitle={`Versiya ${appConfig.expo.version}`} />
        <SettingRow
          icon="cloud-offline"
          title="To'liq oflayn"
          subtitle="Barcha yozuvlar faqat shu qurilmada saqlanadi, internetga yuborilmaydi"
        />
        <SettingRow icon="person" title="Muallif" subtitle="Abdurashidov Shuhrat, 022-23 guruh" />
      </Card>
    </Screen>
  );
}

const styles = StyleSheet.create({
  groupTitle: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.muted,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: -spacing.sm,
    marginLeft: spacing.xs,
  },
  card: {
    paddingVertical: spacing.xs,
    paddingHorizontal: spacing.xs,
  },
  autoLock: {
    paddingBottom: spacing.md,
  },
  segmented: {
    paddingHorizontal: spacing.md,
  },
});
