import { defineConfig } from 'tsdown';

export default defineConfig({
  entry: ['src/kernel.ts', 'src/client.ts'],
  format: 'esm',
  dts: true,
  clean: true,
  deps: { neverBundle: ['three', '@bendyline/molen-client'] },
  // Named chunks keep every file under the package-content gate's per-chunk limit as the package
  // grows. This is code; geographic catalogs and sign artwork remain in the content packs. A group
  // also takes whatever its modules import, so the order matters: the first group to reach a module
  // keeps it.
  outputOptions: {
    codeSplitting: {
      groups: [
        // Pure code both entries use. It comes first so that no renderer group takes any of it:
        // `/kernel` runs in workers and Node, and must not import three.js to reach a road grade.
        {
          name: 'grading',
          test: /[/\\](?:grade-separation|road-earthworks|street-fit|tunnel-portals)\.ts$/,
          minShareCount: 2,
        },
        { name: 'shared', test: /[/\\]src[/\\][a-z0-9-]+\.ts$/, minShareCount: 2 },
        // The renderer, for `/client` alone.
        { name: 'water-surface', test: /[/\\]water-(?:surf|ripples|wakes|stages)\.ts$/ },
        { name: 'ground-material', test: /[/\\]ground-material\.ts$/ },
        { name: 'surface-renderer', test: /[/\\]surface-client\.ts$/ },
        { name: 'tunnels', test: /[/\\]tunnels\.ts$/ },
      ],
    },
  },
});
