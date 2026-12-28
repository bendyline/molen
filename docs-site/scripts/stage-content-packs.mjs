// The public site's pack transport matches the shipped world viewer: a small
// worldgen metadata core plus geographic model archives opened only on demand.
// With `modelArchives: false` only the core packs are staged, and the archives are
// never written: they are gigabytes, and staging them only to delete them again ran
// the Site workflow out of disk. A style pack whose archives an index does not list
// falls back to procedural buildings.
//
// A content directory with a build.mjs generates part of its pack into a gitignored directory
// (content/dioramas erases script types into dist/), so it runs before that pack is built.
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { access, readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { buildPack } from '@bendyline/molen-pack/node';
import { buildRegionalPacks } from '../../examples/world-explorer/scripts/build-regional-packs.mjs';
// By path: the docs site depends on molen-pack only, and this is a build step of the workspace.
import { withTypeCatalog } from '../../packages/earth/dist/type-catalog.mjs';
import { parseStructureDirectory } from '../../packages/worldgen-earth/dist/kernel.mjs';

export async function stageContentPacks(
  contentDir,
  outDir,
  { reuseFromDir, modelArchives = true } = {},
) {
  const placements = [];
  let earth;
  try {
    earth = JSON.parse(await readFile(join(contentDir, 'earth/molen-pack.source.json'), 'utf8'));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  const provided = earth?.provides?.structures ?? [];
  for (const path of Array.isArray(provided) ? provided : [provided]) {
    const doc = JSON.parse(await readFile(join(contentDir, 'earth', path), 'utf8'));
    if (doc.format === 'molen/structure-placement-index@1') {
      for (const shard of Object.values(parseStructureDirectory(doc).shards)) {
        const region = JSON.parse(await readFile(join(contentDir, 'earth', shard.path), 'utf8'));
        placements.push(...region.entries);
      }
    } else placements.push(...doc.entries);
  }
  const packs = [];
  const directories = (await readdir(contentDir, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
  for (const name of directories) {
    const source = join(contentDir, name);
    try {
      await access(join(source, 'molen-pack.source.json'));
    } catch (error) {
      if (error.code === 'ENOENT') continue;
      throw error;
    }
    if (name === 'worldgen') {
      const built = await buildRegionalPacks(source, {
        outDir,
        placements,
        reuseFromDir,
        modelArchives,
      });
      const core = JSON.parse(await readFile(join(source, 'molen-pack.source.json'), 'utf8'));
      const archives = Object.keys(built.routes.archives).length;
      packs.push(
        modelArchives
          ? `${core.id}@${core.version} + ${archives} model archives`
          : `${core.id}@${core.version} (${archives} model archives left out)`,
      );
    } else {
      const build = join(source, 'build.mjs');
      if (existsSync(build)) {
        execFileSync(process.execPath, [build], { cwd: source, stdio: 'inherit' });
      }
      const built = await buildPack(source, { outDir, prepare: withTypeCatalog() });
      packs.push(`${built.manifest.id}@${built.manifest.version}`);
    }
  }
  return packs;
}
