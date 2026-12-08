// Autentikasi admin.
//
//   - Token admin: 6 karakter (A-Z + 0-9), dibuat SEKALI saat seed dengan
//     crypto yang aman, disimpan di tabel settings, selalu terlihat oleh
//     admin di panel, dan bisa dirotasi (token lama langsung tidak berlaku).
//   - Session: login yang berhasil menghasilkan session token acak
//     (disimpan di admin_sessions, kedaluwarsa 24 jam). Semua endpoint
//     /api/admin/* (kecuali /login) wajib memakai header
//     "Authorization: Bearer <session>".
import { randomBytes, randomInt } from 'node:crypto';
import type { Context, Next } from 'hono';
import { getSetting, pruneExpiredSessions, type Db } from './db';

const TOKEN_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
const SESSION_TTL_MS = 24 * 60 * 60 * 1000; // 24 jam

/** Buat token admin 6 karakter (huruf A-Z + angka 0-9) dengan crypto aman. */
export function generateAdminToken(): string {
  let token = '';
  for (let i = 0; i < 6; i++) {
    token += TOKEN_CHARS[randomInt(TOKEN_CHARS.length)];
  }
  return token;
}

/** Buat session token acak (64 karakter hex). */
export function generateSessionToken(): string {
  return randomBytes(32).toString('hex');
}

export async function getAdminToken(db: Db): Promise<string | null> {
  return getSetting(db, 'admin_token');
}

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
