import { defineConfig } from 'vitest/config';

// The parity tests start a browser to draw a scene with three.js's own renderer, so they run as
// their own task (test:golden), like the other packages' browser suites.
export default defineConfig({
  test: {
    include: ['test/golden/**/*.test.ts'],
    fileParallelism: false,
    testTimeout: 180_000,
    hookTimeout: 60_000,
  },
});
