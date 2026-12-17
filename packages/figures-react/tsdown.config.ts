import { defineConfig } from 'tsdown';
export default defineConfig({
  entry: ['src/index.ts'],
  format: 'esm',
  dts: true,
  clean: true,
  deps: { neverBundle: ['react', 'react/jsx-runtime', 'three', /^@bendyline\/molen-figures/] },
});
