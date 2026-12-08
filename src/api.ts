// Klien API — semua panggilan ke server (di-dev di-proxy Vite ke :3000,
// di produksi satu port dengan hasil build).
import type {
  AdminAttempt,
  AdminQuestion,
  DataPeserta,
  HasilTes,
  Level,
  LevelInfo,
  ServerQuestion,
} from './types/game';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers ?? {}),
    },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error((data as { error?: string }).error ?? `Permintaan gagal (${res.status}).`);
  }
  return data as T;
}

// ---------------------------------------------------------------------------
// Peserta
// ---------------------------------------------------------------------------

export async function fetchLevels(): Promise<LevelInfo[]> {
  const data = await request<{ levels: LevelInfo[] }>('/api/levels');
  return data.levels;
}

/** Verifikasi token peserta (6 karakter) sebelum form identitas. */
export async function verifyParticipantToken(token: string): Promise<boolean> {
  const data = await request<{ valid: boolean }>('/api/token/verify', {
    method: 'POST',
    body: JSON.stringify({ token }),
  });
  return data.valid;
}

export async function createAttempt(
  peserta: DataPeserta,
  level: Level,
  token: string,
): Promise<{ attemptId: number; totalQuestions: number; questions: ServerQuestion[] }> {
  return request('/api/attempts', {
    method: 'POST',
    body: JSON.stringify({ ...peserta, level, token }),
  });
}

export async function answerQuestion(
  attemptId: number,
  questionId: number,
  chosenIndex: number,
  timeSpent: number,
): Promise<{ correct: boolean }> {
  return request(`/api/attempts/${attemptId}/answer`, {
    method: 'POST',
    body: JSON.stringify({ questionId, chosenIndex, timeSpent }),
  });
}

export async function finishAttempt(attemptId: number): Promise<HasilTes> {
  return request(`/api/attempts/${attemptId}/finish`, { method: 'POST' });
}

export interface AttemptState {
  status: 'in_progress' | 'finished';
  attemptId: number;
  level: Level;
  questions: ServerQuestion[];
  answers: { questionId: number; chosenIndex: number; correct: boolean; timeSpent: number }[];
  result: HasilTes | null;
}

/** Ambil state attempt — dipakai untuk melanjutkan tes setelah refresh.
 *  Soal dikembalikan TANPA kunci jawaban, sama seperti saat attempt dibuat. */
export async function fetchAttemptState(attemptId: number): Promise<AttemptState> {
  return request(`/api/attempts/${attemptId}/state`);
}

// ---------------------------------------------------------------------------
// Attempt peserta yang sedang berjalan — disimpan di sessionStorage agar
// tes bisa dilanjutkan dari soal terakhir setelah refresh. Hilang saat tab
// ditutup (sama seperti sesi admin). Dihapus saat tes selesai, saat peserta
// menekan "Tes Baru"/kembali pilih level, dan ditimpa saat attempt baru dibuat.
// ---------------------------------------------------------------------------

const ATTEMPT_KEY = 'tes-iq-attempt';

export function getActiveAttemptId(): number | null {
  try {
    const raw = sessionStorage.getItem(ATTEMPT_KEY);
    const id = raw ? parseInt(raw, 10) : NaN;
    return Number.isInteger(id) && id > 0 ? id : null;
  } catch {
    return null;
  }
}

export function saveActiveAttemptId(id: number): void {
  try {
    sessionStorage.setItem(ATTEMPT_KEY, String(id));
  } catch {
    // Penyimpanan tidak tersedia — tes tetap jalan, hanya tidak bisa dilanjutkan.
  }
}

export function clearActiveAttemptId(): void {
  try {
    sessionStorage.removeItem(ATTEMPT_KEY);
  } catch {
    // Abaikan.
  }
}

// ---------------------------------------------------------------------------
// Hasil tes yang baru selesai — disimpan di sessionStorage agar halaman
// hasil tampil kembali bila browser di-refresh setelah finish. Dipisah dari
// attempt aktif (yang dihapus saat finish) supaya resume basi tidak
// membajak tes berikutnya. Dihapus saat peserta menekan "Tes Baru" /
// "Pilih Level Lain", dan saat attempt baru dibuat.
// ---------------------------------------------------------------------------

const RESULT_KEY = 'tes-iq-result';

export interface SavedResult {
  level: Level;
  result: HasilTes;
}

export function saveResult(level: Level, result: HasilTes): void {
  try {
    sessionStorage.setItem(RESULT_KEY, JSON.stringify({ level, result }));
  } catch {
    // Penyimpanan tidak tersedia — hasil tetap tampil, hanya tidak pulih.
  }
}

export function getSavedResult(): SavedResult | null {
  try {
    const raw = sessionStorage.getItem(RESULT_KEY);
    if (!raw) return null;
    const data = JSON.parse(raw) as { level?: unknown; result?: HasilTes };
    if (
      typeof data.level !== 'number' ||
      data.level < 1 ||
      data.level > 6 ||
      !data.result ||
      typeof data.result.score !== 'number' ||
      typeof data.result.iq !== 'number'
    ) {
      return null;
    }
    return { level: data.level as Level, result: data.result };
  } catch {
    return null;
  }
}

export function clearSavedResult(): void {
  try {
    sessionStorage.removeItem(RESULT_KEY);
  } catch {
    // Abaikan.
  }
}

// ---------------------------------------------------------------------------
// Admin — session disimpan di sessionStorage (hilang saat tab ditutup).
// ---------------------------------------------------------------------------

const SESSION_KEY = 'tes-iq-admin-session';
const USERNAME_KEY = 'tes-iq-admin-username';

export function getAdminSession(): string | null {
  return sessionStorage.getItem(SESSION_KEY);
}

export function setAdminSession(token: string | null): void {
  if (token) sessionStorage.setItem(SESSION_KEY, token);
  else sessionStorage.removeItem(SESSION_KEY);
}

export function getAdminUsername(): string | null {
  return sessionStorage.getItem(USERNAME_KEY);
}

export function setAdminUsername(username: string | null): void {
  if (username) sessionStorage.setItem(USERNAME_KEY, username);
  else sessionStorage.removeItem(USERNAME_KEY);
}

function authHeaders(): Record<string, string> {
  const token = getAdminSession();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

async function adminRequest<T>(path: string, options: RequestInit = {}): Promise<T> {
  return request<T>(path, {
    ...options,
    headers: { ...authHeaders(), ...(options.headers ?? {}) },
  });
}

export async function adminLogin(username: string, password: string): Promise<void> {
  const data = await request<{ sessionToken: string; expiresAt: string; username: string }>(
    '/api/admin/login',
    {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    },
  );
  setAdminSession(data.sessionToken);
  setAdminUsername(data.username);
}

export async function adminLogout(): Promise<void> {
  setAdminSession(null);
  setAdminUsername(null);
}

/** Token PESERTA saat ini (selalu terlihat oleh admin). */
export async function fetchParticipantToken(): Promise<string> {
  const data = await adminRequest<{ token: string }>('/api/admin/token');
  return data.token;
}

export async function rotateParticipantToken(): Promise<string> {
  const data = await adminRequest<{ token: string }>('/api/admin/token/rotate', {
    method: 'POST',
  });
  return data.token;
}

/** Ganti password admin — semua sesi diputus, wajib login lagi. */
export async function changeAdminPassword(
  username: string,
  currentPassword: string,
  newPassword: string,
): Promise<void> {
  await adminRequest('/api/admin/change-password', {
    method: 'POST',
    body: JSON.stringify({ username, currentPassword, newPassword }),
  });
}

/** Ubah username admin — sesi yang sedang login tetap berlaku. */
export async function changeAdminUsername(
  username: string,
  currentPassword: string,
  newUsername: string,
): Promise<string> {
  const data = await adminRequest<{ username: string }>('/api/admin/change-username', {
    method: 'POST',
    body: JSON.stringify({ username, currentPassword, newUsername }),
  });
  setAdminUsername(data.username);
  return data.username;
}

export async function fetchTemplates(): Promise<Record<string, string[]>> {
  const data = await adminRequest<{ templates: Record<string, string[]> }>('/api/admin/templates');
  return data.templates;
}

export async function fetchAdminStats(): Promise<{
  totalQuestions: number;
  openQuestions: number;
  totalAttempts: number;
  finishedAttempts: number;
  attemptsByLevel: Record<string, number>;
}> {
  return adminRequest('/api/admin/stats');
}

export async function fetchAdminQuestions(filter?: {
  level?: number;
  isOpen?: boolean;
}): Promise<AdminQuestion[]> {
  const params = new URLSearchParams();
  if (filter?.level) params.set('level', String(filter.level));
  if (filter?.isOpen !== undefined) params.set('isOpen', filter.isOpen ? '1' : '0');
  const query = params.toString();
  const data = await adminRequest<{ questions: AdminQuestion[] }>(
    `/api/admin/questions${query ? `?${query}` : ''}`,
  );
  return data.questions;
}

export async function createAdminQuestion(level: Level, templateIndex: number): Promise<AdminQuestion> {
  const data = await adminRequest<{ question: AdminQuestion }>('/api/admin/questions', {
    method: 'POST',
    body: JSON.stringify({ level, templateIndex }),
  });
  return data.question;
}

export async function updateAdminQuestion(
  id: number,
  patch: { level?: Level; templateIndex?: number; isOpen?: boolean },
): Promise<AdminQuestion> {
  const data = await adminRequest<{ question: AdminQuestion }>(`/api/admin/questions/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(patch),
  });
  return data.question;
}

export async function regenerateAdminQuestion(id: number): Promise<AdminQuestion> {
  const data = await adminRequest<{ question: AdminQuestion }>(
    `/api/admin/questions/${id}/regenerate`,
    { method: 'POST' },
  );
  return data.question;
}

export async function deleteAdminQuestion(id: number): Promise<void> {
  await adminRequest(`/api/admin/questions/${id}`, { method: 'DELETE' });
}

export async function fetchAdminAttempts(filter?: {
  search?: string;
  status?: string;
  level?: number;
}): Promise<AdminAttempt[]> {
  const params = new URLSearchParams();
  if (filter?.search) params.set('search', filter.search);
  if (filter?.status) params.set('status', filter.status);
  if (filter?.level) params.set('level', String(filter.level));
  const query = params.toString();
  const data = await adminRequest<{ attempts: AdminAttempt[] }>(
    `/api/admin/attempts${query ? `?${query}` : ''}`,
  );
  return data.attempts;
}

export async function deleteAdminAttempt(id: number): Promise<void> {
  await adminRequest(`/api/admin/attempts/${id}`, { method: 'DELETE' });
}

export async function exportAttemptsCsv(): Promise<void> {
  const res = await fetch('/api/admin/attempts/export', { headers: authHeaders() });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error((data as { error?: string }).error ?? 'Ekspor gagal.');
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `hasil-tes-iq-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
