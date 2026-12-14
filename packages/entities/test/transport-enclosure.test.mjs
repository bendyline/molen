import { readFile } from 'node:fs/promises';
import { DoubleSide, Raycaster, Vector3 } from 'three';
import { beforeAll, describe, expect, it } from 'vitest';
import {
  createAircraftInstrumentViews,
  createAircraftVisual,
} from '../../client/dist/aircraft.mjs';
import { createModelSignalVisual, readModelSignals } from '../../client/dist/instruments.mjs';
import { GLTFLoader } from './helpers/gltf-loader.mjs';

const base = new URL('../../../content/entities/', import.meta.url);
const slugs = [
  'a220-300',
  'airbus-a320neo',
  'boeing-737-800',
  'citation-cj4',
  'dash-8-q400',
  'embraer-e175',
  'gulfstream-g650er',
];
const json = async (path) => JSON.parse(await readFile(new URL(path, base), 'utf8'));
const opaqueHits = (scene, eye, direction) =>
  new Raycaster(eye, direction.clone().normalize())
    .intersectObject(scene, true)
    .filter((hit) => !hit.object.material.transparent);
/** Whether a ray leaves through glazing before any opaque surface (glass seen from either face). */
function throughGlass(scene, eye, direction) {
  const sides = new Map();
  scene.traverse((node) => {
    if (node.isMesh && node.material.transparent) {
      sides.set(node.material, node.material.side);
      node.material.side = DoubleSide;
    }
  });
  const first = new Raycaster(eye, direction.clone().normalize()).intersectObject(scene, true)[0];
  for (const [material, side] of sides) material.side = side;
  return !!first?.object.material.transparent;
}

describe.each(slugs)('%s flight-deck enclosure', (slug) => {
  let scene, eye, width, components;
  beforeAll(async () => {
    const source = await json(`source/aircraft/${slug}/source.json`);
    const types = await json(`source/aircraft/${slug}/entity.types.json`);
    components = types.types[source.id].components;
    const spec = components.aircraft.spec;
    eye = new Vector3(...spec.pilotEye);
    width = (await json(`source/aircraft/${slug}/models/airframe.json`)).width;
    const bytes = await readFile(
      new URL(source.files.models[0].output.replace('asset.json', 'model.glb'), base),
    );
    ({ scene } = await new GLTFLoader().parseAsync(
      bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
      '',
    ));
    scene.updateMatrixWorld(true);
  });

  it('encloses the lower sides and footwell before a ray reaches the outside paint', () => {
    for (const side of [-1, 1])
      for (const dz of [-0.3, 0, 0.4, 0.8]) {
        // The kit's own flight decks (737, A320) have deep side windows: a ray that leaves through
        // the glass is a view out, so that station is tested lower down, under the sill.
        const aim = [0.8, 1.2, 1.6]
          .map((drop) => new Vector3(side * width * 0.5, eye.y - drop, eye.z + dz).sub(eye))
          .find((ray) => !throughGlass(scene, eye, ray));
        expect(aim, `${side}/${dz} reaches a lower side under the windows`).toBeDefined();
        const hits = opaqueHits(scene, eye, aim);
        expect(hits.length, `${side}/${dz}`).toBeGreaterThan(0);
        expect(hits[0].distance).toBeLessThan(width + 0.5);
        expect(hits[0].object.material.name).not.toBe('airframe-paint');
      }
    const down = opaqueHits(scene, eye, new Vector3(0, -1, 0));
    expect(down.length).toBeGreaterThan(0);
    expect(down[0].distance).toBeLessThan(1.4);
    expect(down[0].object.material.name).not.toBe('airframe-paint');
  });

  it('retains a solid roof above the pilot and clear forward horizon', () => {
    const roof = opaqueHits(scene, eye, new Vector3(0, 1, 0));
    expect(roof.length).toBeGreaterThan(0);
    expect(roof[0].distance).toBeGreaterThan(0.08);
    expect(roof[0].distance).toBeLessThan(1);
    for (const dx of [-0.02, 0, 0.02])
      expect(opaqueHits(scene, eye, new Vector3(dx, 0, 1)), `horizon ${dx}`).toHaveLength(0);
  });

  it('uses outboard short sidesticks only on the Airbus decks', () => {
    if (!['a220-300', 'airbus-a320neo'].includes(slug)) return;
    for (const [index, side] of [
      [0, 1],
      [1, -1],
    ]) {
      // The shared deck names its sticks control-N; the A320's own deck A20N-side-stick-L/R.
      let control = scene.getObjectByName(`control-${index}`);
      scene.traverse((node) => {
        if (!control && new RegExp(`side-stick-${side > 0 ? 'L' : 'R'}$`).test(node.name))
          control = node;
      });
      expect(control).toBeDefined();
      const position = control.getWorldPosition(new Vector3());
      expect(position.x * side).toBeGreaterThan(Math.abs(eye.x) + 0.15);
    }
  });

  it('keeps the compact jet footwell and pedestal inside its curved belly', () => {
    if (slug !== 'citation-cj4') return;
    for (const z of [eye.z, eye.z + 0.5, eye.z + 1])
      for (const x of [0, eye.x, eye.x + 0.2]) {
        // The first surface from below is the kit's outer skin (paint or belly), not the cabin.
        const hit = opaqueHits(scene, new Vector3(x, 0, z), new Vector3(0, 1, 0))[0];
        expect(hit?.object.name, `${x}/${z}`).toMatch(/^fuselage-(skin|belly)$/);
      }
  });

  if (['citation-cj4', 'a220-300', 'dash-8-q400', 'gulfstream-g650er'].includes(slug)) {
    it('covers the nose between the panel and the windscreen from both seats', () => {
      for (const side of [-1, 1]) {
        const seat = eye.clone();
        seat.x *= side;
        // Look just above the rolled lip, across the centre and under each front pane.
        for (const x of [-0.16, 0, 0.16]) {
          const hit = opaqueHits(scene, seat, new Vector3(x - seat.x, -0.3, 1))[0];
          expect(hit?.object.material.name).toMatch(/coaming-padding|demister-trim/);
          expect(hit.point.z - seat.z).toBeLessThan(1.1);
        }
      }
    });

    it('shares the live primary speed and altitude readouts with the chase camera', () => {
      const spec = components.aircraft.spec;
      const visual = createAircraftVisual(scene, spec);
      const views = createAircraftInstrumentViews({ model: scene, spec });
      expect(views.map((v) => [v.kind, v.unit])).toEqual([
        ['speed', 'kt'],
        ['altitude', 'ft'],
      ]);
      const digits = (root, name) => {
        const values = [];
        const glyph = new RegExp(`^${name}-([0-9])-([0-9])$`);
        root.traverseVisible((node) => {
          const match = node.name.match(glyph);
          if (match) values.push(`${match[1]}${match[2]}`);
        });
        return values
          .sort()
          .map((v) => v[1])
          .join('');
      };
      for (const [airspeed, altitude, knots, feet] of [
        [0, 648.31, '0', '2127'],
        [62.25, 661.42, '121', '2170'],
        [200, 10668, '389', '35000'],
        [35, -30.48, '68', '100'],
      ]) {
        // Alternate between seat and chase distances while the readings change.
        visual.updateView(airspeed > 0 ? [0, 4, -25] : spec.pilotEye);
        visual.update(
          { ...components.aircraftState, airspeed, altitudeAGL: 7.62 },
          components.aircraftInput,
          altitude,
        );
        scene.updateMatrixWorld(true);
        for (const name of [
          'horizon-0',
          slug === 'a220-300' || slug === 'dash-8-q400' ? 'horizon-4' : 'horizon-3',
          'standby',
        ]) {
          expect(digits(scene, `${name}-speed`)).toBe(knots);
          expect(digits(scene, `${name}-altitude`)).toBe(feet);
          expect(scene.getObjectByName(`${name}-altitude-minus`).visible).toBe(altitude < 0);
        }
        for (const view of views) {
          view.sync();
          const name = `horizon-0-${view.kind}`;
          expect(digits(view.scene, name)).toBe(view.kind === 'speed' ? knots : feet);
          if (view.kind === 'altitude')
            expect(view.scene.children.some((n) => n.visible && n.name.includes('-minus'))).toBe(
              altitude < 0,
            );
        }
      }
      // A standalone scene has no aircraft camera. Its model bindings must still select
      // just one glyph per place, with absolute altitude distinct from ground clearance.
      const signals = components['model.signals'];
      const snapshot = {
        ...components,
        aircraftState: { ...components.aircraftState, airspeed: 62.25, altitudeAGL: 7.62 },
        transform: { pos: [0, 661.42, 0] },
      };
      createModelSignalVisual(scene, signals).update(
        readModelSignals(signals.sources, (k) => snapshot[k]),
      );
      expect(digits(scene, 'horizon-0-speed')).toBe('121');
      expect(digits(scene, 'horizon-0-altitude')).toBe('2170');
      expect(digits(scene, 'horizon-0-radar-feet')).toBe('25');
    });
  }
});
