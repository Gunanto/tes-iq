// Autentikasi.
//
//   - Token PESERTA: 6 karakter (A-Z + 0-9), dibuat SEKALI saat seed dengan
//     crypto yang aman, disimpan di tabel settings, selalu terlihat oleh
//     admin di panel, dan bisa dirotasi (token lama langsung tidak berlaku,
//     termasuk untuk peserta). CATATAN: kunci di tabel settings tetap
//     bernama "admin_token" demi kompatibilitas dengan database live yang
//     sudah berisi token C1L4GV — jangan diganti namanya.
//   - Admin: login dengan USERNAME + PASSWORD. Password hanya disimpan
//     sebagai hash (Bun.password = argon2id), tidak pernah plaintext.
//     Akun admin default ("admin") dibuat sekali saat seed bila belum ada
//     admin sama sekali.
//   - Session: login yang berhasil menghasilkan session token acak
//     (disimpan di admin_sessions, kedaluwarsa 24 jam). Semua endpoint
//     /api/admin/* (kecuali /login) wajib memakai header
//     "Authorization: Bearer <session>".
/// <reference path="../node_modules/bun-types/index.d.ts" />
import { randomBytes, randomInt } from 'node:crypto';
import type { Context, Next } from 'hono';
import { getSetting, pruneExpiredSessions, type Db } from './db';

const TOKEN_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const PASSWORD_CHARS =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 jam

/** Buat token peserta 6 karakter (huruf A-Z + angka 0-9) dengan crypto aman. */
export function generateParticipantToken(): string {
  let token = '';
  for (let i = 0; i < 6; i++) {
    token += TOKEN_CHARS[randomInt(TOKEN_CHARS.length)];
  }
  return token;
}

/** Buat password acak yang aman (12 karakter huruf + angka). */
export function generateAdminPassword(): string {
  let password = '';
  for (let i = 0; i < 12; i++) {
    password += PASSWORD_CHARS[randomInt(PASSWORD_CHARS.length)];
  }
  return password;
}

/** Buat session token acak (64 karakter hex). */
export function generateSessionToken(): string {
  return randomBytes(32).toString('hex');
}

/** Token peserta yang sedang berlaku (null bila belum dibuat). */
export async function getParticipantToken(db: Db): Promise<string | null> {
  return getSetting(db, 'admin_token');
}

/** Periksa token peserta (dibandingkan tanpa membedakan huruf besar/kecil). */
export async function verifyParticipantToken(db: Db, token: string): Promise<boolean> {
  const stored = await getParticipantToken(db);
  if (!stored || !token) return false;
  return stored === token.trim().toUpperCase();
}

// ---------------------------------------------------------------------------
// Akun admin (username + password hash)
// ---------------------------------------------------------------------------

export interface AdminUserRow {
  id: number;
  username: string;
  passwordHash: string;
  createdAt: string;
}

/** Hash password dengan argon2id (bawaan Bun.password). */
export async function hashPassword(password: string): Promise<string> {
  return Bun.password.hash(password);
}

/** Periksa password terhadap hash yang tersimpan. */
export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  return Bun.password.verify(password, hash);
}

export async function getAdminUserByUsername(
  db: Db,
  username: string,
): Promise<AdminUserRow | null> {
  return db.get<AdminUserRow>('SELECT * FROM admin_users WHERE username = ?', [username]);
}

export async function getAdminUserById(db: Db, id: number): Promise<AdminUserRow | null> {
  return db.get<AdminUserRow>('SELECT * FROM admin_users WHERE id = ?', [id]);
}

export async function countAdminUsers(db: Db): Promise<number> {
  const row = await db.get<{ n: number }>('SELECT COUNT(*) AS n FROM admin_users');
  return row?.n ?? 0;
}

export async function createAdminUser(
  db: Db,
  username: string,
  passwordHash: string,
): Promise<number> {
  const res = await db.run(
    'INSERT INTO admin_users (username, passwordHash, createdAt) VALUES (?, ?, ?)',
    [username, passwordHash, new Date().toISOString()],
  );
  return res.insertId;
}

export async function updateAdminPassword(
  db: Db,
  id: number,
  passwordHash: string,
): Promise<void> {
  await db.run('UPDATE admin_users SET passwordHash = ? WHERE id = ?', [passwordHash, id]);
}

export async function updateAdminUsername(
  db: Db,
  id: number,
  username: string,
): Promise<void> {
  await db.run('UPDATE admin_users SET username = ? WHERE id = ?', [username, id]);
}

/** Hapus SEMUA sesi admin (dipakai setelah ganti password — wajib login ulang). */
export async function deleteAllAdminSessions(db: Db): Promise<void> {
  await db.run('DELETE FROM admin_sessions');
}

// ---------------------------------------------------------------------------
// Sesi admin
// ---------------------------------------------------------------------------

/** Buat sesi baru untuk admin, kembalikan token + waktu kedaluwarsa. */
export async function createAdminSession(
  db: Db,
): Promise<{ token: string; expiresAt: string }> {
  await pruneExpiredSessions(db);
  const token = generateSessionToken();
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS).toISOString();
  await db.run('INSERT INTO admin_sessions (token, expiresAt) VALUES (?, ?)', [
    token,
    expiresAt,
  ]);
  return { token, expiresAt };
}

/** Periksa apakah session token masih berlaku. */
export async function verifyAdminSession(db: Db, token: string): Promise<boolean> {
  if (!token) return false;
  const row = await db.get<{ expiresAt: string }>(
    'SELECT expiresAt FROM admin_sessions WHERE token = ?',
    [token],
  );
  if (!row) return false;
  if (new Date(row.expiresAt).getTime() < Date.now()) {
    await db.run('DELETE FROM admin_sessions WHERE token = ?', [token]);
    return false;
  }
  return true;
}

/** Middleware Hono: tolak bila tidak ada session admin yang valid. */
export function requireAdmin(db: Db) {
  return async (c: Context, next: Next) => {
    const header = c.req.header('Authorization') ?? '';
    const token = header.startsWith('Bearer ') ? header.slice('Bearer '.length) : '';
    const ok = await verifyAdminSession(db, token);
    if (!ok) {
      return c.json({ error: 'Sesi admin tidak valid atau sudah kedaluwarsa. Silakan login lagi.' }, 401);
    }
    await next();
  };
}
