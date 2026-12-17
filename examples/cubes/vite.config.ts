import { defineConfig } from 'vite';
import { thirdPartyNotices } from '../shared/third-party-notices.mjs';

// THIRD-PARTY-NOTICES.txt in the build: the licences of the packages the page and Worker bundle.
const notices = thirdPartyNotices();

export default defineConfig({
  // Relative asset URLs, so one production build plays from any directory (molen.dev/play hosts
  // the samples beneath subdirectories).
  base: './',
  plugins: [notices.page],
  // The kernel Worker is an ES module, bundled like the page.
  worker: { format: 'es', plugins: () => [notices.worker] },
  build: {
    target: 'es2022',
    // main.ts mounts with a top-level `await`, and the client lazy-loads its WebGPU driver. By
    // default Rollup puts three.js and the client in the entry chunk, so the lazy chunk imports
    // the entry while the entry is still suspended at that `await`: the import never settles and
    // the page stays blank in every browser with a WebGPU adapter. Their own chunk breaks the cycle.
    rollupOptions: { output: { manualChunks: { vendor: ['three', '@bendyline/molen-client'] } } },
  },
});
