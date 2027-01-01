import { copyFile, mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { delimiter, dirname, join, resolve } from 'node:path';
import { buildPack } from '@bendyline/molen-pack/node';
import type { StylePackDoc } from '@bendyline/molen-worldgen/kernel';
import { afterAll, beforeAll, beforeEach, expect, it, vi } from 'vitest';
import { loadRegionAtlasFromDisk, loadStylePackFromDisk } from '../src/ops/index';

// The worldgen ops read a few documents from the packs a project lists. Opening a pack's source
// directory as a pack reads and hashes all it holds: gigabytes of models, for the default pack.
const opened = vi.hoisted((): string[] => []);
vi.mock('@bendyline/molen-pack/node', async (original) => {
  const node = await original<typeof import('@bendyline/molen-pack/node')>();
  const openPackAt: typeof node.openPackAt = (source, ...rest) => {
    opened.push(source);
    return node.openPackAt(source, ...rest);
  };
  return { ...node, openPackAt };
});

const CONTENT = resolve(__dirname, '../../../content');
const previousPacks = process.env.MOLEN_PACKS;
let dir: string;
let atlas: Record<string, unknown>;

/** A pack source directory holding one atlas, told from others by its title. */
async function atlasPack(title: string): Promise<string> {
  const pack = join(dir, title);
  await mkdir(pack, { recursive: true });
  await writeFile(join(pack, 'atlas.json'), JSON.stringify({ ...atlas, title }));
  await writeFile(
    join(pack, 'molen-pack.source.json'),
    JSON.stringify({
      format: 'molen/pack-source@1',
      id: `example.${title}`,
      version: '1.0.0',
      provides: { atlas: 'atlas.json' },
    }),
  );
  return pack;
}

/** A project in its own directory: ops find a project from any directory under its own. */
async function project(packs: unknown[]): Promise<string> {
  const path = join(dir, 'project', 'project.json');
  await mkdir(dirname(path), { recursive: true });
  const scenes = { main: 'main.scene.json' };
  await writeFile(
    path,
    JSON.stringify({ format: 'molen/project@1', name: 'listed', scenes, packs }),
  );
  return path;
}

beforeAll(async () => {
  dir = await mkdtemp(join(tmpdir(), 'molen-listed-packs-'));
  const shipped = JSON.parse(await readFile(join(CONTENT, 'earth/world.atlas.json'), 'utf8'));
  atlas = { ...shipped, regions: shipped.regions.slice(0, 1) };
});
beforeEach(() => {
  opened.length = 0;
  delete process.env.MOLEN_PACKS;
});
afterAll(async () => {
  await rm(dir, { recursive: true, force: true });
  if (previousPacks === undefined) delete process.env.MOLEN_PACKS;
  else process.env.MOLEN_PACKS = previousPacks;
});

it('reads documents from listed source directories without opening them whole', async () => {
  const projectPath = await project([{ id: 'example.first', source: '../first' }]);
  await atlasPack('first');
  expect((await loadRegionAtlasFromDisk(undefined, { projectPath })).title).toBe('first');
  // MOLEN_PACKS comes after the project's packs, and the last one that has a document wins.
  process.env.MOLEN_PACKS = [await atlasPack('second'), await atlasPack('third')].join(delimiter);
  expect((await loadRegionAtlasFromDisk(undefined, { projectPath })).title).toBe('third');
  expect(opened).toEqual([]);
});

it('opens a pinned source directory whole, to check its hash', async () => {
  const pack = await atlasPack('pinned');
  const { manifest } = await buildPack(pack, { outDir: join(dir, 'built') });
  const pinned = (contentHash: string) =>
    project([{ id: 'example.pinned', source: '../pinned', contentHash }]);
  const right = await pinned(manifest.contentHash);
  expect((await loadRegionAtlasFromDisk(undefined, { projectPath: right })).title).toBe('pinned');
  expect(opened).toEqual([pack]);
  const wrong = await pinned(`sha256:${'0'.repeat(64)}`);
  await expect(loadRegionAtlasFromDisk(undefined, { projectPath: wrong })).rejects.toThrow(
    /contentHash/,
  );
});

it('names the settings file a listed directory lacks', async () => {
  process.env.MOLEN_PACKS = dir;
  await expect(loadRegionAtlasFromDisk(undefined, { cwd: dir })).rejects.toThrow(
    /molen-pack\.source\.json/,
  );
});

it('opens a listed pack file once for a style pack and everything beside it', async () => {
  const pack = join(dir, 'styles');
  const shipped = JSON.parse(
    await readFile(join(CONTENT, 'worldgen/stylepack.json'), 'utf8'),
  ) as StylePackDoc;
  const style = 'molen.worldgen.generic.box';
  const styles = { [style]: shipped.styles[style] as string };
  const root = { ...shipped, styles, scatter: {}, assets: {}, defaults: { style, rules: [] } };
  for (const path of [
    ...Object.values(styles),
    ...Object.values(shipped.materials),
    ...(shipped.interiors !== undefined ? [shipped.interiors] : []),
  ]) {
    await mkdir(dirname(join(pack, path)), { recursive: true });
    await copyFile(join(CONTENT, 'worldgen', path), join(pack, path));
  }
  await writeFile(join(pack, 'stylepack.json'), JSON.stringify(root));
  // The atlas pack has neither landmarks nor fonts, so looking for them goes through the list.
  process.env.MOLEN_PACKS = (
    await buildPack(await atlasPack('zipped'), { outDir: join(dir, 'built') })
  ).path;
  const loaded = await loadStylePackFromDisk(join(pack, 'stylepack.json'), { cwd: dir });
  expect(Object.keys(loaded.pack.archstyles)).toEqual([style]);
  expect(loaded.landmarks).toBeUndefined();
  expect(loaded.fonts).toBeUndefined();
  expect(opened).toEqual([process.env.MOLEN_PACKS]);
});
