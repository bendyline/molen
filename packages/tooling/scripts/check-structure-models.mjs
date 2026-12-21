/**
 * The check every new structure model passes once, before its review pictures are taken.
 *
 *   node packages/tooling/scripts/check-structure-models.mjs --ids=buda_castle,wembley_stadium
 *   ... --unchecked                every model that has never been checked
 *   ... --ids=<id> --allow=holes --reason="the cave mouth is open by design"
 *   ... --dry-run                  report only; --all for the whole collection (half an hour)
 *
 * Reads the GLBs that ship and draws them in memory (structure-model-faults.mjs), so it needs no
 * browser and no GPU; a model takes a few seconds. It finds what a still hides: two looks on one plane
 * (flicker), faces built the wrong way round (holes), a level that lost a part or whose colors ran
 * together, invalid normals, a scene file the capture tools refuse, and recipe files that fail
 * `pnpm lint`, which must be settled first because sorting their imports later reopens the review.
 *
 * A fault is printed with its place in the model's frame and a picture in .artifacts/model-checks/
 * (gray the model, red the fault). A model without faults is entered in MODEL-CHECKS.json
 * (scripts/structure-model-checks.mjs); `pnpm source:check` fails while a new model is missing there,
 * and capture-structure-models.mjs will not photograph it. A model that has passed stays passed: check
 * it again with --ids when you change its shape, but faults found then are reported and block nothing.
 */
import { spawnSync } from 'node:child_process';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { availableParallelism } from 'node:os';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { isMainThread, parentPort, Worker, workerData } from 'node:worker_threads';
import { PNG } from 'pngjs';
import {
  readModelChecks,
  structureModels,
  uncheckedModels,
  writeModelChecks,
} from '../../../scripts/structure-model-checks.mjs';
import { levelComparison, readFaces, surfaceFaults } from './structure-model-faults.mjs';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
const pictures = resolve(root, '.artifacts/model-checks');

/**
 * From here a fault counts: `area` in square meters seen at once, or a share of the picture or of the
 * silhouette. Calibrated in December 2026 on the models mended that month: every one that flickered in
 * a rendered test is over the line. The far levels are small on screen, so more is allowed there.
 */
const LIMITS = {
  flicker: { area: 5, share: 0.05 },
  holes: { closeup: 0.015, street: 0.02, district: 0.03, skyline: 0.05 },
  shape: { closeup: 0.02, street: 0.04, district: 0.08, skyline: 0.25 },
  color: { closeup: 0.1, street: 0.18, district: 0.35, skyline: 0.8 },
};
const HOW_TO_MEND = {
  flicker:
    'two looks lie on one plane. End one where the other begins, or wrap the builders in layered() (packages/worldgen/scripts/layered-faces.mjs, outside outward()) and name in LAYERS what lies on what. Never offset by less than 3 cm.',
  holes:
    'faces look the wrong way, or a sheet has no back. Wrap the builders in outward() (packages/worldgen/scripts/outward-faces.mjs); a stadium or another open bowl also needs `bowl: true`.',
  shape:
    'the level lost a part of the master. Build the level by hand in models/runtime-lods.mjs (see stadium-level-kit.mjs). If outward() dropped rows of seats, add `bowl: true`.',
  color:
    'the colors ran together with distance, or one look now covers another. Compare the level with the closeup; name the order in LAYERS, or build the level by hand in models/runtime-lods.mjs.',
  bowl: 'outward({ dropUnseen: true }) gives up what its rays cannot see, and rows of seats under a roof see only a low strip of sky. Say `bowl: true`, or `bowl: false` if the building is closed.',
  normals: 'a normal in the recipe is not one unit long. Divide it by its length.',
  scene: 'the capture tools refuse scene.json. Remove or correct the key.',
  lint: 'run `npx biome check --write` on the recipe now: a later edit reopens the review.',
};
/** Buildings with rows of seats, by id or category. */
const BOWL =
  /stadi|arena|amphitheat|ballpark|bullring|velodrome|colosseum|coliseum|estadio|estadi_|stade_|hippodrome|speedway/;
const RULES = Object.keys(HOW_TO_MEND);

async function draw(name, { picture, size }) {
  const scale = Math.max(1, Math.round(512 / size));
  const png = new PNG({ width: size * scale, height: size * scale });
  for (let y = 0; y < png.height; y++)
    for (let x = 0; x < png.width; x++) {
      // Rows of a view run upward.
      const mark = picture[(size - 1 - Math.floor(y / scale)) * size + Math.floor(x / scale)];
      const color = mark === 2 ? [214, 32, 32] : mark === 1 ? [168, 178, 188] : [255, 255, 255];
      png.data.set([...color, 255], (y * png.width + x) * 4);
    }
  const path = resolve(pictures, `${name}.png`);
  await writeFile(path, PNG.sync.write(png));
  return relative(root, path).replaceAll('\\', '/');
}

const at = (place) => `(${place.map((v) => v.toFixed(1)).join(', ')})`;
const percent = (share) => `${(share * 100).toFixed(1)}%`;

/** The faults of one model's GLBs as `{ rule, level, text }`, with a picture of each. */
async function faultsOf({ id, directory, levels }) {
  const read = async (file) => readFaces(await readFile(resolve(directory, file)));
  const compare = levelComparison(await read('model.glb'));
  const faults = [];
  for (const { name: level, file } of levels) {
    const faces = await read(file);
    const add = async (rule, found, text) =>
      faults.push({
        rule,
        level,
        text: found ? `${text}; ${await draw(`${id}.${level}.${rule}`, found)}` : text,
      });
    const { flicker, holes } = surfaceFaults(faces);
    const look = (face) => faces.names[faces.materials[face]] ?? 'one look';
    if (faces.badNormals > 0)
      await add('normals', undefined, `${faces.badNormals} corners with an invalid normal`);
    if (flicker.area >= LIMITS.flicker.area || flicker.share >= LIMITS.flicker.share)
      await add(
        'flicker',
        flicker,
        `${flicker.area.toFixed(1)} m² of ${look(flicker.faces[0])} and ${look(flicker.faces[1])} on one plane near ${at(flicker.place)}`,
      );
    if (holes.share >= LIMITS.holes[level])
      await add(
        'holes',
        holes,
        `${percent(holes.share)} of the model is seen through (${holes.area.toFixed(1)} m²), most near ${at(holes.place)}`,
      );
    const { shape, color } = compare(faces);
    if (shape.share >= LIMITS.shape[level])
      await add('shape', shape, `${percent(shape.share)} of the master is missing`);
    if (color.share >= LIMITS.color[level])
      await add('color', color, `${percent(color.share)} of the master has another color`);
  }
  return faults;
}

/** Recipe and scene faults, which need no drawing: a map from model id to faults. */
async function sourceFaults(models) {
  const { validate } = await import('../../schema/dist/index.mjs');
  const index = JSON.parse(
    await readFile(resolve(root, 'content/worldgen/source/authoring-index.json'), 'utf8'),
  );
  const entries = new Map(index.entries.map((entry) => [entry.assetId, entry]));
  const faults = new Map(models.map(({ id }) => [id, []]));
  const owners = new Map();
  for (const { id, assetId } of models) {
    const entry = entries.get(assetId);
    if (!entry) continue;
    for (const path of entry.recipes ?? []) owners.set(path, [...(owners.get(path) ?? []), id]);
    const scene = await readFile(resolve(root, entry.sourceBundle, '../scene.json'), 'utf8').catch(
      () => undefined,
    );
    const spec = JSON.parse(
      await readFile(resolve(root, entry.sourceBundle, '../spec.json'), 'utf8').catch(() => '{}'),
    );
    if (BOWL.test(`${id} ${spec.category ?? ''}`))
      for (const path of entry.recipes ?? []) {
        if (/(outward-faces|\.json)/.test(path)) continue;
        const text = await readFile(resolve(root, path), 'utf8').catch(() => '');
        if (/dropUnseen: true/.test(text) && !/\bbowl: (true|false)/.test(text))
          faults.get(id).push({ rule: 'bowl', text: path });
      }
    const { ok, issues } = scene ? validate('scene', JSON.parse(scene)) : { ok: true };
    if (!ok)
      faults.get(id).push({ rule: 'scene', text: `${issues[0].path}: ${issues[0].message}` });
  }
  const biome = resolve(root, 'node_modules/@biomejs/biome/bin/biome');
  const paths = [...owners.keys()].filter((path) => /\.m?js$/.test(path));
  for (let i = 0; i < paths.length; i += 400) {
    const run = spawnSync(
      process.execPath,
      [biome, 'check', '--reporter=json', '--max-diagnostics=none', ...paths.slice(i, i + 400)],
      { cwd: root, encoding: 'utf8', maxBuffer: 256 * 1024 ** 2 },
    );
    if (run.status === 0) continue;
    if (!run.stdout) throw new Error(`Biome did not run: ${run.stderr}`);
    const { diagnostics } = JSON.parse(run.stdout);
    const bad = new Map();
    for (const { severity, location, category } of diagnostics)
      if (severity === 'error' || severity === 'fatal')
        bad.set(location.path?.file ?? location.path, category);
    for (const [path, category] of bad)
      for (const id of owners.get(path) ?? [])
        faults.get(id).push({ rule: 'lint', text: `${path} (${category})` });
  }
  return faults;
}

/** Draws the models in `jobs` threads; calls `done(model, faults)` as each finishes. */
async function inspect(models, jobs, done) {
  const queue = [...models];
  await Promise.all(
    Array.from(
      { length: Math.min(jobs, queue.length) },
      () =>
        new Promise((finish, fail) => {
          const worker = new Worker(fileURLToPath(import.meta.url), { workerData: 'check' });
          let current;
          const next = () => {
            current = queue.shift();
            if (current) worker.postMessage(current);
            else worker.terminate().then(finish);
          };
          worker.on('message', ({ faults, error }) => {
            done(current, faults, error);
            next();
          });
          worker.on('error', fail);
          next();
        }),
    ),
  );
}

async function main() {
  const { values } = parseArgs({
    options: {
      ids: { type: 'string' },
      unchecked: { type: 'boolean' },
      all: { type: 'boolean' },
      allow: { type: 'string' },
      reason: { type: 'string' },
      jobs: { type: 'string' },
      'dry-run': { type: 'boolean' },
    },
  });
  const ledger = await readModelChecks(root);
  const allowed = { ...ledger.allowed };
  const results = new Map();
  let models = await structureModels(root);
  if (values.ids) {
    const ids = values.ids.split(',').filter(Boolean);
    const known = new Map(models.map((model) => [model.id, model]));
    const missing = ids.filter((id) => !known.has(id));
    if (missing.length) throw new Error(`No model with detail levels: ${missing.join(', ')}`);
    models = ids.map((id) => known.get(id));
  } else if (values.unchecked) models = uncheckedModels(models, ledger);
  else if (!values.all) throw new Error('Say which: --ids=<id,id>, --unchecked or --all');
  if (values.allow) {
    if (!['flicker', 'holes', 'shape', 'color'].includes(values.allow))
      throw new Error('--allow takes flicker, holes, shape or color');
    if (models.length !== 1 || (values.reason ?? '').trim().length < 12)
      throw new Error('--allow needs one --ids model and a --reason that says why it is right');
    allowed[`${models[0].id} ${values.allow}`] = values.reason.trim();
  }

  await mkdir(pictures, { recursive: true });
  const jobs = Math.max(1, Number(values.jobs ?? Math.min(12, availableParallelism() - 2)));
  const fromSource = await sourceFaults(models);
  const failed = new Set();
  let passed = 0;
  let finished = 0;
  await inspect(models, jobs, ({ id, stamp }, drawn, error) => {
    finished++;
    if (models.length > 50 && finished % 100 === 0)
      console.log(`… ${finished} of ${models.length}`);
    const faults = [...fromSource.get(id), ...(drawn ?? [])];
    const open = faults.filter(({ rule }) => !allowed[`${id} ${rule}`]);
    for (const { rule, level, text } of open) {
      failed.add(rule);
      console.log(`${id}${level ? ` ${level}` : ''}: ${rule}: ${text}`);
    }
    if (error) console.log(`${id}: could not be checked: ${error}`);
    if (error || open.length > 0) {
      if (error) failed.add('error');
      results.set(id, undefined);
      return;
    }
    passed++;
    results.set(id, stamp);
  });
  for (const rule of RULES) if (failed.has(rule)) console.log(`\n${rule}: ${HOW_TO_MEND[rule]}`);
  console.log(`\n${passed} of ${models.length} passed.`);
  if (!values['dry-run']) {
    // Read again: another agent may have checked its own models meanwhile.
    const now = await readModelChecks(root);
    if (values.allow) Object.assign(now.allowed, allowed);
    for (const [id, stamp] of results) {
      if (!stamp) continue;
      now.passed[id] = stamp;
      delete now.known[id];
    }
    await writeModelChecks(root, now);
  }
  if (passed < models.length) process.exitCode = 1;
}

if (isMainThread) await main();
else if (workerData === 'check')
  parentPort.on('message', async (model) => {
    try {
      parentPort.postMessage({ faults: await faultsOf(model) });
    } catch (error) {
      parentPort.postMessage({ error: String(error) });
    }
  });
