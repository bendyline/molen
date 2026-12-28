// Stage the playable samples and the content packs into the built site. Runs after
// `vitepress build` (the `build` script), because VitePress empties .vitepress/dist first.
//
//   /play/               examples/home/dist   the samples gallery
//   /play/<id>/          examples/<id>/dist   each sample's production build
//   /packs/index.json    content/<pack>/      the core content packs, a molen/pack-index@1 index
//                                            whose `file` entries sit beside it, so
//                                            `molen pack fetch https://molen.dev/packs/index.json`
//                                            resolves them relative to the index URL. The landmark
//                                            model archives are left out (see below).
//   /models/             content/*/source/       the model catalog: every model the packs ship,
//                                            with thumbnails, cut by model-library.mjs
//
// The samples that load content packs (dist/packs/) are staged without them: their pages get
// `<meta name="molen-packs" content="…">` naming ASSETS_INDEX, every pack including the landmark
// model archives, on qualla.com's CDN (published from molen's packs by qualla-internal's
// `npm run build:molen-assets` and `scripts/sync-to-r2.sh --assets`: small packs as one zip each,
// larger ones unzipped; see `hostPacks` in @bendyline/molen-pack/node). The archives are gigabytes;
// GitHub Pages publishes at most 1 GB. Publish `_a` for a release before deploying its site.
//
// For the same limit, terrain is published once: a sample that serves regions of the World
// Explorer's (the Earth view) is staged without them, and its pages get
// `<meta name="molen-terrain" content="../world-explorer/terrain/">`.
//
// Every build it stages carries THIRD-PARTY-NOTICES.txt, the licence texts of the packages its
// scripts bundle (examples/shared/third-party-notices.mjs): the site's own at the root, and each
// sample's beside its index.html. A build without one is not staged.
//
// VitePress never sees these directories: they are plain static files copied in after it finishes,
// so it builds no route, search entry or page for them. `.vitepress/config.mts` keeps root-relative
// links to them out of its client-side router.
//
// The script never builds a sample: that is each example's own `build`, which the root
// `predocs:site:build` (scripts/build-site-inputs.mjs) runs first. In a plain `pnpm -r build` the
// ordering comes from this package's devDependencies — every example is one — so the check below
// that the declared list matches examples/ on disk is what keeps a new sample from being staged
// before it is built. A missing or root-absolute build
// fails the step instead of publishing a partial gallery.
import { access, cp, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { NOTICES_FILE } from '../../examples/shared/third-party-notices.mjs';
import { stageModelLibrary } from './model-library.mjs';
import { repoRoot, siteDir } from './packages.mjs';
import { stageContentPacks } from './stage-content-packs.mjs';

const outDir = join(siteDir, '.vitepress', 'dist');
const playDir = join(outDir, 'play');
const packsDir = join(outDir, 'packs');
const modelsDir = join(outDir, 'models');
const examplesDir = join(repoRoot, 'examples');
const contentDir = join(repoRoot, 'content');
const GALLERY = 'home';
/** The sample whose public directory holds the terrain regions the others serve too. */
const TERRAIN_SAMPLE = 'world-explorer';
/** The pack index the hosted samples read; MOLEN_SITE_ASSETS overrides it. */
const ASSETS_INDEX = process.env.MOLEN_SITE_ASSETS || 'https://qualla.com/_a/index.json';

const exists = (path) =>
  access(path).then(
    () => true,
    () => false,
  );
const rel = (path) => relative(repoRoot, path);

async function directorySize(dir) {
  let bytes = 0;
  for (const entry of await readdir(dir, { withFileTypes: true, recursive: true })) {
    if (entry.isFile()) bytes += (await stat(join(entry.parentPath, entry.name))).size;
  }
  return bytes;
}
const mb = (bytes) => `${(bytes / 1024 / 1024).toFixed(1)} MB`;

async function exampleDirs() {
  const out = [];
  for (const entry of await readdir(examplesDir, { withFileTypes: true })) {
    const manifest = join(examplesDir, entry.name, 'package.json');
    if (!entry.isDirectory() || !(await exists(manifest))) continue;
    const { name } = JSON.parse(await readFile(manifest, 'utf8'));
    out.push({ dir: entry.name, name });
  }
  return out.sort((a, b) => (a.dir < b.dir ? -1 : 1));
}

async function main() {
  const errors = [];

  if (!(await exists(join(outDir, 'index.html')))) {
    errors.push(`${rel(outDir)}/index.html is missing — run \`vitepress build\` first.`);
  } else if (!(await exists(join(outDir, NOTICES_FILE)))) {
    errors.push(
      `${rel(outDir)}/${NOTICES_FILE} is missing — .vitepress/config.mts must keep ` +
        `thirdPartyNotices() among its Vite plugins.`,
    );
  }
  // A page or public file at /play, /packs or /models would be overwritten by the staged copy.
  for (const name of ['play', 'packs', 'models']) {
    for (const source of [name, `${name}.md`, join('public', name)]) {
      if (await exists(join(siteDir, source))) {
        errors.push(`docs-site/${source} collides with the staged /${name}/ directory.`);
      }
    }
  }

  const site = JSON.parse(await readFile(join(siteDir, 'package.json'), 'utf8'));
  const declared = new Set(
    Object.keys(site.devDependencies ?? {}).filter((n) =>
      n.startsWith('@bendyline/molen-examples-'),
    ),
  );
  const examples = await exampleDirs();
  for (const { dir, name } of examples) {
    if (!declared.delete(name)) {
      errors.push(
        `examples/${dir} (${name}) is not a devDependency of ${site.name}. Add ` +
          `"${name}": "workspace:*" so \`pnpm -r build\` builds it before the site.`,
      );
    }
  }
  for (const name of declared) {
    errors.push(`${site.name} depends on ${name}, which is not a package under examples/.`);
  }

  for (const { dir, name } of examples) {
    const dist = join(examplesDir, dir, 'dist');
    if (!(await exists(join(dist, 'index.html')))) {
      errors.push(
        `examples/${dir}/dist/index.html is missing — build it: pnpm --filter ${name} build`,
      );
      continue;
    }
    // The licence texts of the packages the sample bundles travel with it (see
    // examples/shared/third-party-notices.mjs).
    if (!(await exists(join(dist, NOTICES_FILE)))) {
      errors.push(
        `examples/${dir}/dist/${NOTICES_FILE} is missing — add thirdPartyNotices() to ` +
          `examples/${dir}/vite.config (its page and worker plugins) and rebuild.`,
      );
    }
    // Under /play/<id>/ a root-absolute asset URL resolves to molen.dev/assets/… and 404s.
    const entries = new Set();
    for (const file of (await readdir(dist)).filter((f) => f.endsWith('.html'))) {
      const html = await readFile(join(dist, file), 'utf8');
      const absolute = html.match(/\b(?:src|href)="\/(?!\/)[^"]*"/);
      if (absolute !== null) {
        errors.push(
          `examples/${dir}/dist/${file} references ${absolute[0]} — set \`base: './'\` in ` +
            `examples/${dir}/vite.config so the build plays from /play/${dir}/.`,
        );
      }
      for (const m of html.matchAll(/<script type="module"[^>]*\ssrc="\.\/assets\/([^"]+\.js)"/g)) {
        entries.add(m[1]);
      }
    }
    // A chunk that imports an entry chunk deadlocks when the entry has a top-level `await` on
    // something that loads that chunk (mountExperience → the lazy WebGPU driver, a diorama → its
    // lazy scripting runtime): a blank page and no error — for the WebGPU driver only in browsers
    // with a WebGPU adapter, which the golden runners do not have.
    const assets = join(dist, 'assets');
    const importers = [];
    for (const chunk of (await exists(assets)) ? await readdir(assets) : []) {
      if (!chunk.endsWith('.js') || entries.has(chunk)) continue;
      const code = await readFile(join(assets, chunk), 'utf8');
      if ([...entries].some((e) => code.includes(`"./${e}"`))) importers.push(chunk);
    }
    if (importers.length > 0) {
      errors.push(
        `examples/${dir}/dist: ${importers.join(', ')} import the entry chunk, which deadlocks ` +
          `when the entry awaits at top level — give three, @bendyline/molen-client and the ` +
          `packages whose code those chunks share with the entry (such as ` +
          `@bendyline/molen-earth/client) their own chunk ` +
          `(build.rollupOptions.output.manualChunks in examples/${dir}/vite.config).`,
      );
    }
  }

  const ids = examples.filter((e) => e.dir !== GALLERY).map((e) => e.dir);
  const galleryHtml = join(examplesDir, GALLERY, 'dist', 'index.html');
  if (await exists(galleryHtml)) {
    const html = await readFile(galleryHtml, 'utf8');
    const linked = [...html.matchAll(/href="\.\/([^"/]+)\/"/g)].map((m) => m[1]);
    for (const id of linked.filter((id) => !ids.includes(id))) {
      errors.push(`the gallery links ./${id}/, which is not an example under examples/.`);
    }
    for (const id of ids.filter((id) => !linked.includes(id))) {
      console.warn(
        `stage-hosted: examples/${id} is published at /play/${id}/ but not listed in ` +
          `the gallery (examples/${GALLERY}/index.html).`,
      );
    }
  }

  if (errors.length > 0) {
    console.error(`stage-hosted: not staging /play and /packs:\n  - ${errors.join('\n  - ')}`);
    process.exit(1);
  }

  for (const target of [playDir, packsDir]) {
    if (relative(outDir, target).startsWith('..') || target === outDir)
      throw new Error(`Refusing to clean a path outside the built site: ${target}`);
    await rm(target, { recursive: true, force: true });
  }
  const packs = await stageContentPacks(contentDir, packsDir, {
    reuseFromDir: join(examplesDir, 'world-explorer/public/packs'),
    modelArchives: false,
  });
  if (packs.length === 0) {
    console.error(`stage-hosted: no content packs found under ${rel(contentDir)}/.`);
    process.exit(1);
  }

  await cp(join(examplesDir, GALLERY, 'dist'), playDir, { recursive: true });
  const hosted = [];
  for (const id of ids) {
    const dist = join(examplesDir, id, 'dist');
    const target = join(playDir, id);
    const ownPacks = join(dist, 'packs');
    if (!(await exists(join(ownPacks, 'index.json')))) {
      await cp(dist, target, { recursive: true });
      continue;
    }
    const leftOut = [ownPacks];
    const metas = [`<meta name="molen-packs" content="${ASSETS_INDEX}" />`];
    const ownTerrain = join(dist, 'terrain');
    if (id !== TERRAIN_SAMPLE && (await exists(ownTerrain))) {
      const shared = join(examplesDir, TERRAIN_SAMPLE, 'dist', 'terrain');
      for (const region of await readdir(ownTerrain)) {
        if (!(await exists(join(shared, region, 'terrain-package.json')))) {
          throw new Error(`/play/${id}/ serves terrain/${region}, which ${rel(shared)} lacks`);
        }
      }
      leftOut.push(ownTerrain);
      metas.push(`<meta name="molen-terrain" content="../${TERRAIN_SAMPLE}/terrain/" />`);
    }
    await cp(dist, target, {
      recursive: true,
      filter: (source) => !leftOut.some((path) => source === path || source.startsWith(path + sep)),
    });
    for (const page of (await readdir(target)).filter((file) => file.endsWith('.html'))) {
      const path = join(target, page);
      const html = await readFile(path, 'utf8');
      if (!html.includes('</head>')) throw new Error(`/play/${id}/${page} has no </head>`);
      await writeFile(path, html.replace('</head>', `  ${metas.join('\n    ')}\n  </head>`));
    }
    hosted.push(id);
  }

  // The model catalog names the archive each model is in, so it is read from the packs just staged
  // and from the index the Site workflow publishes as the `packs` release.
  await stageModelLibrary({
    repoRoot,
    siteDir,
    outDir: modelsDir,
    packsDir,
    releaseIndexPath: join(examplesDir, 'world-explorer/public/packs/index.json'),
  });

  console.log(
    `stage-hosted: /play/ (gallery + ${ids.length} samples, ${mb(await directorySize(playDir))}` +
      `${hosted.length > 0 ? `; ${hosted.join(', ')} read ${ASSETS_INDEX}` : ''}), ` +
      `/packs/ (${packs.join(', ')}, ${mb(await directorySize(packsDir))}), ` +
      `/models/ (${mb(await directorySize(modelsDir))}); the site is ${mb(await directorySize(outDir))}`,
  );
}

await main();
