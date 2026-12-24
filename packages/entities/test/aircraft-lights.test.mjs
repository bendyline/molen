import { execFile } from 'node:child_process';
import { readdir, readFile } from 'node:fs/promises';
import { promisify } from 'node:util';
import { resolveAircraftLight } from '@bendyline/molen-schema';
import { Triangle, Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { GLTFLoader } from './helpers/gltf-loader.mjs';

const base = new URL('../../../content/entities/', import.meta.url);
const json = async (path) => JSON.parse(await readFile(new URL(path, base), 'utf8'));
const { types } = await json('lights/aircraft-lights.json');
const catalog = (await json('types/aircraft.types.json')).types;
const slugs = (await readdir(new URL('source/aircraft/', base))).sort();
const bundles = await Promise.all(
  slugs.map(async (slug) => {
    const definition = await json(`source/aircraft/${slug}/entity.types.json`);
    const [id, type] = Object.entries(definition.types)[0];
    return { slug, id, spec: type.components.aircraft.spec };
  }),
);
/** A foot-launched wing (a hang glider) has no electrics and is flown by day: no lamps. */
const unlit = bundles.filter((b) => b.spec.airplane?.footLaunch !== undefined);
const lit = bundles.filter((b) => !unlit.includes(b));

/**
 * Types whose position lights cannot mirror: the R44 model's green lens is on a stabilizer on
 * the right only, and its red lamp sits on the left of the tail boom, above the tail rotor.
 */
const ASYMMETRIC = new Set(['molen.entities.aircraft.robinson_r44']);
/** Lamps that need not sit on the skin: the flood is inside the cockpit. */
const OFF_SKIN = new Set(['cockpit']);
/** How far a lamp may stand off the model's skin (a gear bay, a lens nudged ahead), m. */
const SKIN_GAP = 0.4;
/**
 * Lamps that light the way sit on their fitting: a wing's or fairing's skin, a gear leg or door.
 * A lowered retractable lamp hangs at most 10 cm below the skin it drops from, m.
 */
const BEAM_KINDS = new Set(['landing', 'taxi', 'turnoff', 'logo']);
const BEAM_GAP = 0.12;

it('places lamps on every powered aircraft, and the catalog carries them with their switches', () => {
  expect(Object.keys(types).sort()).toEqual(lit.map((b) => b.id).sort());
  for (const { id } of unlit)
    expect(catalog[id].components.aircraft.spec.visual.lights, id).toBeUndefined();
  for (const { id } of lit) {
    const spec = catalog[id].components.aircraft.spec;
    expect(spec.visual.lights).toEqual(types[id].lights);
    for (const light of spec.visual.lights)
      expect(spec.actuators[resolveAircraftLight(light).actuator]).toEqual({ seconds: 0 });
  }
});

it('is current with the models', async () => {
  // Re-places every lamp from the source models and fails if the file differs.
  await promisify(execFile)(
    process.execPath,
    [
      new URL('../scripts/update-aircraft-lights.mjs', import.meta.url).pathname.replace(
        /^\/(\w:)/,
        '$1',
      ),
      '--check',
    ],
    { maxBuffer: 16 * 1024 * 1024 },
  );
}, 120_000);

describe.each(lit)('$slug lamps', ({ slug, id, spec }) => {
  const lights = types[id].lights.map(resolveAircraftLight);
  const of = (kind) => lights.filter((light) => light.kind === kind);

  it('shows red on the left and green on the right, mirrored', () => {
    const [left] = of('navLeft');
    const [right] = of('navRight');
    expect(left, 'a red position light').toBeDefined();
    expect(right, 'a green position light').toBeDefined();
    // +X is the aircraft's left.
    expect(left.position[0]).toBeGreaterThan(0);
    expect(right.position[0]).toBeLessThan(0);
    expect(of('navTail').length, 'a white light aft').toBeGreaterThan(0);
    if (ASYMMETRIC.has(id)) return;
    // Mirrored, within what moving a lamp onto an asymmetric tail's skin allows.
    expect(Math.abs(left.position[0] + right.position[0])).toBeLessThan(0.2);
    expect(Math.abs(left.position[1] - right.position[1])).toBeLessThan(0.2);
    expect(Math.abs(left.position[2] - right.position[2])).toBeLessThan(0.3);
    expect(of('navTail').length, 'a white light aft').toBeGreaterThan(0);
  });

  it('has an anti-collision light and a landing light', () => {
    const heritageFighter = id === 'molen.entities.aircraft.p51d';
    if (!heritageFighter)
      expect(of('beacon').length + of('strobe').length, 'a beacon or strobe').toBeGreaterThan(0);
    expect(of('landing').length, 'a landing light').toBeGreaterThan(0);
  });

  it('keeps ids unique and every lamp inside the airframe’s reach', () => {
    expect(new Set(lights.map((l) => l.id)).size).toBe(lights.length);
    const reach = Math.max(spec.span, spec.length) / 2 + 1;
    for (const light of lights)
      expect(Math.hypot(...light.position), light.id).toBeLessThan(reach + spec.height);
  });

  it('sits every lamp on the model’s skin', async () => {
    const bytes = await readFile(new URL(`source/aircraft/${slug}/models/source.glb`, base));
    const { scene } = await new GLTFLoader().parseAsync(
      bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
      '',
    );
    scene.updateMatrixWorld(true);
    const triangles = [];
    scene.traverse((object) => {
      if (!object.isMesh) return;
      const position = object.geometry.getAttribute('position');
      const index = object.geometry.index;
      const corner = (i) =>
        new Vector3()
          .fromBufferAttribute(position, index ? index.getX(i) : i)
          .applyMatrix4(object.matrixWorld);
      const count = index ? index.count : position.count;
      for (let i = 0; i + 2 < count; i += 3)
        triangles.push(new Triangle(corner(i), corner(i + 1), corner(i + 2)));
    });
    const nearest = new Vector3();
    for (const light of lights) {
      if (OFF_SKIN.has(light.kind)) continue;
      const at = new Vector3(...light.position);
      let gap = Infinity;
      for (const triangle of triangles) {
        triangle.closestPointToPoint(at, nearest);
        const distance = nearest.distanceTo(at);
        // A degenerate triangle has no closest point.
        if (Number.isFinite(distance)) gap = Math.min(gap, distance);
        if (gap < 0.01) break;
      }
      expect(gap, `${light.id} stands ${gap.toFixed(2)} m off the skin`).toBeLessThan(
        BEAM_KINDS.has(light.kind) ? BEAM_GAP : SKIN_GAP,
      );
    }
  }, 60_000);
});
