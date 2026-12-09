// Barmoq izi / yuz orqali kirish (ixtiyoriy qo'shimcha imkoniyat).
// Asosiy himoya baribir PIN-kod: biometrika ishlamasa, PIN bilan kirish mumkin.

import { Platform } from 'react-native';
import * as LocalAuthentication from 'expo-local-authentication';

export async function isBiometricAvailable() {
  if (Platform.OS === 'web') return false;
  try {
    const [hasHardware, isEnrolled] = await Promise.all([
      LocalAuthentication.hasHardwareAsync(),
      LocalAuthentication.isEnrolledAsync(),
    ]);
    return hasHardware && isEnrolled;
  } catch {
    return false;
  }
}

export async function authenticateWithBiometric(promptMessage = 'Kundalikni ochish') {
  try {
    const result = await LocalAuthentication.authenticateAsync({
      promptMessage,
      cancelLabel: 'Bekor qilish',
      disableDeviceFallback: true,
    });
    return result.success;
  } catch {
    return false;
  }
}
