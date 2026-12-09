// Statistik hisob-kitoblar. Barcha funksiyalar "toza" (sof): faqat kirishga bog'liq,
// bazaga murojaat qilmaydi. Shuning uchun ularni alohida tekshirish oson.

import { MOODS } from '../constants/moods';
import { addDays, diffDays } from './date';

// Ketma-ket yozilgan kunlar (streak).
// current — bugun (yoki bugun hali yozilmagan bo'lsa, kechadan) orqaga qarab uzluksiz kunlar soni.
// longest — butun tarixdagi eng uzun uzluksiz ketma-ketlik.
export function computeStreaks(dateKeys, today) {
  const unique = Array.from(new Set(dateKeys)).sort();
  if (unique.length === 0) return { current: 0, longest: 0 };

  let longest = 1;
  let run = 1;
  for (let i = 1; i < unique.length; i += 1) {
    run = diffDays(unique[i - 1], unique[i]) === 1 ? run + 1 : 1;
    if (run > longest) longest = run;
  }

  const set = new Set(unique);
  let cursor = set.has(today) ? today : addDays(today, -1);
  let current = 0;
  while (set.has(cursor)) {
    current += 1;
    cursor = addDays(cursor, -1);
  }

  return { current, longest };
}

// Har bir kayfiyat necha marta uchragani: { 5: 3, 4: 1, 3: 0, 2: 0, 1: 2 }
export function moodCounts(entries) {
  const counts = {};
  MOODS.forEach((mood) => {
    counts[mood.value] = 0;
  });
  entries.forEach((entry) => {
    if (counts[entry.mood] !== undefined) counts[entry.mood] += 1;
  });
  return counts;
}

export function averageMood(entries) {
  if (entries.length === 0) return null;
  const sum = entries.reduce((total, entry) => total + entry.mood, 0);
  return sum / entries.length;
}

// Eng ko'p uchragan kayfiyat. Teng bo'lsa — yaxshirog'i.
export function mostFrequentMood(entries) {
  if (entries.length === 0) return null;
  const counts = moodCounts(entries);
  let best = null;
  MOODS.forEach((mood) => {
    if (best === null || counts[mood.value] > counts[best]) best = mood.value;
  });
  return counts[best] > 0 ? best : null;
}
