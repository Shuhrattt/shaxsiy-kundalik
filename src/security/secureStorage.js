// Xavfsiz ombor.
// Android'da ma'lumot Android Keystore yordamida shifrlanadi, iOS'da Keychain'da saqlanadi.
// Brauzerda (faqat kompyuterda sinash uchun) SecureStore ishlamaydi, shuning uchun localStorage ishlatiladi.

import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const isWeb = Platform.OS === 'web';

export async function getSecureItem(key) {
  if (isWeb) return window.localStorage.getItem(key);
  return SecureStore.getItemAsync(key);
}

export async function setSecureItem(key, value) {
  if (isWeb) {
    window.localStorage.setItem(key, value);
    return;
  }
  await SecureStore.setItemAsync(key, value);
}

export async function deleteSecureItem(key) {
  if (isWeb) {
    window.localStorage.removeItem(key);
    return;
  }
  await SecureStore.deleteItemAsync(key);
}
