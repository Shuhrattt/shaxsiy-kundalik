// Sana bilan ishlash uchun yordamchi funksiyalar.
// Bazada sana 'YYYY-MM-DD' ko'rinishidagi matn (dateKey) sifatida saqlanadi:
// bu vaqt mintaqasi muammolarisiz saralash va solishtirishni osonlashtiradi.

export const MONTHS = [
  'yanvar',
  'fevral',
  'mart',
  'aprel',
  'may',
  'iyun',
  'iyul',
  'avgust',
  'sentabr',
  'oktabr',
  'noyabr',
  'dekabr',
];

// Date.getDay() tartibida: 0 — yakshanba.
export const WEEKDAYS = ['Yakshanba', 'Dushanba', 'Seshanba', 'Chorshanba', 'Payshanba', 'Juma', 'Shanba'];

// Kalendar sarlavhasi uchun (hafta dushanbadan boshlanadi).
export const WEEKDAYS_SHORT = ['Du', 'Se', 'Ch', 'Pa', 'Ju', 'Sh', 'Ya'];

const DATE_KEY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const DAY_MS = 24 * 60 * 60 * 1000;

function pad2(value) {
  return String(value).padStart(2, '0');
}

function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function toDateKey(date) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

export function todayKey() {
  return toDateKey(new Date());
}

// '2026-12-09' -> Date (mahalliy vaqt, 00:00). Noto'g'ri sana bo'lsa null.
export function parseDateKey(key) {
  if (typeof key !== 'string') return null;
  const match = DATE_KEY_RE.exec(key);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  // 2026-02-31 kabi mavjud bo'lmagan sanalarni rad etamiz.
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return null;
  }
  return date;
}

export function isValidDateKey(key) {
  return parseDateKey(key) !== null;
}

export function addDays(key, amount) {
  const date = parseDateKey(key);
  date.setDate(date.getDate() + amount);
  return toDateKey(date);
}

// Ikki sana orasidagi kunlar farqi (to - from). Yozgi vaqtga o'tish ta'sir qilmasligi uchun UTC.
export function diffDays(fromKey, toKey) {
  const [fy, fm, fd] = fromKey.split('-').map(Number);
  const [ty, tm, td] = toKey.split('-').map(Number);
  return Math.round((Date.UTC(ty, tm - 1, td) - Date.UTC(fy, fm - 1, fd)) / DAY_MS);
}

// '2026-12-09' -> 'Seshanba, 9-dekabr, 2026'
export function formatLongDate(key) {
  const date = parseDateKey(key);
  if (!date) return '';
  return `${WEEKDAYS[date.getDay()]}, ${date.getDate()}-${MONTHS[date.getMonth()]}, ${date.getFullYear()}`;
}

// '2026-12-09' -> '9-dekabr, 2026'
export function formatDate(key) {
  const date = parseDateKey(key);
  if (!date) return '';
  return `${date.getDate()}-${MONTHS[date.getMonth()]}, ${date.getFullYear()}`;
}

// '2026-12-09' -> 'Seshanba'
export function formatWeekday(key) {
  const date = parseDateKey(key);
  return date ? WEEKDAYS[date.getDay()] : '';
}

// (2026, 11) -> 'Dekabr 2026' (oy indeksi 0 dan boshlanadi)
export function formatMonthYear(year, monthIndex) {
  return `${capitalize(MONTHS[monthIndex])} ${year}`;
}

// ISO vaqt belgisi -> '9-dekabr, 2026, 14:05'
export function formatDateTime(isoString) {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return `${formatDate(toDateKey(date))}, ${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

export function firstDayOfMonthKey(year, monthIndex) {
  return toDateKey(new Date(year, monthIndex, 1));
}

export function lastDayOfMonthKey(year, monthIndex) {
  return toDateKey(new Date(year, monthIndex + 1, 0));
}

// Oy uchun kalendar to'ri: haftalar ro'yxati, har haftada 7 ta katak.
// Oyga tegishli bo'lmagan kataklar null bo'ladi.
export function getMonthGrid(year, monthIndex) {
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  // getDay(): 0 = yakshanba. Dushanbadan boshlash uchun siljitamiz.
  const leading = (new Date(year, monthIndex, 1).getDay() + 6) % 7;

  const cells = [];
  for (let i = 0; i < leading; i += 1) cells.push(null);
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push({ day, key: toDateKey(new Date(year, monthIndex, day)) });
  }
  while (cells.length % 7 !== 0) cells.push(null);

  const weeks = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }
  return weeks;
}

export function greeting(date = new Date()) {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) return 'Xayrli tong';
  if (hour >= 12 && hour < 18) return 'Xayrli kun';
  return 'Xayrli kech';
}
