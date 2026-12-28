import { mkdir, mkdtemp, readdir, readFile, realpath, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { build } from 'vite';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { linkPublicDir } from '../../shared/link-public.mjs';

let root: string;

async function put(path: string, text: string) {
  await mkdir(join(root, path, '..'), { recursive: true });
  await writeFile(join(root, path), text);
}

/** A production build of a one-page sample over a public directory like the World Explorer's. */
async function buildSample(options?: Parameters<typeof linkPublicDir>[0]) {
  await build({
    configFile: false,
    root: join(root, 'sample'),
    publicDir: '../public',
    logLevel: 'silent',
    plugins: [linkPublicDir(options)],
  });
  const files = await readdir(join(root, 'sample/dist'), { recursive: true, withFileTypes: true });
  return files
    .filter((entry) => entry.isFile())
    .map((entry) => join(entry.parentPath, entry.name).slice(join(root, 'sample/dist/').length))
    .map((path) => path.replaceAll('\\', '/'))
    .sort();
}

const inode = async (path: string) => (await stat(join(root, path))).ino;

describe('the World Explorer public directory in a sample build', () => {
  beforeEach(async () => {
    // Resolved, because macOS's temporary directory is a symlink and Vite resolves its root.
    root = await realpath(await mkdtemp(join(tmpdir(), 'molen-link-public-')));
    await put('sample/index.html', '<!doctype html><title>Bundled</title>');
    await put('public/index.html', 'a public file the bundle also writes');
    await put('public/packs/index.json', '{"packs":{}}');
    await put('public/packs/example.models-0123456789ab.zip', 'archive');
    await put('public/packs/example.entities/0123456789ab/car.glb', 'car');
    await put('public/terrain/sammamish/tiles.pmtiles', 'sammamish');
    await put('public/terrain/kyoto/tiles.pmtiles', 'kyoto');
  });
  afterEach(async () => {
    vi.unstubAllEnvs();
    await rm(root, { recursive: true, force: true });
  });

  it('links the packs, copies what is rewritten in place and keeps the bundled page', async () => {
    expect(await buildSample()).toEqual([
      'index.html',
      'packs/example.entities/0123456789ab/car.glb',
      'packs/example.models-0123456789ab.zip',
      'packs/index.json',
      'terrain/kyoto/tiles.pmtiles',
      'terrain/sammamish/tiles.pmtiles',
    ]);
    for (const file of [
      'example.models-0123456789ab.zip',
      'example.entities/0123456789ab/car.glb',
    ]) {
      expect(await inode(`sample/dist/packs/${file}`)).toBe(await inode(`public/packs/${file}`));
    }
    // A later pack build rewrites the index; this build keeps the one that names its own packs.
    expect(await inode('sample/dist/packs/index.json')).not.toBe(
      await inode('public/packs/index.json'),
    );
    expect(await readFile(join(root, 'sample/dist/index.html'), 'utf8')).toContain('Bundled');

    // Vite empties dist before the next build, which removes the links and never the packs.
    await buildSample();
    expect(await readFile(join(root, 'public/packs/example.models-0123456789ab.zip'), 'utf8')).toBe(
      'archive',
    );
  });

  it('leaves out the terrain regions a sample does not load', async () => {
    const terrain = (files: string[]) => files.filter((file) => file.startsWith('terrain/'));
    expect(terrain(await buildSample({ terrain: ['sammamish'] }))).toEqual([
      'terrain/sammamish/tiles.pmtiles',
    ]);
    expect(terrain(await buildSample({ terrain: [] }))).toEqual([]);
    expect(await readdir(join(root, 'sample/dist'))).not.toContain('terrain');
  });

  it('steps aside for the golden build, which links the directory itself', async () => {
    vi.stubEnv('MOLEN_SKIP_PUBLIC_COPY', '1');
    expect(await buildSample()).toEqual(['index.html']);
  });
});
