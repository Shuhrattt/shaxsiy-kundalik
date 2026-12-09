// Namuna yozuvlar — faqat ishlab chiqish rejimida (__DEV__) sinash va namoyish uchun.
// Tayyor APK'da Sozlamalardagi bu tugma ko'rinmaydi.
// Mavjud yozuvlar o'zgarmaydi: band bo'lgan sanalar o'tkazib yuboriladi (INSERT OR IGNORE).

import { addDays, todayKey } from '../utils/date';

const SAMPLES = [
  { daysAgo: 1, mood: 4, title: 'Kutubxonada samarali kun', content: "Ertalab kutubxonaga borib, ma'lumotlar bazasi fanidan konspekt yozdim. Tushdan keyin guruhdoshlarim bilan loyiha ustida ishladik." },
  { daysAgo: 2, mood: 3, title: '', content: "Oddiy kun bo'ldi. Darslardan keyin uyga qaytib, biroz dam oldim.\nKechqurun kitob o'qidim." },
  { daysAgo: 3, mood: 5, title: "Do'stimning tug'ilgan kuni", content: "Do'stimning tug'ilgan kunini nishonladik. Hammamiz yig'ilib, plov qildik. Juda quvnoq o'tdi!" },
  { daysAgo: 4, mood: 2, title: 'Charchoq', content: "Kecha kech uxlaganim uchun kun bo'yi charchab yurdim. Ertaga ertaroq yotishim kerak." },
  { daysAgo: 5, mood: 4, title: 'Sport zal', content: "Ertalab sport zalga bordim. Mashg'ulotdan keyin o'zimni ancha tetik his qildim." },
  { daysAgo: 7, mood: 3, title: '', content: "Haftalik rejamni tuzib chiqdim. Imtihonlarga tayyorlanish uchun jadval qildim." },
  { daysAgo: 8, mood: 5, title: 'Yaxshi yangilik', content: "Amaliyot joyidan ijobiy javob keldi! Keyingi oydan boshlab ishga chiqaman." },
  { daysAgo: 10, mood: 1, title: "Qiyin kun", content: "Telefonim buzilib qoldi va muhim fayllarim yo'qoldi. Kun juda asabiy o'tdi." },
  { daysAgo: 11, mood: 3, title: '', content: "Yomg'ir yog'di, uydan chiqmadim. Seriallar ko'rdim va choy ichdim." },
  { daysAgo: 13, mood: 4, title: 'Oilaviy kechki ovqat', content: "Butun oila bilan kechki ovqatga yig'ildik. Buvim bolalik xotiralarini so'zlab berdilar." },
  { daysAgo: 15, mood: 2, title: '', content: "Nazorat ishidan kutganimdan past baho oldim. Keyingi safar yaxshiroq tayyorlanaman." },
  { daysAgo: 18, mood: 4, title: 'Yangi kurs', content: "Ingliz tili kursiga yozildim. Birinchi dars juda qiziqarli o'tdi." },
];

export async function insertDemoEntries(db) {
  const today = todayKey();
  const now = new Date().toISOString();
  let inserted = 0;

  await db.withTransactionAsync(async () => {
    for (const sample of SAMPLES) {
      const result = await db.runAsync(
        `INSERT OR IGNORE INTO entries (entry_date, mood, title, content, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [addDays(today, -sample.daysAgo), sample.mood, sample.title, sample.content, now, now]
      );
      inserted += result.changes;
    }
  });

  return inserted;
}
