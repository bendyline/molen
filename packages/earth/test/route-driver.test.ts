import {
  initialVehicleState,
  stepVehicle,
  type VehicleStateData,
} from '@bendyline/molen-kernel/vehicles';
import type { VehicleData, VehicleSpec } from '@bendyline/molen-schema';
import { describe, expect, it } from 'vitest';
import { type RouteDriveOptions, RouteDriver } from '../src/client/route-driver';
import { ENTITY_TYPES } from './entity-types';

/** The vehicle a content type is, as the simulation drives it. */
function spec(name: string): VehicleSpec {
  return ENTITY_TYPES.component<VehicleData>(`molen.entities.vehicle.${name}`, 'vehicle').spec;
}

type Line = [number, number][];

/** Round a city block, 160 × 90 m, turning each corner on a 10 m radius as a car takes one. */
const BLOCK: Line = (() => {
  const [wide, deep, radius] = [160, 90, 10];
  const line: Line = [[wide / 2, 0]];
  const corners: [number, number, number][] = [
    [wide - radius, radius, -90],
    [wide - radius, deep - radius, 0],
    [radius, deep - radius, 90],
    [radius, radius, 180],
  ];
  for (const [x, z, from] of corners)
    for (let turn = 0; turn <= 90; turn += 15) {
      const at = ((from + turn) * Math.PI) / 180;
      line.push([x + radius * Math.cos(at), z + radius * Math.sin(at)]);
    }
  line.push([wide / 2, 0]);
  return line;
})();

/**
 * Drive a line with the real vehicle; the farthest it strayed, and how long each round took. The
 * driver looks once a frame of `ticks` simulation ticks, and what it does is felt a frame later.
 */
function lap(name: string, line: Line, options: RouteDriveOptions, seconds: number, ticks = 1) {
  const vehicle = spec(name);
  const driver = new RouteDriver(line, options);
  const [a, b] = [line[0] as [number, number], line[1] as [number, number]];
  // Kernel yaw: forward is (sin yaw, cos yaw).
  const yaw = Math.atan2(b[0] - a[0], b[1] - a[1]);
  let transform = {
    pos: [a[0], 0, a[1]] as [number, number, number],
    rot: [0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)] as [number, number, number, number],
  };
  let state: VehicleStateData = initialVehicleState(yaw);
  let stray = 0;
  let fastest = 0;
  let finished: number | undefined;
  const hz = 60;
  let input = { throttle: 0, steering: 0, brake: false };
  let decided = input;
  const length = line.reduce(
    (sum, p, i) =>
      i === 0
        ? 0
        : sum + Math.hypot(p[0] - (line[i - 1]?.[0] ?? 0), p[1] - (line[i - 1]?.[1] ?? 0)),
    0,
  );
  for (let tick = 0; tick < seconds * hz && finished === undefined; tick++) {
    const [, qy, , qw] = transform.rot;
    const facing = 2 * Math.atan2(qy, qw);
    const heading = Math.atan2(Math.sin(facing), -Math.cos(facing));
    const [x, , z] = transform.pos;
    if (tick % ticks === 0) {
      input = decided;
      decided = driver.step({ x, z, heading, speed: state.speed }, ticks / hz);
      if (ticks === 1) input = decided;
    }
    const next = stepVehicle(
      transform,
      state,
      { throttle: input.throttle, steering: input.steering, brake: input.brake },
      vehicle,
      1 / hz,
      { groundHeight: () => 0, time: tick / hz },
    );
    transform = next.transform as typeof transform;
    state = next.state;
    fastest = Math.max(fastest, state.speed);
    let off = Number.POSITIVE_INFINITY;
    for (let i = 1; i < line.length; i++) {
      const [px, pz] = line[i - 1] as [number, number];
      const [qx, qz] = line[i] as [number, number];
      const l2 = (qx - px) ** 2 + (qz - pz) ** 2;
      const t = Math.max(0, Math.min(1, ((x - px) * (qx - px) + (z - pz) * (qz - pz)) / l2));
      off = Math.min(off, Math.hypot(x - px - t * (qx - px), z - pz - t * (qz - pz)));
    }
    stray = Math.max(stray, off);
    if (driver.done || driver.distance >= length) finished = tick / hz;
  }
  return { stray, fastest, finished, speed: state.speed };
}

describe('a driver on a line of its own', () => {
  it('laps a block, keeping to the street and braking for its corners', () => {
    const easy = lap('sedan', BLOCK, { speed: 25, grip: 4 }, 120);
    expect(easy.finished).toBeDefined();
    expect(easy.stray).toBeLessThan(2);
    expect(easy.fastest).toBeGreaterThan(14);
    expect(easy.fastest).toBeLessThan(26.5);
    // Harder in the bends is quicker round, if not by much: these corners are as tight as the wheel turns.
    const hard = lap('sedan', BLOCK, { speed: 40, grip: 7, braking: 7 }, 120);
    expect(hard.finished).toBeLessThan((easy.finished as number) - 0.5);
    expect(hard.stray).toBeLessThan(2);
  });

  it('drives other vehicles by watching how they answer the wheel', () => {
    for (const name of ['sports_coupe', 'offroad']) {
      const run = lap(name, BLOCK, { speed: 25, grip: 4 }, 120);
      expect(run.finished, name).toBeDefined();
      expect(run.stray, name).toBeLessThan(2);
    }
  });

  it('does not weave down a long straight at speed', () => {
    // A street that jogs sideways by a lane, 300 m in, then a kilometer to settle.
    const JOG: [number, number][] = [
      [0, 0],
      [300, 0],
      [340, 2.5],
      [1300, 2.5],
    ];
    // At 12 frames a second 130 km/h is as fast as it holds a line.
    for (const [speed, slowest] of [
      [25, 5],
      [36, 5],
      [50, 3],
    ] as const)
      for (const ticks of [1, 3, slowest]) {
        const run = lap('sports_coupe', JOG, { speed, grip: 6, braking: 6 }, 90, ticks);
        expect(run.fastest, `${speed} at ${60 / ticks} FPS`).toBeGreaterThan(speed - 2);
        expect(run.stray, `${speed} at ${60 / ticks} FPS`).toBeLessThan(1);
      }
  });

  it('stops at the end of a line that is no circuit', () => {
    const run = lap(
      'sedan',
      [
        [0, 0],
        [120, 0],
        [180, 40],
      ],
      { speed: 20 },
      60,
    );
    expect(run.finished).toBeDefined();
    expect(run.speed).toBeLessThan(8);
  });
});
