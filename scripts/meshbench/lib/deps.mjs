/**
 * Third-party modules, resolved through the tooling package so the bench adds no dependency and
 * no workspace member of its own (the pattern of packages/entities/scripts/model-sheet.mjs).
 */
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const here = dirname(fileURLToPath(import.meta.url));
export const benchRoot = resolve(here, '..');
export const repo = resolve(benchRoot, '../..');
export const require = createRequire(resolve(repo, 'packages/tooling/package.json'));

const load = async (name) => import(pathToFileURL(require.resolve(name)).href);

export const THREE = await load('three');
export const gltf = await load('@gltf-transform/core');
export const { PNG } = require('pngjs');
export const threeRoot = resolve(dirname(require.resolve('three')), '..');

export async function playwright() {
  const mod = await load('playwright');
  return mod.chromium ?? mod.default.chromium;
}

export const sha256 = (data) => createHash('sha256').update(data).digest('hex');
