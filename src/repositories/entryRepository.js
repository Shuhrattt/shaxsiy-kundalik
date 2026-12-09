// Kundalik yozuvlari bilan ishlovchi barcha SQL so'rovlar shu faylda.
// Ekranlar bazaga to'g'ridan-to'g'ri murojaat qilmaydi, faqat shu funksiyalarni chaqiradi.

const COLUMNS = `
  id,
  entry_date AS date,
  mood,
  title,
  content,
  created_at AS createdAt,
  updated_at AS updatedAt
`;

function normalize(entry) {
  return {
    date: entry.date,
    mood: entry.mood,
    title: (entry.title ?? '').trim(),
    content: (entry.content ?? '').trim(),
  };
}

// Bir kunga faqat bitta yozuv bo'lishi mumkin (entry_date UNIQUE).
export function isDuplicateDateError(error) {
  return String(error?.message ?? error).includes('UNIQUE');
}

export async function getEntryById(db, id) {
  return db.getFirstAsync(`SELECT ${COLUMNS} FROM entries WHERE id = ?`, [id]);
}

export async function getEntryByDate(db, date) {
  return db.getFirstAsync(`SELECT ${COLUMNS} FROM entries WHERE entry_date = ?`, [date]);
}

// Yozuvlar ro'yxati: kayfiyat bo'yicha filtr SQL ichida,
// matn bo'yicha qidiruv esa JavaScript'da bajariladi — SQLite'ning LIKE/lower()
// funksiyalari faqat lotin harflarida katta-kichik harfni farqlamaydi,
// toLocaleLowerCase() esa kirill harflari bilan ham to'g'ri ishlaydi.
export async function listEntries(db, { search = '', mood = null, order = 'desc' } = {}) {
  const direction = order === 'asc' ? 'ASC' : 'DESC';
  const rows =
    mood === null
      ? await db.getAllAsync(`SELECT ${COLUMNS} FROM entries ORDER BY entry_date ${direction}`)
      : await db.getAllAsync(`SELECT ${COLUMNS} FROM entries WHERE mood = ? ORDER BY entry_date ${direction}`, [mood]);

  const query = search.trim().toLocaleLowerCase();
  if (!query) return rows;

  return rows.filter(
    (row) => row.title.toLocaleLowerCase().includes(query) || row.content.toLocaleLowerCase().includes(query)
  );
}

// [fromDate, toDate] oralig'idagi yozuvlar (ikkala chegara ham kiradi), sanasi bo'yicha o'sish tartibida.
export async function listEntriesBetween(db, fromDate, toDate) {
  return db.getAllAsync(
    `SELECT ${COLUMNS} FROM entries WHERE entry_date BETWEEN ? AND ? ORDER BY entry_date ASC`,
    [fromDate, toDate]
  );
}

export async function listRecentEntries(db, limit = 5) {
  return db.getAllAsync(`SELECT ${COLUMNS} FROM entries ORDER BY entry_date DESC LIMIT ?`, [limit]);
}

export async function listAllDates(db) {
  const rows = await db.getAllAsync('SELECT entry_date AS date FROM entries ORDER BY entry_date ASC');
  return rows.map((row) => row.date);
}

export async function listAllEntries(db) {
  return db.getAllAsync(`SELECT ${COLUMNS} FROM entries ORDER BY entry_date ASC`);
}

export async function countEntries(db) {
  const row = await db.getFirstAsync('SELECT COUNT(*) AS total FROM entries');
  return row?.total ?? 0;
}

export async function createEntry(db, entry) {
  const data = normalize(entry);
  const now = new Date().toISOString();
  const result = await db.runAsync(
    `INSERT INTO entries (entry_date, mood, title, content, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [data.date, data.mood, data.title, data.content, now, now]
  );
  return result.lastInsertRowId;
}

export async function updateEntry(db, id, entry) {
  const data = normalize(entry);
  const now = new Date().toISOString();
  await db.runAsync(
    `UPDATE entries
     SET entry_date = ?, mood = ?, title = ?, content = ?, updated_at = ?
     WHERE id = ?`,
    [data.date, data.mood, data.title, data.content, now, id]
  );
}

export async function deleteEntry(db, id) {
  await db.runAsync('DELETE FROM entries WHERE id = ?', [id]);
}

export async function deleteAllEntries(db) {
  await db.runAsync('DELETE FROM entries');
}
