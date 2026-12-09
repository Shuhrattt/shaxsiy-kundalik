# Shaxsiy kundalik

**Mobil ilovalarni ishlab chiqish** fanidan amaliy ish · 3-mavzu · Abdurashidov Shuhrat, 022-23 guruh

Har kuni o'z fikrlari va kayfiyatini yozib boruvchi shaxsiy kundalik ilovasi. Har bir yozuvda sana, kayfiyat belgisi (emoji), ixtiyoriy sarlavha va matn bo'ladi. Eski yozuvlarni kalendar orqali ko'rish mumkin, ilovaga kirishda esa **PIN-kod** so'raladi. Ilova **to'liq oflayn** ishlaydi: barcha yozuvlar telefonning o'zidagi SQLite bazasida saqlanadi, internet, server yoki Firebase ishlatilmaydi.

## Imkoniyatlar

**Asosiy talablar**

- **Kundalik yozuvlari.** Yozuvni qo'shish, ko'rish, tahrirlash va o'chirish mumkin. Har bir yozuvda sana, kayfiyat (5 ta emoji: 😄 🙂 😐 😔 😢), sarlavha va matn bor.
- **Kalendar.** Oy ko'rinishida yozuv bor kunlarda kayfiyat emojisi va rangi chiqadi. Oylar orasida o'tish mumkin. Kunni bosganda o'sha kungi yozuv ochiladi yoki yangisini qo'shish taklif qilinadi.
- **PIN-kod himoyasi.** Birinchi ochilishda 4 xonali PIN-kod o'rnatiladi va ikki marta kiritib tasdiqlanadi. Keyin har safar ilovaga kirishda PIN so'raladi.
- **Lokal saqlash.** Yozuvlar SQLite bazasida turadi, ilova yopilib qayta ochilganda ham saqlanib qoladi.

**Qo'shimcha imkoniyatlar**

- **Bosh sahifa.** Salomlashish va bugungi sana chiqadi. Bugun hali yozilmagan bo'lsa, kayfiyatni bir bosishda tanlash mumkin. Bundan tashqari ketma-ket kunlar (streak), jami va shu oydagi yozuvlar soni hamda so'nggi yozuvlar ko'rinadi.
- **Yozuvlar ro'yxati.** Yozuvlar oylar bo'yicha guruhlanadi. Sarlavha va matn bo'yicha qidirish (har harf kiritilganda natija chiqadi), kayfiyat bo'yicha filtrlash va saralash tartibini almashtirish mumkin.
- **Statistika.** 7 kun, 30 kun yoki 1 yil uchun kayfiyat o'zgarishi grafigi va kayfiyatlar taqsimoti ko'rsatiladi. O'rtacha kayfiyat, joriy va eng uzun ketma-ketlik ham hisoblanadi.
- **Xavfsizlik sozlamalari:**
  - PIN-kodni o'zgartirish (joriy PIN, yangi PIN, tasdiqlash);
  - barmoq izi bilan kirish (telefonda bo'lsa);
  - avtomatik bloklash (darhol, 1 yoki 5 daqiqadan keyin);
  - "Hozir bloklash" tugmasi;
  - "Ekranni yashirish" (Android): so'nggi ilovalar ro'yxatida ilova oynasi bo'sh ko'rinadi, skrinshot olib bo'lmaydi.
- **Xato urinishlardan himoya.** Ketma-ket 5 marta noto'g'ri PIN kiritilsa, kiritish 30 soniyaga bloklanadi. Har keyingi 5 xatoda blok vaqti 2 barobar oshadi (eng ko'pi 5 daqiqa). Ilova qayta ochilsa ham blok saqlanib qoladi. Xuddi shu cheklov PIN-kodni o'zgartirish ekranida ham ishlaydi. Telefon soatini o'zgartirib blokni chetlab o'tib bo'lmaydi: ilova ishlab turganda vaqt monoton soat (performance.now()) bilan hisoblanadi.
- **PIN-kodni unutganda.** Xavfsizlik uchun barcha yozuvlar o'chiriladi va yangi PIN o'rnatiladi. Bu haqida oldindan ogohlantiriladi.
- **Kiritishni tekshirish:**
  - bo'sh matn, kayfiyat tanlanmagani va kelajakdagi sana qabul qilinmaydi;
  - bir kunga ikkinchi yozuv qo'shib bo'lmaydi, buning o'rniga mavjud yozuvni ochish taklif qilinadi;
  - sarlavha 80 belgidan, matn 5000 belgidan oshmaydi;
  - 1111, 1234 kabi juda oddiy PIN-kodlar rad etiladi.
- **Saqlanmagan o'zgarishlardan himoya.** Tahrirlash ekranidan saqlamasdan chiqishda ogohlantirish chiqadi.
- **Qulflanganda tasdiqlash oynalari ishlamaydi.** Masalan, "O'chirish" oynasi ochiq qolib ilova qulflansa, PIN-kodsiz hech narsa o'chirilmaydi.
- **Moslashuvchan ko'rinish.** Kichik ekranli telefonlarda PIN klaviaturasi ixchamlashadi, klaviatura ochilganda matn maydoni yopilib qolmaydi.

## Texnologiyalar

| Qism | Texnologiya |
| --- | --- |
| Freymvork | React Native 0.88, Expo SDK 58 |
| Til | JavaScript |
| Lokal baza | expo-sqlite (SQLite) |
| PIN-kodni saqlash | expo-secure-store (Android Keystore / iOS Keychain), expo-crypto (SHA-256 + salt) |
| Biometrika | expo-local-authentication |
| Ekran himoyasi | expo-screen-capture (Android FLAG_SECURE) |
| Navigatsiya | React Navigation 7 (bottom tabs + native stack) |
| Grafik | react-native-svg (o'zim yozgan MoodTrendChart komponenti) |
| Ikonkalar | @expo/vector-icons (Ionicons) |

## Loyiha tuzilishi

```
App.js                 kirish nuqtasi: baza, qulf holati, navigatsiya va qulf ekrani
src/
├── db/                baza sxemasi va migratsiya (database.js), namuna yozuvlar (demoData.js)
├── repositories/      barcha SQL so'rovlar (entryRepository.js, settingsRepository.js)
├── security/          PIN-kod xeshi, xato urinishlar hisobi, xavfsiz ombor, barmoq izi
├── context/           LockContext — ilovaning qulf holati va avtomatik bloklash
├── hooks/             ekran ochilganda (va ilova fondan qaytganda) ma'lumot yuklash
├── components/        qayta ishlatiladigan UI elementlar (PinPad, MonthCalendar, EntryCard...)
├── screens/           ilova ekranlari
├── navigation/        tablar va ekranlar o'rtasidagi navigatsiya
├── utils/             sana, validatsiya, statistika va ogohlantirish funksiyalari
├── constants/         kayfiyatlar ro'yxati (emoji, nom, rang)
└── theme/             ranglar, o'lchamlar, shriftlar
```

Kod qatlamlarga bo'lingan:

- ekranlar bazaga to'g'ridan-to'g'ri murojaat qilmaydi, faqat `repositories` orqali ishlaydi;
- hisob-kitoblar `utils` ichida joylashgan va "toza" funksiyalardan iborat;
- UI elementlari `components` ichida, PIN bilan bog'liq hamma narsa esa `security` ichida.

### Ma'lumotlar bazasi

| Jadval | Ustunlar | Vazifasi |
| --- | --- | --- |
| `entries` | `id`, `entry_date` (UNIQUE, `YYYY-MM-DD`), `mood` (1–5, CHECK), `title`, `content`, `created_at`, `updated_at` | kundalik yozuvlari |
| `settings` | `key`, `value` | sozlamalar (avtomatik bloklash vaqti, barmoq izi, ekran himoyasi) |

Baza versiyasi `PRAGMA user_version` orqali kuzatiladi (`src/db/database.js`). Shuning uchun keyinchalik yangi ustun yoki jadval qo'shishda migratsiya yozish oson.

### PIN-kod qanday saqlanadi

PIN-kodning o'zi hech qayerda saqlanmaydi. Uni o'rnatishda quyidagilar bajariladi:

1. Tasodifiy 16 baytlik "tuz" (salt) yaratiladi.
2. `SHA-256(salt + ":" + PIN)` xeshi hisoblanadi.
3. Tuz va xesh `expo-secure-store` ga yoziladi. Android'da bu ma'lumot Android Keystore yordamida shifrlanadi.

Kirishda kiritilgan PIN xuddi shu tuz bilan qayta xeshlanadi va saqlangan xesh bilan solishtiriladi. Android zaxira nusxasi orqali bazani PIN'siz tiklab olmaslik uchun `app.json` da `allowBackup: false` qo'yilgan.

## Ishga tushirish

Kerakli dasturlar: kompyuterda [Node.js](https://nodejs.org) (LTS versiyasi), telefonda Play Market'dan **Expo Go** ilovasi. Telefon va kompyuter bitta Wi-Fi tarmog'ida bo'lishi kerak.

```bash
npm install
npx expo start
```

Terminalda QR kod chiqadi. Uni telefondagi Expo Go ilovasi orqali skanerlang. Android emulyatorda ochish uchun terminalda `a` tugmasini bosing.

> Brauzerda ham sinab ko'rish mumkin (`npx expo start --web`). Lekin bu faqat kompyuterda tez tekshirish uchun: brauzerda PIN-kod xeshi `localStorage` da saqlanadi, barmoq izi esa ishlamaydi.

### APK yaratish

```bash
npm install -g eas-cli
eas login
eas build -p android --profile preview
```

Build tugagach, EAS bergan havoladan APK faylni yuklab olish mumkin.

## Sinovdan o'tkazilgan holatlar

| Holat | Natija |
| --- | --- |
| Birinchi ochilishda PIN o'rnatish, `1111` / `1234` kiritish | "juda oddiy" xabari, qabul qilinmaydi |
| PIN tasdiqlashda boshqa PIN kiritish | "PIN-kodlar mos kelmadi", qaytadan boshlanadi |
| 5 marta noto'g'ri PIN | 30 soniyalik blok, qolgan vaqt ko'rsatiladi, ilova qayta ochilsa ham saqlanadi |
| Ilovani yopib qayta ochish | PIN so'raladi, barcha yozuvlar joyida |
| Ilova fonga o'tib qaytishi ("Darhol" rejimi) | PIN so'raladi, ochiq turgan ekran saqlanib qoladi |
| Matnsiz yoki kayfiyatsiz saqlash | maydon ostida qizil xato xabari |
| Band sanaga yozuv qo'shish yoki o'tkazish | "Bu sana uchun yozuv allaqachon mavjud", mavjud yozuvni ochish taklifi |
| Tahrirlashdan saqlamasdan chiqish | tasdiqlash so'raladi |
| Qidiruvda katta-kichik harf (`PLOV` → "plov") | topiladi |
| PIN-kodni o'zgartirish: eski PIN xato / yangi PIN eskisi bilan bir xil | tegishli xato xabari, qolgan urinishlar soni |
| PIN-kodni o'zgartirishda 5 marta xato | ilova qulflanadi, 30 soniyalik blok |
| Blok vaqtida "PIN-kodni unutdingizmi?" | ma'lumotlar o'chiriladi, yangi PIN darhol o'rnatiladi |
| 360x640 o'lchamli kichik ekran | PIN klaviaturasi to'liq sig'adi |
| Internet o'chirilgan holatda ishlash | to'liq ishlaydi, chunki ilova tarmoqqa umuman murojaat qilmaydi |

## Skrinshotlar

| Qulf ekrani | Bosh sahifa | Kalendar |
| --- | --- | --- |
| ![PIN-kod](screenshots/lock.png) | ![Bosh sahifa](screenshots/home.png) | ![Kalendar](screenshots/calendar.png) |

| Yangi yozuv | Yozuvlar ro'yxati | Statistika |
| --- | --- | --- |
| ![Yozuv](screenshots/editor.png) | ![Yozuvlar](screenshots/entries.png) | ![Statistika](screenshots/stats.png) |

## Commit tarixi

Repozitoriy: **https://github.com/Shuhrattt/shaxsiy-kundalik**

Loyiha qatlamma-qatlam commit qilingan. To'liq tarix: [commitlar ro'yxati](https://github.com/Shuhrattt/shaxsiy-kundalik/commits/main)

| # | Commit |
| --- | --- |
| 1 | Loyiha sozlamalari: Expo SDK 58, bog'liqliklar va ikonkalar |
| 2 | Mavzu, kayfiyatlar ro'yxati va yordamchi funksiyalar (sana, validatsiya, statistika) |
| 3 | SQLite baza (migratsiya) va repository qatlami |
| 4 | PIN-kod xavfsizligi: SHA-256 xesh, xato urinishlar cheklovi, avtomatik bloklash |
| 5 | Qayta ishlatiladigan UI komponentlar (PinPad, MonthCalendar, MoodPicker...) |
| 6 | Ekranlar va navigatsiya: qulf, bosh sahifa, kalendar, yozuvlar, statistika, sozlamalar |
| 7 | README va skrinshotlar |
| 8 | README: GitHub repozitoriy havolasi va commit tarixi |

## AI'dan foydalanish

Topshiriq shartiga ko'ra bu bo'limda AI qayerda ishlatilgani ko'rsatiladi. Loyihani tayyorlashda **Claude** (Anthropic) AI yordamchisidan foydalanildi:

- ilova arxitekturasini (qatlamlar, baza sxemasi) rejalashtirish;
- komponentlar va ekranlar kodini yozish, kodga o'zbekcha izohlar qo'shish;
- PIN-kodni xeshlash va xato urinishlarni cheklash mantig'i;
- kodni xatolarga tekshirish va brauzerda sinovdan o'tkazish.

Kodni o'qib tushunish oson bo'lishi uchun har bir faylning boshida va muhim joylarida o'zbekcha izohlar yozilgan.

## Topshiriq haqida

| | |
| --- | --- |
| **Talaba** | Abdurashidov Shuhrat Shavkat o'g'li |
| **Guruh** | 022-23 |
| **Fakultet** | Kompyuter injiniringi fakulteti, sirtqi bo'lim |
| **Universitet** | Muhammad al-Xorazmiy nomidagi Toshkent axborot texnologiyalari universiteti (TATU) |
| **Fan** | Mobil ilovalarni ishlab chiqish |
| **Ish turi** | Amaliy ish |
| **Mavzu** | 3. Shaxsiy kundalik (jurnal) |
| **O'qituvchi** | Sarvarbek Azimov |
