import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Proxy /api và /uploads sang backend Express (cổng 5000)
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:5000',
      '/uploads': 'http://localhost:5000',
    },
  },
});
