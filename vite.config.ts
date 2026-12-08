import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Nomor versi aplikasi — SATU sumber kebenaran: field "version" di
// package.json. Versi disuntikkan ke bundle sebagai __APP_VERSION__
// (lihat src/version.ts) sehingga footer selalu menampilkan nomor yang
// sama dengan package.json. Saat bump, ubah HANYA package.json.
const pkgVersion: string = JSON.parse(readFileSync('./package.json', 'utf-8')).version;

// https://vitejs.dev/config/
export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify(pkgVersion),
  },
  plugins: [react()],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
  server: {
    // Saat pengembangan, panggilan /api diteruskan ke server Bun (port 3000).
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
});
