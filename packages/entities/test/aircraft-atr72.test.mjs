import { readFile } from 'node:fs/promises';
import { Vector3 } from 'three';
import { afterEach, expect, it, vi } from 'vitest';
import { createAircraftVisual } from '../../client/dist/aircraft.mjs';
import { createModelSignalVisual, readModelSignals } from '../../client/dist/instruments.mjs';
import { IDLE_AIRCRAFT_INPUT, stepAircraft } from '../../kernel/dist/aircraft.mjs';
import { recordDisplayText } from './helpers/display-text.mjs';
import { GLTFLoader } from './helpers/gltf-loader.mjs';

afterEach(() => vi.unstubAllGlobals());

it('ATR72 Thales displays, independent engine RPM, controls and retractable landing gear follow simulation state', async () => {
  const base = new URL('../../../content/entities/', import.meta.url),
    doc = JSON.parse(await readFile(new URL('source/aircraft/atr-72-600/entity.types.json', base))),
    c = Object.values(doc.types)[0].components,
    s = c['model.signals'],
    spec = c.aircraft.spec;
  const b = await readFile(new URL('assets/molen/entities/aircraft/atr_72_600/model.glb', base)),
    load = async () =>
      (
        await new GLTFLoader().parseAsync(
          b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength),
          '',
        )
      ).scene;
  const root = await load(),
    visual = createModelSignalVisual(root, s),
    node = (n) => root.getObjectByName(`ATR72-${n}`);
  expect(visual.missingNodes).toEqual([]);
  const read = (components) => readModelSignals(s.sources, (k) => components[k]);
  let state = c.aircraftState,
    t = c.transform;
  const input = { ...IDLE_AIRCRAFT_INPUT, engine: true, power: 0.9, brake: false };
  for (let i = 0; i < 240; i++) {
    const r = stepAircraft(t, state, input, spec, 1 / 60, { groundHeight: () => 0 });
    state = r.state;
    t = r.transform;
  }
  const live = { ...c, aircraftState: state, aircraftInput: input, transform: t },
    raw = read(live);
  expect(raw.engine1).toBeGreaterThan(0.5);
  expect(raw.engine2).toBeGreaterThan(0.5);
  const sample = {
    ...raw,
    pitchInput: 0,
    rollInput: 0,
    yawInput: 0,
    flapPosition: 0,
    gearPosition: 1,
  };
  visual.update(sample, 0);
  root.updateMatrixWorld(true);
  for (const [name, source, sign] of [
    ['flap-1', 'flapPosition', -1],
    ['elevator-1', 'pitchInput', 1],
  ]) {
    const g = node(name),
      p = g.getWorldPosition(new Vector3()).add(new Vector3(0, 0, -0.3)),
      local = g.worldToLocal(p.clone());
    visual.update({ ...sample, [source]: 1 }, 10);
    root.updateMatrixWorld(true);
    expect((g.localToWorld(local).y - p.y) * sign).toBeGreaterThan(0);
    visual.update(sample, 20);
    root.updateMatrixWorld(true);
  }
  visual.update(sample, 30);
  for (const i of [0, 1, 2]) expect(node(`gear-${i}`).visible).toBe(true);
  visual.update({ ...sample, gearPosition: 0 }, 40);
  for (const i of [0, 1, 2]) expect(node(`gear-${i}`).visible).toBe(false);
  visual.update({ ...sample, gearPosition: 1 }, 50);
  for (const i of [0, 1, 2]) expect(node(`gear-${i}`).visible).toBe(true);
  const written = recordDisplayText();
  const earth = await load(),
    ev = createAircraftVisual(earth, spec);
  ev.update({ ...state, flapPosition: 1 }, input, 0, {
    ...readModelSignals(spec.visual.animation.sources, (k) => live[k]),
    ...readModelSignals(spec.visual.interior.sources, (k) => live[k]),
    flapPosition: 1,
  });
  expect(earth.getObjectByName('ATR72-flap-1').rotation.x).toBeCloseTo(-Math.PI / 6, 7);
  // Five equal displays across the panel, a pilot's own pair on each side of the engine page.
  const large = spec.visual.displays.filter((d) => d.center[1] > 2.5 && d.page !== 'standby');
  expect(
    large.sort((p, q) => q.center[0] - p.center[0]).map((d) => [d.page, d.style, d.size]),
  ).toEqual(['pfd', 'nd', 'engine', 'systems', 'pfd'].map((p) => [p, 'airbus', large[0].size]));
  // They show the flown aircraft: speed, height, heading and each propeller by itself. The pages
  // take turns, so a few paintings show all of them.
  let time = 0;
  const paint = (over, altitude) => {
    written.length = 0;
    ev.updateView(spec.pilotEye);
    for (let i = 0; i < 6; i++) {
      time += 0.5;
      ev.update(
        { ...state, yaw: Math.PI / 2, ...over },
        input,
        altitude,
        { equivalentAirspeed: (100 * 1852) / 3600 },
        time,
      );
    }
    return [...written];
  };
  // 100 kt, 10,000 ft, and the heading strip centred on 9 for east.
  expect(paint({}, 3048)).toEqual(
    expect.arrayContaining(['100', '10000', '7', '8', '9', '10', '11']),
  );
  expect(paint({}, -30.48)).toContain('-100');
  const propellers = (...rpm) => ({
    engines: Object.fromEntries(
      rpm.map((v, i) => [`engine-${i + 1}`, { ...state.engines[`engine-${i + 1}`], rpm: v }]),
    ),
  });
  const both = paint(propellers(0.8, 0.8), 3048),
    uneven = paint(propellers(0.8, 0.4), 3048),
    after = (text, label) => text.slice(text.indexOf(label) - 2, text.indexOf(label)).map(Number);
  const [left, right] = after(uneven, 'NP %');
  expect(left).toBeGreaterThan(50);
  expect(right).toBeCloseTo(left / 2, -1);
  expect(after(both, 'NP %')).toEqual([left, left]);
  ev.dispose();
  for (const scene of [earth, root])
    scene.traverse((n) => {
      if (n.isMesh) n.geometry.dispose();
    });
});
