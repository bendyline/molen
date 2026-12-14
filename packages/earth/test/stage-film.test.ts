// Filming a live subject (view.stage.film, stage-film.ts): the director's cuts and seed, the
// player held, the regard's framing and its states, and filming's place beside sequences and
// directed scenes, against a fake view whose subject the test moves.

import { idleNavigationInput } from '@bendyline/molen-client/navigation';
import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import { EarthStage, type EarthStageHost } from '../src/client/stage';
import {
  EARTH_STAGE_FEATURES,
  type EarthFilmRegardState,
  earthFilmDistance,
} from '../src/client/stage-film';
import type { StageCameraPose, StageShotSubject } from '../src/client/stage-shots';

const LAT = 47.5;
const LNG = -122.3;
const SCALE = 111_320;
const COS = Math.cos((LAT * Math.PI) / 180);
const GROUND = 100;

/** A flat world in degrees-to-meters, as the staging test frames it. */
const toWorld = (latitude: number, longitude: number): [number, number] => [
  longitude * SCALE * COS,
  -latitude * SCALE,
];

/** An aircraft 300 m over the ground, flying north at 60 m/s, `north` meters up the map. */
function aircraft(north = 0): StageShotSubject {
  const [x, z] = toWorld(LAT, LNG);
  return {
    position: [x, GROUND + 300, z - north],
    center: [x, GROUND + 300, z - north],
    heading: 0,
    rotation: [0, 1, 0, 0],
    velocity: [0, 0, -60],
    size: { length: 10, span: 11, height: 3 },
    aircraft: true,
  };
}

/** A landmark 1.2 km north and 500 m east of the start, aimed at 80 m over its ground. */
const PLACE = {
  latitude: LAT + 1_200 / SCALE,
  longitude: LNG + 500 / (SCALE * COS),
  altitude: 80,
};

function fakeView(options: { ground?: (x: number, z: number) => number } = {}) {
  let subject: StageShotSubject | undefined = aircraft();
  let ended = 0;
  const host: EarthStageHost = {
    types: undefined,
    loadModel: async () => new THREE.Group(),
    scene: () => ({
      key: {},
      root: new THREE.Group(),
      toWorld,
      groundHeight: (x, z) => options.ground?.(x, z) ?? GROUND,
    }),
    emit: () => undefined,
    ended: () => {
      ended++;
    },
    subject: (id) => (id === 'viewer' ? subject : undefined),
  };
  return {
    host,
    move: (next: StageShotSubject | undefined) => {
      subject = next;
    },
    ended: () => ended,
  };
}

const frame = (stage: EarthStage, now: number) => stage.frame({ now, camera: [0, 0, 0], night: 0 });

/** Degrees between the camera's line of sight and a point. */
function offAxis(pose: StageCameraPose, point: readonly number[]): number {
  const look = new THREE.Vector3()
    .fromArray(pose.lookAt)
    .sub(new THREE.Vector3().fromArray(pose.position));
  const to = new THREE.Vector3()
    .fromArray(point as number[])
    .sub(new THREE.Vector3().fromArray(pose.position));
  return (look.angleTo(to) * 180) / Math.PI;
}

describe('filming a live subject', () => {
  it('stands back by the subject: vehicles by their length, a person on foot by their height', () => {
    const sized = (length: number, span: number, height: number): StageShotSubject => ({
      position: [0, 0, 0],
      center: [0, 1, 0],
      heading: 0,
      rotation: [0, 0, 0, 1],
      velocity: [0, 0, 0],
      size: { length, span, height },
      aircraft: false,
    });
    expect(earthFilmDistance(sized(0.6, 0.6, 1.8))).toBeCloseTo(7.2);
    expect(earthFilmDistance(sized(0.5, 0.5, 1))).toBe(5);
    expect(earthFilmDistance(sized(4.6, 1.9, 1.5))).toBe(14);
    expect(earthFilmDistance(sized(10, 11, 3))).toBeCloseTo(26.4);
    expect(earthFilmDistance(sized(70, 64, 19))).toBe(120);
  });

  it('reports what it can do', () => {
    expect(EARTH_STAGE_FEATURES.film).toBe(true);
    expect(EARTH_STAGE_FEATURES.regard).toBe(true);
    expect(EARTH_STAGE_FEATURES.filmShots).toContain('orbit');
    expect(EARTH_STAGE_FEATURES.filmShots).not.toContain('cockpit');
  });

  it('needs something to film, holds the player, films without markers, and ends', async () => {
    const view = fakeView();
    const stage = new EarthStage(view.host);
    view.move(undefined);
    expect(() => stage.film()).toThrow(/Nothing to film/);
    view.move(aircraft());
    const film = stage.film({ director: { seed: 3 } });
    expect(stage.filming).toBe(film);
    expect(stage.shooting).toBe(true);
    expect(stage.composing).toBe(true);
    expect(stage.showsMarkers).toBe(false);
    // Locked: a stray key does not move the stick or change the view, and nothing skips it.
    const press = { ...idleNavigationInput(), move: { forward: 1, right: 0, up: 0 }, view: 1 };
    expect(stage.input(press).move.forward).toBe(0);
    expect(stage.input(press).view).toBe(0);
    const pose = frame(stage, 0);
    expect(pose).toBeDefined();
    // Never under the ground, and looking at the subject.
    expect(pose?.position[1]).toBeGreaterThan(GROUND);
    expect(offAxis(pose as StageCameraPose, aircraft().center)).toBeLessThan(15);
    // The subject gone (a crash ended the flight, a mode change): the view's own camera shows.
    view.move(undefined);
    expect(frame(stage, 16)).toBeUndefined();
    film.end();
    await expect(film.finished).resolves.toBe('ended');
    expect(stage.filming).toBeUndefined();
    expect(stage.input(press).move.forward).toBe(1);
    expect(view.ended()).toBe(1);
    stage.dispose();
  });

  it('cuts between its shots by the seed, never the same shot twice running', () => {
    const run = (seed: number): string[] => {
      const view = fakeView();
      const stage = new EarthStage(view.host);
      const shots: string[] = [];
      stage.film({
        director: { seed, minShot: 1, maxShot: 1 },
        onShot: (shot) => shots.push(shot),
      });
      for (let now = 0; now <= 10_000; now += 250) frame(stage, now);
      stage.dispose();
      return shots;
    };
    const first = run(11);
    expect(first.length).toBeGreaterThanOrEqual(10);
    for (let i = 1; i < first.length; i++) expect(first[i]).not.toBe(first[i - 1]);
    expect(run(11)).toEqual(first);
    expect(run(12)).not.toEqual(first);
    // Only the shots asked for, and a cut by hand.
    const view = fakeView();
    const stage = new EarthStage(view.host);
    const seen: string[] = [];
    const film = stage.film({
      shots: ['chase', 'side'],
      director: false,
      onShot: (s) => seen.push(s),
    });
    for (let now = 0; now <= 30_000; now += 1000) frame(stage, now);
    expect(seen).toEqual(['chase']);
    film.cut('orbit');
    frame(stage, 31_000);
    expect(film.shot).toBe('orbit');
    // Each shot begun is a cut a recorder marks; a regard that cuts in is one more.
    expect(film.cuts).toBe(2);
    film.regard({ place: PLACE, transition: 'cut' });
    expect(film.cuts).toBe(3);
    stage.dispose();
  });

  it('regards a place: eases in, frames both, holds the director, then passes it and eases out', () => {
    const view = fakeView();
    const stage = new EarthStage(view.host);
    const states: EarthFilmRegardState[] = [];
    const shots: string[] = [];
    const film = stage.film({
      shots: ['chase', 'side', 'front'],
      director: { seed: 5, minShot: 1, maxShot: 1 },
      onShot: (shot) => shots.push(shot),
      onRegard: (state) => states.push(state),
    });
    frame(stage, 0);
    film.regard({ place: PLACE });
    expect(film.regarding?.place).toEqual(PLACE);
    let now = 0;
    let pose: StageCameraPose | undefined;
    // Easing in over a couple of seconds; the director cuts nothing meanwhile.
    const cutsBefore = shots.length;
    for (; now <= 4_000; now += 100) pose = frame(stage, now);
    expect(shots.length).toBe(cutsBefore);
    expect(states).toEqual(['easing', 'framed']);
    expect(film.regardState).toBe('framed');
    const p = pose as StageCameraPose;
    // Both the aircraft and the place are in the frame of its longer lens.
    const [px, pz] = toWorld(PLACE.latitude, PLACE.longitude);
    const place = [px, GROUND + PLACE.altitude, pz];
    expect(p.fov).toBeCloseTo(34, 5);
    expect(offAxis(p, aircraft().center)).toBeLessThan(17);
    expect(offAxis(p, place)).toBeLessThan(17);
    // On the far side of the aircraft from the place, and above it.
    const subject = aircraft().center;
    const camToPlace = Math.hypot(p.position[0] - px, p.position[2] - pz);
    const subjectToPlace = Math.hypot(subject[0] - px, subject[2] - pz);
    expect(camToPlace).toBeGreaterThan(subjectToPlace);
    expect(p.position[1]).toBeGreaterThan(subject[1]);
    // Flown past it: the place falls behind, the regard ends by itself and eases back.
    view.move(aircraft(2_000));
    for (; now <= 9_000; now += 100) frame(stage, now);
    expect(states).toEqual(['easing', 'framed', 'passed', 'ended']);
    expect(film.regarding).toBeUndefined();
    expect(film.regardState).toBeUndefined();
    // The director takes up its cuts again.
    for (; now <= 14_000; now += 100) frame(stage, now);
    expect(shots.length).toBeGreaterThan(cutsBefore);
    stage.dispose();
  });

  it('eases out when cleared, and gives up when the ground hides the place', () => {
    const view = fakeView();
    const stage = new EarthStage(view.host);
    const states: EarthFilmRegardState[] = [];
    const film = stage.film({ shots: ['chase'], onRegard: (state) => states.push(state) });
    film.regard({ place: PLACE, transition: 'cut' });
    frame(stage, 0);
    expect(states).toEqual(['easing', 'framed']);
    film.regard(null);
    for (let now = 0; now <= 3_000; now += 100) frame(stage, now);
    expect(states).toEqual(['easing', 'framed', 'ended']);
    stage.dispose();

    // A ridge 600 m high halfway to the place.
    const [, startZ] = toWorld(LAT, LNG);
    const ridge = fakeView({
      ground: (_x, z) => (Math.abs(z - (startZ - 600)) < 150 ? 700 : GROUND),
    });
    const hidden = new EarthStage(ridge.host);
    const seen: EarthFilmRegardState[] = [];
    const behind = hidden.film({ shots: ['chase'], onRegard: (state) => seen.push(state) });
    behind.regard({ place: PLACE, transition: 'cut' });
    for (let now = 0; now <= 1_000; now += 100) frame(hidden, now);
    expect(seen).not.toContain('hidden');
    for (let now = 1_100; now <= 3_000; now += 100) frame(hidden, now);
    expect(seen).toContain('hidden');
    hidden.dispose();
  });

  it('cancels and is cancelled by sequences and directed scenes, and stops on its signal', async () => {
    const view = fakeView();
    const stage = new EarthStage(view.host);
    const film = stage.film();
    const direction = stage.direct({
      camera: () => ({ from: { latitude: LAT, longitude: LNG }, look: PLACE }),
    });
    await expect(film.finished).resolves.toBe('cancelled');
    const again = stage.film();
    await expect(direction.finished).resolves.toBe('cancelled');
    const controller = new AbortController();
    const third = stage.film({ signal: controller.signal });
    await expect(again.finished).resolves.toBe('cancelled');
    controller.abort();
    await expect(third.finished).resolves.toBe('cancelled');
    expect(stage.filming).toBeUndefined();
    const last = stage.film({ controls: 'free' });
    expect(stage.holding).toBe(false);
    stage.dispose();
    await expect(last.finished).resolves.toBe('cancelled');
  });
});
