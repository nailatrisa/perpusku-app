export const API_BASE_URL = import.meta.env.VITE_API_URL || (
  import.meta.env.DEV ? 'http://localhost:3000/api' : '/api'
);

export const UPLOAD_BASE_URL = (import.meta.env.VITE_UPLOAD_URL
  || API_BASE_URL.replace(/\/api\/?$/, '/uploads')).replace(/\/+$/, '');
