/**
 * Every aircraft's rudders, elevators and ailerons move the way the pilot asks, measured where the
 * trailing edge goes. +X is the pilot's left and +Z forward; positive input is nose up, right bank
 * and right yaw. (`aircraft-controls.test.mjs` also checks sticks and pedals, on fewer types: an
 * Osprey's rudders and a DC-3's ailerons were reversed without it noticing.)
 */
import { readdir, readFile } from 'node:fs/promises';
import { Vector3 } from 'three';
import { expect, it } from 'vitest';
import { createAircraftVisual } from '../../client/dist/aircraft.mjs';
import { GLTFLoader } from './helpers/gltf-loader.mjs';

const base = new URL('../../../content/entities/', import.meta.url);
const slugs = (await readdir(new URL('source/aircraft/', base), { withFileTypes: true }))
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)
  .sort();

/** The rearmost vertex under a node: its trailing edge. */
function trailingEdge(node) {
  let found;
  node.traverse((mesh) => {
    if (!mesh.isMesh) return;
    const at = mesh.geometry.getAttribute('position');
    for (let i = 0; i < at.count; i++) {
      const { z } = new Vector3().fromBufferAttribute(at, i).applyMatrix4(mesh.matrixWorld);
      if (!found || z < found.z) found = { z, mesh, i };
    }
  });
  return found;
}

it.each(slugs)('%s moves its control surfaces the way the pilot asks', async (slug) => {
  const authored = JSON.parse(
    await readFile(new URL(`source/aircraft/${slug}/entity.types.json`, base), 'utf8'),
  ).types;
  const [id, { components }] = Object.entries(authored)[0];
  const { spec } = components.aircraft;
  const bytes = await readFile(
    new URL(`assets/molen/entities/aircraft/${id.split('.').pop()}/model.glb`, base),
  );
  const { scene } = await new GLTFLoader().parseAsync(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
    '',
  );
  const visual = createAircraftVisual(scene, spec);
  const pose = (command) => {
    const input = { ...components.aircraftInput, ...command };
    visual.update(
      { ...components.aircraftState, flapPosition: 0, elevator: input.pitch },
      input,
      0,
      {},
      0,
    );
    scene.updateMatrixWorld(true);
  };
  pose({});
  const cabin = new Set([...(spec.visual.interior?.nodes ?? []), 'flight-controls']);
  const outside = (node) => {
    for (let at = node; at; at = at.parent) if (cabin.has(at.name)) return false;
    return true;
  };
  const surfaces = [...(spec.visual.animation?.bindings ?? []), ...spec.visual.ailerons]
    .map(({ node }) => scene.getObjectByName(node))
    .filter((node, i, all) => node && all.indexOf(node) === i && outside(node))
    .map((node) => ({ node, edge: trailingEdge(node) }))
    .filter(({ edge }) => edge);
  const where = () =>
    surfaces.map(({ edge: { mesh, i } }) =>
      new Vector3()
        .fromBufferAttribute(mesh.geometry.getAttribute('position'), i)
        .applyMatrix4(mesh.matrixWorld),
    );
  const rest = where();
  /** Surfaces of that name which a command moves the wrong way along `axis` by over 4 mm. */
  const wrong = (command, name, axis, sign) => {
    pose(command);
    return where().flatMap((point, i) => {
      const { node } = surfaces[i],
        moved = (point[axis] - rest[i][axis]) * sign(rest[i]);
      return name.test(node.name) && moved < -0.004 ? [node.name] : [];
    });
  };
  expect(wrong({ yaw: 1 }, /rudder/i, 'x', () => -1)).toEqual([]);
  // A foreplane goes the other way: only surfaces behind the middle are asked.
  expect(wrong({ pitch: 1 }, /elev|stab|tail/i, 'y', (p) => (p.z < 0 ? 1 : 0))).toEqual([]);
  expect(wrong({ roll: 1 }, /aileron|elevon|flaperon/i, 'y', (p) => -Math.sign(p.x))).toEqual([]);
  visual.dispose();
});
