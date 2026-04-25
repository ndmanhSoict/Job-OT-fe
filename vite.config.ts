import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
const srcPath = decodeURIComponent(
  new URL('./src', (import.meta as ImportMeta & { url: string }).url).pathname
);

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': srcPath,
    },
  },
  server: {
    port: 5173,
  },
});
