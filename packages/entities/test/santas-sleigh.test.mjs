import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { stepAircraft } from '@bendyline/molen-kernel/aircraft';
import { validate } from '@bendyline/molen-schema';
import { Box3 } from 'three';
import { expect, it } from 'vitest';
import { createAircraftVisual } from '../../client/dist/aircraft.mjs';
import { readModelSignals } from '../../client/dist/instruments.mjs';
import { GLTFLoader } from './helpers/gltf-loader.mjs';

const base = new URL('../../../content/entities/', import.meta.url);
const json = async (path) => JSON.parse(await readFile(new URL(path, base), 'utf8'));
const bundle = await json('source/aircraft/santas-sleigh/source.json');
const c = (await json('types/aircraft.types.json')).types[bundle.id].components;
const spec = c.aircraft.spec;
const flat = { groundHeight: () => 0 };
const hover = { ...c.aircraftInput, engine: true, brake: false };
const start = { transform: c.transform, state: c.aircraftState };
function fly(initial, controls, seconds, env = flat) {
  let result = initial;
  for (let i = 0; i < Math.round(seconds * 30); i++)
    result = stepAircraft(
      result.transform,
      result.state,
      { ...hover, ...controls },
      spec,
      1 / 30,
      env,
    );
  return result;
}

it('lifts vertically, hovers in wind, turns at rest and lands on the runners', () => {
  const up = fly(start, { pitch: 1 }, 3);
  expect(up.state.grounded).toBe(false);
  expect(up.transform.pos[1]).toBeGreaterThan(11);
  const still = fly(up, {}, 1);
  const turn = fly(still, { yaw: 1 }, 2, { ...flat, wind: [10, 3, -4] });
  expect(turn.state.yaw).toBeCloseTo(-2);
  expect(turn.state.velocity).toEqual([0, 0, 0]);
  expect(turn.transform.pos).toEqual(still.transform.pos);
  expect(turn.state.stalled).toBe(false);
  expect(fly(still, { engine: false }, 0.5).state.verticalSpeed).toBeLessThan(-4);
  const landed = fly(turn, { pitch: -1 }, 4);
  expect(landed.state).toMatchObject({
    grounded: true,
    crashed: false,
    airspeed: 0,
    gearPosition: 1,
  });
  expect(landed.transform.pos[1]).toBe(0);
});
it('reaches 1,000 mph, holds level and brakes to a complete stop within two seconds on land and in flight', () => {
  for (const initial of [start, fly(fly(start, { pitch: 1 }, 3), {}, 1)]) {
    const full = fly(initial, { power: 1 }, 8);
    expect(full.state.airspeed).toBeCloseTo(447.04, 6);
    expect(full.transform.pos[1]).toBeCloseTo(initial.transform.pos[1], 6);
    const stopped = fly(full, { power: 1, brake: true }, 2);
    expect(stopped.state).toMatchObject({
      airspeed: 0,
      stalled: false,
      crashed: false,
      grounded: initial.state.grounded,
    });
    expect(stopped.transform.pos[2] - full.transform.pos[2]).toBeLessThan(440);
    expect(fly(stopped, {}, 1).transform.pos).toEqual(stopped.transform.pos);
  }
});
it('keeps the airframe intact across terrain gaps and rejects ambiguous or unsafe tuning', async () => {
  const waiting = fly(start, { power: 1 }, 1, { groundHeight: () => undefined });
  expect(waiting.state.waitingForTerrain).toBe(true);
  expect(waiting.transform).toEqual(start.transform);
  const doc = await json('source/aircraft/santas-sleigh/entity.types.json');
  expect(validate('types', doc).ok).toBe(true);
  const config = doc.types[bundle.id].components.aircraft.spec;
  config.guidedFlight.brakeDeceleration = 0;
  expect(validate('types', doc).ok).toBe(false);
  config.guidedFlight.brakeDeceleration = 230;
  config.airplane = (await json('types/aircraft.types.json')).types[
    'molen.entities.aircraft.p51d'
  ].components.aircraft.spec.airplane;
  expect(validate('types', doc).ok).toBe(false);
});

it('binds the nine prancing animals, wave and live speed dial to the imported model', async () => {
  const model = bundle.files.models[0],
    asset = await json(model.output);
  const hash = (b) => `sha256:${createHash('sha256').update(b).digest('hex')}`;
  const bytes = await readFile(new URL(asset.files.main, new URL(model.output, base)));
  expect(hash(bytes)).toBe(asset.hash);
  expect(
    hash(await readFile(new URL('source/aircraft/santas-sleigh/models/source.glb', base))),
  ).toBe(asset.sourceHash);
  expect(asset.sourceHash).toBe(model.sha256);
  const { scene } = await new GLTFLoader().parseAsync(
    bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength),
    '',
  );
  expect(c.livery).toBeUndefined();
  const finishes = new Set();
  let triangles = 0;
  scene.traverse((n) => {
    if (!n.isMesh) return;
    finishes.add(n.material.name);
    triangles += (n.geometry.index?.count ?? n.geometry.attributes.position.count) / 3;
  });
  expect(triangles).toBeLessThan(80000);
  expect(finishes).toEqual(
    new Set([
      'coach-lacquer',
      'burnished-brass',
      'wool-hide-and-leather',
      'ruby-lantern',
      'candle-light',
    ]),
  );
  const visual = createAircraftVisual(scene, spec);
  const node = (name) => scene.getObjectByName(name);
  const deer = Array.from({ length: 8 }, (_, i) => node(`reindeer-${i + 1}`));
  const leader = node('lantern-leader');
  expect(leader.position.x).toBe(0);
  for (const animal of deer) expect(animal.position.z).toBeLessThan(leader.position.z);
  const pose = (rotorAngle, airspeed) => {
    const state = { ...c.aircraftState, rotorAngle, airspeed };
    visual.update(
      state,
      hover,
      0,
      readModelSignals(spec.visual.animation.sources, (name) =>
        name === 'aircraftState' ? state : undefined,
      ),
    );
    scene.updateMatrixWorld(true);
    expect(visual.animation.missingNodes).toEqual([]);
    expect(visual.animation.missingSignals).toEqual([]);
    expect(visual.interior.missingNodes).toEqual([]);
    expect(visual.interior.missingSignals).toEqual([]);
    return [...deer, leader].map((animal) => node(`${animal.name}-fore-left`).rotation.x);
  };
  const rest = pose(0, 0);
  const speed = node('speed-needle'),
    wave = node('waving-mitten');
  const zero = speed.rotation.y,
    raised = wave.rotation.z;
  const moving = pose(1.42, 447.04);
  expect(speed.rotation.y - zero).toBeCloseTo(1.5 * Math.PI);
  expect(wave.rotation.z).not.toBe(raised);
  for (let i = 0; i < 9; i++) expect(moving[i]).not.toBe(rest[i]);
  for (let i = 0; i < 12; i++) {
    pose((i * Math.PI) / 6, 0);
    expect(new Box3().setFromObject(scene, true).min.y).toBeCloseTo(0, 3);
  }
  expect(pose(0, 0)).toEqual(rest);
  visual.dispose();
});
