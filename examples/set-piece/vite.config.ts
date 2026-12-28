import { defineConfig } from 'vite';
import { linkPublicDir } from '../shared/link-public.mjs';
import { thirdPartyNotices } from '../shared/third-party-notices.mjs';

// THIRD-PARTY-NOTICES.txt in the build: the licences of the packages the page and Worker bundle.
const notices = thirdPartyNotices();

export default defineConfig({
  base: './',
  // The build links the packs instead of copying them, and leaves the explorer's terrain out: the
  // set stands on none.
  plugins: [linkPublicDir({ terrain: [] }), notices.page],
  worker: { plugins: () => [notices.worker] },
  // The content packs the World Explorer prepares (pnpm dev:prepare): the set's car and aircraft.
  publicDir: '../world-explorer/public',
  // Served from its built dist as it is, so a rebuild of the package shows on reload.
  optimizeDeps: { exclude: ['@bendyline/molen-stage'] },
  build: {
    target: 'es2022',
    rollupOptions: {
      output: { manualChunks: { vendor: ['three', '@bendyline/molen-client'] } },
    },
  },
});
