import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: ['src/kernel.ts', 'src/client.ts', 'src/look.ts', 'src/designer.ts', 'src/schema.ts'],
  format: 'esm',
  dts: true,
  clean: true,
  deps: { neverBundle: ['three', '@bendyline/molen-client'] },
});
