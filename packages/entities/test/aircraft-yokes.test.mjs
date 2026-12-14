import { readFile } from 'node:fs/promises';
import { Box3, Raycaster, Vector3 } from 'three';
import { expect, it } from 'vitest';
import { createAircraftVisual } from '../../client/dist/aircraft.mjs';
import { GLTFLoader } from './helpers/gltf-loader.mjs';

// Control wheels that slide fore and aft out of the panel on a pitch-bound column. Checked on
// the imported models, posed by the runtime visual. Two faults this guards against: columns that
// ended at the panel face, so full back stick drew their bare ends out into the cabin, and light
// aircraft whose wheels stood 27 to 50 cm off the panel, so the seated view looked down a long
// pole to it (their cockpit photographs show 8 to 20 cm of column ahead of the hub). Left out:
// the C-130J, whose column rises from the floor, and the Cirrus SR22T, whose side-yoke tube runs
// through an escutcheon that stands clear of the panel (open in source/aircraft-contact.json).
const base = new URL('../../../content/entities/', import.meta.url);
const json = async (path) => JSON.parse(await readFile(new URL(path, base)));
/** The wheel's back face to the panel, at rest; null where a long stand-off is the real thing
 * (the King Air's and Beech 18's wheels ride far out on raked columns). */
const standOff = {
  'pa-28-180': 0.26,
  'cessna-172s': 0.26,
  'cessna-182t': 0.26,
  'cessna-208b': 0.26,
  'bonanza-g36': 0.26,
  'baron-g58': 0.26,
  'pilatus-pc12': 0.26,
  'king-air-350i': null,
  'beech-18': null,
};
const slugs = Object.keys(standOff);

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
    if (standOff[slug] !== null)
      expect(rest.panel - rest.box.min.z, `${yoke.name}: wheel stands off the panel`).toBeLessThan(
        standOff[slug],
      );
    pose(1);
    const back = panelZ();
    expect(
      back.box.max.z - back.panel,
      `${yoke.name}: column end at full back stick`,
    ).toBeGreaterThan(0.02);
  }
  visual.dispose();
});
