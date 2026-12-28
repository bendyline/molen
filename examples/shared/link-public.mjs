// The World Explorer's public/ directory (its terrain regions and content packs) in the production
// builds of the samples that serve it: the explorer itself, the Earth view and the set piece.
//
// Vite copies a public directory whole. This one holds every content pack, the landmark model
// archives included, which are gigabytes and grow with each batch of models; a copy in each of
// three dists is what filled the Site workflow's runner. linkPublicDir() replaces Vite's copy: it
// hard-links the packs, so a dist costs no second copy of them, and leaves out terrain regions the
// sample never loads, which molen.dev would otherwise publish once more per sample (GitHub Pages
// publishes at most 1 GB).
//
// Vite copies the public directory before it writes the bundle, so a bundled file replaces a public
// one. Here the public files arrive after the bundle, and never replace a file that is there.
//
// The golden build sets MOLEN_SKIP_PUBLIC_COPY=1 and links the whole directory itself, once for
// all its samples (scripts/build-golden.mjs, with linkTree below).
import { constants, copyFile, link, mkdir, readdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';

/**
 * Hard-links every file under `from` into the same place under `to`, which is what Vite's
 * public-directory copy produces without a second copy of the bytes. A file already there is kept.
 *
 * `include(path)` says which files and directories to take, and `copy(path)` which files to copy
 * instead: a linked file that is later rewritten in place changes in both directories. Both are
 * given the path below `from`, with forward slashes.
 */
export async function linkTree(
  from,
  to,
  { include = () => true, copy = () => false, below = '' } = {},
) {
  await mkdir(to, { recursive: true });
  for (const entry of await readdir(from, { withFileTypes: true })) {
    const source = join(from, entry.name);
    const target = join(to, entry.name);
    const path = `${below}${entry.name}`;
    if (!include(path)) continue;
    if (entry.isDirectory()) {
      await linkTree(source, target, { include, copy, below: `${path}/` });
      continue;
    }
    try {
      if (copy(path)) await copyFile(source, target, constants.COPYFILE_EXCL);
      else await link(source, target);
    } catch (error) {
      if (error.code === 'EEXIST') continue;
      // Another volume, or a filesystem without hard links: copy, as Vite would have.
      if (!['EXDEV', 'EPERM', 'ENOTSUP', 'ENOSYS'].includes(error.code)) throw error;
      await copyFile(source, target);
    }
  }
}

/**
 * Only the packs are linked: their files are named by a hash of their bytes, so none is rewritten,
 * except the index that lists them. Terrain is small beside them and is copied.
 */
const linked = (path) => path.startsWith('packs/') && path !== 'packs/index.json';

/**
 * A Vite plugin that puts the config's public directory into a production build in place of Vite's
 * own copy. `terrain` names the regions (`terrain/<id>/`) the sample loads; the default is all.
 *
 * @param {{ terrain?: readonly string[] }} [options]
 * @returns {import('vite').Plugin}
 */
export function linkPublicDir({ terrain } = {}) {
  let from = '';
  let to = '';
  return {
    name: 'molen-link-public-dir',
    apply: 'build',
    config: () => ({ build: { copyPublicDir: false } }),
    configResolved(config) {
      from = config.publicDir;
      to = resolve(config.root, config.build.outDir);
    },
    async writeBundle() {
      if (process.env.MOLEN_SKIP_PUBLIC_COPY === '1') return;
      const include = (path) => {
        const [top, region] = path.split('/');
        if (terrain === undefined || top !== 'terrain') return true;
        return region === undefined ? terrain.length > 0 : terrain.includes(region);
      };
      await linkTree(from, to, { include, copy: (path) => !linked(path) });
    },
  };
}
