import { molenScripts } from '@bendyline/molen-client/vite';
import { defineConfig } from 'vite';
import { linkPublicDir } from '../shared/link-public.mjs';
import { thirdPartyNotices } from '../shared/third-party-notices.mjs';
import { EARTH_VIEW_TERRAIN } from './src/terrain-regions';

// THIRD-PARTY-NOTICES.txt in the build: the licences of the packages the page and Worker bundle.
const notices = thirdPartyNotices();

export default defineConfig({
  // The build links the packs instead of copying them, and keeps only the regions this view loads.
  plugins: [molenScripts(), linkPublicDir({ terrain: EARTH_VIEW_TERRAIN }), notices.page],
  worker: { plugins: () => [notices.worker] },
  // Relative asset URLs, so one production build plays from any directory (molen.dev/play).
  base: './',
  // Reuse the World Explorer's Seattle and Sammamish terrain packages and content packs rather
  // than keeping copies; dev reuses prepared packs and production prebuild refreshes them.
  publicDir: '../world-explorer/public',
  build: {
    target: 'es2022',
    // main.ts mounts with a top-level `await` and the client lazy-loads its WebGPU driver; three
    // and the client in their own chunk keep that lazy import from waiting on the entry. The
    // dioramas' lazy scripting runtime shares the kernel and figures with the Earth view, so the
    // Earth client and everything it imports statically join them; lazy chunks stay lazy.
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['three', '@bendyline/molen-client', '@bendyline/molen-earth/client'],
        },
      },
    },
  },
});
