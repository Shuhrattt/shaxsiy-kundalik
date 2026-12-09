// Kayfiyat darajalari: 5 — eng yaxshi, 1 — eng yomon.
// Bazada faqat raqam (1–5) saqlanadi, emoji va rang shu jadvaldan olinadi.

export const MOODS = [
  { value: 5, emoji: '😄', label: 'Ajoyib', color: '#22A35A' },
  { value: 4, emoji: '🙂', label: 'Yaxshi', color: '#7CB518' },
  { value: 3, emoji: '😐', label: "O'rtacha", color: '#D99A16' },
  { value: 2, emoji: '😔', label: 'Yomon', color: '#EA7A28' },
  { value: 1, emoji: '😢', label: 'Juda yomon', color: '#E0445A' },
];

const MOOD_BY_VALUE = MOODS.reduce((map, mood) => {
  map[mood.value] = mood;
  return map;
}, {});

export const MIN_MOOD = 1;
export const MAX_MOOD = 5;

export function getMood(value) {
  return MOOD_BY_VALUE[value] ?? null;
}

// Rangning shaffof (fon uchun) varianti: '#22A35A' -> 'rgba(34,163,90,0.14)'.
export function softColor(hex, alpha = 0.14) {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
