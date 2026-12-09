// Ogohlantirish oynalari. Telefonda tizimning Alert oynasi,
// brauzerda (web) esa window.alert / window.confirm ishlatiladi.

import { Alert, Platform } from 'react-native';
import { getLockEpoch } from '../security/lockEpoch';

export function showMessage(title, message) {
  if (Platform.OS === 'web') {
    window.alert([title, message].filter(Boolean).join('\n\n'));
    return;
  }
  Alert.alert(title, message);
}

// Tasdiqlash so'rovi: "Bekor qilish" va tasdiqlash tugmasi.
// Oyna ochiq turganda ilova qulflangan bo'lsa, tasdiqlash e'tiborsiz qoldiriladi
// (aks holda PIN-kodsiz yozuvlarni o'chirish mumkin bo'lib qolardi).
export function confirmAction({ title, message, confirmText = 'Ha', destructive = false, onConfirm: confirm, onCancel }) {
  const openedAt = getLockEpoch();
  const onConfirm = () => {
    if (getLockEpoch() === openedAt) confirm?.();
  };

  if (Platform.OS === 'web') {
    const text = [title, message].filter(Boolean).join('\n\n');
    if (window.confirm(text)) {
      onConfirm?.();
    } else {
      onCancel?.();
    }
    return;
  }

  Alert.alert(title, message, [
    { text: 'Bekor qilish', style: 'cancel', onPress: onCancel },
    { text: confirmText, style: destructive ? 'destructive' : 'default', onPress: onConfirm },
  ]);
}
