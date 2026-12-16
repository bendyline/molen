import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: ['src/index.ts', 'src/client.ts', 'src/earth.ts'],
  format: 'esm',
  dts: true,
  clean: true,
  // The client half draws with the host's one three.js and molen client.
  deps: {
    neverBundle: [/^three(\/.*)?$/, '@bendyline/molen-client', /^@bendyline\/molen-client\//],
  },
});
