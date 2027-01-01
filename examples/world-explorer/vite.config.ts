import { molenScripts } from '@bendyline/molen-client/vite';
import { defineConfig } from 'vite';
import { linkPublicDir } from '../shared/link-public.mjs';
import { thirdPartyNotices } from '../shared/third-party-notices.mjs';

// THIRD-PARTY-NOTICES.txt in the build: the licences of the packages the page and Worker bundle.
const notices = thirdPartyNotices();

export default defineConfig({
  // The build links the gigabytes of content packs in public/ into dist instead of copying them.
  plugins: [molenScripts(), linkPublicDir(), notices.page],
  worker: { plugins: () => [notices.worker] },
  // Relative asset URLs, so one production build plays from any directory (molen.dev/play hosts
  // the samples beneath subdirectories).
  base: './',
  build: {
    target: 'es2022',
    rollupOptions: {
      input: {
        main: 'index.html',
        structures: 'structures.html',
        sky: 'sky.html',
        signs: 'road-signs.html',
        model: 'model.html',
      },
    },
  },
});
