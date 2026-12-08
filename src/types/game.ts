// Tipe untuk sisi client (browser peserta + admin).
//
// PENTING: tidak ada tipe di sini yang menyimpan kunci jawaban.
// Soal yang diterima browser hanya berisi matrix + options.
// Kunci jawaban hanya ada di server dan tidak pernah dipakai oleh kode client.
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

/** Soal dari server — SENGAJA tanpa kunci jawaban. */
export interface ServerQuestion {
  id: number;
  level: Level;
  matrix: (Pattern | null)[][];
  options: Pattern[];
}

export interface DataPeserta {
  nama: string;
  status: StatusPeserta;
  instansi: string;
  kecamatan: string;
  kabupaten: string;
  provinsi: string;
}

export interface LevelInfo {
  level: Level;
  name: string;
  openCount: number;
  available: boolean;
}

export interface HasilTes {
  score: number;
  totalQuestions: number;
  iq: number;
  klasifikasi: string;
  persentil: number;
}

// --- Tipe admin (hanya dipakai di panel admin) ---

export interface AdminQuestion {
  id: number;
  level: Level;
  template: string;
  templateName: string;
  matrix: (Pattern | null)[][];
  options: Pattern[];
  isOpen: boolean;
  createdAt: string;
}

export interface JawabanPeserta {
  questionId: number;
  chosenIndex: number;
  correct: boolean;
  timeSpent: number;
}

export interface AdminAttempt {
  id: number;
  nama: string;
  status: string;
  instansi: string;
  kecamatan: string;
  kabupaten: string;
  provinsi: string;
  level: Level;
  score: number | null;
  totalQuestions: number;
  iq: number | null;
  klasifikasi: string | null;
  persentil: number | null;
  answers: JawabanPeserta[];
  startedAt: string;
  finishedAt: string | null;
}
