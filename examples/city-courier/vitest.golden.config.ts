import { molenScripts } from '@bendyline/molen-client/vite';
import { defineConfig } from 'vitest/config';
export default defineConfig({
  // Scene scripts are authored in TypeScript; strip types when they are read as text.
  plugins: [molenScripts()],
  // Generous on purpose, as in lantern-dungeon: the browser test boots a Worker game on a software
  // rasterizer and makes ten page waits, each allowed 120s (see the test). The file budget must exceed
  // the sum of those waits, or vitest kills the run first and Playwright's precise "which wait"
  // message is lost.
  //
  // Files run one at a time: each drives its own software-rasterized browser, and three at once
  // starve each other on a 4-vCPU CI runner.
  test: {
    include: ['test/golden/**/*.test.ts'],
    fileParallelism: false,
    testTimeout: 1_260_000,
    hookTimeout: 60_000,
  },
});
