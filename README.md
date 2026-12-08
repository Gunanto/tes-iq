Bahasa Indonesia · [English (repo asli)](https://github.com/iq-misc/rpm-iq-exam#readme) · [繁體中文](README-zh-TW.md) · [简体中文](README-zh.md) · [Deutsch](README-de.md)

# Tes IQ

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![GitHub issues](https://img.shields.io/github/issues/Gunanto/tes-iq)](https://github.com/Gunanto/tes-iq/issues)
[![GitHub stars](https://img.shields.io/github/stars/Gunanto/tes-iq)](https://github.com/Gunanto/tes-iq/stargazers)

Aplikasi tes IQ berbasis Matriks Progresif Raven (RPM) — seluruh tampilan berbahasa Indonesia, lengkap dengan panel admin, penyimpanan hasil di server, dan perlindungan anti-intip kunci jawaban.

> Fork dari [iq-misc/rpm-iq-exam](https://github.com/iq-misc/rpm-iq-exam) dengan lisensi MIT. Terima kasih kepada pembuat aslinya.

## Tangkapan Layar

![Tangkapan layar Tes IQ](screenshot.png)

*Contoh soal Level 4 — temukan polanya dan pilih potongan yang hilang*

## Gambaran Umum

Tes IQ adalah aplikasi web berbasis tes Matriks Progresif Raven. Aplikasi ini menyediakan tes pengenalan pola yang tervalidasi secara ilmiah untuk mengukur kemampuan kognitif dan penalaran.

### Fitur Utama

- **Soal RPM Asli**: Soal berbasis pola yang tervalidasi secara ilmiah
- **Tes Adaptif**: Tingkat kesulitan menyesuaikan kemampuan pengguna
- **Analisis Detail**: Hasil dan analisis performa yang menyeluruh
- **Desain Responsif**: Nyaman digunakan di laptop, tablet, dan HP (mobile-first)
- **Aksesibilitas**: Desain inklusif sesuai WCAG 2.1
- **Bahasa Indonesia**: Seluruh antarmuka sudah berbahasa Indonesia
- **Tampilan Modern**: Antarmuka yang intuitif dan menarik
- **Panel Admin**: CRUD soal, manajemen hasil, ekspor CSV, token peserta, dan akun admin (username + password)
- **Anti-Intip Kunci Jawaban**: Kunci jawaban hanya ada di server — peserta tidak bisa melihatnya lewat browser
- **Mode Gelap/Terang**: Tombol bulan/matahari di semua halaman; pilihan tersimpan di browser dan mengikuti preferensi sistem bila belum pernah dipilih
- **Lanjut Setelah Refresh**: Refresh saat mengerjakan langsung kembali ke soal terakhir yang belum dijawab; refresh di panel admin tetap di panel dan tetap login (selama tab tidak ditutup)
- **Footer & Versi**: Footer di semua halaman dengan nomor versi aplikasi (saat ini 1.1.0, lihat bagian "Versi")

### Alur Peserta (tanpa login, wajib token)

1. Masukkan **token peserta** 6 karakter yang dibagikan admin (diverifikasi ke server)
2. Isi identitas: nama, status (Murid/Mahasiswa/Guru/Dosen/Umum), instansi, kecamatan, kabupaten, provinsi — nama, kecamatan, kabupaten, dan provinsi minimal 3 huruf (hanya huruf yang dihitung; spasi, angka, dan tanda baca tidak dihitung, jadi "A A" ditolak); instansi wajib diisi. Isian yang terlalu pendek ditolak dengan pesan di bawah kolom yang salah, dan server juga menolaknya (400).
3. Pilih level (Pemula, Menengah, Lanjutan, Neraka, Khayangan, AI, Singularitas) — level tanpa soal terbuka tampil "Tutup"
4. Kerjakan soal dari server — tiap jawaban langsung dinilai di server, hanya Benar/Salah yang ditampilkan
5. Lihat hasil akhir: skor, IQ, klasifikasi, dan persentil

**Perilaku saat refresh:** bila browser di-refresh di tengah tes, peserta langsung kembali ke soal terakhir yang belum dijawab — tanpa mengulang input token dan data diri. Bila refresh terjadi setelah tes selesai, halaman hasil ditampilkan kembali. Menutup tab mengakhiri tes yang sedang berjalan (harus mulai dari awal lagi).

### Alur Admin (login username + password)

1. Buka halaman utama, klik "Masuk Admin", lalu masukkan username dan password admin
2. Kelola soal: tambah (pilih level + template), edit (ganti level/template — soal dibuat ulang), hapus, buka/tutup, buat ulang, pratinjau
3. Kelola hasil: cari/filter (nama/status/level), hapus, ekspor CSV
4. Pengaturan: lihat dan rotasi **token peserta**, ganti password, ubah username

**Perilaku saat refresh:** bila browser di-refresh saat sedang di panel admin, admin tetap di panel dan tetap login — termasuk tab terakhir yang dibuka (Soal/Hasil/Pengaturan). Menutup tab tetap mengakhiri sesi, jadi harus login lagi.

## Arsitektur Singkat

```
tes-iq/
├── src/                  # Frontend React + TypeScript + Vite + Tailwind
│   ├── App.tsx           # Alur peserta (token → form → tes → hasil) + rute admin
│   ├── api.ts            # Klien API (peserta + admin)
│   ├── components/
│   │   ├── TokenGate.tsx         # Halaman masuk token peserta
│   │   ├── ParticipantForm.tsx   # Form identitas peserta
│   │   ├── LevelSelection.tsx    # Pilih level (status Buka/Tutup dari server)
│   │   ├── PuzzleGame.tsx        # Tampilan tes (soal dari server)
│   │   ├── PatternDisplay.tsx    # Render pola SVG (matriks + opsi)
│   │   ├── QuestionPreview.tsx   # Pratinjau soal (admin saja)
│   │   └── AdminPanel.tsx        # Panel admin (soal, hasil, pengaturan)
│   └── types/game.ts     # Tipe client — TANPA kunci jawaban
└── server/               # Backend Bun + Hono (port 3000)
    ├── index.ts          # Semua endpoint API + penyajian hasil build
    ├── db.ts             # Lapisan database (MariaDB / SQLite fallback)
    ├── puzzleGenerator.ts# Pembangkit soal (hanya di server)
    ├── iq.ts             # Rumus IQ, klasifikasi, persentil (hanya di server)
    ├── templates.ts      # Nama template soal per level (Bahasa Indonesia)
    ├── auth.ts           # Token peserta + akun admin (hash password) + sesi admin
    └── seed.ts           # Buat tabel, token peserta, akun admin default, 30 soal awal
```

### Keamanan Anti-Intip

- Pembangkit soal (`puzzleGenerator.ts`) dan rumus IQ (`iq.ts`) hanya ada di `server/` — tidak masuk bundle JavaScript client.
- Endpoint `POST /api/attempts` mengembalikan soal **tanpa** kunci jawaban.
- Endpoint `POST /api/attempts/:id/answer` hanya mengembalikan `{ correct: boolean }`.
- Selama tes, UI hanya menampilkan Benar/Salah — opsi yang benar tidak pernah disorot.
- Di halaman hasil akhir pun kunci jawaban tidak ditampilkan.
- Bukti: `grep -r "correctAnswer" dist/` tidak menemukan apa pun di hasil build client.

### Database

**Database utama/produksi adalah MariaDB** (via `mysql2`). Skema yang sama juga bisa berjalan di SQLite (`bun:sqlite`) sebagai fallback untuk pengujian lokal di komputer tanpa server MariaDB — mode ini bukan yang direkomendasikan.

Tabel: `settings` (token peserta), `questions` (soal), `attempts` (hasil peserta), `admin_users` (akun admin — password hanya sebagai hash argon2id), `admin_sessions` (sesi admin). Matrix/options soal disimpan sebagai TEXT berisi JSON, timestamp sebagai TEXT format ISO 8601.

## Menyiapkan MariaDB (Komputer Miss Eni)

Langkah ini dilakukan sekali di komputer yang menjalankan server:

1. **Instal MariaDB** (bila belum ada):
   - Linux Mint/Ubuntu: `sudo apt install mariadb-server`
   - Jalankan dan amankan instalasi: `sudo mysql_secure_installation`
2. **Buat database dan pengguna** — masuk ke MariaDB sebagai root lalu jalankan:
   ```sql
   CREATE DATABASE tes_iq CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
   CREATE USER 'tesiq'@'localhost' IDENTIFIED BY 'ganti-dengan-password-yang-kuat';
   GRANT ALL PRIVILEGES ON tes_iq.* TO 'tesiq'@'localhost';
   FLUSH PRIVILEGES;
   ```
3. **Isi file `.env`** di folder proyek (salin dari `.env.example`):
   ```
   DATABASE_URL=mysql://tesiq:ganti-dengan-password-yang-kuat@localhost:3306/tes_iq
   PORT=3000
   ```
4. **Jalankan seed** (membuat tabel, token peserta, akun admin default, dan 30 soal awal):
   ```bash
   bun install
   bun run seed
   ```
   Catat yang ditampilkan seed:
   - **TOKEN PESERTA** 6 karakter — dibagikan kepada peserta yang boleh mengerjakan tes. Token selalu terlihat di tab Pengaturan panel admin.
   - **Akun admin default** (username `admin` + password acak) — hanya ditampilkan saat pertama kali dibuat. Password ini dipakai untuk masuk ke panel admin; setelah login pertama, segera ganti password lewat tab Pengaturan.
   > Seed bersifat idempotent: dijalankan berulang kali pun tidak mengubah token, akun admin, soal, dan hasil yang sudah ada. Seed hanya membuat yang belum ada.
5. **Jalankan aplikasi** (lihat "Menjalankan Aplikasi" di bawah).

> Catatan: bila MariaDB belum terinstal di komputer pengembangan dan hanya ingin mencoba, jalankan seed/server tanpa `DATABASE_URL` (atau `DATABASE_URL=sqlite:./tes-iq.db`) — server memakai SQLite lokal sebagai fallback pengujian.

## Menjalankan Aplikasi

### Prasyarat

- [Bun](https://bun.sh) 1.4.x
- MariaDB (produksi) — lihat "Menyiapkan MariaDB" di atas

### Mode Pengembangan (frontend + server terpisah)

```bash
# Terminal 1 — server API (port 3000)
bun run server

# Terminal 2 — frontend Vite (port 5173, /api di-proxy ke :3000)
bun run dev
```

Buka http://localhost:5173.

### Mode Produksi (satu port)

```bash
bun install
bun run seed        # cukup sekali (atau setiap deploy awal)
bun run build       # hasil build ke dist/
bun run server      # menyajikan dist/ + API di http://localhost:3000
```

### Perintah Lain

```bash
bun run typecheck   # Periksa TypeScript (client + server)
bun run lint        # Periksa ESLint
```

## Variabel Environment

| Variabel     | Wajib | Contoh                                        | Keterangan |
| ------------ | ----- | --------------------------------------------- | ---------- |
| `DATABASE_URL` | Ya (produksi) | `mysql://tesiq:password@localhost:3306/tes_iq` | MariaDB produksi. Bila kosong/`sqlite:...`, server memakai SQLite lokal (fallback dev saja). |
| `PORT`       | Tidak | `3000`                                        | Port server. Default `3000`. |

Salin `.env.example` menjadi `.env` dan isi sesuai kebutuhan. Jangan commit file `.env`.

## Cara Login Admin

1. Buka aplikasi, klik **"Masuk Admin"** di halaman utama.
2. Masukkan **username dan password admin** (akun default dibuat sekali saat `bun run seed` pertama kali: username `admin` + password acak yang dicetak seed).
3. Login berhasil menghasilkan sesi admin yang berlaku **24 jam** (tersimpan di tab browser saja).
4. **Ganti password**: di tab Pengaturan, isi password lama + password baru (minimal 8 karakter). Setelah ganti password, semua sesi admin diputus dan Anda harus login lagi dengan password baru.
5. **Ubah username**: di tab Pengaturan, isi username baru + password saat ini. Sesi Anda tetap berlaku.
6. **Rotasi token peserta**: di tab Pengaturan, klik "Rotasi Token" — token baru langsung dibuat dan token lama seketika tidak berlaku untuk peserta. Sesi admin tidak terpengaruh.

## Redeploy di Server Live

Server live: aplikasi di `/home/ubuntu/tes-iq`, database MariaDB `tes_iq`, service systemd `tes-iq`, HTTPS via Let's Encrypt. Setiap ada perubahan kode baru:

```bash
cd /home/ubuntu/tes-iq
git pull
bun install            # hanya bila package.json berubah
bun run seed            # aman dijalankan ulang — tidak mengubah token, akun admin, soal, atau hasil yang sudah ada
bun run build           # hasil build ke dist/
sudo systemctl restart tes-iq
```

Periksa service: `sudo systemctl status tes-iq`, dan cek API: `curl https://tes-iq.pakgun.web.id/api/health` (harus `{"ok":true,"mode":"mysql"}`).

## Versi

Versi aplikasi saat ini: **1.1.0** (2026-12-08 — menambah Level 7 "Singularitas" dengan 5 pola baru yang menggabungkan 2-3 aturan sekaligus).

**Level 7 — Singularitas** (di atas level 6 "AI", 5 soal, semua template baru — bukan pinjaman):

| Template | Aturan |
| -------- | ------ |
| Operasi XOR bentuk | Sel ke-3 tiap baris/kolom = XOR (selisih simetris) dua sel pertama |
| Dua aturan: baris bentuk, kolom putaran | Baris mengatur jenis bentuk (bersiklus), kolom mengatur putaran (+30° tiap langkah) |
| Deret ganda: jumlah dan putaran | Jumlah bentuk naik 1 tiap langkah; putaran naik 45° searah baris, turun 45° searah kolom |
| Pola bersarang | Bentuk luar besar bersiklus; bentuk kecil di dalamnya mengikuti aturan yang sama |
| Bentuk bergerak | Posisi bergerak searah jarum jam tiap langkah; ukuran bersiklus kecil → sedang → besar |

Pemetaan IQ level 7: basis 145, rentang 130–160. Nilai sempurna 5/5 di level 7 = IQ 160 (lebih tinggi dari sempurna level 6 = 150); 0/5 di level 7 = IQ 130 (batas bawah level 7, sesuai rumus yang sama seperti level lain — IQ dihitung dari level yang dikerjakan dan akurasi).

Satu sumber kebenaran untuk nomor versi adalah field `"version"` di `package.json`. Nilai itu disuntikkan ke bundle oleh Vite (lihat `vite.config.ts` dan `src/version.ts`) dan ditampilkan di footer semua halaman — jadi footer dan `package.json` selalu sama.

Aturan bump (semantic versioning) — setiap commit yang mengubah aplikasi **wajib** menaikkan nomor versi, dan cara bump-nya hanya satu: ubah field `"version"` di `package.json`:

| Perubahan | Bump | Contoh |
| --------- | ---- | ------ |
| Perbaikan / bug | patch | 1.0.0 → 1.0.1 |
| Fitur baru (kompatibel) | minor | 1.0.0 → 1.1.0 |
| Perubahan besar yang tidak kompatibel | major | 1.0.0 → 2.0.0 |

## Endpoint API (Ringkasan)

### Peserta (tanpa login, wajib token)

| Method | Endpoint | Keterangan |
| ------ | -------- | ---------- |
| GET | `/api/health` | Cek server + mode database |
| GET | `/api/levels` | Daftar level + jumlah soal terbuka |
| POST | `/api/token/verify` | Verifikasi token peserta `{ token }` → `{ valid }` |
| POST | `/api/attempts` | Buat attempt (wajib `token` peserta yang valid), kembalikan soal (tanpa kunci jawaban). Nama/kecamatan/kabupaten/provinsi minimal 3 huruf (hanya huruf yang dihitung), bila tidak → 400 |
| POST | `/api/attempts/:id/answer` | Kirim jawaban, kembaliannya hanya `{ correct }` |
| POST | `/api/attempts/:id/finish` | Selesaikan tes, hitung skor/IQ/klasifikasi/persentil |
| GET | `/api/attempts/:id/state` | State attempt untuk lanjut setelah refresh: soal yang sama (tanpa kunci jawaban), jawaban sejauh ini, dan hasil akhir bila sudah selesai |

### Admin (wajib header `Authorization: Bearer <sesi>`)

| Method | Endpoint | Keterangan |
| ------ | -------- | ---------- |
| POST | `/api/admin/login` | Login dengan `{ username, password }` |
| GET | `/api/admin/token` | Lihat token peserta saat ini |
| POST | `/api/admin/token/rotate` | Rotasi token peserta |
| POST | `/api/admin/change-password` | Ganti password `{ username, currentPassword, newPassword }` — semua sesi diputus |
| POST | `/api/admin/change-username` | Ubah username `{ username, currentPassword, newUsername }` — sesi tetap berlaku |
| GET | `/api/admin/templates` | Nama template soal per level |
| GET | `/api/admin/stats` | Statistik ringkas |
| GET/POST | `/api/admin/questions` | Daftar / tambah soal |
| PATCH/DELETE | `/api/admin/questions/:id` | Edit / hapus soal |
| POST | `/api/admin/questions/:id/regenerate` | Buat ulang soal dari template yang sama |
| GET/DELETE | `/api/admin/attempts` (+ `/:id`) | Daftar / hapus hasil |
| GET | `/api/admin/attempts/export` | Ekspor semua hasil ke CSV |

## Teknologi

- Frontend: React 18, TypeScript, Vite, Tailwind CSS
- Backend: Bun, Hono, mysql2 (MariaDB), bun:sqlite (fallback dev)
- State Management: React Context / Zustand
- Testing: Jest, React Testing Library
- Linting: ESLint, Prettier

## Struktur Proyek

```
src/
├── components/        # Komponen yang dapat dipakai ulang
├── pages/            # Komponen halaman
├── hooks/            # Custom hooks
├── utils/            # Fungsi utilitas
├── types/            # Definisi tipe TypeScript
├── styles/           # Gaya global
├── assets/           # Aset statis
└── tests/            # Test files
```

## Testing

```bash
# Jalankan semua tes
npm run test

# Jalankan tes dalam mode watch
npm run test:watch

# Hasilkan laporan cakupan tes
npm run test:coverage
```

## Berkontribusi

Kontribusi sangat diterima! Silakan baca [Panduan Berkontribusi](CONTRIBUTING.md) untuk detailnya.

### Alur Pengembangan

1. Fork repositori ini
2. Buat branch fitur (`git checkout -b feature/fitur-menarik`)
3. Commit perubahan (`git commit -m 'Tambah fitur menarik'`)
4. Push ke branch (`git push origin feature/fitur-menarik`)
5. Buat Pull Request

## Lisensi

Proyek ini dirilis di bawah [Lisensi MIT](LICENSE).

## Keamanan

Jika menemukan masalah keamanan, silakan laporkan mengikuti [Kebijakan Keamanan](.github/SECURITY.md) kami.

## Dukungan

- Laporan Bug: [Issue Tracker](https://github.com/Gunanto/tes-iq/issues)
- Pertanyaan & Diskusi: [Discussions](https://github.com/Gunanto/tes-iq/discussions)
- Dokumentasi: [Wiki](https://github.com/Gunanto/tes-iq/wiki)

## Rencana Pengembangan

- [ ] Jenis soal tambahan
- [ ] Statistik detail dan pelacakan progres
- [ ] Konfigurasi tes kustom
- [ ] Fitur tim/organisasi
- [ ] Kemampuan integrasi API
- [ ] Fitur ekspor data

## Ucapan Terima Kasih

- Para peneliti Matriks Progresif Raven
- [iq-misc/rpm-iq-exam](https://github.com/iq-misc/rpm-iq-exam) sebagai proyek asli yang di-fork
- Komunitas open source
- Semua kontributor

## Statistik

![GitHub repo size](https://img.shields.io/github/repo-size/Gunanto/tes-iq)
![GitHub commit activity](https://img.shields.io/github/commit-activity/m/Gunanto/tes-iq)
![GitHub last commit](https://img.shields.io/github/last-commit/Gunanto/tes-iq)

---

Rasakan asesmen kognitif yang lebih baik dengan Tes IQ!

<!-- BEGIN gh-mutual-linking -->

### Related projects

- [puzzle-games](https://github.com/oss-awesome/puzzle-games): Awesome list of 2,200+ small OSS puzzle games/tooling on GitHub
- [life](https://github.com/tui-apps/life): Animated Conway's Game of Life in your terminal (Go, Bubble Tea)
- [algebra-visual](https://github.com/tui-apps/algebra-visual): Live terminal function grapher: plot y = f(x) as you type (Go, Bubble Tea, ntcharts)
- [gmv](https://github.com/iq-misc/gmv): Greater Male Variability in IQ: Upper Tail Ratio Analysis up to IQ 175
- [qiskit-getting-started](https://github.com/didvc/qiskit-getting-started): Learn quantum computing with Qiskit! Comprehensive tutorials, examples, and algorithms for beginners. Features Bell states, quantum…
- [prolog-logic-puzzle-solver](https://github.com/didvc/prolog-logic-puzzle-solver): Interactive logic puzzle solver using Prolog and WebAssembly with step-by-step reasoning visualization
- [Kuso-Physics](https://github.com/KusoGames/Kuso-Physics): Open-source chaos physics game. Built with Next.js. Easily self-host on GitHub Pages.
<!-- END gh-mutual-linking -->
