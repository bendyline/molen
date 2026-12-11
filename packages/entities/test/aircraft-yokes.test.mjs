import { readFile } from 'node:fs/promises';
import { Box3, Raycaster, Vector3 } from 'three';
import { expect, it } from 'vitest';
import { createAircraftVisual } from '../../client/dist/aircraft.mjs';
import { GLTFLoader } from './helpers/gltf-loader.mjs';

// Control wheels that slide fore and aft out of the panel on a pitch-bound column. Checked on
// the imported models, posed by the runtime visual. Two faults this guards against: wheels that
// stood 25 to 50 cm out of the panel, so the seated view looked down a long pole to the panel
// (cockpit photographs show 8 to 20 cm of column), and columns that ended at the panel face, so
// full back stick drew their bare ends out into the cabin.
const base = new URL('../../../content/entities/', import.meta.url);
const json = async (path) => JSON.parse(await readFile(new URL(path, base)));
const slugs = [
  'pa-28-180',
  'cessna-172s',
  'cessna-182t',
  'cessna-208b',
  'bonanza-g36',
  'baron-g58',
  'pilatus-pc12',
  'cirrus-sr22t',
];

it.each(slugs)('%s keeps its yoke columns short and inside the panel', async (slug) => {
  const doc = await json(`source/aircraft/${slug}/entity.types.json`);
  const c = Object.values(doc.types)[0].components,
    spec = c.aircraft.spec;
  const source = await json(`source/aircraft/${slug}/source.json`);
  const bytes = await readFile(
    new URL(source.files.models[0].output.replace('asset.json', 'model.glb'), base),
  );
  const { scene } = await new GLTFLoader().parseAsync(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
    '',
  );
  const visual = createAircraftVisual(scene, spec);
  const pose = (pitch) => {
    const command = { ...c.aircraftInput, pitch };
    visual.update(
      { ...c.aircraftState, gearPosition: 1, flapPosition: 0, elevator: pitch },
      command,
      0,
      0,
      { flapPosition: 0 },
      0,
    );
    scene.updateMatrixWorld(true);
  };
  const yokes = [
    ...new Set(
      spec.visual.interior.bindings
        .filter((b) => b.source === 'pitchInput' && b.property === 'position' && b.axis === 'z')
        .map((b) => b.node),
    ),
  ].map((name) => scene.getObjectByName(name));
  expect(yokes.length, 'sliding yokes').toBeGreaterThan(0);
  const within = (object, root) => {
    for (let n = object; n; n = n.parent) if (n === root) return true;
    return false;
  };
  const shown = (object) => {
    for (let n = object; n; n = n.parent) if (!n.visible) return false;
    return true;
  };
  const glass = (mesh) => {
    const m = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
    return (m.transparent && m.opacity < 0.75) || /glass|glaz|window|windscreen/i.test(m.name);
  };
  for (const yoke of yokes) {
    const others = [];
    scene.traverse((o) => {
      if (o.isMesh && !within(o, yoke) && shown(o) && !glass(o)) others.push(o);
    });
    // The panel face round the column: forward from behind the wheel, just clear of the tube,
    // so a boot or escutcheon round the column counts as the panel.
    const panelZ = () => {
      const box = new Box3().setFromObject(yoke),
        axis = new Vector3().setFromMatrixPosition(yoke.matrixWorld);
      let nearest = Number.POSITIVE_INFINITY;
      for (const [dx, dy] of [
        [0.025, 0],
        [-0.025, 0],
        [0, 0.025],
        [0, -0.025],
      ]) {
        const ray = new Raycaster(
          new Vector3(axis.x + dx, axis.y + dy, box.min.z - 0.01),
          new Vector3(0, 0, 1),
          0,
          1.5,
        );
        const hit = ray.intersectObjects(others, false)[0];
        if (hit) nearest = Math.min(nearest, hit.point.z);
      }
      return { panel: nearest, box };
    };
    pose(0);
    const rest = panelZ();
    expect(Number.isFinite(rest.panel), `${yoke.name}: panel ahead of the wheel`).toBe(true);
    // A side yoke's handle sweeps back from its tube beside the knee; only wheels are held close.
    if (!/side-yoke/i.test(yoke.name))
      expect(rest.panel - rest.box.min.z, `${yoke.name}: wheel stands off the panel`).toBeLessThan(
        0.22,
      );
    pose(1);
    const back = panelZ();
    expect(back.box.max.z - back.panel, `${yoke.name}: column end at full back stick`).toBeGreaterThan(
      0.02,
    );
  }
  visual.dispose();
});
