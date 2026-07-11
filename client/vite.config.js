import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';

const r = (p) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    allowedHosts: ['flowtask.local', 'app.flowtask.local'],
    proxy: {
      '/api': {
        target: 'http://localhost:8000',
        changeOrigin: true,
      },
    },
  },
  resolve: {
    alias: {
      '@':           r('./src'),
      '@components': r('./src/components'),
      '@pages':      r('./src/pages'),
      '@hooks':      r('./src/hooks'),
      '@contexts':   r('./src/contexts'),
      '@styles':     r('./src/styles'),
      '@assets':     r('./src/assets'),
      '@utils':      r('./src/utils'),
      '@apis':       r('./src/apis'),
      '@store':            r('./src/store'),
      '@constants':        r('./src/constants'),
      '@websiteComponents': r('./src/websiteComponents'),
    },
  },
})
