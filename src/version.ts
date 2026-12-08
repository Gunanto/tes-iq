// Nomor versi aplikasi — SATU sumber kebenaran: field "version" di
// package.json. Vite menyuntikkan nilainya sebagai __APP_VERSION__
// (lihat vite.config.ts), jadi footer dan package.json selalu sama.
// Aturan bump (semantic versioning, lihat README bagian "Versi"):
// patch (1.0.x) untuk perbaikan/bug, minor (1.x.0) untuk fitur baru,
// major (x.0.0) untuk perubahan besar yang tidak kompatibel.
// Setiap commit yang mengubah aplikasi WAJIB menaikkan nomor versi.
export const APP_VERSION: string = __APP_VERSION__;
