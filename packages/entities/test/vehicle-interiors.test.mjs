import { readFile } from 'node:fs/promises';
import { expect, it } from 'vitest';
import catalog from '../../../content/entities/source/interiors.json' with { type: 'json' };
import { roadVehicleModel } from '../scripts/road-vehicle-geometry.mjs';
import { GLTFLoader } from './helpers/gltf-loader.mjs';

const models = [
  ['aircraft', 'p-51', 'aircraft', 'p51d'],
  ['aircraft', 'oh-6', 'aircraft', 'oh6'],
  ['aircraft', 'airliner', 'aircraft', 'airliner'],
  ['transit', 'bus', 'transit', 'bus'],
  ['transit', 'light-rail-car', 'transit', 'lightrail'],
  ...['compact', 'sedan', 'suv', 'pickup', 'van'].map((name) => [
    'vehicles',
    name,
    'vehicle',
    name,
  ]),
  ...['sports-coupe', 'station-wagon', 'electric-hatchback', 'taxi', 'offroad', 'box-truck'].map(
    (name) => ['vehicles', name, 'vehicle', name.replaceAll('-', '_')],
  ),
  ...[
    'speedboat',
    'canal-launch',
    'sailboat',
    'fishing-boat',
    'tugboat',
    'container-ship',
    'bulk-carrier',
    'passenger-ferry',
    'car-ferry',
  ].map((name) => ['watercraft', name, 'watercraft', name.replaceAll('-', '_')]),
];

it.each(
  models,
)('%s/%s interior bindings resolve in its source and imported main GLB', async (category, name, runtimeCategory, runtimeName) => {
  const root = new URL(`../../../content/entities/source/${category}/${name}/`, import.meta.url);
  const doc = JSON.parse(await readFile(new URL('entity.types.json', root), 'utf8'));
  const components = Object.values(doc.types)[0].components;
  const visual =
    components.aircraft?.spec.visual ?? components.boat?.visual ?? components.vehicle.visual;
  const spec = visual.interior;
  expect(spec.nodes.length).toBeGreaterThan(0);
  for (const path of [
    new URL(
      category === 'vehicles' && ['compact', 'sedan', 'suv', 'pickup', 'van'].includes(name)
        ? 'models/detailed.glb'
        : 'models/source.glb',
      root,
    ),
    new URL(
      `../../../content/entities/assets/molen/entities/${runtimeCategory}/${runtimeName}/model.glb`,
      import.meta.url,
    ),
  ]) {
    const buffer = await readFile(path);
    const { scene } = await new GLTFLoader().parseAsync(
      buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength),
      '',
    );
    for (const node of [...spec.nodes, ...spec.bindings.map((binding) => binding.node)]) {
      expect(scene.getObjectByName(node), `${name}: missing ${node} in ${path}`).toBeDefined();
    }
  }
});

// Every cabin profile option must change what is drawn: an option the interior builder silently
// ignores is as bad as an unknown value. Each is built into the Bendy compact under a scratch
// profile id and compared with the plain build.
const compact = JSON.parse(
  await readFile(
    new URL(
      '../../../content/entities/source/vehicles/compact/models/recipe.json',
      import.meta.url,
    ),
    'utf8',
  ),
);
const cabinSignature = (profile) => {
  const id = 'molen.entities.vehicle.cabin_option_probe';
  catalog.profiles[id] = { ...catalog.profiles[compact.id], ...profile };
  try {
    const root = roadVehicleModel({ ...structuredClone(compact), id, articulate: false });
    root.updateMatrixWorld(true);
    let count = 0,
      sum = 0;
    const materials = {};
    root.traverse((mesh) => {
      if (!mesh.isMesh) return;
      const p = mesh.geometry.getAttribute('position'),
        e = mesh.matrixWorld.elements;
      materials[mesh.material.name] = (materials[mesh.material.name] ?? 0) + p.count;
      for (let i = 0; i < p.count; i++) {
        const [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
        sum +=
          1.3 * (e[0] * x + e[4] * y + e[8] * z + e[12]) +
          1.7 * (e[1] * x + e[5] * y + e[9] * z + e[13]) +
          1.1 * (e[2] * x + e[6] * y + e[10] * z + e[14]);
      }
      count += p.count;
    });
    return { count, sum, materials: JSON.stringify(Object.entries(materials).sort()) };
  } finally {
    delete catalog.profiles[id];
  }
};
it.each([
  { seatInsert: '#5a3c40' },
  { seatAccent: '#2a2d30' },
  { seatStitch: '#b3242b' },
  { console: 'body' },
  { console: 'metal' },
  { consoleTop: '#8f969b' },
  { ventTrim: '#a8653d' },
  { ventTrim: 'metal' },
  { wheelColor: '#b9b4a6' },
  { panel: 'curved' },
  { centerVents: 'pod' },
  { dashClock: true },
  { layout: 'bendy-family' },
])('cabin option %o changes the build', (option) => {
  const reference = cabinSignature({}),
    result = cabinSignature(option);
  expect(Number.isFinite(result.sum)).toBe(true);
  expect(
    result.count !== reference.count ||
      Math.abs(result.sum - reference.sum) > 1e-3 ||
      result.materials !== reference.materials,
    'the option changes nothing',
  ).toBe(true);
});
