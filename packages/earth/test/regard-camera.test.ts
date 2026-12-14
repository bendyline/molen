// The regard camera (regard-camera.ts) framed for the frame's shape, the replay's `regard` shot
// easing from and to its base shots, the short-side lens fit, and a film's log turned into a
// replay shot list (film-replay.ts).

import * as THREE from 'three';
import { describe, expect, it } from 'vitest';
import type { EarthClip } from '../src/client/clip';
import { earthFilmReplayShots, earthFilmReplaySpec } from '../src/client/film-replay';
import {
  fitFov,
  REGARD_FOV,
  RegardCamera,
  RegardShotCamera,
  regardDistance,
  shortSideFov,
} from '../src/client/regard-camera';
import type { EarthReplayRegardShot } from '../src/client/replay-camera';
import {
  EARTH_FILM_REGARD_EASE,
  EARTH_FILM_SHOTS,
  type EarthFilmLogEntry,
} from '../src/client/stage-film';
import type { StageCameraPose, StageShotScene, StageShotSubject } from '../src/client/stage-shots';

const GROUND = 100;

/** An aircraft 300 m up, flying north (−z) at 60 m/s, `north` meters along. */
function aircraft(north = 0): StageShotSubject {
  return {
    position: [0, GROUND + 300, -north],
    center: [0, GROUND + 300, -north],
    heading: 0,
    rotation: [0, 1, 0, 0],
    velocity: [0, 0, -60],
    size: { length: 10, span: 11, height: 3 },
    aircraft: true,
  };
}

/** A tower 1.2 km north and 500 m east, aimed at 80 m over the ground. */
const PLACE: [number, number, number] = [500, GROUND + 80, -1_200];

/** Whether a point is inside a camera's frame of `aspect`, and how far toward its edge (0–1). */
function inFrame(
  pose: StageCameraPose,
  point: readonly number[],
  aspect: number,
): { inside: boolean; edge: number } {
  const camera = new THREE.PerspectiveCamera(pose.fov ?? 60, aspect, 0.5, 1e6);
  camera.position.fromArray(pose.position);
  camera.lookAt(new THREE.Vector3().fromArray(pose.lookAt));
  camera.updateMatrixWorld();
  camera.updateProjectionMatrix();
  const p = new THREE.Vector3().fromArray(point as number[]).project(camera);
  const edge = Math.max(Math.abs(p.x), Math.abs(p.y));
  return { inside: p.z < 1 && edge <= 1, edge };
}

const scene = (
  subject: StageShotSubject | undefined,
  aspect: number,
  lens?: 'short',
): StageShotScene => ({
  toWorld: (latitude, longitude) => [longitude, latitude],
  groundHeight: () => GROUND,
  subject: () => subject,
  aspect,
  ...(lens ? { lens } : {}),
});

describe('regard camera', () => {
  it('keeps its own lens in a wide frame, with the subject and the place in it', () => {
    const camera = new RegardCamera();
    const pose = camera.pose(aircraft(), PLACE, 0, 16 / 9);
    expect(pose.fov).toBeCloseTo(REGARD_FOV, 5);
    expect(inFrame(pose, aircraft().center, 16 / 9).inside).toBe(true);
    expect(inFrame(pose, PLACE, 16 / 9).inside).toBe(true);
  });

  it('frames a tall frame too: the subject and the place both inside it', () => {
    for (const aspect of [9 / 16, 1, 4 / 5]) {
      const camera = new RegardCamera();
      let pose = camera.pose(aircraft(), PLACE, 0, aspect);
      // Along the pass, as the subject goes by.
      for (let north = 0; north <= 1_000; north += 100) {
        pose = camera.pose(aircraft(north), PLACE, 0.1, aspect);
        expect(
          inFrame(pose, aircraft(north).center, aspect).inside,
          `subject at ${north} m, ${aspect}`,
        ).toBe(true);
        expect(inFrame(pose, PLACE, aspect).inside, `place at ${north} m, ${aspect}`).toBe(true);
        expect(pose.fov ?? 0).toBeLessThanOrEqual(90);
      }
    }
    // A tall frame's camera stands higher and less to the side than a wide one's.
    const wide = new RegardCamera().pose(aircraft(), PLACE, 0, 16 / 9);
    const tall = new RegardCamera().pose(aircraft(), PLACE, 0, 9 / 16);
    expect(tall.position[1]).toBeGreaterThan(wide.position[1]);
    // Off the line through the place and the subject (x/z).
    const offLine = (p: readonly number[]): number => {
      const s0 = aircraft().center;
      const dx = s0[0] - PLACE[0];
      const dz = s0[2] - PLACE[2];
      const n = Math.hypot(dx, dz);
      return Math.abs(((p[0] as number) - PLACE[0]) * dz - ((p[2] as number) - PLACE[2]) * dx) / n;
    };
    expect(offLine(tall.position)).toBeLessThan(offLine(wide.position));
  });

  it('stands back by the subject: an aircraft from 60 m at least, a boat or a walker closer', () => {
    const subject = (length: number, span: number) =>
      ({ size: { length, span, height: 2 } }) as Parameters<typeof regardDistance>[0];
    expect(regardDistance(subject(8.2, 10.9))).toBe(60);
    expect(regardDistance(subject(22, 30))).toBe(165);
    expect(regardDistance(subject(6, 2.4))).toBeCloseTo(33, 5);
    expect(regardDistance(subject(0.6, 0.6))).toBe(22);
    expect(regardDistance(subject(400, 4))).toBe(320);
  });

  it('fits a lens to points and to the shorter side', () => {
    const fov = fitFov([0, 0, 0], [0, 0, -1], 1, 30, [{ point: [0, 50, -100], radius: 0 }]);
    // 50 up at 100 out is 26.6° off the axis: twice that, with the margin.
    expect(fov).toBeGreaterThan(53);
    expect(fov).toBeLessThan(65);
    expect(shortSideFov(55, 16 / 9)).toBe(55);
    expect(shortSideFov(55, 1)).toBe(55);
    // In a 9:16 frame, 55° across its width.
    const tall = shortSideFov(55, 9 / 16);
    const across = (2 * Math.atan(Math.tan((tall * Math.PI) / 180 / 2) * (9 / 16)) * 180) / Math.PI;
    expect(across).toBeCloseTo(55, 5);
  });

  it('eases a replay regard in from its base shot and out to the next, as the film does', () => {
    const shot = {
      at: 10,
      on: 'p',
      place: { latitude: PLACE[2], longitude: PLACE[0], altitude: 80 },
      from: { kind: 'follow' as const, on: 'p', at: 0, distance: 24, height: 5, fov: 55 },
      easeIn: 2.2,
      outAt: 20,
      to: { kind: 'follow' as const, on: 'p', at: 0, distance: 24, height: 5, angle: 80, fov: 50 },
      easeOut: 2.2,
    };
    const camera = new RegardShotCamera(shot);
    const s = scene(aircraft(), 16 / 9);
    const first = camera.pose(10, 0, s) as StageCameraPose;
    // At its start it is the base shot: 24 m behind, at the base's lens.
    expect(Math.hypot(first.position[0], first.position[2])).toBeCloseTo(24, 0);
    expect(first.fov).toBeCloseTo(55, 5);
    let pose = first;
    for (let t = 10.1; t <= 15; t += 0.1) pose = camera.pose(t, 0.1, s) as StageCameraPose;
    // Eased in: the regard's camera, far back, on its lens.
    expect(Math.hypot(pose.position[0], pose.position[2])).toBeGreaterThan(50);
    expect(pose.fov).toBeCloseTo(REGARD_FOV, 0);
    expect(pose.fitted).toBe(true);
    for (let t = 15.1; t <= 23; t += 0.1) pose = camera.pose(t, 0.1, s) as StageCameraPose;
    // Eased out to the side shot, at its lens.
    expect(pose.fov).toBeCloseTo(50, 5);
    // A tall frame fits the base shots' lenses to its width when asked.
    const tall = new RegardShotCamera(shot).pose(
      10,
      0,
      scene(aircraft(), 9 / 16, 'short'),
    ) as StageCameraPose;
    expect(tall.fov).toBeCloseTo(shortSideFov(55, 9 / 16), 5);
  });
});

/** A clip with no one in it: shots are sized by default. */
const emptyClip = (duration: number): EarthClip =>
  ({
    format: 'molen/earth-clip@1',
    kind: 'recording',
    duration,
    tickRate: 60,
    sampleRate: 30,
    frame: { latitude: 47.6, metersPerUnit: 0.67 },
    cuts: [],
    bytes: 0,
    tickAt: (t: number) => Math.round(t * 60),
    apply: () => undefined,
    entitiesAt: () => [],
    get: () => undefined,
    camera: () => undefined,
    figures: () => [],
    wildlife: () => undefined,
    environment: () => ({}),
    events: () => [],
  }) as unknown as EarthClip;

describe('a film filmed again from its log', () => {
  const chase = { ...EARTH_FILM_SHOTS.chase, name: 'chase' };
  const side = { ...EARTH_FILM_SHOTS.side, name: 'side' };
  const orbit = { ...EARTH_FILM_SHOTS.orbit, name: 'orbit' };
  const regard = { place: { latitude: 47.62, longitude: -122.35, altitude: 92 } };

  it('maps shots and regards to replay shots, easing as the film did', () => {
    const log: EarthFilmLogEntry[] = [
      { kind: 'shot', at: 0.05, shot: chase },
      { kind: 'shot', at: 5, shot: side },
      { kind: 'regard', at: 8, regard, cut: false },
      { kind: 'regard-out', at: 15, state: 'passed', cut: false },
      // The director's cut as the regard eased out: it follows the regard.
      { kind: 'shot', at: 15.03, shot: orbit },
    ];
    const shots = earthFilmReplayShots(log, emptyClip(30));
    expect(shots.map((shot) => [shot.kind, Math.round(shot.at * 100) / 100])).toEqual([
      ['follow', 0.05],
      ['follow', 5],
      ['regard', 8],
      ['orbit', 15 + EARTH_FILM_REGARD_EASE],
    ]);
    const [first, second, look] = shots as [
      EarthReplayRegardShot,
      EarthReplayRegardShot,
      EarthReplayRegardShot,
    ];
    expect(first.fov).toBe(55);
    expect((second as unknown as { angle: number }).angle).toBe(80);
    expect(look.place).toEqual(regard.place);
    expect(look.easeIn).toBe(EARTH_FILM_REGARD_EASE);
    expect(look.from?.kind).toBe('follow');
    // Out to an orbit, which is no staging shot: it cuts there.
    expect(look.outAt).toBe(15);
    expect(look.to).toBeUndefined();
    expect(earthFilmReplaySpec(log, emptyClip(30)).lens).toBe('short');
  });

  it('cuts where the film cut, resumes the shot it left, and holds a regard to the end', () => {
    const log: EarthFilmLogEntry[] = [
      { kind: 'shot', at: 0, shot: chase },
      { kind: 'regard', at: 4, regard, cut: true },
      { kind: 'regard-out', at: 9, state: 'ended', cut: false },
      { kind: 'regard', at: 20, regard, cut: false },
    ];
    const shots = earthFilmReplayShots(log, emptyClip(25)) as EarthReplayRegardShot[];
    expect(shots.map((shot) => [shot.kind, Math.round(shot.at * 100) / 100])).toEqual([
      ['follow', 0],
      ['regard', 4],
      ['follow', 9 + EARTH_FILM_REGARD_EASE],
      ['regard', 20],
    ]);
    expect(shots[1]?.easeIn ?? 0).toBe(0);
    expect(shots[1]?.to?.kind).toBe('follow');
    expect(shots[3]?.outAt).toBeUndefined();
  });
});
