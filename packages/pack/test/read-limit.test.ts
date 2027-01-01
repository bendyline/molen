import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, relative } from 'node:path';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { listPackSource, PACK_SOURCE_FILE, readPackSource } from '../src/node';

// A pack can hold more files than a process may have open, so its source is read a few at a time.
// The sources it leaves out can be many times more again, so their directories are not read.
const reads = vi.hoisted(() => ({
  open: 0,
  most: 0,
  total: 0,
  failOn: '',
  directories: [] as string[],
}));
vi.mock('node:fs/promises', async (original) => {
  const fs = await original<typeof import('node:fs/promises')>();
  const readFile = async (path: string, ...rest: []) => {
    reads.total++;
    reads.open++;
    reads.most = Math.max(reads.most, reads.open);
    try {
      if (reads.failOn !== '' && path.endsWith(reads.failOn)) throw new Error('unreadable');
      return await fs.readFile(path, ...rest);
    } finally {
      reads.open--;
    }
  };
  const readdir = (path: string, options: { withFileTypes: true }) => {
    reads.directories.push(path);
    return fs.readdir(path, options);
  };
  return { ...fs, readFile, readdir };
});

const FILES = 500;
const name = (index: number) => `docs/${String(index).padStart(4, '0')}.json`;
let dir: string;
beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'molen-pack-reads-'));
  await mkdir(join(dir, 'docs'));
  for (let i = 0; i < FILES; i++) await writeFile(join(dir, name(i)), JSON.stringify(i));
  await writeFile(
    join(dir, PACK_SOURCE_FILE),
    JSON.stringify({ format: 'molen/pack-source@1', id: 'example.many', version: '1.0.0' }),
  );
  Object.assign(reads, { open: 0, most: 0, total: 0, failOn: '', directories: [] });
});
afterEach(() => rm(dir, { recursive: true, force: true }));

it('reads a large source directory a bounded number of files at a time, in order', async () => {
  const { files } = await readPackSource(dir);
  expect(files.map((file) => file.path)).toEqual(Array.from({ length: FILES }, (_, i) => name(i)));
  expect(files.map((file) => JSON.parse(new TextDecoder().decode(file.bytes)))).toEqual(
    Array.from({ length: FILES }, (_, i) => i),
  );
  expect(reads.most).toBeGreaterThan(1);
  expect(reads.most).toBeLessThanOrEqual(64);
});

it('rejects when a file cannot be read, and starts no more reads', async () => {
  reads.failOn = name(10).slice('docs/'.length);
  await expect(readPackSource(dir)).rejects.toThrow('unreadable');
  expect(reads.total).toBeLessThan(FILES / 2);
});

it('lists what a pack holds without reading the directories it leaves out whole', async () => {
  const files = [
    'source/model.json',
    'source/deep/model.json',
    'sources/kept.json',
    'docs/deep/draft.json',
    'docs/deep/kept.json',
    'docs/cache/index.json',
    'cache/index.json',
    'sets/a/raw/scan.json',
    'sets/a/kept.json',
  ];
  for (const path of files) {
    await mkdir(dirname(join(dir, path)), { recursive: true });
    await writeFile(join(dir, path), '{}');
  }
  await writeFile(
    join(dir, PACK_SOURCE_FILE),
    JSON.stringify({
      format: 'molen/pack-source@1',
      id: 'example.sources',
      version: '1.0.0',
      exclude: ['source/**', '**/cache/**', 'sets/*/raw/**', 'docs/**/draft.json', 'docs/0*.json'],
    }),
  );
  const { paths } = await listPackSource(dir);
  expect(paths).toEqual(['docs/deep/kept.json', 'sets/a/kept.json', 'sources/kept.json']);
  const read = reads.directories.map((path) => relative(dir, path).replaceAll('\\', '/'));
  expect(read.sort()).toEqual(['', 'docs', 'docs/deep', 'sets', 'sets/a', 'sources']);
});
