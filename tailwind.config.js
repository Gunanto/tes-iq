/** @type {import('tailwindcss').Config} */
export default {
  // Mode gelap berbasis class: <html class="dark">. Pilihan tema disimpan
  // di localStorage (lihat src/theme.ts) dan diterapkan sebelum React
  // dimuat lewat skrip kecil di index.html.
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {},
  },
  plugins: [],
};
