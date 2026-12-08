Bahasa Indonesia · [English (repo asli)](https://github.com/iq-misc/rpm-iq-exam#readme) · [繁體中文](README-zh-TW.md) · [简体中文](README-zh.md) · [Deutsch](README-de.md)

# Tes IQ

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![GitHub issues](https://img.shields.io/github/issues/Gunanto/tes-iq)](https://github.com/Gunanto/tes-iq/issues)
[![GitHub stars](https://img.shields.io/github/stars/Gunanto/tes-iq)](https://github.com/Gunanto/tes-iq/stargazers)
[![Demo](https://img.shields.io/badge/Demo-Live-brightgreen)](https://rpmtest.pages.dev/)

Aplikasi tes IQ (SPA) berbasis Matriks Progresif Raven (RPM) — seluruh tampilan sudah diterjemahkan ke Bahasa Indonesia.

> Fork dari [iq-misc/rpm-iq-exam](https://github.com/iq-misc/rpm-iq-exam) dengan lisensi MIT. Terima kasih kepada pembuat aslinya.

## [Demo Langsung](https://rpmtest.pages.dev/)

Coba aplikasinya di https://rpmtest.pages.dev/ (demo repo asli, tampilannya masih Bahasa Inggris).

## Tangkapan Layar

![Tangkapan layar Tes IQ](screenshot.png)

*Contoh soal Level 4 — temukan polanya dan pilih potongan yang hilang*

## Gambaran Umum

Tes IQ adalah aplikasi web modern (SPA) berbasis tes Matriks Progresif Raven. Aplikasi ini menyediakan tes pengenalan pola yang tervalidasi secara ilmiah untuk mengukur kemampuan kognitif dan penalaran.

### Fitur Utama

- Soal RPM Asli: Soal berbasis pola yang tervalidasi secara ilmiah
- Tes Adaptif: Tingkat kesulitan menyesuaikan kemampuan pengguna
- Analisis Detail: Hasil dan analisis performa yang menyeluruh
- Desain Responsif: Nyaman digunakan di semua perangkat
- Aksesibilitas: Desain inklusif sesuai WCAG 2.1
- Bahasa Indonesia: Seluruh antarmuka sudah berbahasa Indonesia
- Tampilan Modern: Antarmuka yang intuitif dan menarik

## Mulai Cepat

### Prasyarat

- Node.js 18.0 atau lebih baru (atau [Bun](https://bun.sh))
- npm, yarn, atau bun

### Instalasi

```bash
# Clone repositori
git clone https://github.com/Gunanto/tes-iq.git

# Masuk ke folder proyek
cd tes-iq

# Instal dependensi
npm install
# atau: bun install

# Jalankan server pengembangan
npm run dev
# atau: bun run dev
```

### Build

```bash
# Build produksi
npm run build
# atau: bun run build

# Pratinjau hasil build
npm run preview
```

## Cara Menggunakan

1. Mulai Tes: Pilih level dari halaman utama
2. Jawab Soal: Pilih jawaban yang paling tepat dari pola yang ditampilkan
3. Progres: Otomatis lanjut ke soal berikutnya setelah menjawab
4. Lihat Hasil: Cek analisis detail setelah tes selesai

### Tentang Soal RPM

Matriks Progresif Raven:
- Mengukur kemampuan mengenali pola
- Tes kecerdasan yang tidak bergantung pada bahasa
- Indikator kecerdasan cair yang diakui secara ilmiah
- Banyak digunakan di bidang pendidikan, psikologi, dan HR

## Teknologi

- Frontend: React 18
- TypeScript: Pengembangan yang type-safe
- Build Tool: Vite
- Styling: Tailwind CSS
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
