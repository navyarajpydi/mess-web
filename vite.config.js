import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
    proxy: {
      '/api/auth': 'http://127.0.0.1:4001',
      '/api/hostels': 'http://127.0.0.1:4001',
      '/api/menus': 'http://127.0.0.1:4001',
      '/api/meals': 'http://127.0.0.1:4002',
      '/api/headcount': 'http://127.0.0.1:4002',
      '/api/credits': 'http://127.0.0.1:4002',
      '/api/stats': 'http://127.0.0.1:4002',
    },
  },
});
