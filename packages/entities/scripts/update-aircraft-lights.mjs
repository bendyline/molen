/**
 * Place every aircraft type's lamps from its source model (aircraft-lights.mjs) and write
 * content/entities/lights/aircraft-lights.json, which generate-models.mjs merges into the
 * aircraft catalog. Models and source bundles are read, never written, so no asset changes.
 *
 *   node packages/entities/scripts/update-aircraft-lights.mjs           write the file
 *   node packages/entities/scripts/update-aircraft-lights.mjs --check   fail if it is stale
 *   node packages/entities/scripts/update-aircraft-lights.mjs --print   list each type's lamps
 *
 * Needs the source GLBs (`pnpm assets:fetch`).
 */
import '../../worldgen/scripts/install-deterministic-math.mjs';
import { execFileSync } from 'node:child_process';
import { mkdir, readdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { validate } from '@bendyline/molen-schema';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { applyAircraftLights, planAircraftLights } from './aircraft-lights.mjs';

const content = new URL('../../../content/entities/', import.meta.url);
const sources = new URL('source/aircraft/', content);
const output = new URL('lights/aircraft-lights.json', content);
const check = process.argv.includes('--check');
const print = process.argv.includes('--print');

const roster = JSON.parse(
  await readFile(new URL('source/aircraft-expansion.json', content), 'utf8'),
);
const profiles = new Map(roster.aircraft.map((entry) => [entry.slug, entry]));
// The hand-built types are not in the roster.
profiles.set('p-51', {
  id: 'molen.entities.aircraft.p51d',
  category: 'heritage-fighter',
  width: 1,
});
profiles.set('oh-6', { id: 'molen.entities.aircraft.oh6', category: 'helicopter', width: 1.4 });
// No wings or gear to probe. The side lanterns, tailboard jewels and team lantern
// are the lamp fittings, in the same frame as the model's runner contact.
profiles.set('santas-sleigh', {
  id: 'molen.entities.aircraft.santas_sleigh',
  lights: [
    { id: 'port', kind: 'navLeft', position: [0.721, 1.487, -4.579] },
    { id: 'starboard', kind: 'navRight', position: [-0.721, 1.487, -4.579] },
    { id: 'tail', kind: 'navTail', position: [0.479, 0.986, -6.932] },
    { id: 'tail-right', kind: 'navTail', position: [-0.479, 0.986, -6.932] },
    { id: 'leader', kind: 'beacon', position: [0, 1.32, 6.98], pattern: false, radius: 0.28 },
    { id: 'bow', kind: 'landing', position: [0, 1.049, -4.483], color: '#ffe2b4' },
  ],
});
profiles.set('airliner', {
  id: 'molen.entities.aircraft.airliner',
  category: 'airliner',
  width: 3.76,
  tail: 'low',
});

const types = {};
for (const slug of (await readdir(sources)).sort()) {
  const profile = profiles.get(slug);
  if (profile === undefined) continue;
  const document = JSON.parse(
    await readFile(new URL(`${slug}/entity.types.json`, sources), 'utf8'),
  );
  const [id, definition] = Object.entries(document.types)[0];
  if (id !== profile.id)
    throw Error(`${slug}: bundle type ${id} is not the roster's ${profile.id}`);
  const bytes = await readFile(new URL(`${slug}/models/source.glb`, sources));
  // Positions and hierarchy only: no textures or a DOM image loader.
  const loader = new GLTFLoader().register(() => ({
    name: 'light-geometry-only',
    loadTexture: () => Promise.resolve(null),
  }));
  const { scene } = await loader.parseAsync(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
    '',
  );
  const entry = profile.lights
    ? { lights: profile.lights }
    : planAircraftLights(scene, definition.components.aircraft.spec, profile);
  scene.traverse((node) => node.geometry?.dispose());
  // The catalog must still validate with them.
  const merged = structuredClone(document);
  applyAircraftLights(Object.values(merged.types)[0].components, entry);
  const result = validate('types', merged);
  if (!result.ok) throw Error(`${slug}: ${result.formatted}`);
  types[id] = entry;
  if (print)
    console.log(
      `${slug}: ${entry.lights.map((l) => `${l.id}[${l.position.join(',')}]`).join(' ')}${entry.cabinLights ? ` cabin(${entry.cabinLights.materials.join(',')})` : ''}`,
    );
}

const document = {
  format: 'molen/aircraft-lights@1',
  doc: 'Each aircraft type’s lamps, placed from its model by packages/entities/scripts/aircraft-lights.mjs; merged into types/aircraft.types.json by generate-models.mjs. Regenerate with update-aircraft-lights.mjs.',
  types: Object.fromEntries(Object.entries(types).sort(([a], [b]) => a.localeCompare(b))),
};
// Format like `biome check` (short arrays such as positions on one line) so a regenerated file
// leaves `pnpm lint` clean and `--check` compares against what lint accepts.
const biome = fileURLToPath(new URL('../node_modules/@biomejs/biome/bin/biome', import.meta.url));
const text = execFileSync(
  process.execPath,
  [biome, 'format', '--stdin-file-path', fileURLToPath(output)],
  { input: JSON.stringify(document, null, 2), encoding: 'utf8', maxBuffer: 16 * 1024 * 1024 },
).replaceAll('\r\n', '\n');
// Biome can pass over stdin it would skip on disk with exit 0; never write that as the file.
if (!text.trim()) throw Error('biome produced no JSON for aircraft-lights.json');
JSON.parse(text);
const current = await readFile(output, 'utf8').catch((error) => {
  if (error.code !== 'ENOENT') throw error;
});
if (current?.replaceAll('\r\n', '\n') !== text) {
  if (check)
    throw Error(
      'content/entities/lights/aircraft-lights.json is stale; run node packages/entities/scripts/update-aircraft-lights.mjs',
    );
  await mkdir(new URL('.', output), { recursive: true });
  const temporary = new URL(`${output.href}.${process.pid}.tmp`);
  try {
    await writeFile(temporary, text);
    await rename(temporary, output);
  } finally {
    await rm(temporary, { force: true });
  }
}
const lamps = Object.values(types).reduce((sum, entry) => sum + entry.lights.length, 0);
console.log(
  `${check ? 'Checked' : 'Placed'} ${lamps} lamps on ${Object.keys(types).length} aircraft types; models untouched.`,
);
