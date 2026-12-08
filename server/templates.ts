// Daftar template soal per level beserta nama Indonesianya.
// Template diidentifikasi dengan kode "L{level}T{nomor}", mis. "L1T3".
// Nomor template (1-5) adalah indeks pola di dalam generator level tersebut
// (lihat server/puzzleGenerator.ts). Level 3-6 sebagian meminjam pola dari
// level di bawahnya — nama-nama di bawah menjelaskannya secara jujur.
import type { Level } from './types';

export const TEMPLATE_NAMES: Record<Level, string[]> = {
  1: [
    'Perubahan ukuran',
    'Rotasi bentuk',
    'Perubahan warna',
    'Urutan bentuk',
    'Penjumlahan bentuk',
  ],
  2: [
    'Dua aturan: ukuran dan rotasi',
    'Banyak bentuk dengan aturan berbeda',
    'Perubahan warna dan bentuk',
    'Posisi dan rotasi',
    'Penjumlahan dan pengurangan rumit',
  ],
  3: [
    'Progresi tiga variabel rumit',
    'Interaksi banyak bentuk rumit',
    'Pinjaman level 2: dua aturan',
    'Pinjaman level 2: banyak bentuk',
    'Pinjaman level 2: warna dan bentuk',
  ],
  4: [
    'Transformasi rekursif multi-aturan',
    'Pinjaman level 3: progresi tiga variabel',
    'Pinjaman level 3: interaksi banyak bentuk',
    'Pinjaman level 3: progresi tiga variabel (ulangan)',
    'Pinjaman level 3: interaksi banyak bentuk (ulangan)',
  ],
  5: [
    'Deret matematika progresi geometri',
    'Pinjaman level 4: transformasi rekursif',
    'Pinjaman level 4: progresi tiga variabel',
    'Pinjaman level 4: transformasi rekursif (ulangan)',
    'Pinjaman level 4: progresi tiga variabel (ulangan)',
  ],
  6: [
    'Transformasi multi-dimensi sangat rumit',
    'Pinjaman level 5: deret matematika',
    'Pinjaman level 5: transformasi rekursif',
    'Pinjaman level 5: deret matematika (ulangan)',
    'Pinjaman level 5: transformasi rekursif (ulangan)',
  ],
  7: [
    'Operasi XOR bentuk',
    'Dua aturan: baris bentuk, kolom putaran',
    'Deret ganda: jumlah dan putaran',
    'Pola bersarang',
    'Bentuk bergerak',
  ],
};

/** Kode template, mis. level 1 template ke-3 -> "L1T3". */
export function templateCode(level: Level, templateIndex: number): string {
  return `L${level}T${templateIndex + 1}`;
}

/** Nama Indonesia sebuah template dari kodenya. */
export function templateName(level: Level, code: string): string {
  const m = /^L\dT(\d)$/.exec(code);
  const idx = m ? parseInt(m[1], 10) - 1 : -1;
  const names = TEMPLATE_NAMES[level];
  if (idx >= 0 && idx < names.length) return names[idx];
  return code;
}

/** Uraikan kode template menjadi { level, templateIndex }. Null bila tidak valid. */
export function parseTemplateCode(
  code: string,
): { level: Level; templateIndex: number } | null {
  const m = /^L([1-7])T([1-5])$/.exec(code);
  if (!m) return null;
  return { level: parseInt(m[1], 10) as Level, templateIndex: parseInt(m[2], 10) - 1 };
}

export const LEVEL_NAMES: Record<Level, string> = {
  1: 'Pemula',
  2: 'Menengah',
  3: 'Lanjutan',
  4: 'Neraka',
  5: 'Khayangan',
  6: 'AI',
  7: 'Singularitas',
};

export const STATUS_PESERTA = ['Murid', 'Mahasiswa', 'Guru', 'Dosen', 'Umum'] as const;
