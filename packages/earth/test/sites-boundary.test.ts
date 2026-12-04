import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

// `@bendyline/molen-earth/sites` is pure: a host fits a site in a page before any 3D loads, in a
// worker, or in Node. It may reach the map override rules and the kernel's subpaths, never
// three.js, the client, or the kernel root (which loads SES and locks down the host page).
// Type-only imports count: they end up in the published declarations.
const ALLOWED = new Set([
  '@bendyline/molen-worldgen-earth/kernel',
  '@bendyline/molen-terrain/kernel',
  '@bendyline/molen-kernel/determinism',
]);
const SPECIFIERS = /(?:import|export)\s[^'"]*?from\s+['"]([^'"]+)['"]|import\s+['"]([^'"]+)['"]/g;

const root = dirname(dirname(fileURLToPath(import.meta.url)));

function specifiers(file: string): string[] {
  return [...readFileSync(file, 'utf8').matchAll(SPECIFIERS)].map((m) => m[1] ?? m[2] ?? '');
}

/** Every package an entry reaches through its relative imports, with the chain that reached it. */
function packagesReached(entry: string, resolveRelative: (from: string, spec: string) => string) {
  const via = new Map<string, string | undefined>([[entry, undefined]]);
  const queue = [entry];
  const reached: string[] = [];
  for (let file = queue.shift(); file !== undefined; file = queue.shift()) {
    for (const spec of specifiers(file)) {
      if (!spec.startsWith('.')) {
        const chain = [relative(root, file)];
        for (let at = via.get(file); at !== undefined; at = via.get(at))
          chain.unshift(relative(root, at));
        reached.push(`${spec} (${chain.join(' -> ')})`);
        continue;
      }
      const next = resolveRelative(file, spec);
      if (!via.has(next)) {
        via.set(next, file);
        queue.push(next);
      }
    }
  }
  return { files: [...via.keys()], reached };
}

const outside = (reached: readonly string[]): string[] =>
  reached.filter((entry) => !ALLOWED.has(entry.split(' ')[0] as string));

describe('the /sites boundary', () => {
  it('source reachable from src/sites.ts imports only the override rules and kernel subpaths', () => {
    const toSource = (from: string, spec: string): string =>
      join(dirname(from), `${spec.replace(/\.js$/, '')}.ts`);
    const { files, reached } = packagesReached(join(root, 'src/sites.ts'), toSource);
    expect(files.length).toBeGreaterThanOrEqual(4);
    expect(outside(reached)).toEqual([]);
    // Nothing of the view: no client module but the import-free building types.
    expect(
      files
        .map((file) => relative(root, file).split('\\').join('/'))
        .filter((file) => file.startsWith('src/client/')),
    ).toEqual(['src/client/building-hit.ts']);
  });

  it('the published entry and declarations import no three.js, client or kernel root', () => {
    const entry = join(root, 'dist/sites.mjs');
    expect(existsSync(entry), 'build before testing: dist/sites.mjs is missing').toBe(true);
    const sameFile = (from: string, spec: string): string => join(dirname(from), spec);
    expect(outside(packagesReached(entry, sameFile).reached)).toEqual([]);
    const declarations = join(root, 'dist/sites.d.mts');
    expect(existsSync(declarations)).toBe(true);
    const toDeclaration = (from: string, spec: string): string =>
      join(dirname(from), spec.replace(/\.mjs$/, '.d.mts'));
    expect(outside(packagesReached(declarations, toDeclaration).reached)).toEqual([]);
  });
});
