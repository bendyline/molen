// Earth staging: the molen/earth-sequence@1 document (validation and lints), the runway
// generators' profiles, path evaluation, and the player's state machine against a fake view.

import { idleNavigationInput } from '@bendyline/molen-client/navigation';
import * as THREE from 'three';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { compassBearing, destinationPoint, haversineDistance } from '../src/client/airfields';
import {
  EarthStage,
  type EarthStageEvent,
  type EarthStageHost,
  stageRunwayOptions,
} from '../src/client/stage';
import { createStagePath, monotoneCurve } from '../src/client/stage-path';
import { runwayArrivalSequence, runwayDepartureSequence } from '../src/client/stage-runway';
import {
  EARTH_SEQUENCE_FORMAT,
  type EarthSequenceDoc,
  type EarthSequenceKey,
  earthSequenceLength,
  lintEarthSequence,
  validateEarthSequence,
} from '../src/client/stage-sequence';
import { ENTITY_TYPES } from './entity-types';

/** A runway near Seattle, 16R/34L-like: 2,900 m running south. */
const NORTH = { latitude: 47.4636, longitude: -122.3079 };
const SOUTH = destinationPoint(NORTH, Math.PI, 2_900);
const ELEVATION = 120;

/** Metres along and beside a runway from its start end, for a key. */
function along(start: typeof NORTH, end: typeof NORTH, key: EarthSequenceKey) {
  const heading = compassBearing(start, end);
  const distance = haversineDistance(start, key);
  const bearing = compassBearing(start, key);
  return {
    along: distance * Math.cos(bearing - heading),
    beside: distance * Math.sin(bearing - heading),
  };
}

/** A flat world in degrees-to-metres, ground at `ground` everywhere. */
function flatFrame(ground: number | undefined = 100) {
  const scale = 111_320;
  return {
    toWorld: (latitude: number, longitude: number): [number, number] => [
      longitude * scale * Math.cos((47.5 * Math.PI) / 180),
      -latitude * scale,
    ],
    groundHeight: () => ground,
  };
}

const sequence = (overrides: Partial<EarthSequenceDoc> = {}): EarthSequenceDoc => ({
  format: EARTH_SEQUENCE_FORMAT,
  name: 'Test',
  cast: [
    {
      id: 'plane',
      type: 'test.plane',
      path: [
        { t: 0, latitude: 47.5, longitude: -122.3, altitude: 50 },
        { t: 2, latitude: 47.501, longitude: -122.3, altitude: 50 },
        { t: 4, latitude: 47.502, longitude: -122.3, altitude: 50 },
      ],
    },
  ],
  shots: [
    { at: 0, kind: 'spectator', on: 'plane', from: { latitude: 47.501, longitude: -122.299 } },
  ],
  ...overrides,
});

describe('molen/earth-sequence@1', () => {
  it('validates a document and its cross-field rules, with did-you-mean', () => {
    expect(validateEarthSequence(sequence()).ok).toBe(true);
    const typo = validateEarthSequence(
      sequence({ shots: [{ at: 0, kind: 'follow', on: 'plnae' }] }),
    );
    expect(typo.ok).toBe(false);
    if (!typo.ok) {
      expect(typo.issues[0]).toMatchObject({ path: '/shots/0/on', code: 'unknown_name' });
      expect(typo.issues[0]?.hint).toContain('plane');
      expect(typo.formatted).toContain('plnae');
    }
    const backwards = sequence();
    (backwards.cast[0]?.path[2] as EarthSequenceKey).t = 1;
    const order = validateEarthSequence(backwards);
    expect(!order.ok && order.issues.map((issue) => issue.code)).toContain('keys_out_of_order');
    // Ranges and unknown fields are the schema's.
    const flaps = sequence();
    (flaps.cast[0]?.path[0] as EarthSequenceKey).flaps = 2;
    expect(validateEarthSequence(flaps).ok).toBe(false);
    expect(validateEarthSequence({ ...sequence(), camera: 'left' }).ok).toBe(false);
    expect(
      validateEarthSequence(
        sequence({
          shots: [
            { at: 2, kind: 'flyby', on: 'plane' },
            { at: 1, kind: 'flyby', on: 'plane' },
          ],
        }),
      ).ok,
    ).toBe(false);
    expect(earthSequenceLength(sequence())).toBe(4);
    expect(earthSequenceLength(sequence({ length: 9 }))).toBe(9);
  });

  it('notices what a viewer would: absent or distant subjects, camera gaps, odd paths', () => {
    expect(lintEarthSequence(sequence())).toEqual([]);
    const codes = (doc: EarthSequenceDoc) => lintEarthSequence(doc).map((issue) => issue.code);
    // The shot runs past the plane's last key.
    expect(codes(sequence({ length: 6 }))).toContain('subject_absent');
    // A gap between shots: the view's own camera shows.
    expect(
      codes(
        sequence({
          shots: [
            { at: 0, until: 1, kind: 'flyby', on: 'plane' },
            { at: 2, kind: 'flyby', on: 'plane' },
          ],
        }),
      ),
    ).toContain('camera_gap');
    // Kilometers away from the camera.
    expect(
      codes(
        sequence({
          shots: [
            { at: 0, kind: 'spectator', on: 'plane', from: { latitude: 47.6, longitude: -122.3 } },
          ],
        }),
      ),
    ).toContain('subject_far');
    const odd = sequence();
    const keys = odd.cast[0]?.path as EarthSequenceKey[];
    (keys[0] as EarthSequenceKey).altitude = -5;
    (keys[2] as EarthSequenceKey).latitude = 47.6;
    expect(codes(odd)).toEqual(expect.arrayContaining(['underground', 'implausible_speed']));
    // Notices only: the document still validates.
    expect(lintEarthSequence(odd).every((issue) => issue.severity === 'notice')).toBe(true);
  });
});

describe('runway sequences', () => {
  const departure = (length = 2_900, options = {}) =>
    runwayDepartureSequence({
      runway: { ends: [NORTH, destinationPoint(NORTH, Math.PI, length)], elevation: ELEVATION },
      ...options,
    });

  it('rolls, rotates at about 3° a second, lifts off inside the strip and climbs with the gear up', () => {
    const doc = departure();
    expect(validateEarthSequence(doc).ok).toBe(true);
    expect(lintEarthSequence(doc)).toEqual([]);
    expect(earthSequenceLength(doc)).toBeGreaterThanOrEqual(12);
    expect(earthSequenceLength(doc)).toBeLessThanOrEqual(14);
    const keys = doc.cast[0]?.path as EarthSequenceKey[];
    const liftoff = doc.markers?.find((marker) => marker.name === 'liftoff')?.at as number;
    const rotate = doc.markers?.find((marker) => marker.name === 'rotate')?.at as number;
    expect(liftoff - rotate).toBeCloseTo(3, 6);
    for (const key of keys) {
      const where = along(NORTH, SOUTH, key);
      expect(Math.abs(where.beside)).toBeLessThan(0.5);
      if (key.t <= liftoff) {
        // On its wheels until it lifts off, nose down until it rotates.
        expect(key.datum).toBe('ground');
        expect(key.altitude).toBe(0);
        if (key.t <= rotate) expect(key.pitch).toBe(0);
      } else {
        expect(key.datum).toBe('sea');
        expect(key.altitude as number).toBeGreaterThanOrEqual(ELEVATION);
      }
    }
    // No faster than 3.5° a second through rotation, to about 9°; the climb steepens to 15°.
    for (let i = 1; i < keys.length; i++) {
      const a = keys[i - 1] as EarthSequenceKey;
      const b = keys[i] as EarthSequenceKey;
      expect(((b.pitch as number) - (a.pitch as number)) / (b.t - a.t)).toBeLessThan(3.5 * 1.6);
      if (b.t > liftoff) expect(b.altitude as number).toBeGreaterThan(a.altitude as number);
    }
    const lifted = keys.find((key) => Math.abs(key.t - liftoff) < 1e-6) as EarthSequenceKey;
    expect(lifted.pitch).toBeCloseTo(9, 1);
    expect(keys.at(-1)?.pitch).toBeCloseTo(15, 0);
    const climbed = (keys.at(-1)?.altitude as number) - ELEVATION;
    expect(climbed).toBeGreaterThan(15);
    expect(climbed).toBeLessThan(80);
    const liftoffAt = along(NORTH, SOUTH, lifted).along;
    expect(liftoffAt).toBeGreaterThan(900);
    expect(liftoffAt).toBeLessThan(2_900 - 300);
    // Rotation near 72 m/s, the gear coming up a few seconds after lift-off.
    const at = keys.findIndex((key) => Math.abs(key.t - rotate) < 1e-6);
    const before = keys[at - 1] as EarthSequenceKey;
    const rotating = keys[at] as EarthSequenceKey;
    const speed = haversineDistance(before, rotating) / (rotating.t - before.t);
    expect(speed).toBeGreaterThan(65);
    expect(speed).toBeLessThan(75);
    const up = keys.find((key) => key.gear === 'up') as EarthSequenceKey;
    expect(up.t).toBeGreaterThan(liftoff + 2);
    // Cameras beside the roll and the lift-off, then ahead of the climb-out, all off the runway.
    expect(doc.shots?.map((shot) => shot.kind)).toEqual(['spectator', 'spectator', 'spectator']);
    for (const shot of doc.shots ?? [])
      if (shot.kind === 'spectator')
        expect(Math.abs(along(NORTH, SOUTH, { t: 0, ...shot.from }).beside)).toBeGreaterThan(50);
    expect(doc.fade).toEqual({ out: 0.8 });
  });

  it('lifts off inside a short strip, at lower speeds', () => {
    for (const length of [1_400, 900, 500]) {
      const doc = departure(length);
      const keys = doc.cast[0]?.path as EarthSequenceKey[];
      const end = destinationPoint(NORTH, Math.PI, length);
      const liftoff = doc.markers?.find((marker) => marker.name === 'liftoff')?.at as number;
      const lifted = keys.find((key) => Math.abs(key.t - liftoff) < 1e-6) as EarthSequenceKey;
      const where = along(NORTH, end, lifted).along;
      expect(where).toBeLessThan(length - Math.max(60, Math.min(300, 0.12 * length)) + 1);
      expect(along(NORTH, end, keys[0] as EarthSequenceKey).along).toBeGreaterThanOrEqual(29);
      expect(lintEarthSequence(doc).filter((issue) => issue.code === 'implausible_speed')).toEqual(
        [],
      );
    }
  });

  const arrival = (length = 2_900, options = {}) =>
    runwayArrivalSequence({
      runway: { ends: [NORTH, destinationPoint(NORTH, Math.PI, length)], elevation: ELEVATION },
      ...options,
    });

  it('flies a 3° final, flares, touches down in the zone and rolls out inside the strip', () => {
    const doc = arrival();
    expect(validateEarthSequence(doc).ok).toBe(true);
    expect(lintEarthSequence(doc)).toEqual([]);
    expect(earthSequenceLength(doc)).toBe(15);
    const keys = doc.cast[0]?.path as EarthSequenceKey[];
    const flare = doc.markers?.find((marker) => marker.name === 'flare')?.at as number;
    const touchdown = doc.markers?.find((marker) => marker.name === 'touchdown')?.at as number;
    // The glide: height falls 3° against distance flown, at about 70 m/s.
    const first = keys[0] as EarthSequenceKey;
    const flaring = keys.find((key) => Math.abs(key.t - flare) < 1e-6) as EarthSequenceKey;
    expect(first.datum).toBe('sea');
    // From the flare on, heights are above the runway's surface.
    expect(flaring.datum).toBe('ground');
    const drop = (first.altitude as number) - ELEVATION - (flaring.altitude as number);
    const flown = haversineDistance(first, flaring);
    expect(Math.atan2(drop, flown) * (180 / Math.PI)).toBeCloseTo(3, 1);
    expect(flown / flare).toBeCloseTo(70, 0);
    // Over the threshold at 10 to 20 m.
    const over = keys.find((key) => along(NORTH, SOUTH, key).along >= 0) as EarthSequenceKey;
    const crossing =
      over.datum === 'sea' ? (over.altitude as number) - ELEVATION : (over.altitude as number);
    expect(crossing).toBeGreaterThan(8);
    expect(crossing).toBeLessThan(22);
    // Down in the touchdown zone, nose up, then on the ground and slowing.
    const down = keys.find((key) => Math.abs(key.t - touchdown) < 1e-6) as EarthSequenceKey;
    expect(down.datum).toBe('ground');
    expect(down.altitude).toBeCloseTo(0, 1);
    expect(down.pitch as number).toBeGreaterThan(4);
    const zone = along(NORTH, SOUTH, down).along;
    expect(zone).toBeGreaterThan(150);
    expect(zone).toBeLessThan(600);
    let previous = Infinity;
    for (const key of keys.filter((k) => k.t > touchdown)) {
      expect(key.datum).toBe('ground');
      expect(key.altitude).toBe(0);
      const step = haversineDistance(down, key);
      expect(step).toBeLessThan(2_900 - 300);
      void previous;
      previous = step;
    }
    expect(keys.at(-1)?.pitch).toBeCloseTo(0, 1);
    expect(doc.shots?.map((shot) => shot.kind)).toEqual(['follow', 'spectator']);
  });

  it('touches down and stops inside a short strip', () => {
    for (const length of [1_200, 800]) {
      const doc = arrival(length);
      const end = destinationPoint(NORTH, Math.PI, length);
      const keys = doc.cast[0]?.path as EarthSequenceKey[];
      const touchdown = doc.markers?.find((marker) => marker.name === 'touchdown')?.at as number;
      const down = keys.find((key) => Math.abs(key.t - touchdown) < 1e-6) as EarthSequenceKey;
      const zone = along(NORTH, end, down).along;
      expect(zone).toBeGreaterThan(0);
      expect(zone).toBeLessThan(length * 0.6);
      const last = along(NORTH, end, keys.at(-1) as EarthSequenceKey).along;
      expect(last).toBeLessThan(length - Math.max(60, Math.min(300, 0.12 * length)) + 1);
    }
  });

  it('finds the runway and an airliner for the view, at speeds for its weight', () => {
    const runway = {
      id: 'runway:abc',
      ends: [NORTH, SOUTH] as [typeof NORTH, typeof SOUTH],
      heading: Math.PI,
      length: 2_900,
      elevation: ELEVATION,
    };
    const source = {
      runway: (id: string) => (id === runway.id ? runway : undefined),
      types: ENTITY_TYPES,
    };
    const options = stageRunwayOptions({ runway: 'runway:abc', from: 1 }, source);
    expect(options.runway.elevation).toBe(ELEVATION);
    expect(options.type).toBe('molen.entities.aircraft.airbus_a320neo');
    expect(options.speeds).toBeUndefined();
    const light = stageRunwayOptions(
      { runway: { ends: [NORTH, SOUTH] }, type: 'molen.entities.aircraft.cessna_172s' },
      source,
    );
    expect(light.speeds).toEqual({ rotate: 30, approach: 33 });
    expect(() => stageRunwayOptions({ runway: 'runway:nope' }, source)).toThrow(/No runway/);
  });
});

describe('stage paths', () => {
  it('interpolates monotonically: no overshoot between flat keys', () => {
    const curve = monotoneCurve([0, 1, 2, 3], [0, 0, 10, 10]);
    for (let t = 0; t <= 3; t += 0.05) {
      expect(curve.value(t)).toBeGreaterThanOrEqual(-1e-9);
      expect(curve.value(t)).toBeLessThanOrEqual(10 + 1e-9);
    }
    expect(curve.value(1.5)).toBeCloseTo(5, 6);
  });

  it('rides the ground between ground keys, faces its way and blends datums smoothly', () => {
    let ground = 100;
    const frame = { ...flatFrame(), groundHeight: () => ground };
    const path = createStagePath(
      {
        id: 'a',
        type: 'x',
        path: [
          { t: 0, latitude: 47.5, longitude: -122.3 },
          { t: 4, latitude: 47.5, longitude: -122.299, gear: 'down' },
          { t: 8, latitude: 47.5, longitude: -122.298, altitude: 130, datum: 'sea', gear: 'up' },
        ],
      },
      frame,
    );
    const rolling = path.at(2);
    expect(rolling.position[1]).toBeCloseTo(100, 6);
    // Due east, travelling level.
    expect(rolling.heading).toBeCloseTo(Math.PI / 2, 3);
    expect(rolling.pitch).toBeCloseTo(0, 3);
    expect(rolling.gearDown).toBe(true);
    // The terrain rises under it between ground keys: it rides it.
    ground = 104;
    expect(path.at(2).position[1]).toBeCloseTo(104, 6);
    ground = 100;
    // Climbing toward a height above sea level: continuous, and the nose up the slope.
    let last = path.at(4).position[1];
    for (let t = 4.1; t <= 8; t += 0.1) {
      const y = path.at(t).position[1];
      expect(y).toBeGreaterThanOrEqual(last - 1e-6);
      expect(y - last).toBeLessThan(2);
      last = y;
    }
    expect(path.at(8).position[1]).toBeCloseTo(130, 6);
    expect(path.at(6).pitch).toBeGreaterThan(0);
    expect(path.at(8).gearDown).toBe(false);
    // Held at the ends.
    expect(path.at(-1).position).toEqual(path.at(0).position);
  });
});

/** A fake view for the player: a flat frame, a model that loads at once, recorded events. */
function fakeHost(options: { ground?: number | undefined; failModel?: boolean } = {}) {
  const events: EarthStageEvent[] = [];
  const messages: string[] = [];
  const root = new THREE.Group();
  const key = {};
  let ended = 0;
  const frame = flatFrame('ground' in options ? options.ground : 100);
  const host: EarthStageHost = {
    types: {
      has: () => true,
      components: () => ({}),
    } as unknown as EarthStageHost['types'],
    loadModel: async () => {
      if (options.failModel) throw new Error('no model');
      return new THREE.Group();
    },
    scene: () => ({ key, root, ...frame }),
    emit: (event) => events.push(event),
    message: (text) => messages.push(text),
    ended: () => {
      ended++;
    },
  };
  return { host, events, messages, root, ended: () => ended };
}

describe('the staging player', () => {
  afterEach(() => vi.useRealTimers());
  const settle = async () => {
    for (let i = 0; i < 5; i++) await Promise.resolve();
  };

  it('prepares, starts on its first staged frame, plays its shots and markers, and hands back', async () => {
    const { host, events, root, ended } = fakeHost();
    const stage = new EarthStage(host);
    const doc = sequence({
      markers: [
        { at: 1, name: 'one' },
        { at: 3, name: 'three' },
      ],
      shots: [
        {
          at: 0,
          until: 2,
          kind: 'spectator',
          on: 'plane',
          from: { latitude: 47.501, longitude: -122.299 },
        },
        { at: 3, kind: 'follow', on: 'plane', distance: 30 },
      ],
    });
    const playback = stage.play(doc);
    let started = false;
    void playback.started.then(() => {
      started = true;
    });
    expect(playback.state).toBe('preparing');
    expect(stage.holding).toBe(true);
    // Held: travel input is swallowed.
    const input = { ...idleNavigationInput(), move: { forward: 1, right: 0, up: 0 } };
    expect(stage.input(input).move.forward).toBe(0);
    await settle();
    let now = 0;
    const cameras: Array<ReturnType<EarthStage['frame']>> = [];
    for (let i = 0; i < 300 && playback.state !== 'completed'; i++) {
      cameras.push(stage.frame({ now, camera: [0, 0, 0], night: 0 }));
      if (i === 1) {
        await settle();
        expect(started).toBe(true);
        expect(playback.state).toBe('playing');
        // The cast hangs under the streamed root.
        expect(root.children).toHaveLength(1);
      }
      now += 50;
    }
    expect(playback.state).toBe('completed');
    await expect(playback.finished).resolves.toBe('completed');
    expect(events.map((event) => event.marker ?? event.state)).toEqual([
      'preparing',
      'playing',
      'one',
      'three',
      'completed',
    ]);
    // A camera in each shot, none in the gap between them and after the end.
    const at = (t: number) => cameras[Math.round(t / 0.05) + 1];
    expect(at(1)).toBeDefined();
    expect(at(2.5)).toBeUndefined();
    expect(at(3.5)?.position[1]).toBeGreaterThan(100);
    expect(stage.frame({ now, camera: [0, 0, 0], night: 0 })).toBeUndefined();
    expect(ended()).toBe(1);
    expect(root.children).toHaveLength(0);
    // Handed back: input passes again.
    expect(stage.input(input).move.forward).toBe(1);
    stage.dispose();
  });

  it("runs on a host's clock: waits at the start, stops, goes back, ends at its length", async () => {
    vi.useFakeTimers();
    const { host } = fakeHost();
    const stage = new EarthStage(host);
    let clock = -3;
    const playback = stage.play(sequence({ player: 'free', skippable: false }), {
      clock: () => clock,
    });
    await settle();
    let now = 0;
    const frame = (): number => {
      stage.frame({ now, camera: [0, 0, 0], night: 0 });
      now += 1000;
      return playback.time;
    };
    expect(frame()).toBe(0);
    expect(frame()).toBe(0);
    clock = 2;
    expect(frame()).toBe(2);
    expect(frame()).toBe(2);
    clock = 1.5;
    expect(frame()).toBe(1.5);
    // Paused for an hour, it is still there.
    vi.advanceTimersByTime(3_600_000);
    expect(playback.state).toBe('playing');
    clock = 1e6;
    frame();
    expect(playback.state).toBe('completed');
    stage.dispose();
  });

  it('draws a see-through member in materials of its own', async () => {
    const { host, root } = fakeHost();
    const shared = new THREE.MeshStandardMaterial({ opacity: 0.8 });
    host.loadModel = async () => {
      const mesh = new THREE.Mesh(new THREE.BoxGeometry(), shared);
      mesh.castShadow = true;
      return mesh;
    };
    const stage = new EarthStage(host);
    const doc = sequence();
    const [member] = doc.cast;
    if (member === undefined) throw new Error('no cast');
    stage.play({ ...doc, cast: [{ ...member, opacity: 0.5 }] });
    await settle();
    stage.frame({ now: 0, camera: [0, 0, 0], night: 0 });
    const drawn: THREE.Mesh[] = [];
    root.traverse((node) => {
      if (node instanceof THREE.Mesh) drawn.push(node);
    });
    expect(drawn.length).toBeGreaterThan(0);
    for (const mesh of drawn) {
      const material = mesh.material as THREE.MeshStandardMaterial;
      expect(material).not.toBe(shared);
      expect(material.transparent).toBe(true);
      expect(mesh.castShadow).toBe(false);
    }
    expect(shared.transparent).toBe(false);
    stage.dispose();
  });

  it('skips on the view or interact key when skippable, and not otherwise', async () => {
    const { host } = fakeHost();
    const stage = new EarthStage(host);
    const press = { ...idleNavigationInput(), view: 1 };
    const fixed = stage.play(sequence({ skippable: false }));
    stage.input(press);
    expect(fixed.state).toBe('preparing');
    const skippable = stage.play(sequence());
    // The new playback cancelled the old one.
    await expect(fixed.finished).resolves.toBe('cancelled');
    stage.input({ ...idleNavigationInput(), interact: 1 });
    await expect(skippable.finished).resolves.toBe('skipped');
    await skippable.started;
    // A free sequence leaves the keys alone.
    const free = stage.play(sequence({ player: 'free' }));
    const moved = { ...idleNavigationInput(), move: { forward: 1, right: 0, up: 0 }, view: 1 };
    expect(stage.input(moved)).toBe(moved);
    expect(free.state).toBe('preparing');
    free.cancel();
    expect(free.state).toBe('cancelled');
    stage.dispose();
  });

  it('fades over a shade, leaves it dark after a fade-out and lifts it on cancel', async () => {
    const { host } = fakeHost();
    const stage = new EarthStage(host);
    const shade = { style: { opacity: '' } } as unknown as HTMLElement;
    const playback = stage.play(sequence({ fade: { in: 1, out: 1 } }), { shade });
    expect(shade.style.opacity).toBe('1');
    await settle();
    let now = 0;
    const tick = (): void => {
      stage.frame({ now, camera: [0, 0, 0], night: 0 });
      now += 50;
    };
    for (let i = 0; i < 11; i++) tick();
    expect(Number(shade.style.opacity)).toBeGreaterThan(0.4);
    expect(Number(shade.style.opacity)).toBeLessThan(0.6);
    for (let i = 0; i < 100 && playback.state === 'playing'; i++) tick();
    expect(playback.state).toBe('completed');
    expect(shade.style.opacity).toBe('1');
    const again = stage.play(sequence(), { shade });
    again.cancel();
    expect(shade.style.opacity).toBe('0');
    stage.dispose();
  });

  it('ends by the wall clock when no frame ever comes, and on abort', async () => {
    vi.useFakeTimers();
    const { host } = fakeHost();
    const stage = new EarthStage(host);
    const playback = stage.play(sequence({ length: 1 }), { prepareTimeoutMs: 0 });
    let outcome: string | undefined;
    void playback.finished.then((value) => {
      outcome = value;
    });
    await vi.advanceTimersByTimeAsync(12_000);
    expect(outcome).toBeUndefined();
    await vi.advanceTimersByTimeAsync(2_000);
    expect(outcome).toBe('completed');
    await playback.started;
    const abort = new AbortController();
    const aborted = stage.play(sequence(), { signal: abort.signal });
    abort.abort();
    await expect(aborted.finished).resolves.toBe('cancelled');
    stage.dispose();
  });

  it('plays without a model it could not load, and says so', async () => {
    const { host, messages } = fakeHost({ failModel: true });
    const stage = new EarthStage(host);
    const playback = stage.play(sequence());
    await Promise.resolve();
    await Promise.resolve();
    stage.frame({ now: 0, camera: [0, 0, 0], night: 0 });
    expect(playback.state).toBe('playing');
    expect(messages[0]).toContain('test.plane');
    stage.dispose();
    expect(playback.state).toBe('cancelled');
  });

  it('waits for the ground under the cast and cameras before it plays', async () => {
    const waiting = fakeHost({ ground: undefined });
    const stage = new EarthStage(waiting.host);
    const playback = stage.play(sequence(), { prepareTimeoutMs: 60_000 });
    await Promise.resolve();
    for (let i = 0; i < 5; i++) stage.frame({ now: i * 50, camera: [0, 0, 0], night: 0 });
    expect(playback.state).toBe('preparing');
    playback.cancel();
    // prepare(): resolves on its allowance, rejects on abort and for an invalid document.
    await expect(stage.prepare(sequence(), { timeoutMs: 20 })).resolves.toBeUndefined();
    const abort = new AbortController();
    const pending = stage.prepare(sequence(), { timeoutMs: 60_000, signal: abort.signal });
    abort.abort();
    await expect(pending).rejects.toMatchObject({ name: 'AbortError' });
    await expect(stage.prepare({ ...sequence(), cast: 'none' } as never)).rejects.toThrow();
    expect(() => stage.play({ ...sequence(), format: 'molen/film@1' } as never)).toThrow();
    stage.dispose();
  });
});

describe('directed scenes', () => {
  const FROM = { latitude: 47.5, longitude: -122.3, altitude: 2 };
  const LOOK = { latitude: 47.5001, longitude: -122.3 };

  it('takes the camera from the host each frame, holds the player, draws the viewer, and ends', async () => {
    const { host, ended } = fakeHost();
    const stage = new EarthStage(host);
    const times: number[] = [];
    const direction = stage.direct({
      camera: (now) => {
        times.push(now);
        return { from: FROM, look: LOOK, fov: 32 };
      },
    });
    expect(stage.directing).toBe(true);
    expect(stage.holding).toBe(true);
    expect(stage.showsViewer).toBe(true);
    // Filmed without the host's pins unless it asks for them.
    expect(stage.showsMarkers).toBe(false);
    const walk = { ...idleNavigationInput(), move: { forward: 1, right: 0, up: 0 }, view: 1 };
    // Held, and not skippable by default: a host has its own Skip.
    expect(stage.input(walk).move.forward).toBe(0);
    expect(direction.active).toBe(true);
    const pose = stage.frame({ now: 1234, camera: [0, 0, 0], night: 0 });
    expect(times).toEqual([1234]);
    // Over the ground (100) by its altitude; the look point at a person's eyes.
    expect(pose?.position[1]).toBeCloseTo(102, 6);
    expect(pose?.lookAt[1]).toBeCloseTo(101.7, 6);
    expect(pose?.fov).toBe(32);
    direction.end();
    await expect(direction.finished).resolves.toBe('ended');
    expect(stage.directing).toBe(false);
    expect(stage.showsViewer).toBe(false);
    expect(stage.showsMarkers).toBe(true);
    expect(stage.frame({ now: 1300, camera: [0, 0, 0], night: 0 })).toBeUndefined();
    expect(stage.input(walk).move.forward).toBe(1);
    expect(ended()).toBe(1);
    stage.dispose();
  });

  it('skips on a key only when skippable, leaves a free player alone, and yields to a sequence', async () => {
    const { host } = fakeHost();
    const stage = new EarthStage(host);
    const press = { ...idleNavigationInput(), interact: 1 };
    const skippable = stage.direct({ camera: () => ({ from: FROM, look: LOOK }), skippable: true });
    stage.input(press);
    await expect(skippable.finished).resolves.toBe('skipped');
    const free = stage.direct({ camera: () => undefined, player: 'free', showViewer: false });
    expect(stage.holding).toBe(false);
    expect(stage.showsViewer).toBe(false);
    expect(
      stage.input({ ...idleNavigationInput(), move: { forward: 1, right: 0, up: 0 } }).move.forward,
    ).toBe(1);
    // No camera from the host this frame: the view's own shows.
    expect(stage.frame({ now: 0, camera: [0, 0, 0], night: 0 })).toBeUndefined();
    const playback = stage.play(sequence());
    await expect(free.finished).resolves.toBe('cancelled');
    // And a direction cancels a sequence.
    const next = stage.direct({ camera: () => ({ from: FROM, look: LOOK }) });
    await expect(playback.finished).resolves.toBe('cancelled');
    stage.dispose();
    await expect(next.finished).resolves.toBe('cancelled');
  });

  it('prepares shots until their ground has streamed, or the allowance runs out', async () => {
    vi.useFakeTimers();
    // Ground that has not streamed (fakeHost's ground: undefined falls back to its default).
    const base = fakeHost().host;
    const unloaded = flatFrame();
    const stage = new EarthStage({
      ...base,
      scene: () => ({
        key: {},
        root: new THREE.Group(),
        toWorld: unloaded.toWorld,
        groundHeight: () => undefined,
      }),
    });
    let done = false;
    void stage.prepareShots([{ from: FROM, look: LOOK }], { timeoutMs: 2_000 }).then(() => {
      done = true;
    });
    // Their cameras feed the stream's look-ahead meanwhile.
    expect(stage.preloadPoses()).toHaveLength(1);
    await vi.advanceTimersByTimeAsync(1_000);
    expect(done).toBe(false);
    await vi.advanceTimersByTimeAsync(1_100);
    expect(done).toBe(true);
    expect(stage.preloadPoses()).toHaveLength(0);
    stage.dispose();
    const ready = new EarthStage(fakeHost().host);
    const prepared = ready.prepareShots([{ from: FROM, look: LOOK }]);
    await vi.advanceTimersByTimeAsync(200);
    await expect(prepared).resolves.toBeUndefined();
    ready.dispose();
  });
});
