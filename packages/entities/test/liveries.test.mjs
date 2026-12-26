import { readFile } from 'node:fs/promises';
import { liverySchema } from '@bendyline/molen-schema';
import { Box3, Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { expect, it } from 'vitest';
import { applyLivery } from '../../client/dist/index.mjs';
import { applyLiveryRoles } from '../scripts/livery-roles.mjs';

const root = new URL('../../../content/entities/', import.meta.url);
const read = async (path) => JSON.parse(await readFile(new URL(path, root), 'utf8'));
const loadModel = async (bytes) => {
  const loader = new GLTFLoader();
  loader.register(() => ({ name: 'skipTextures', loadTexture: () => Promise.resolve(null) }));
  return (
    await loader.parseAsync(
      bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
      '',
    )
  ).scene;
};
const catalog = (await read('source/liveries.json')).models;
// Where a host's own artwork goes, merged into a type's livery by generate-models.mjs.
const roles = (await read('liveries/livery-roles.json')).types;
const project = await read('project.json');
const painted = new Map();
// Molen's own designs ("Bendy Scooter. …"), which carry no third-party identity (NOTICE.md §4b).
const bendy = new Set();
for (const path of project.types) {
  for (const [id, definition] of Object.entries((await read(path)).types)) {
    const components = definition.components;
    if (!components?.vehicle && !components?.aircraft && !components?.boat) continue;
    // Rail rolling stock paints through vehicle.color with generic schemes (RAIL.md): colours
    // studied from photographs of real units would reproduce railroad trade dress.
    if (id.startsWith('molen.entities.rail.')) continue;
    // The sleigh has a fixed, original lacquer finish and no real operator schemes.
    if (/\.(santas_sleigh|hang_glider)$/.test(id)) continue;
    painted.set(id, components);
    if (definition.doc?.startsWith('Bendy ')) bendy.add(id);
  }
}

it('catalogs a livery for every painted vehicle and for nothing else', () => {
  expect([...painted.keys()].sort()).toEqual(Object.keys(catalog).sort());
});

it('selects only cataloged liveries in the shared scenes', async () => {
  const missing = [];
  for (const path of Object.values(project.scenes))
    for (const { id, type, components } of (await read(path)).entities) {
      const selected = components?.livery?.selected;
      if (selected && !catalog[type]?.variants.some((variant) => variant.id === selected))
        missing.push(`${path} ${id}: ${type} has no livery ${selected}`);
    }
  expect(missing).toEqual([]);
});

// A Bendy design's liveries are named by their colors, like a civil aircraft scheme (NOTICE.md
// §4c): "Red", not "Vespa red". Only the provenance names the make, model, operator or ship the
// reference photograph shows. A word of the id or label that also appears in a reference's title
// or link is that photograph's subject unless it is a color or finish word.
const COLOR_WORDS = new Set(
  'and black blue brown burgundy cab charcoal cream dark deck frame gloss graphite gray grey green hull ivory light lime matte metallic navy olive orange pale pearl red silver teal turquoise white yacht yellow'.split(
    ' ',
  ),
);
const words = (text) =>
  text
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter((w) => w.length > 2);
it.each(
  [...bendy].sort(),
)('%s names its liveries by color, not after the photographed vehicle', (id) => {
  for (const variant of catalog[id].variants) {
    const subject = new Set(
      variant.provenance.references.flatMap((ref) =>
        words(`${ref.title} ${decodeURIComponent(ref.url)}`),
      ),
    );
    const borrowed = words(`${variant.id} ${variant.label}`).filter(
      (word) => subject.has(word) && !COLOR_WORDS.has(word),
    );
    expect(borrowed, `${id}/${variant.id} "${variant.label}"`).toEqual([]);
  }
});

// One case per vehicle: applying every scheme to every model is ~30 s of CPU in total, more than
// one test's budget on a shared CI runner, and a failure then names its vehicle.
it.each(
  [...painted].map(([id, components]) => ({ id, components })),
)('$id ships photo-sourced choices (3–8 per aircraft, 2–4 per vehicle) with working paint and decal bindings', async ({
  id,
  components,
}) => {
  const data = components.livery;
  expect(data, id).toEqual(applyLiveryRoles(catalog[id], roles[id]));
  expect(liverySchema.safeParse(data).success, id).toBe(true);
  // Aircraft carry three to eight operator schemes; other vehicles two to four.
  const [fewest, most] = components.aircraft ? [3, 8] : [2, 4];
  expect(data.variants.length, id).toBeGreaterThanOrEqual(fewest);
  expect(data.variants.length, id).toBeLessThanOrEqual(most);
  expect(new Set(data.variants.map((v) => JSON.stringify([v.paints, v.markings]))).size, id).toBe(
    data.variants.length,
  );
  for (const variant of data.variants) {
    expect(variant.provenance.kind, `${id}/${variant.id}`).not.toBe('original');
    expect(variant.provenance.references.length, id).toBeGreaterThan(0);
    for (const ref of variant.provenance.references) {
      expect(new URL(ref.url).protocol).toBe('https:');
      expect(ref.url).not.toMatch(/Special:Search|\/w\/index\.php|\/search[/?]/i);
      expect(ref.title.length).toBeGreaterThan(5);
    }
  }
  const sidecar = await read(project.assets[id]);
  const bytes = await readFile(new URL(sidecar.files.main, new URL(project.assets[id], root)));
  const gltf = JSON.parse(bytes.subarray(20, 20 + bytes.readUInt32LE(12)));
  const materials = new Set(gltf.materials.map((m) => m.name));
  for (const slot of Object.values(data.slots))
    for (const name of slot.materials)
      expect(materials.has(name), `${id}: stale slot material ${name}`).toBe(true);
  const model = await loadModel(bytes);
  for (const variant of data.variants) {
    const appearance = applyLivery(model, { ...data, selected: variant.id });
    expect(appearance.warnings, `${id}/${variant.id}`).toEqual([]);
    appearance.dispose();
  }
}, 30000);

it('keeps Danish F-16 roundels behind the canopy, serials aft of them and flags on the fin', async () => {
  const id = 'molen.entities.aircraft.f_16b';
  const data = (await read('source/liveries.json')).models[id];
  const project = await read('project.json');
  const asset = await read(project.assets[id]);
  const model = await loadModel(
    await readFile(new URL(asset.files.main, new URL(project.assets[id], root))),
  );
  const appearance = applyLivery(model, { ...data, selected: 'danish-et-612' });
  model.updateMatrixWorld(true);
  for (const side of ['left', 'right']) {
    // Markings on one mesh share a decal draw; userData.liveryMarkings names their vertices.
    const bounds = (name) => {
      const box = new Box3();
      model.traverse((decal) => {
        for (const range of decal.userData.liveryMarkings ?? []) {
          if (range.anchor !== `${name}-${side}`) continue;
          const p = decal.geometry.getAttribute('position');
          for (let i = range.start; i < range.start + range.count; i++)
            box.expandByPoint(
              new Vector3().fromBufferAttribute(p, i).applyMatrix4(decal.matrixWorld),
            );
        }
      });
      expect(box.isEmpty(), name).toBe(false);
      return box;
    };
    const roundel = bounds('roundel'),
      serial = bounds('serial'),
      flag = bounds('flag');
    // +Z is forward. These regions come from the paired ET-612 side photographs.
    expect(roundel.max.z).toBeLessThan(2);
    expect(roundel.min.z).toBeGreaterThan(1.3);
    expect(serial.max.z).toBeLessThan(roundel.min.z);
    expect(flag.min.y).toBeGreaterThan(4);
    expect(flag.max.z).toBeLessThan(-4);
  }
  appearance.dispose();
});
