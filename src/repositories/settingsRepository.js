// Ilova sozlamalari (kalit — qiymat) SQLite'dagi settings jadvalida saqlanadi.
// PIN-kod bu yerda EMAS, u xavfsiz omborda (src/security/pin.js) saqlanadi.

export const SETTING_KEYS = {
  autoLockSeconds: 'auto_lock_seconds',
  biometricEnabled: 'biometric_enabled',
  screenProtection: 'screen_protection',
};

export async function getSetting(db, key, fallback = null) {
  const row = await db.getFirstAsync('SELECT value FROM settings WHERE key = ?', [key]);
  return row ? row.value : fallback;
}

export async function setSetting(db, key, value) {
  await db.runAsync(
    `INSERT INTO settings (key, value) VALUES (?, ?)
     ON CONFLICT(key) DO UPDATE SET value = excluded.value`,
    [key, String(value)]
  );
}

export async function deleteAllSettings(db) {
  await db.runAsync('DELETE FROM settings');
}
