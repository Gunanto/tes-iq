// Server tes IQ — Bun + Hono.
//
//   Jalankan (dev):   bun run dev        (frontend Vite, port 5173, /api di-proxy)
///                    bun run server     (API + hasil build, port 3000)
//   Seed database:    bun run seed
//
// Database utama/produksi: MariaDB via mysql2 (DATABASE_URL mysql://...).
// Fallback dev: SQLite via bun:sqlite (DATABASE_URL sqlite:... atau kosong).
//
// KEAMANAN ANTI-INTIP: kunci jawaban (correctAnswer) hanya ada di server.
// Browser peserta hanya menerima matrix + options soal, dan jawaban
// diperiksa di server — endpoint jawaban hanya mengembalikan { correct }.
import { Hono, type Context } from 'hono';
import { cors } from 'hono/cors';
import { openDb, setSetting, type Db } from './db';
import { generatePuzzle } from './puzzleGenerator';
import { calculateOverallIQ, getIQClassification, getIQPercentile } from './iq';
import {
  createAdminSession,
  deleteAllAdminSessions,
  generateParticipantToken,
  getAdminUserByUsername,
  getParticipantToken,
  hashPassword,
  requireAdmin,
  updateAdminPassword,
  updateAdminUsername,
  verifyPassword,
  verifyParticipantToken,
} from './auth';
import {
  LEVEL_NAMES,
  STATUS_PESERTA,
  TEMPLATE_NAMES,
  parseTemplateCode,
  templateCode,
  templateName,
} from './templates';
import type { Level, PublicQuestion } from './types';

const db: Db = await openDb();
console.log(`[server] Mode database: ${db.mode}`);

const app = new Hono();
app.use('/api/*', cors());

// ---------------------------------------------------------------------------
// Tipe baris database
// ---------------------------------------------------------------------------

interface QuestionRow {
  id: number;
  level: number;
  template: string;
  matrix: string;
  options: string;
  correctAnswer: number;
  isOpen: number;
  createdAt: string;
}

interface AttemptRow {
  id: number;
  nama: string;
  status: string;
  instansi: string;
  kecamatan: string;
  kabupaten: string;
  provinsi: string;
  level: number;
  questionIds: string;
  score: number | null;
  totalQuestions: number;
  iq: number | null;
  klasifikasi: string | null;
  persentil: number | null;
  answers: string | null;
  startedAt: string;
  finishedAt: string | null;
}

// ---------------------------------------------------------------------------
// Util
// ---------------------------------------------------------------------------

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function isValidLevel(v: unknown): v is Level {
  return typeof v === 'number' && Number.isInteger(v) && v >= 1 && v <= 7;
}

function isValidStatus(v: unknown): v is (typeof STATUS_PESERTA)[number] {
  return typeof v === 'string' && (STATUS_PESERTA as readonly string[]).includes(v);
}

function cleanText(v: unknown, max = 255): string | null {
  if (typeof v !== 'string') return null;
  const t = v.trim();
  if (t.length === 0 || t.length > max) return null;
  return t;
}

async function readJson(c: Context): Promise<Record<string, unknown> | null> {
  try {
    const body = await c.req.json();
    return body && typeof body === 'object' && !Array.isArray(body)
      ? (body as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

/** Ubah baris questions menjadi objek soal publik (TANPA correctAnswer). */
function toPublicQuestion(row: QuestionRow): PublicQuestion {
  return {
    id: row.id,
    level: row.level as Level,
    matrix: JSON.parse(row.matrix),
    options: JSON.parse(row.options),
  };
}

/** Ubah baris questions menjadi objek lengkap untuk admin.
 *  SENGAJA tanpa correctAnswer — kunci jawaban tidak pernah keluar dari
 *  server, bahkan ke browser admin. Admin mengelola soal lewat template
 *  dan pratinjau tampilannya, bukan lewat kunci jawaban. */
function toAdminQuestion(row: QuestionRow) {
  return {
    id: row.id,
    level: row.level as Level,
    template: row.template,
    templateName: templateName(row.level as Level, row.template),
    matrix: JSON.parse(row.matrix),
    options: JSON.parse(row.options),
    isOpen: row.isOpen === 1,
    createdAt: row.createdAt,
  };
}

// ---------------------------------------------------------------------------
// Endpoint publik (peserta — tanpa login)
// ---------------------------------------------------------------------------

app.get('/api/health', (c) => c.json({ ok: true, mode: db.mode }));

/** Daftar level beserta jumlah soal terbuka — dipakai halaman pilih level. */
app.get('/api/levels', async (c) => {
  const rows = await db.all<{ level: number; n: number }>(
    'SELECT level, COUNT(*) AS n FROM questions WHERE isOpen = 1 GROUP BY level',
  );
  const counts = new Map(rows.map((r) => [r.level, r.n]));
  const levels = ([1, 2, 3, 4, 5, 6, 7] as Level[]).map((level) => {
    const openCount = counts.get(level) ?? 0;
    return { level, name: LEVEL_NAMES[level], openCount, available: openCount > 0 };
  });
  return c.json({ levels });
});

/** Verifikasi token peserta — dipakai halaman masuk sebelum form identitas. */
app.post('/api/token/verify', async (c) => {
  const body = await readJson(c);
  const token = typeof body?.token === 'string' ? body.token : '';
  const valid = await verifyParticipantToken(db, token);
  return c.json({ valid });
});

/** Buat attempt baru dan kembalikan soal-soal (tanpa kunci jawaban). */
app.post('/api/attempts', async (c) => {
  const body = await readJson(c);
  if (!body) return c.json({ error: 'Data tidak valid.' }, 400);

  const nama = cleanText(body.nama);
  const instansi = cleanText(body.instansi);
  const kecamatan = cleanText(body.kecamatan);
  const kabupaten = cleanText(body.kabupaten);
  const provinsi = cleanText(body.provinsi);
  const status = body.status;
  const level = body.level;

  if (!nama || !instansi || !kecamatan || !kabupaten || !provinsi) {
    return c.json({ error: 'Semua kolom identitas wajib diisi.' }, 400);
  }

  // Panjang minimal 3 HURUF untuk nama dan wilayah — dihitung HANYA dari
  // hurufnya (Unicode \p{L}); spasi, angka, dan tanda baca tidak dihitung.
  // Jadi "A A" (2 huruf) dan "123" (0 huruf) ditolak, sementara "A B C"
  // (3 huruf), "Abi", dan "Ibu"/"Kao" diterima. Instansi tetap hanya
  // wajib diisi, tanpa batas minimal baru.
  const countLetters = (s: string): number => (s.match(/\p{L}/gu) ?? []).length;
  const minTiga: [string, string][] = [
    ['Nama', nama],
    ['Kecamatan', kecamatan],
    ['Kabupaten', kabupaten],
    ['Provinsi', provinsi],
  ];
  for (const [label, value] of minTiga) {
    if (countLetters(value) < 3) {
      return c.json({ error: `${label} minimal 3 huruf.` }, 400);
    }
  }
  if (!isValidStatus(status)) {
    return c.json({ error: 'Status tidak valid.' }, 400);
  }
  if (!isValidLevel(level)) {
    return c.json({ error: 'Level tidak valid.' }, 400);
  }

  // Token peserta WAJIB diverifikasi ulang di server — verifikasi di client
  // saja tidak cukup karena client bisa diakali.
  const token = typeof body.token === 'string' ? body.token : '';
  if (!(await verifyParticipantToken(db, token))) {
    return c.json({ error: 'Token peserta tidak valid. Masukkan token yang benar.' }, 401);
  }

  const open = await db.all<QuestionRow>(
    'SELECT * FROM questions WHERE level = ? AND isOpen = 1',
    [level],
  );
  if (open.length === 0) {
    return c.json({ error: 'Level ini sedang ditutup. Silakan pilih level lain.' }, 400);
  }

  const chosen = shuffle(open).slice(0, 5);
  const questionIds = chosen.map((q) => q.id);
  const now = new Date().toISOString();

  const res = await db.run(
    'INSERT INTO attempts (nama, status, instansi, kecamatan, kabupaten, provinsi, level, questionIds, totalQuestions, answers, startedAt) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
    [
      nama,
      status,
      instansi,
      kecamatan,
      kabupaten,
      provinsi,
      level,
      JSON.stringify(questionIds),
      chosen.length,
      '[]',
      now,
    ],
  );

  return c.json({
    attemptId: res.insertId,
    totalQuestions: chosen.length,
    questions: chosen.map(toPublicQuestion),
  });
});

/** Jawab satu soal — hanya mengembalikan { correct: boolean }. */
app.post('/api/attempts/:id/answer', async (c) => {
  const attemptId = parseInt(c.req.param('id'), 10);
  if (!Number.isInteger(attemptId)) return c.json({ error: 'Attempt tidak valid.' }, 400);

  const body = await readJson(c);
  if (!body) return c.json({ error: 'Data tidak valid.' }, 400);

  const questionId = body.questionId;
  const chosenIndex = body.chosenIndex;
  const timeSpent = typeof body.timeSpent === 'number' ? Math.max(0, Math.round(body.timeSpent)) : 0;
  if (
    typeof questionId !== 'number' ||
    !Number.isInteger(questionId) ||
    typeof chosenIndex !== 'number' ||
    !Number.isInteger(chosenIndex) ||
    chosenIndex < 0 ||
    chosenIndex > 5
  ) {
    return c.json({ error: 'Jawaban tidak valid.' }, 400);
  }

  const attempt = await db.get<AttemptRow>('SELECT * FROM attempts WHERE id = ?', [attemptId]);
  if (!attempt) return c.json({ error: 'Attempt tidak ditemukan.' }, 404);
  if (attempt.finishedAt) return c.json({ error: 'Tes sudah selesai.' }, 400);

  const questionIds: number[] = JSON.parse(attempt.questionIds);
  if (!questionIds.includes(questionId)) {
    return c.json({ error: 'Soal tidak termasuk dalam tes ini.' }, 400);
  }

  const answers: { questionId: number; chosenIndex: number; correct: boolean; timeSpent: number }[] =
    JSON.parse(attempt.answers ?? '[]');
  const existing = answers.find((a) => a.questionId === questionId);
  if (existing) {
    // Idempotent: jawaban yang sudah masuk tidak bisa diubah.
    return c.json({ correct: existing.correct });
  }

  const question = await db.get<QuestionRow>('SELECT * FROM questions WHERE id = ?', [questionId]);
  if (!question) return c.json({ error: 'Soal sudah tidak tersedia.' }, 400);

  const correct = chosenIndex === question.correctAnswer;
  answers.push({ questionId, chosenIndex, correct, timeSpent });
  await db.run('UPDATE attempts SET answers = ? WHERE id = ?', [
    JSON.stringify(answers),
    attemptId,
  ]);

  return c.json({ correct });
});

/** Selesaikan tes — hitung skor/IQ/klasifikasi/persentil di server. */
app.post('/api/attempts/:id/finish', async (c) => {
  const attemptId = parseInt(c.req.param('id'), 10);
  if (!Number.isInteger(attemptId)) return c.json({ error: 'Attempt tidak valid.' }, 400);

  const attempt = await db.get<AttemptRow>('SELECT * FROM attempts WHERE id = ?', [attemptId]);
  if (!attempt) return c.json({ error: 'Attempt tidak ditemukan.' }, 404);

  if (attempt.finishedAt) {
    return c.json({
      score: attempt.score ?? 0,
      totalQuestions: attempt.totalQuestions,
      iq: attempt.iq ?? 100,
      klasifikasi: attempt.klasifikasi ?? 'Rata-rata',
      persentil: attempt.persentil ?? 50,
    });
  }

  const questionIds: number[] = JSON.parse(attempt.questionIds);
  const answers: { questionId: number; correct: boolean }[] = JSON.parse(
    attempt.answers ?? '[]',
  );
  const score = answers.filter((a) => a.correct && questionIds.includes(a.questionId)).length;
  const totalQuestions = questionIds.length;
  const level = attempt.level as Level;
  const levelDistribution = {} as Record<Level, number>;
  levelDistribution[level] = totalQuestions;
  const iq = calculateOverallIQ(score, totalQuestions, levelDistribution);
  const klasifikasi = getIQClassification(iq);
  const persentil = getIQPercentile(iq);
  const finishedAt = new Date().toISOString();

  await db.run(
    'UPDATE attempts SET score = ?, iq = ?, klasifikasi = ?, persentil = ?, finishedAt = ? WHERE id = ?',
    [score, iq, klasifikasi, persentil, finishedAt, attemptId],
  );

  return c.json({ score, totalQuestions, iq, klasifikasi, persentil });
});

/** State attempt — dipakai client untuk melanjutkan tes setelah refresh.
 *  Mengembalikan soal yang sama (TANPA correctAnswer), jawaban sejauh ini,
 *  dan hasil akhir bila sudah selesai. Attempt yang tidak ada -> 404. */
app.get('/api/attempts/:id/state', async (c) => {
  const attemptId = parseInt(c.req.param('id'), 10);
  if (!Number.isInteger(attemptId)) return c.json({ error: 'Attempt tidak valid.' }, 400);

  const attempt = await db.get<AttemptRow>('SELECT * FROM attempts WHERE id = ?', [attemptId]);
  if (!attempt) return c.json({ error: 'Attempt tidak ditemukan.' }, 404);

  const questionIds: number[] = JSON.parse(attempt.questionIds);
  const answers: { questionId: number; chosenIndex: number; correct: boolean; timeSpent: number }[] =
    JSON.parse(attempt.answers ?? '[]');

  // Ambil soal-soal attempt ini dalam urutan yang sama seperti saat dibuat.
  let questions: PublicQuestion[] = [];
  if (questionIds.length > 0) {
    const placeholders = questionIds.map(() => '?').join(',');
    const rows = await db.all<QuestionRow>(
      `SELECT * FROM questions WHERE id IN (${placeholders})`,
      questionIds,
    );
    const byId = new Map(rows.map((r) => [r.id, r]));
    questions = questionIds
      .map((id) => byId.get(id))
      .filter((r): r is QuestionRow => r !== undefined)
      .map(toPublicQuestion);
  }

  const finished = attempt.finishedAt !== null;
  return c.json({
    status: finished ? 'finished' : 'in_progress',
    attemptId: attempt.id,
    level: attempt.level as Level,
    questions,
    answers,
    result: finished
      ? {
          score: attempt.score ?? 0,
          totalQuestions: attempt.totalQuestions,
          iq: attempt.iq ?? 100,
          klasifikasi: attempt.klasifikasi ?? 'Rata-rata',
          persentil: attempt.persentil ?? 50,
        }
      : null,
  });
});

// ---------------------------------------------------------------------------
// Endpoint admin — login dulu, lalu semua wajib Bearer session
// ---------------------------------------------------------------------------

app.post('/api/admin/login', async (c) => {
  const body = await readJson(c);
  const username = typeof body?.username === 'string' ? body.username.trim() : '';
  const password = typeof body?.password === 'string' ? body.password : '';
  if (!username || !password) {
    return c.json({ error: 'Username dan password wajib diisi.' }, 400);
  }

  const user = await getAdminUserByUsername(db, username);
  if (!user || !(await verifyPassword(password, user.passwordHash))) {
    return c.json({ error: 'Username atau password salah.' }, 401);
  }

  const session = await createAdminSession(db);
  return c.json({
    sessionToken: session.token,
    expiresAt: session.expiresAt,
    username: user.username,
  });
});

// Semua /api/admin/* di bawah ini wajib session admin yang valid.
app.use('/api/admin/*', requireAdmin(db));

app.get('/api/admin/me', (c) => c.json({ ok: true }));

/** Token peserta saat ini — selalu terlihat oleh admin. */
app.get('/api/admin/token', async (c) => {
  const token = await getParticipantToken(db);
  return c.json({ token });
});

/** Rotasi token peserta — token lama langsung tidak berlaku (juga untuk peserta).
 *  Sesi admin yang sedang login TIDAK terpengaruh. */
app.post('/api/admin/token/rotate', async (c) => {
  const token = generateParticipantToken();
  await setSetting(db, 'admin_token', token);
  return c.json({ token });
});

/** Ganti password admin — wajib password lama. Semua sesi admin diputus,
 *  jadi setelah ini wajib login lagi dengan password baru. */
app.post('/api/admin/change-password', async (c) => {
  const body = await readJson(c);
  const username = typeof body?.username === 'string' ? body.username.trim() : '';
  const currentPassword = typeof body?.currentPassword === 'string' ? body.currentPassword : '';
  const newPassword = typeof body?.newPassword === 'string' ? body.newPassword : '';
  if (!username || !currentPassword || !newPassword) {
    return c.json({ error: 'Username, password lama, dan password baru wajib diisi.' }, 400);
  }
  if (newPassword.length < 8) {
    return c.json({ error: 'Password baru minimal 8 karakter.' }, 400);
  }
  const user = await getAdminUserByUsername(db, username);
  if (!user || !(await verifyPassword(currentPassword, user.passwordHash))) {
    return c.json({ error: 'Password lama salah.' }, 401);
  }
  await updateAdminPassword(db, user.id, await hashPassword(newPassword));
  await deleteAllAdminSessions(db);
  return c.json({ ok: true });
});

/** Ubah username admin — wajib password saat ini. Sesi yang sedang login
 *  tetap berlaku (sesi tidak menyimpan username). */
app.post('/api/admin/change-username', async (c) => {
  const body = await readJson(c);
  const username = typeof body?.username === 'string' ? body.username.trim() : '';
  const currentPassword = typeof body?.currentPassword === 'string' ? body.currentPassword : '';
  const newUsername = typeof body?.newUsername === 'string' ? body.newUsername.trim() : '';
  if (!username || !currentPassword || !newUsername) {
    return c.json({ error: 'Username lama, password, dan username baru wajib diisi.' }, 400);
  }
  if (newUsername.length < 3 || newUsername.length > 64 || /\s/.test(newUsername)) {
    return c.json({ error: 'Username baru 3–64 karakter tanpa spasi.' }, 400);
  }
  const user = await getAdminUserByUsername(db, username);
  if (!user || !(await verifyPassword(currentPassword, user.passwordHash))) {
    return c.json({ error: 'Password salah.' }, 401);
  }
  const taken = await getAdminUserByUsername(db, newUsername);
  if (taken && taken.id !== user.id) {
    return c.json({ error: 'Username baru sudah dipakai.' }, 400);
  }
  await updateAdminUsername(db, user.id, newUsername);
  return c.json({ ok: true, username: newUsername });
});

/** Daftar nama template per level (untuk form tambah/edit soal). */
app.get('/api/admin/templates', (c) => c.json({ templates: TEMPLATE_NAMES }));

/** Statistik ringkas untuk dasbor admin. */
app.get('/api/admin/stats', async (c) => {
  const q = await db.get<{ total: number; open: number }>(
    'SELECT COUNT(*) AS total, SUM(isOpen) AS open FROM questions',
  );
  const a = await db.get<{ total: number; finished: number }>(
    'SELECT COUNT(*) AS total, SUM(CASE WHEN finishedAt IS NOT NULL THEN 1 ELSE 0 END) AS finished FROM attempts',
  );
  const byLevel = await db.all<{ level: number; n: number }>(
    'SELECT level, COUNT(*) AS n FROM attempts GROUP BY level',
  );
  return c.json({
    totalQuestions: q?.total ?? 0,
    openQuestions: q?.open ?? 0,
    totalAttempts: a?.total ?? 0,
    finishedAttempts: a?.finished ?? 0,
    attemptsByLevel: Object.fromEntries(byLevel.map((r) => [r.level, r.n])),
  });
});

// --- CRUD soal ---------------------------------------------------------------

app.get('/api/admin/questions', async (c) => {
  const level = c.req.query('level');
  const isOpen = c.req.query('isOpen');
  const conditions: string[] = [];
  const params: unknown[] = [];
  if (level) {
    const lv = parseInt(level, 10);
    if (lv >= 1 && lv <= 7) {
      conditions.push('level = ?');
      params.push(lv);
    }
  }
  if (isOpen === '1' || isOpen === '0') {
    conditions.push('isOpen = ?');
    params.push(parseInt(isOpen, 10));
  }
  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const rows = await db.all<QuestionRow>(
    `SELECT * FROM questions ${where} ORDER BY id DESC`,
    params,
  );
  return c.json({ questions: rows.map(toAdminQuestion) });
});

app.post('/api/admin/questions', async (c) => {
  const body = await readJson(c);
  const level = body?.level;
  const templateIndex = body?.templateIndex;
  if (!isValidLevel(level)) return c.json({ error: 'Level tidak valid.' }, 400);
  if (typeof templateIndex !== 'number' || !Number.isInteger(templateIndex) || templateIndex < 0 || templateIndex > 4) {
    return c.json({ error: 'Template tidak valid.' }, 400);
  }
  const puzzle = generatePuzzle(level, templateIndex);
  const code = templateCode(level, templateIndex);
  const now = new Date().toISOString();
  const res = await db.run(
    'INSERT INTO questions (level, template, matrix, options, correctAnswer, isOpen, createdAt) VALUES (?, ?, ?, ?, ?, ?, ?)',
    [level, code, JSON.stringify(puzzle.matrix), JSON.stringify(puzzle.options), puzzle.correctAnswer, 1, now],
  );
  const row = await db.get<QuestionRow>('SELECT * FROM questions WHERE id = ?', [res.insertId]);
  return c.json({ question: row ? toAdminQuestion(row) : null }, 201);
});

app.patch('/api/admin/questions/:id', async (c) => {
  const id = parseInt(c.req.param('id'), 10);
  if (!Number.isInteger(id)) return c.json({ error: 'Soal tidak valid.' }, 400);
  const body = await readJson(c);
  if (!body) return c.json({ error: 'Data tidak valid.' }, 400);

  const row = await db.get<QuestionRow>('SELECT * FROM questions WHERE id = ?', [id]);
  if (!row) return c.json({ error: 'Soal tidak ditemukan.' }, 404);

  let level = row.level as Level;
  let templateIndex = parseTemplateCode(row.template)?.templateIndex ?? 0;
  let regenerate = false;

  if (body.level !== undefined) {
    if (!isValidLevel(body.level)) return c.json({ error: 'Level tidak valid.' }, 400);
    if (body.level !== level) {
      level = body.level;
      regenerate = true;
    }
  }
  if (body.templateIndex !== undefined) {
    if (
      typeof body.templateIndex !== 'number' ||
      !Number.isInteger(body.templateIndex) ||
      body.templateIndex < 0 ||
      body.templateIndex > 4
    ) {
      return c.json({ error: 'Template tidak valid.' }, 400);
    }
    if (body.templateIndex !== templateIndex) {
      templateIndex = body.templateIndex;
      regenerate = true;
    }
  }

  if (regenerate) {
    const puzzle = generatePuzzle(level, templateIndex);
    await db.run(
      'UPDATE questions SET level = ?, template = ?, matrix = ?, options = ?, correctAnswer = ? WHERE id = ?',
      [
        level,
        templateCode(level, templateIndex),
        JSON.stringify(puzzle.matrix),
        JSON.stringify(puzzle.options),
        puzzle.correctAnswer,
        id,
      ],
    );
  }
  if (body.isOpen !== undefined) {
    if (typeof body.isOpen !== 'boolean') return c.json({ error: 'Status tidak valid.' }, 400);
    await db.run('UPDATE questions SET isOpen = ? WHERE id = ?', [body.isOpen ? 1 : 0, id]);
  }

  const updated = await db.get<QuestionRow>('SELECT * FROM questions WHERE id = ?', [id]);
  return c.json({ question: updated ? toAdminQuestion(updated) : null });
});

/** Buat instance baru dari template yang sama (bentuk diacak ulang). */
app.post('/api/admin/questions/:id/regenerate', async (c) => {
  const id = parseInt(c.req.param('id'), 10);
  if (!Number.isInteger(id)) return c.json({ error: 'Soal tidak valid.' }, 400);
  const row = await db.get<QuestionRow>('SELECT * FROM questions WHERE id = ?', [id]);
  if (!row) return c.json({ error: 'Soal tidak ditemukan.' }, 404);

  const parsed = parseTemplateCode(row.template);
  const level = row.level as Level;
  const templateIndex = parsed?.templateIndex ?? 0;
  const puzzle = generatePuzzle(level, templateIndex);
  await db.run(
    'UPDATE questions SET matrix = ?, options = ?, correctAnswer = ? WHERE id = ?',
    [JSON.stringify(puzzle.matrix), JSON.stringify(puzzle.options), puzzle.correctAnswer, id],
  );
  const updated = await db.get<QuestionRow>('SELECT * FROM questions WHERE id = ?', [id]);
  return c.json({ question: updated ? toAdminQuestion(updated) : null });
});

app.delete('/api/admin/questions/:id', async (c) => {
  const id = parseInt(c.req.param('id'), 10);
  if (!Number.isInteger(id)) return c.json({ error: 'Soal tidak valid.' }, 400);
  const res = await db.run('DELETE FROM questions WHERE id = ?', [id]);
  if (res.affectedRows === 0) return c.json({ error: 'Soal tidak ditemukan.' }, 404);
  return c.json({ ok: true });
});

// --- Manajemen hasil ---------------------------------------------------------

function parseAttemptRow(row: AttemptRow) {
  return {
    id: row.id,
    nama: row.nama,
    status: row.status,
    instansi: row.instansi,
    kecamatan: row.kecamatan,
    kabupaten: row.kabupaten,
    provinsi: row.provinsi,
    level: row.level,
    score: row.score,
    totalQuestions: row.totalQuestions,
    iq: row.iq,
    klasifikasi: row.klasifikasi,
    persentil: row.persentil,
    answers: JSON.parse(row.answers ?? '[]'),
    startedAt: row.startedAt,
    finishedAt: row.finishedAt,
  };
}

app.get('/api/admin/attempts', async (c) => {
  const search = (c.req.query('search') ?? '').trim();
  const status = c.req.query('status') ?? '';
  const level = c.req.query('level') ?? '';
  const conditions: string[] = [];
  const params: unknown[] = [];
  if (search) {
    conditions.push('(nama LIKE ? OR instansi LIKE ? OR kecamatan LIKE ? OR kabupaten LIKE ? OR provinsi LIKE ?)');
    const like = `%${search}%`;
    params.push(like, like, like, like, like);
  }
  if (status && (STATUS_PESERTA as readonly string[]).includes(status)) {
    conditions.push('status = ?');
    params.push(status);
  }
  const lv = parseInt(level, 10);
  if (lv >= 1 && lv <= 7) {
    conditions.push('level = ?');
    params.push(lv);
  }
  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const rows = await db.all<AttemptRow>(
    `SELECT * FROM attempts ${where} ORDER BY startedAt DESC, id DESC LIMIT 200`,
    params,
  );
  return c.json({ attempts: rows.map(parseAttemptRow) });
});

/** Ekspor semua hasil ke CSV (huruf Indonesia aman di Excel berkat BOM).
 *  PENTING: rute ini WAJIB didaftarkan SEBELUM /api/admin/attempts/:id —
 *  kalau tidak, "export" ditangkap sebagai :id dan gagal. */
app.get('/api/admin/attempts/export', async () => {
  const rows = await db.all<AttemptRow>(
    'SELECT * FROM attempts ORDER BY startedAt DESC, id DESC',
  );
  const header = [
    'ID',
    'Nama',
    'Status',
    'Instansi',
    'Kecamatan',
    'Kabupaten',
    'Provinsi',
    'Level',
    'Skor',
    'Total Soal',
    'IQ',
    'Klasifikasi',
    'Persentil',
    'Mulai',
    'Selesai',
  ];
  const esc = (v: unknown): string => {
    const s = v === null || v === undefined ? '' : String(v);
    return `"${s.replace(/"/g, '""')}"`;
  };
  const lines = rows.map((r) =>
    [
      r.id,
      r.nama,
      r.status,
      r.instansi,
      r.kecamatan,
      r.kabupaten,
      r.provinsi,
      r.level,
      r.score ?? '',
      r.totalQuestions,
      r.iq ?? '',
      r.klasifikasi ?? '',
      r.persentil ?? '',
      r.startedAt,
      r.finishedAt ?? '',
    ]
      .map(esc)
      .join(','),
  );
  const csv = '\uFEFF' + [header.map(esc).join(','), ...lines].join('\r\n');
  const filename = `hasil-tes-iq-${new Date().toISOString().slice(0, 10)}.csv`;
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': `attachment; filename="${filename}"`,
    },
  });
});

app.get('/api/admin/attempts/:id', async (c) => {
  const id = parseInt(c.req.param('id'), 10);
  if (!Number.isInteger(id)) return c.json({ error: 'Hasil tidak valid.' }, 400);
  const row = await db.get<AttemptRow>('SELECT * FROM attempts WHERE id = ?', [id]);
  if (!row) return c.json({ error: 'Hasil tidak ditemukan.' }, 404);
  return c.json({ attempt: parseAttemptRow(row) });
});

app.delete('/api/admin/attempts/:id', async (c) => {
  const id = parseInt(c.req.param('id'), 10);
  if (!Number.isInteger(id)) return c.json({ error: 'Hasil tidak valid.' }, 400);
  const res = await db.run('DELETE FROM attempts WHERE id = ?', [id]);
  if (res.affectedRows === 0) return c.json({ error: 'Hasil tidak ditemukan.' }, 404);
  return c.json({ ok: true });
});

// ---------------------------------------------------------------------------
// Penyajian frontend (produksi: satu port menyajikan dist/ + API)
// Hono 5 tidak lagi menyediakan adaptor "hono/bun", jadi file statis
// disajikan langsung dengan Bun.file.
// ---------------------------------------------------------------------------

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.ico': 'image/x-icon',
};

app.use('/*', async (c, next) => {
  if (c.req.path.startsWith('/api/')) return next();
  const url = new URL(c.req.url);
  let path = decodeURIComponent(url.pathname);
  if (path === '/') path = '/index.html';
  const file = Bun.file(`./dist${path}`);
  if (await file.exists()) {
    const ext = path.slice(path.lastIndexOf('.'));
    return new Response(file, {
      headers: { 'Content-Type': MIME[ext] ?? 'application/octet-stream' },
    });
  }
  return next();
});

app.notFound(async (c) => {
  if (c.req.path.startsWith('/api/')) {
    return c.json({ error: 'Endpoint tidak ditemukan.' }, 404);
  }
  const indexFile = Bun.file('./dist/index.html');
  if (await indexFile.exists()) {
    return new Response(indexFile, { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
  }
  return c.text(
    'Aplikasi belum di-build. Jalankan "bun run build" terlebih dahulu, lalu jalankan server lagi.',
    404,
  );
});

// ---------------------------------------------------------------------------
// Jalankan server
// ---------------------------------------------------------------------------

if (import.meta.main) {
  const port = Number(process.env.PORT ?? 3000);
  Bun.serve({ fetch: app.fetch, port });
  console.log(`[server] Berjalan di http://localhost:${port} (mode database: ${db.mode})`);
}
