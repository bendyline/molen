import { defineConfig } from 'vite';

export default defineConfig({
  base: './',
  // The content packs the World Explorer prepares (pnpm dev:prepare): the set's car and aircraft.
  publicDir: '../world-explorer/public',
  // Served from its built dist as it is, so a rebuild of the package shows on reload.
  optimizeDeps: { exclude: ['@bendyline/molen-stage'] },
  build: {
    target: 'es2022',
    copyPublicDir: process.env.MOLEN_SKIP_PUBLIC_COPY !== '1',
    rollupOptions: {
      output: { manualChunks: { vendor: ['three', '@bendyline/molen-client'] } },
    },
  },
});
