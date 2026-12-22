import { defineConfig } from 'vitest/config';

// Tests here build whole landmarks and read the whole style pack: 1-3 s each on a workstation, and
// up to twice what CI usually takes on a slow runner. The same commit built the Trevi Fountain in
// 3.1 s in one run and passed Vitest's 5 s default in the next, which stopped a release.
export default defineConfig({
  test: { testTimeout: 30_000 },
});
