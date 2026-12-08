// Mode gelap/terang — pilihan tema disimpan di localStorage (bertahan
// saat refresh dan saat tab ditutup), bila belum ada pilihan tersimpan
// mengikuti preferensi sistem (prefers-color-scheme).
//
// Tema diterapkan sebagai class "dark" pada <html> (Tailwind v3 dengan
// darkMode: 'class'). Skrip kecil di index.html menerapkan class yang sama
// sebelum React dimuat, supaya halaman tidak berkedip terang saat dibuka
// dalam mode gelap.

export type Theme = 'light' | 'dark';

const THEME_KEY = 'tes-iq-theme';

function readStoredTheme(): Theme | null {
  try {
    const t = localStorage.getItem(THEME_KEY);
    return t === 'dark' || t === 'light' ? t : null;
  } catch {
    return null;
  }
}

function systemPrefersDark(): boolean {
  try {
    return window.matchMedia('(prefers-color-scheme: dark)').matches;
  } catch {
    return false;
  }
}

/** Tema awal: pilihan tersimpan, atau preferensi sistem bila belum ada. */
export function getInitialTheme(): Theme {
  return readStoredTheme() ?? (systemPrefersDark() ? 'dark' : 'light');
}

/** Terapkan tema ke <html> dan simpan pilihan pengguna. */
export function applyTheme(theme: Theme): void {
  try {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }
}
