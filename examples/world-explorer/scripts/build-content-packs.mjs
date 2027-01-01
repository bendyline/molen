import { buildGroundCatalogs } from '../../../packages/worldgen-earth/scripts/build-ground-catalogs.mjs';
import { buildPlacementCatalogs } from '../../../packages/worldgen-earth/scripts/build-placement-catalogs.mjs';
import { readStructurePlacements } from '../../../packages/worldgen-earth/scripts/placement-sources.mjs';
// Build the content packs the explorer loads (entities, the default style pack, the earth atlas
// and business catalog, the star catalog, the sound bank, the diorama scenes) from the
// repository's content/ sources into public/packs, with an index.json. public/packs is
// gitignored; content/ is the source of truth.

import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { withTypeCatalog } from '@bendyline/molen-earth/type-catalog';
import { buildPack } from '@bendyline/molen-pack/node';
import { buildEntityPack } from './build-entity-pack.mjs';
import { buildRegionalPacks } from './build-regional-packs.mjs';
import { CONTENT_PACKS, prebuildContent } from './refresh-content-packs.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const content = resolve(root, '../../content');
const outDir = resolve(root, 'public/packs');
// MOLEN_PACK_COMPRESSION=store writes the packs uncompressed. Deflating the models in JavaScript is
// most of this build, and a test run only reads them locally.
const compression = process.env.MOLEN_PACK_COMPRESSION === 'store' ? 'store' : undefined;

// Several examples run this as their prebuild; a build that already ran it says so
// (scripts/build-site-inputs.mjs).
if (process.env.MOLEN_SKIP_PACK_BUILD === '1') {
  console.log('Content packs: already built by this run.');
  process.exit(0);
}

await buildGroundCatalogs();
await buildPlacementCatalogs();
for (const name of CONTENT_PACKS) {
  // content/dioramas generates its pack's dist/ (scripts with their types erased) first.
  prebuildContent(resolve(content, name));
  const build = name === 'entities' ? buildEntityPack : buildPack;
  // Packs that provide entity types also carry a type catalog and a document per heavy type, so a
  // view reads an aircraft's definition when one is about to fly, not all of them at load.
  const built = await build(resolve(content, name), {
    outDir,
    compression,
    prepare: withTypeCatalog(),
  });
  console.log(`${built.manifest.id}: ${built.file} (${Math.round(built.size / 1024)} KB)`);
}
const placements = (await readStructurePlacements()).entries;
const { removed } = await buildRegionalPacks(resolve(content, 'worldgen'), {
  outDir,
  placements,
  compression,
  onBuilt: (id, entry) => console.log(`${id}: ${entry.file} (${Math.round(entry.size / 1024)} KB)`),
});
if (removed.length) console.log(`Removed ${removed.length} superseded model archives.`);
