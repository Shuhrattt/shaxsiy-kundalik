// Foydalanuvchi kiritgan ma'lumotlarni tekshirish.
// Funksiyalar xatolar obyektini qaytaradi: bo'sh obyekt — hammasi to'g'ri.

import { MAX_MOOD, MIN_MOOD } from '../constants/moods';
import { isValidDateKey } from './date';

export const TITLE_MAX_LENGTH = 80;
export const CONTENT_MAX_LENGTH = 5000;
export const PIN_LENGTH = 4;

// originalDate — tahrirlashda yozuvning avvalgi sanasi. Sana o'zgarmagan bo'lsa, "kelajak" tekshiruvi
// qilinmaydi (masalan, yozuv boshqa vaqt mintaqasida yaratilgan bo'lsa ham uni tahrirlash mumkin bo'lsin).
export function validateEntry({ date, mood, title, content }, today, originalDate = null) {
  const errors = {};

  if (!isValidDateKey(date)) {
    errors.date = "Sana noto'g'ri";
  } else if (date > today && date !== originalDate) {
    errors.date = "Kelajakdagi sana uchun yozib bo'lmaydi";
  }

  if (!Number.isInteger(mood) || mood < MIN_MOOD || mood > MAX_MOOD) {
    errors.mood = 'Kayfiyatingizni tanlang';
  }

  const cleanTitle = (title ?? '').trim();
  if (cleanTitle.length > TITLE_MAX_LENGTH) {
    errors.title = `Sarlavha ${TITLE_MAX_LENGTH} belgidan oshmasligi kerak`;
  }

  const cleanContent = (content ?? '').trim();
  if (cleanContent.length === 0) {
    errors.content = "Yozuv matni bo'sh bo'lmasligi kerak";
  } else if (cleanContent.length > CONTENT_MAX_LENGTH) {
    errors.content = `Matn ${CONTENT_MAX_LENGTH} belgidan oshmasligi kerak`;
  }

  return errors;
}

export function hasErrors(errors) {
  return Object.keys(errors).length > 0;
}

// PIN-kod: aniq 4 ta raqam, juda oddiy kombinatsiyalar (1111, 1234, 4321) qabul qilinmaydi.
export function validateNewPin(pin) {
  if (typeof pin !== 'string' || !new RegExp(`^\\d{${PIN_LENGTH}}$`).test(pin)) {
    return `PIN-kod ${PIN_LENGTH} ta raqamdan iborat bo'lishi kerak`;
  }

  const digits = pin.split('').map(Number);
  if (digits.every((digit) => digit === digits[0])) {
    return "Bir xil raqamlardan iborat PIN-kod juda oddiy";
  }

  const ascending = digits.every((digit, i) => i === 0 || digit === digits[i - 1] + 1);
  const descending = digits.every((digit, i) => i === 0 || digit === digits[i - 1] - 1);
  if (ascending || descending) {
    return "Ketma-ket raqamlardan iborat PIN-kod juda oddiy";
  }

  return null;
}
