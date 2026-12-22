import { molenScripts } from '@bendyline/molen-client/vite';
import { defineConfig } from 'vitest/config';
export default defineConfig({
  // Scene scripts are authored in TypeScript; strip types when they are read as text.
  plugins: [molenScripts()],
  // Generous on purpose: the browser test boots a Worker game on a software rasterizer and makes
  // twelve page waits, each allowed 120s (see the test). The file budget must exceed the sum of
  // those waits, or vitest kills the run first and Playwright's precise "which wait" message is
  // lost. A healthy machine finishes far inside this.
  //
  // Files run one at a time, as in world-explorer: each drives its own software-rasterized browser,
  // and three at once on a 4-vCPU CI runner starved the browser test's first screenshot.
  test: {
    include: ['test/golden/**/*.test.ts'],
    fileParallelism: false,
    testTimeout: 1_500_000,
    hookTimeout: 60_000,
  },
});
