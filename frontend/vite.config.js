import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Konfigurasi Vite paling standar dan aman.
// Tidak ada strict check yang bikin build Netlify gagal.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
  },
});