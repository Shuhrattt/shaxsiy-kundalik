// PIN-kod bilan ishlash.
// PIN-kodning o'zi hech qayerda saqlanmaydi. Uning o'rniga tasodifiy "tuz" (salt)
// va SHA-256 xeshi saqlanadi. Tekshirishda kiritilgan PIN yana xeshlanadi va solishtiriladi.
// Ketma-ket 5 marta xato kiritilsa, kiritish vaqtincha bloklanadi.

import * as Crypto from 'expo-crypto';
import { deleteSecureItem, getSecureItem, setSecureItem } from './secureStorage';

const PIN_HASH_KEY = 'kundalik.pin_hash';
const PIN_SALT_KEY = 'kundalik.pin_salt';
const ATTEMPTS_KEY = 'kundalik.pin_attempts';

export const MAX_ATTEMPTS = 5;
const BASE_LOCKOUT_MS = 30 * 1000;
const MAX_LOCKOUT_MS = 5 * 60 * 1000;

function bytesToHex(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

async function hashPin(pin, salt) {
  return Crypto.digestStringAsync(Crypto.CryptoDigestAlgorithm.SHA256, `${salt}:${pin}`);
}

// Ikki satrni har doim to'liq solishtiradi (birinchi farqda to'xtamaydi).
function safeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function hasPin() {
  const hash = await getSecureItem(PIN_HASH_KEY);
  return Boolean(hash);
}

export async function savePin(pin) {
  const salt = bytesToHex(Crypto.getRandomBytes(16));
  const hash = await hashPin(pin, salt);
  await setSecureItem(PIN_SALT_KEY, salt);
  await setSecureItem(PIN_HASH_KEY, hash);
  await resetAttempts();
}

export async function verifyPin(pin) {
  const [salt, savedHash] = await Promise.all([getSecureItem(PIN_SALT_KEY), getSecureItem(PIN_HASH_KEY)]);
  if (!salt || !savedHash) return false;
  const hash = await hashPin(pin, salt);
  return safeEqual(hash, savedHash);
}

export async function clearPin() {
  monotonicDeadline = null;
  await deleteSecureItem(PIN_HASH_KEY);
  await deleteSecureItem(PIN_SALT_KEY);
  await deleteSecureItem(ATTEMPTS_KEY);
}

// Xato urinishlar holati omborda shunday saqlanadi: { failedCount, lockStartedAt, lockDurationMs }.
// Ilova yopilib qayta ochilsa ham blok saqlanib qoladi.
//
// Telefon soatini oldinga/orqaga surib blokni chetlab o'tmaslik uchun, ilova ishlab turgan paytda
// qolgan vaqt performance.now() bilan hisoblanadi. Bu "monoton" soat va foydalanuvchi uni o'zgartira olmaydi.
let monotonicDeadline = null; // { startedAt, deadline }

function now() {
  return Date.now();
}

function monotonicNow() {
  return globalThis.performance?.now ? globalThis.performance.now() : Date.now();
}

async function readStored() {
  const raw = await getSecureItem(ATTEMPTS_KEY);
  if (!raw) return { failedCount: 0, lockStartedAt: 0, lockDurationMs: 0 };
  try {
    const parsed = JSON.parse(raw);
    return {
      failedCount: Number(parsed.failedCount) || 0,
      lockStartedAt: Number(parsed.lockStartedAt) || 0,
      lockDurationMs: Number(parsed.lockDurationMs) || 0,
    };
  } catch {
    return { failedCount: 0, lockStartedAt: 0, lockDurationMs: 0 };
  }
}

// Blok qachon tugashini hisoblaydi (Date.now() shkalasida, ekranda ko'rsatish uchun). 0 — blok yo'q.
function computeLockedUntil(stored) {
  if (!stored.lockStartedAt || !stored.lockDurationMs) return 0;

  // Shu blok ilova ishlab turganda boshlangan bo'lsa — monoton soatga ishonamiz.
  if (monotonicDeadline && monotonicDeadline.startedAt === stored.lockStartedAt) {
    const remaining = monotonicDeadline.deadline - monotonicNow();
    return remaining > 0 ? now() + remaining : 0;
  }

  // Ilova qayta ochilgan. Soat orqaga surilgan bo'lsa, blokni boshidan hisoblaymiz.
  const remaining =
    now() < stored.lockStartedAt ? stored.lockDurationMs : stored.lockStartedAt + stored.lockDurationMs - now();
  if (remaining <= 0) return 0;
  monotonicDeadline = { startedAt: stored.lockStartedAt, deadline: monotonicNow() + remaining };
  return now() + remaining;
}

// Natija: { failedCount, lockedUntil } (lockedUntil — millisekund yoki 0).
export async function getAttemptState() {
  const stored = await readStored();
  return { failedCount: stored.failedCount, lockedUntil: computeLockedUntil(stored) };
}

export async function registerFailedAttempt() {
  const stored = await readStored();
  const next = { ...stored, failedCount: stored.failedCount + 1 };

  // Har 5-xatodan keyin blok: 30 s, 60 s, 120 s ... (eng ko'pi 5 daqiqa).
  if (next.failedCount % MAX_ATTEMPTS === 0) {
    const round = next.failedCount / MAX_ATTEMPTS;
    next.lockDurationMs = Math.min(BASE_LOCKOUT_MS * 2 ** (round - 1), MAX_LOCKOUT_MS);
    next.lockStartedAt = now();
    monotonicDeadline = { startedAt: next.lockStartedAt, deadline: monotonicNow() + next.lockDurationMs };
  }

  await setSecureItem(ATTEMPTS_KEY, JSON.stringify(next));
  return { failedCount: next.failedCount, lockedUntil: computeLockedUntil(next) };
}

export async function resetAttempts() {
  monotonicDeadline = null;
  await deleteSecureItem(ATTEMPTS_KEY);
}

// PIN-kodni tekshirish + xato urinishlar cheklovi (qulf ekrani va PIN almashtirish uchun umumiy).
// Natija: { ok: true } yoki { ok: false, attemptsLeft, lockedUntil }
export async function verifyPinWithLockout(pin) {
  const attempts = await getAttemptState();
  if (attempts.lockedUntil > now()) {
    return { ok: false, attemptsLeft: 0, lockedUntil: attempts.lockedUntil };
  }

  if (await verifyPin(pin)) {
    await resetAttempts();
    return { ok: true };
  }

  const next = await registerFailedAttempt();
  const lockedOut = next.lockedUntil > now();
  return {
    ok: false,
    attemptsLeft: lockedOut ? 0 : MAX_ATTEMPTS - (next.failedCount % MAX_ATTEMPTS),
    lockedUntil: next.lockedUntil,
  };
}
