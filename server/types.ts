// Tipe bersama untuk sisi server.
// Catatan: tipe Puzzle di sini HANYA dipakai di server — kunci jawaban
// (correctAnswer) tidak pernah dikirim ke browser peserta.
export type Level = 1 | 2 | 3 | 4 | 5 | 6 | 7;

export type StatusPeserta = 'Murid' | 'Mahasiswa' | 'Guru' | 'Dosen' | 'Umum';

export interface Pattern {
  shapes: Shape[];
}

export interface Shape {
  type: 'circle' | 'square' | 'triangle' | 'diamond' | 'cross' | 'star';
  size: 'small' | 'medium' | 'large';
  color: 'black' | 'gray' | 'white';
  rotation?: number;
  position?: { x: number; y: number };
}

export interface Puzzle {
  matrix: (Pattern | null)[][];
  options: Pattern[];
  correctAnswer: number;
}

/** Soal yang dikirim ke peserta — SENGAJA tanpa correctAnswer. */
export interface PublicQuestion {
  id: number;
  level: Level;
  matrix: (Pattern | null)[][];
  options: Pattern[];
}

export interface JawabanTersimpan {
  questionId: number;
  chosenIndex: number;
  correct: boolean;
  timeSpent: number;
}

export interface DataPeserta {
  nama: string;
  status: StatusPeserta;
  instansi: string;
  kecamatan: string;
  kabupaten: string;
  provinsi: string;
  level: Level;
}
