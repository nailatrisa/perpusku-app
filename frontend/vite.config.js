import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Versi paling aman untuk build Netlify.
// Tidak ada strict check yang bikin build gagal.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
  },
});