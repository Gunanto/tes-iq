// Tombol toggle mode gelap/terang (ikon bulan/matahari).
// Dipakai di semua tampilan utama: halaman token, form, pilih level,
// tes, hasil, dan panel admin — state tema dipegang App.tsx.
import React from 'react';
import { Moon, Sun } from 'lucide-react';
import type { Theme } from '../theme';

interface ThemeToggleProps {
  theme: Theme;
  onToggle: () => void;
}

const ThemeToggle: React.FC<ThemeToggleProps> = ({ theme, onToggle }) => (
  <button
    type="button"
    onClick={onToggle}
    title={theme === 'dark' ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
    aria-label={theme === 'dark' ? 'Ganti ke mode terang' : 'Ganti ke mode gelap'}
    className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-white/80 dark:bg-slate-800/80 text-gray-600 dark:text-slate-300 hover:text-gray-900 dark:hover:text-white shadow-sm border border-gray-200 dark:border-slate-700 transition-colors"
  >
    {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
  </button>
);

export default ThemeToggle;
