import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_');
  const isLoopbackUrl = (url) => /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?(?:\/|$)/i.test(url);

  if (mode === 'production' && !env.VITE_API_URL) {
    throw new Error('VITE_API_URL wajib diatur untuk build production.');
  }

  if (process.env.NETLIFY && (isLoopbackUrl(env.VITE_API_URL || '')
    || isLoopbackUrl(env.VITE_UPLOAD_URL || ''))) {
    throw new Error('URL API dan upload di Netlify tidak boleh menggunakan localhost.');
  }

  return {
    plugins: [react()],
    server: {
      port: 5173,
      host: true,
    },
  };
});