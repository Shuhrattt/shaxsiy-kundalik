// Qulflanishlar hisoblagichi.
// Ilova har safar qulflanganda son bittaga oshadi. Tasdiqlash oynasi (masalan, "O'chirish")
// ochiq qolib, ilova shu orada qulflansa, oyna eski songa ega bo'ladi va uning tugmasi
// hech narsa qilmaydi. Shunday qilib PIN-kodsiz ma'lumot o'chirib bo'lmaydi.

let epoch = 0;

export function getLockEpoch() {
  return epoch;
}

export function bumpLockEpoch() {
  epoch += 1;
}
