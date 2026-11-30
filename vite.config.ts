import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ command }) => ({
  // GitHub Pages serves the site at /specdojo/. Dev and Playwright stay at /.
  base: command === 'build' ? '/specdojo/' : '/',
  plugins: [react()],
  server: { host: '127.0.0.1', port: 4731, strictPort: true },
  preview: { host: '127.0.0.1', port: 4731, strictPort: true },
  build: { chunkSizeWarningLimit: 5000 },
  worker: { format: 'es' },
}));
