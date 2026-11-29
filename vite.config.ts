import { fileURLToPath, URL } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  // Relative paths in the built site, so the folder works wherever it is uploaded, a subfolder included.
  base: './',
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  // three.js ships in its own chunk, loaded after first paint; it is expected to be large.
  build: { chunkSizeWarningLimit: 700 },
  // Pre-bundle these up front so the first page load does not trigger a re-optimise and reload.
  optimizeDeps: { include: ['react', 'react-dom/client', 'motion/react', 'lenis/react', 'three'] },
  // IPv4 loopback on purpose: some locked-down machines refuse connections to ::1.
  server: { host: '127.0.0.1', port: 5173 },
  preview: { host: '127.0.0.1', port: 4173 },
});
