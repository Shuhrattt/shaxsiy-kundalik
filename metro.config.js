// Metro sozlamalari.
// Brauzerda (web) sinash uchun expo-sqlite WebAssembly faylini (.wasm) yuklashi
// va SharedArrayBuffer ishlashi uchun maxsus HTTP sarlavhalar kerak bo'ladi.
// Telefonda (Android/iOS) bu sozlamalar hech narsaga ta'sir qilmaydi.
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

config.resolver.assetExts.push('wasm');

config.server.enhanceMiddleware = (middleware) => (req, res, next) => {
  res.setHeader('Cross-Origin-Embedder-Policy', 'credentialless');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  middleware(req, res, next);
};

module.exports = config;
