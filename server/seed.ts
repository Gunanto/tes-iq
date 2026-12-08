// Seed database tes IQ.
//
//   Jalankan:  bun run seed
//   (atau:     bun run server/seed.ts)
//
// Yang dilakukan:
//   1. Membuat tabel (bila belum ada).
//   2. Membuat token admin 6 karakter bila belum ada di tabel settings.
//      Token HANYA dibuat sekali — jalankan seed berulang kali pun token
//      tidak berubah (rotasi hanya lewat panel admin).
//   3. Mengisi 30 soal awal (5 per level, dari template yang sudah ada)
//      bila tabel questions masih kosong. Semua soal dibuat terbuka (isOpen=1).
//
// Mode database mengikuti DATABASE_URL:
//   - mysql://...  -> MariaDB (produksi, wajib di komputer Miss Eni)
//   - sqlite:... / tidak diisi -> SQLite lokal (fallback pengujian saja)
import { openDb, getSetting, setSetting } from './db';
import { generatePuzzle } from './puzzleGenerator';
import { generateAdminToken } from './auth';
import { templateCode, templateName } from './templates';
import type { Level } from './types';

async function main(): Promise<void> {
  const db = await openDb();
  console.log(`Mode database: ${db.mode}`);

  // 1) Token admin — dibuat sekali saja.
  let token = await getSetting(db, 'admin_token');
  if (!token) {
    token = generateAdminToken();
    await setSetting(db, 'admin_token', token);
    console.log('Token admin BARU dibuat.');
  } else {
    console.log('Token admin sudah ada (tidak diubah).');
  }
  console.log(`\n  TOKEN ADMIN: ${token}\n  Simpan token ini — dipakai untuk masuk ke panel admin.\n`);

  // 2) Soal awal — hanya bila tabel masih kosong.
  const countRow = await db.get<{ n: number }>('SELECT COUNT(*) AS n FROM questions');
  const existing = countRow?.n ?? 0;
  if (existing > 0) {
    console.log(`Tabel questions sudah berisi ${existing} soal — seed soal dilewati.`);
  } else {
    const now = new Date().toISOString();
    let inserted = 0;
    for (let level = 1; level <= 6; level++) {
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
    console.log(`\nSeed soal selesai: ${inserted} soal ditambahkan (5 per level).`);
  }

  await db.close();
}

main().catch((err) => {
  console.error('Seed gagal:', err);
  process.exit(1);
});
