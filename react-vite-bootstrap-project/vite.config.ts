import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'node:path';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
    },
  },
  server: {
    port: 5173,
    open: false,
    proxy: {
      // Обход CORS для локальной разработки, пока вопрос не решён на бэке
      // (см. buyer_mvp/api.ts и бриф, раздел 10). В проде используется
      // VITE_API_BASE напрямую, прокси в билд не попадает.
      '/api/v1/catalog': {
        target: 'https://testapi.vnespecplanpodaz.online',
        changeOrigin: true,
      },
    },
  },
  build: {
    outDir: 'dist',
    // The browsers that Vite 5 supported by default. Vite 7 would drop Safari 14-15 and Chrome 87-106.
    target: ['es2020', 'edge88', 'firefox78', 'chrome87', 'safari14'],
    sourcemap: true,
  },
  test: {
    exclude: ['e2e/**', 'node_modules/**', 'dist/**'],
  },
});
