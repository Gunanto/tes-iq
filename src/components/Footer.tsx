// Footer aplikasi — tampil di semua tampilan utama (halaman token, form
// identitas, pilih level, tes, hasil, dan panel admin). Nomor versi dibaca
// dari src/version.ts yang sumbernya package.json (satu sumber kebenaran).
import React from 'react';
import { APP_VERSION } from '../version';

const Footer: React.FC = () => (
  <footer className="border-t border-gray-200 dark:border-slate-700 mt-auto">
    <div className="max-w-6xl mx-auto px-4 py-4 flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 text-center text-xs sm:text-sm text-gray-500 dark:text-slate-400">
      <span>© 2026 GezyTech. Tes Penalaran Raven. Dikembangkan oleh PakGun.</span>
      <span className="hidden sm:inline" aria-hidden="true">
        •
      </span>
      <span className="font-medium text-gray-600 dark:text-slate-300">Versi {APP_VERSION}</span>
    </div>
  </footer>
);

export default Footer;
