// Tipe Bun (bun:sqlite) — direferensikan lewat path karena nama paketnya
// "bun-types", bukan "bun".
/// <reference path="../node_modules/bun-types/index.d.ts" />

// Lapisan database dua mode dengan skema dan antarmuka yang sama.
//
//   - Mode "mysql" (PRODUKSI / RESMI): MariaDB via mysql2, dipakai bila
//     DATABASE_URL diawali "mysql://". Ini database utama yang wajib dipakai
//     di komputer Miss Eni dan di server produksi.
//   - Mode "sqlite" (FALLBACK DEV): SQLite via bun:sqlite, dipakai bila
//     DATABASE_URL diawali "sqlite:" atau tidak diisi. HANYA untuk pengujian
//     lokal di environment tanpa server MariaDB — bukan database yang
//     direkomendasikan.
//
// Kedua mode memakai placeholder "?" yang sama, menyimpan matrix/options
// sebagai TEXT berisi JSON, dan timestamp sebagai TEXT format ISO 8601.
// Perbedaan DDL yang ditangani: AUTO_INCREMENT (MariaDB) vs AUTOINCREMENT
// (SQLite), dan TINYINT(1) (MariaDB) vs INTEGER 0/1 (SQLite) untuk boolean.
import { Database } from 'bun:sqlite';
import mysql from 'mysql2/promise';

export type DbMode = 'mysql' | 'sqlite';

export interface Db {
  mode: DbMode;
  all<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T[]>;
  get<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T | null>;
  run(sql: string, params?: unknown[]): Promise<{ insertId: number; affectedRows: number }>;
  exec(sql: string): Promise<void>;
  close(): Promise<void>;
}

// ---------------------------------------------------------------------------
// DDL — ditulis dua varian karena MariaDB dan SQLite berbeda sintaks.
// Kolom dan nama tabel SAMA di kedua mode.
// ---------------------------------------------------------------------------

const DDL_MYSQL = `
CREATE TABLE IF NOT EXISTS settings (
  \`key\` VARCHAR(64) PRIMARY KEY,
  value TEXT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS questions (
  id INT AUTO_INCREMENT PRIMARY KEY,
  level INT NOT NULL,
  template VARCHAR(16) NOT NULL,
  matrix TEXT NOT NULL,
  options TEXT NOT NULL,
  correctAnswer INT NOT NULL,
  isOpen TINYINT(1) NOT NULL DEFAULT 1,
  createdAt TEXT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS attempts (
  id INT AUTO_INCREMENT PRIMARY KEY,
  nama VARCHAR(255) NOT NULL,
  status VARCHAR(32) NOT NULL,
  instansi VARCHAR(255) NOT NULL,
  kecamatan VARCHAR(255) NOT NULL,
  kabupaten VARCHAR(255) NOT NULL,
  provinsi VARCHAR(255) NOT NULL,
  level INT NOT NULL,
  questionIds TEXT NOT NULL,
  score INT NULL,
  totalQuestions INT NOT NULL,
  iq INT NULL,
  klasifikasi VARCHAR(64) NULL,
  persentil INT NULL,
  answers TEXT NULL,
  startedAt TEXT NOT NULL,
  finishedAt TEXT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS admin_sessions (
  token VARCHAR(128) PRIMARY KEY,
  expiresAt TEXT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
CREATE TABLE IF NOT EXISTS admin_users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(64) NOT NULL UNIQUE,
  passwordHash TEXT NOT NULL,
  createdAt TEXT NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
`;

const DDL_SQLITE = `
CREATE TABLE IF NOT EXISTS settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS questions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  level INTEGER NOT NULL,
  template TEXT NOT NULL,
  matrix TEXT NOT NULL,
  options TEXT NOT NULL,
  correctAnswer INTEGER NOT NULL,
  isOpen INTEGER NOT NULL DEFAULT 1,
  createdAt TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS attempts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nama TEXT NOT NULL,
  status TEXT NOT NULL,
  instansi TEXT NOT NULL,
  kecamatan TEXT NOT NULL,
  kabupaten TEXT NOT NULL,
  provinsi TEXT NOT NULL,
  level INTEGER NOT NULL,
  questionIds TEXT NOT NULL,
  score INTEGER NULL,
  totalQuestions INTEGER NOT NULL,
  iq INTEGER NULL,
  klasifikasi TEXT NULL,
  persentil INTEGER NULL,
  answers TEXT NULL,
  startedAt TEXT NOT NULL,
  finishedAt TEXT NULL
);
CREATE TABLE IF NOT EXISTS admin_sessions (
  token TEXT PRIMARY KEY,
  expiresAt TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS admin_users (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  username TEXT NOT NULL UNIQUE,
  passwordHash TEXT NOT NULL,
  createdAt TEXT NOT NULL
);
`;

// ---------------------------------------------------------------------------
// Implementasi MySQL (MariaDB) via mysql2
// ---------------------------------------------------------------------------

class MysqlDb implements Db {
  readonly mode: DbMode = 'mysql';
  private pool: mysql.Pool;

  constructor(url: string) {
    // mysql2 createPool hanya menerima satu argumen, jadi URL mysql://
    // diurai menjadi opsi koneksi (host, port, user, password, database).
    const u = new URL(url);
    this.pool = mysql.createPool({
      host: u.hostname || 'localhost',
      port: u.port ? Number(u.port) : 3306,
      user: decodeURIComponent(u.username),
      password: decodeURIComponent(u.password),
      database: decodeURIComponent(u.pathname.replace(/^\//, '')),
      waitForConnections: true,
      connectionLimit: 10,
      // MariaDB memakai utf8mb4 agar karakter Indonesia tersimpan benar.
      charset: 'utf8mb4',
    });
  }

  async all<T>(sql: string, params: unknown[] = []): Promise<T[]> {
    const [rows] = await this.pool.execute(sql, params as never[]);
    return rows as T[];
  }

  async get<T>(sql: string, params: unknown[] = []): Promise<T | null> {
    const rows = await this.all<T>(sql, params);
    return rows.length > 0 ? rows[0] : null;
  }

  async run(
    sql: string,
    params: unknown[] = [],
  ): Promise<{ insertId: number; affectedRows: number }> {
    const [result] = await this.pool.execute(sql, params as never[]);
    const header = result as mysql.ResultSetHeader;
    return { insertId: header.insertId ?? 0, affectedRows: header.affectedRows ?? 0 };
  }

  async exec(sql: string): Promise<void> {
    // mysql2 execute() tidak menerima banyak statement sekaligus, jadi
    // pecah DDL per statement.
    for (const stmt of sql.split(';')) {
      const trimmed = stmt.trim();
      if (trimmed) await this.pool.query(trimmed);
    }
  }

  async close(): Promise<void> {
    await this.pool.end();
  }
}

// ---------------------------------------------------------------------------
// Implementasi SQLite (fallback dev) via bun:sqlite
// ---------------------------------------------------------------------------

class SqliteDb implements Db {
  readonly mode: DbMode = 'sqlite';
  private db: Database;

  constructor(path: string) {
    this.db = new Database(path, { create: true });
  }

  async all<T>(sql: string, params: unknown[] = []): Promise<T[]> {
    return this.db.query(sql).all(...(params as never[])) as T[];
  }

  async get<T>(sql: string, params: unknown[] = []): Promise<T | null> {
    const row = this.db.query(sql).get(...(params as never[]));
    return (row as T | undefined) ?? null;
  }

  async run(
    sql: string,
    params: unknown[] = [],
  ): Promise<{ insertId: number; affectedRows: number }> {
    const info = this.db.query(sql).run(...(params as never[]));
    return {
      insertId: Number(info.lastInsertRowid ?? 0),
      affectedRows: info.changes ?? 0,
    };
  }

  async exec(sql: string): Promise<void> {
    this.db.exec(sql);
  }

  async close(): Promise<void> {
    this.db.close();
  }
}

// ---------------------------------------------------------------------------
// Pembuka koneksi + pembuatan skema
// ---------------------------------------------------------------------------

export interface DbConfig {
  databaseUrl?: string;
}

/** Tentukan mode dari DATABASE_URL. */
export function resolveMode(databaseUrl?: string): DbMode {
  if (databaseUrl && databaseUrl.startsWith('mysql://')) return 'mysql';
  return 'sqlite';
}

export async function openDb(config: DbConfig = {}): Promise<Db> {
  const url = config.databaseUrl ?? process.env.DATABASE_URL ?? '';
  const mode = resolveMode(url);
  let db: Db;
  if (mode === 'mysql') {
    db = new MysqlDb(url);
  } else {
    const path = url.startsWith('sqlite:') ? url.slice('sqlite:'.length) : './tes-iq.db';
    db = new SqliteDb(path || './tes-iq.db');
  }
  await db.exec(mode === 'mysql' ? DDL_MYSQL : DDL_SQLITE);
  return db;
}

/** Ambil nilai dari tabel settings (null bila belum ada). */
export async function getSetting(db: Db, key: string): Promise<string | null> {
  const row = await db.get<{ value: string }>(
    'SELECT value FROM settings WHERE `key` = ?',
    [key],
  );
  return row ? row.value : null;
}

/**
 * Simpan nilai ke tabel settings (upsert tanpa sintaks khusus vendor:
 * coba UPDATE dulu, bila tidak ada baris yang berubah maka INSERT).
 */
export async function setSetting(db: Db, key: string, value: string): Promise<void> {
  const res = await db.run('UPDATE settings SET value = ? WHERE `key` = ?', [value, key]);
  if (res.affectedRows === 0) {
    await db.run('INSERT INTO settings (`key`, value) VALUES (?, ?)', [key, value]);
  }
}

/** Hapus sesi admin yang sudah kedaluwarsa. */
export async function pruneExpiredSessions(db: Db): Promise<void> {
  await db.run('DELETE FROM admin_sessions WHERE expiresAt < ?', [new Date().toISOString()]);
}
