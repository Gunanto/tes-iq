// Seed database tes IQ.
//
//   Jalankan:  bun run seed
//   (atau:     bun run server/seed.ts)
//
// Yang dilakukan:
//   1. Membuat tabel (bila belum ada).
//   2. Membuat TOKEN PESERTA 6 karakter bila belum ada di tabel settings.
//      Token HANYA dibuat sekali — jalankan seed berulang kali pun token
//      tidak berubah (rotasi hanya lewat panel admin). Token yang sudah ada
//      TIDAK PERNAH diubah/dihapus oleh seed (penting: database live sudah
//      berisi token C1L4GV).
//   3. Membuat akun admin default (username "admin" + password acak yang
//      aman) HANYA bila belum ada akun admin sama sekali. Password dicetak
//      ke layar saat pertama kali dibuat — catat dan simpan baik-baik.
//      Bila admin sudah ada, seed TIDAK mengubah apa pun (tidak menimpa
//      password, tidak membuat akun baru).
//   4. Mengisi soal awal (5 per level, dari template yang sudah ada).
//      Per LEVEL: soal hanya ditambahkan bila level itu BELUM punya soal
//      sama sekali. Jadi seed di database lama (30 soal level 1-6) hanya
//      menambahkan 5 soal level 7 tanpa mengubah/menduplikasi soal yang
//      sudah ada. Semua soal dibuat terbuka (isOpen=1). Seed tetap
//      idempotent — jalankan berulang kali pun tidak ada yang ganda.
//
// Mode database mengikuti DATABASE_URL:
//   - mysql://...  -> MariaDB (produksi, wajib di komputer Miss Eni)
//   - sqlite:... / tidak diisi -> SQLite lokal (fallback pengujian saja)
import { openDb, getSetting, setSetting } from './db';
import { generatePuzzle } from './puzzleGenerator';
import {
  countAdminUsers,
  createAdminUser,
  generateAdminPassword,
  generateParticipantToken,
  hashPassword,
} from './auth';
import { templateCode, templateName } from './templates';
import type { Level } from './types';

async function main(): Promise<void> {
  const db = await openDb();
  console.log(`Mode database: ${db.mode}`);

  // 1) Token peserta — dibuat sekali saja, tidak pernah diubah bila sudah ada.
  let token = await getSetting(db, 'admin_token');
  if (!token) {
    token = generateParticipantToken();
    await setSetting(db, 'admin_token', token);
    console.log('Token peserta BARU dibuat.');
  } else {
    console.log('Token peserta sudah ada (tidak diubah).');
  }
  console.log(`\n  TOKEN PESERTA: ${token}\n  Token ini diinput peserta sebelum mengisi data diri.\n`);

  // 2) Akun admin default — HANYA bila belum ada admin sama sekali.
  const adminCount = await countAdminUsers(db);
  if (adminCount === 0) {
    const password = generateAdminPassword();
    await createAdminUser(db, 'admin', await hashPassword(password));
    console.log('Akun admin BARU dibuat.');
    console.log(`\n  USERNAME ADMIN: admin\n  PASSWORD ADMIN: ${password}\n  Simpan password ini — dipakai untuk masuk ke panel admin.\n  Password ini hanya ditampilkan sekali di sini; setelah login, password\n  bisa diganti lewat tab Pengaturan di panel admin.\n`);
  } else {
    console.log(`Sudah ada ${adminCount} akun admin — seed admin dilewati (tidak ada yang diubah).`);
  }

  // 3) Soal awal — per level: tambahkan 5 soal bila level itu belum
  //    punya soal. Soal/hasil/token/akun yang sudah ada TIDAK PERNAH
  //    diubah/dihapus oleh seed.
  const now = new Date().toISOString();
  let inserted = 0;
  for (let level = 1; level <= 7; level++) {
    const levelRow = await db.get<{ n: number }>(
      'SELECT COUNT(*) AS n FROM questions WHERE level = ?',
      [level],
    );
    const existingForLevel = levelRow?.n ?? 0;
    if (existingForLevel > 0) {
      console.log(`Level ${level} sudah berisi ${existingForLevel} soal — dilewati.`);
      continue;
    }
    for (let templateIndex = 0; templateIndex < 5; templateIndex++) {
      const puzzle = generatePuzzle(level as Level, templateIndex);
      const code = templateCode(level as Level, templateIndex);
      await db.run(
        'INSERT INTO questions (level, template, matrix, options, correctAnswer, isOpen, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [
          level,
          code,
          JSON.stringify(puzzle.matrix),
          JSON.stringify(puzzle.options),
          puzzle.correctAnswer,
          1,
          now,
        ],
      );
      inserted++;
      console.log(
        `  Level ${level} — ${code} "${templateName(level as Level, code)}" ditambahkan.`,
      );
    }
  }
  console.log(`\nSeed soal selesai: ${inserted} soal ditambahkan (5 per level yang kosong).`);

  await db.close();
}

main().catch((err) => {
  console.error('Seed gagal:', err);
  process.exit(1);
});
