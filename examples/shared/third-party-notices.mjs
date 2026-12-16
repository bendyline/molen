// Writes THIRD-PARTY-NOTICES.txt into a production Vite build: the licence text (and NOTICE file,
// where there is one) of every npm package whose code the page or its Workers bundle, and the
// NOTICE of every Molen package they bundle. Minifying keeps three.js's `@license` banner but not
// the copyright lines other packages carry only in their LICENSE files, and the MIT, BSD, ISC and
// Apache licences all ask for their text to travel with the code. molen.dev hosts the samples'
// builds and docs-site/scripts/stage-hosted.mjs refuses to stage one without the file; a project
// made from a sample template keeps this module (src/shared/) and the same notices.
//
// Vite bundles each Worker with its own plugin pipeline, so a config registers both halves:
//
//   const notices = thirdPartyNotices();
//   export default defineConfig({
//     plugins: [notices.page],
//     worker: { plugins: () => [notices.worker] },
//   });
//
// Workers are bundled while Vite transforms the page, before the page's bundle is generated, so
// the page half writes the file once both have reported. A bundled package with no licence file
// of its own takes the text kept in third-party-licenses.mjs, and fails the build without one: a
// link is not the licence text. The project's own code, and its own workspace packages, are not
// third-party and are not listed; Molen's packages are (from npm, or from the Molen repository's
// workspace). Vite's small runtime helpers (\0vite/preload-helper, the module-preload polyfill)
// are not npm modules and are not listed.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, isAbsolute, join } from 'node:path';
import { LICENSE_TEXTS } from './third-party-licenses.mjs';

export const NOTICES_FILE = 'THIRD-PARTY-NOTICES.txt';

const RULE = '='.repeat(78);
const THIN = '-'.repeat(78);
const LICENSE_FILE = /^(?:licen[cs]e|copying)(?:[.-].*)?$/i;
const NOTICE_FILE = /^notice(?:\.(?:md|txt))?$/i;
const MOLEN = /^@bendyline\/molen(?:-|$)/;

/** The nearest directory at or above `file` whose package.json names a package. */
function packageDirOf(file, cache) {
  let dir = dirname(file);
  const visited = [];
  while (true) {
    if (cache.has(dir)) {
      const found = cache.get(dir);
      for (const seen of visited) cache.set(seen, found);
      return found;
    }
    visited.push(dir);
    const manifest = join(dir, 'package.json');
    if (existsSync(manifest) && JSON.parse(readFileSync(manifest, 'utf8')).name) {
      for (const seen of visited) cache.set(seen, dir);
      return dir;
    }
    const parent = dirname(dir);
    if (parent === dir) {
      for (const seen of visited) cache.set(seen, undefined);
      return undefined;
    }
    dir = parent;
  }
}

/** The file system path behind a Rollup module id, or undefined for a virtual module. */
function modulePath(id) {
  const path = id.replace(/^\0/, '').replace(/[?#].*$/, '');
  return isAbsolute(path) && existsSync(path) ? path : undefined;
}

function repositoryUrl(manifest) {
  const repository = manifest.repository;
  const url = typeof repository === 'string' ? repository : repository?.url;
  if (url === undefined) return manifest.homepage;
  return url
    .replace(/^git\+/, '')
    .replace(/^git:\/\//, 'https://')
    .replace(/^github:/, 'https://github.com/')
    .replace(/^(?!https?:)([\w.-]+\/[\w.-]+)$/, 'https://github.com/$1')
    .replace(/\.git$/, '');
}

function licenseName(manifest) {
  const license = manifest.license ?? manifest.licenses;
  if (typeof license === 'string') return license;
  if (Array.isArray(license)) return license.map((entry) => entry.type ?? entry).join(' OR ');
  return license?.type ?? 'see licence text';
}

function readText(dir, pattern) {
  const name = readdirSync(dir)
    .filter((entry) => pattern.test(entry))
    .sort()[0];
  return name === undefined ? undefined : readFileSync(join(dir, name), 'utf8').trim();
}

export function thirdPartyNotices() {
  /** Package directories whose code reached a bundle: page or Worker. */
  const bundled = new Set();
  const packageDirs = new Map();
  let root = '';
  let skip = false;

  function collect(bundle) {
    for (const output of Object.values(bundle)) {
      if (output.type !== 'chunk') continue;
      for (const [id, info] of Object.entries(output.modules)) {
        if (info.renderedLength === 0) continue;
        const path = modulePath(id);
        const dir = path && packageDirOf(path, packageDirs);
        if (dir !== undefined) bundled.add(dir);
      }
    }
  }

  function render() {
    const npm = [];
    const molen = [];
    const missing = [];
    const seen = new Set();
    for (const dir of bundled) {
      if (dir === root) continue;
      const manifest = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8'));
      const key = `${manifest.name}@${manifest.version}`;
      if (seen.has(key)) continue;
      seen.add(key);
      if (!/[\\/]node_modules[\\/]/.test(dir)) {
        // A workspace package. In the Molen repository that is Molen's own code (MIT); its
        // NOTICE.md lists the third-party code inside it. Anything else in a workspace (the
        // project itself, its private folders) is not third-party.
        if (MOLEN.test(manifest.name) && manifest.private !== true)
          molen.push({ manifest, notice: readText(dir, NOTICE_FILE) });
        continue;
      }
      const license = readText(dir, LICENSE_FILE) ?? LICENSE_TEXTS[manifest.name]?.trim();
      if (license === undefined) missing.push(key);
      else npm.push({ manifest, license, notice: readText(dir, NOTICE_FILE) });
    }
    if (missing.length > 0) {
      throw new Error(
        `Bundled without a licence file of their own: ${missing.join(', ')}. ` +
          `${NOTICES_FILE} needs the text itself, not a link: add it to ` +
          `third-party-licenses.mjs beside this plugin.`,
      );
    }
    const byName = (a, b) => (a.manifest.name < b.manifest.name ? -1 : 1);
    npm.sort(byName);
    molen.sort(byName);

    const lines = [
      'Third-party software in this build',
      '',
      ...(npm.length > 0
        ? [
            "This page's scripts bundle the packages listed below. Each is given with its licence",
            'text, and with its NOTICE file where it has one.',
          ]
        : ["This page's scripts bundle no third-party npm packages."]),
      '',
    ];
    if (molen.length > 0) {
      lines.push(
        'Molen packages bundled from the Molen repository (https://github.com/bendyline/molen),',
        'MIT License, Copyright (c) 2026 Bendyline LLC:',
        `${molen.map(({ manifest }) => manifest.name).join(', ')}.`,
      );
      const notes = molen.filter(({ notice }) => notice !== undefined);
      if (notes.length > 0)
        lines.push(
          `${notes.length === 1 ? 'The NOTICE file' : 'The NOTICE files'} of ` +
            `${notes.map(({ manifest }) => manifest.name).join(', ')} ` +
            `${notes.length === 1 ? 'follows' : 'follow'} the npm packages.`,
        );
      lines.push('');
    }
    for (const { manifest, license, notice } of npm) {
      lines.push(RULE, `${manifest.name} ${manifest.version} (${licenseName(manifest)})`);
      const url = repositoryUrl(manifest);
      if (url !== undefined) lines.push(url);
      lines.push(THIN, license, '');
      if (notice !== undefined) lines.push(THIN, notice, '');
    }
    for (const { manifest, notice } of molen) {
      if (notice === undefined) continue;
      lines.push(RULE, `${manifest.name} ${manifest.version}: NOTICE`, THIN, notice, '');
    }
    return `${lines.join('\n').trimEnd()}\n`;
  }

  return {
    page: {
      name: 'molen:third-party-notices',
      apply: 'build',
      configResolved(config) {
        root = packageDirOf(join(config.root, 'index.html'), packageDirs) ?? config.root;
        // VitePress's server-side render build is not published.
        skip = Boolean(config.build.ssr);
      },
      generateBundle(_options, bundle) {
        if (skip) return;
        collect(bundle);
        this.emitFile({ type: 'asset', fileName: NOTICES_FILE, source: render() });
      },
    },
    worker: {
      name: 'molen:third-party-notices-worker',
      apply: 'build',
      generateBundle(_options, bundle) {
        collect(bundle);
      },
    },
  };
}
