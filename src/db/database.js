// Lokal SQLite bazasi: jadvallar tuzilishi va versiyalar (migratsiya).
// Baza telefon xotirasida saqlanadi, internet kerak emas.

export const DATABASE_NAME = 'kundalik.db';
const DATABASE_VERSION = 1;

const SCHEMA_V1 = `
  CREATE TABLE IF NOT EXISTS entries (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    entry_date TEXT NOT NULL UNIQUE,
    mood INTEGER NOT NULL CHECK (mood BETWEEN 1 AND 5),
    title TEXT NOT NULL DEFAULT '',
    content TEXT NOT NULL,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY NOT NULL,
    value TEXT NOT NULL
  );
`;

// SQLiteProvider ilova ochilganda shu funksiyani bir marta chaqiradi.
// PRAGMA user_version orqali bazaning qaysi versiyada ekanini bilamiz
// va kerak bo'lsa yangi jadvallarni yaratamiz.
export async function initDatabase(db) {
  await db.execAsync('PRAGMA journal_mode = WAL;');

  const row = await db.getFirstAsync('PRAGMA user_version');
  const currentVersion = row?.user_version ?? 0;

  if (currentVersion >= DATABASE_VERSION) {
    return;
  }

  if (currentVersion < 1) {
    await db.withTransactionAsync(async () => {
      await db.execAsync(SCHEMA_V1);
    });
  }

  await db.execAsync(`PRAGMA user_version = ${DATABASE_VERSION}`);
}
