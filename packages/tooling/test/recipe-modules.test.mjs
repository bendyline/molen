import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve, sep } from 'node:path';
import { afterEach, expect, it } from 'vitest';
import { recipeModulesHash } from '../scripts/recipe-modules.mjs';

const roots = [];
afterEach(async () => {
  for (const directory of roots.splice(0)) {
    expect(resolve(directory).startsWith(`${resolve(tmpdir())}${sep}molen-recipe-modules-`)).toBe(
      true,
    );
    await rm(directory, { recursive: true, force: true });
  }
});

/** A recipe that imports a helper, which imports data; the engine build and packages are not code. */
async function recipe(files = {}) {
  const directory = await mkdtemp(join(tmpdir(), 'molen-recipe-modules-'));
  roots.push(directory);
  const all = {
    'pkg/models/recipe.mjs':
      "import { box } from '../dist/kernel.mjs';\nimport earcut from 'earcut';\nimport { outward } from '../scripts/helper.mjs';\nexport const build = outward(box);\n",
    'pkg/scripts/helper.mjs':
      "import faces from './faces.json' with { type: 'json' };\nexport const outward = (draw) => [draw, faces];\n",
    'pkg/scripts/faces.json': '{"grade": -5}\n',
    ...files,
  };
  for (const [path, text] of Object.entries(all)) {
    await mkdir(dirname(join(directory, path)), { recursive: true });
    await writeFile(join(directory, path), text);
  }
  return recipeModulesHash(join(directory, 'pkg/models/recipe.mjs'), directory);
}

it('hashes the modules a recipe imports by repository path, wherever the checkout is', async () => {
  const hash = await recipe();
  expect(hash).toMatch(/^sha256:[0-9a-f]{64}$/);
  expect(await recipe()).toBe(hash);
  expect(
    await recipe({
      'pkg/scripts/helper.mjs':
        "import faces from './faces.json' with { type: 'json' };\r\nexport const outward = (draw) => [draw, faces];\r\n",
    }),
    'a CRLF checkout',
  ).toBe(hash);
});

it('changes when a module the recipe imports changes, not only the recipe', async () => {
  const hash = await recipe();
  expect(
    await recipe({
      'pkg/scripts/helper.mjs':
        "import faces from './faces.json' with { type: 'json' };\nexport const outward = (draw) => [faces, draw];\n",
    }),
  ).not.toBe(hash);
  expect(await recipe({ 'pkg/scripts/faces.json': '{"grade": -4}\n' })).not.toBe(hash);
});

it('fails on an import that is missing instead of hashing less', async () => {
  await expect(
    recipe({ 'pkg/scripts/helper.mjs': "export { outward } from './missing.mjs';\n" }),
  ).rejects.toThrow(/missing\.mjs/);
});
