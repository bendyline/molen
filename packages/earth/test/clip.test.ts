import type { WalkerView } from '@bendyline/molen-ambient/client';
import { AmbientAgent, type AmbientAgentData } from '@bendyline/molen-ambient/kernel';
import {
  componentHandle,
  defineComponent,
  type System,
  Transform,
  World,
} from '@bendyline/molen-kernel/world';
import { describe, expect, it } from 'vitest';
import { blendCamera, type EarthClipCamera } from '../src/client/clip';
import { decodeEarthClip, encodeEarthClip } from '../src/client/clip-file';
import { createEarthRecorder, type EarthRecorder } from '../src/client/clip-recorder';

const Speedo = defineComponent<{ speed: number }>('speedo');
const Figure = componentHandle('figure');
const FRAME = { latitude: 47.6, metersPerUnit: 0.67 };

function agent(over: Partial<AmbientAgentData>): AmbientAgentData {
  return {
    kind: 'car',
    type: 'sedan',
    lane: 'l1',
    s: 0,
    speed: 10,
    seed: 1,
    length: 4.5,
    width: 1.8,
    state: 'move',
    since: 0,
    hops: 0,
    spawnedTick: 0,
    ...over,
  };
}

/**
 * A 60 Hz world like an Earth view's: a player that drives east, a weather entity that never
 * changes, a traffic car, and a pedestrian who arrives at tick 30 and leaves at tick 90.
 */
function earthWorld(): World {
  const world = new World({ tickRate: 60, seed: 'clip', devFreeze: false, retainEvents: false });
  world.spawnRaw(
    { transform: { pos: [0, 0, 0], rot: [0, 0, 0, 1] }, speedo: { speed: 0 } },
    'player',
  );
  world.spawnRaw({ weather: { wind: [1, 0, 0] } }, 'earth-weather');
  world.spawnRaw(
    { ambientAgent: agent({}), transform: { pos: [100, 0, 0], rot: [0, 0, 0, 1] } },
    'amb-car',
  );
  const system: System = (w, ctx) => {
    const t = w.get('player', Transform);
    if (t) w.set('player', Transform, { pos: [t.pos[0] + 0.5, 0, 0], rot: [0, 0, 0, 1] });
    w.set('player', Speedo, { speed: 30 });
    const car = w.get('amb-car', AmbientAgent);
    const carT = w.get('amb-car', Transform);
    if (car && carT) {
      w.set('amb-car', AmbientAgent, { ...car, s: car.s + 0.2, speed: 12 + (ctx.tick % 3) });
      w.set('amb-car', Transform, { pos: [carT.pos[0], 0, carT.pos[2] + 0.2], rot: carT.rot });
    }
    if (ctx.tick === 29) {
      w.spawnRaw(
        {
          ambientAgent: agent({ kind: 'pedestrian', type: 'walker', speed: 1.4, since: 29 }),
          transform: { pos: [5, 0, 5], rot: [0, 0, 0, 1] },
          figure: { body: 'ada' },
        },
        'amb-ped',
      );
    }
    if (ctx.tick === 89) w.destroy('amb-ped');
    if (ctx.tick === 44) w.emit('vehicle-bump', { vehicle: 'player' });
  };
  world.addSystem(system, { name: 'sim' });
  return world;
}

/** Run `seconds` of a host loop at 60 fps: step, then hand the recorder the frame. */
function play(world: World, recorder: EarthRecorder, seconds: number, cutAt?: number): void {
  const frames = Math.round(seconds * 60);
  for (let i = 0; i < frames; i++) {
    world.step();
    const x = world.get('player', Transform)?.pos[0] ?? 0;
    recorder.frame({
      dt: 1 / 60,
      camera: { position: [x - 10, 3, 0], lookAt: [x, 0, 0] },
      ...(cutAt !== undefined && world.tick === cutAt ? { cut: true } : {}),
      figures: [walker(x)],
      wildlife: { agents: [], seconds: world.tick / 60 },
      environment: { sky: 1000 + world.tick / 60, weather: world.tick / 60 },
    });
  }
}

function walker(x: number): WalkerView {
  return {
    id: 'world-player',
    figure: { body: 'me' } as unknown as WalkerView['figure'],
    pos: [x, 0, 0],
    rot: [0, 0, 0, 1],
    speed: 0,
    since: 0,
    hidden: false,
  };
}

describe('Earth recorder', () => {
  it('replays entities and ambient agents at every sample', () => {
    const world = earthWorld();
    const recorder = createEarthRecorder({ seconds: 30 });
    recorder.attach(world, FRAME);
    const live = new Map<number, { player: unknown; car: unknown; ped: unknown; pedT: unknown }>();
    for (let i = 0; i < 120; i++) {
      world.step();
      if (world.tick % 2 === 0) {
        live.set(world.tick, {
          player: world.get('player', Transform),
          car: world.get('amb-car', Transform),
          ped: world.get('amb-ped', AmbientAgent),
          pedT: world.get('amb-ped', Transform),
        });
      }
      recorder.frame({ dt: 1 / 60, camera: { position: [0, 0, 0] } });
    }
    const clip = recorder.snapshot();
    expect(clip).toBeDefined();
    if (clip === undefined) return;
    expect(clip.format).toBe('molen/earth-clip@1');
    expect(clip.tickRate).toBe(60);
    expect(clip.frame).toEqual(FRAME);
    // The first sample is at tick 2 (the first step that ended on a stride), the last at 120.
    expect(clip.duration).toBeCloseTo(118 / 60, 9);
    const passive = new World({ tickRate: 60, devFreeze: false });
    for (let k = 0; k <= 59; k++) {
      const t = k / 30;
      clip.apply(t, passive);
      const tick = clip.tickAt(t);
      expect(tick).toBe(2 + 2 * k);
      const expected = live.get(tick);
      // Entities are adopted by reference.
      expect(passive.get('player', Transform)).toBe(expected?.player);
      expect(passive.get('earth-weather', componentHandle('weather'))).toEqual({ wind: [1, 0, 0] });
      // Ambient agents come back from their packed poses.
      const car = passive.get('amb-car', Transform);
      const liveCar = expected?.car as { pos: number[] } | undefined;
      // Positions are kept in doubles (Earth coordinates are millions of meters).
      expect(car?.pos).toEqual(liveCar?.pos);
      expect(passive.get('amb-car', AmbientAgent)?.speed).toBe(12 + ((tick - 1) % 3));
      expect(passive.exists('amb-ped')).toBe(expected?.ped !== undefined);
      if (expected?.ped !== undefined) {
        expect(passive.get('amb-ped', AmbientAgent)?.kind).toBe('pedestrian');
        expect(passive.get('amb-ped', Figure)).toEqual({ body: 'ada' });
        expect(passive.get('amb-ped', Transform)?.pos).toEqual([5, 0, 5]);
      }
    }
  });

  it('keeps the window it was asked for', () => {
    const world = earthWorld();
    const recorder = createEarthRecorder({ seconds: 3 });
    recorder.attach(world, FRAME);
    play(world, recorder, 10);
    // At most the window plus the second of slack trimming waits for.
    expect(recorder.seconds).toBeGreaterThanOrEqual(3);
    expect(recorder.seconds).toBeLessThanOrEqual(4);
    const clip = recorder.snapshot();
    expect(clip?.duration).toBeLessThanOrEqual(4);
    // The last state is the world's last.
    const passive = new World({ tickRate: 60 });
    clip?.apply(clip.duration, passive);
    expect(passive.get('player', Transform)).toBe(world.get('player', Transform));
    // A shorter window trims at once.
    recorder.setWindow(1);
    expect(recorder.seconds).toBeLessThanOrEqual(1);
  });

  it('snapshots only the seconds asked for', () => {
    const world = earthWorld();
    const recorder = createEarthRecorder();
    recorder.attach(world, FRAME);
    play(world, recorder, 6);
    expect(recorder.snapshot({ seconds: 2 })?.duration).toBeCloseTo(2, 9);
    expect(recorder.snapshot()?.duration).toBeCloseTo(358 / 60, 9);
  });

  it('shortens the window to stay under its byte cap', () => {
    const world = earthWorld();
    // A crowd: two hundred cars.
    for (let i = 0; i < 200; i++) {
      world.spawnRaw(
        { ambientAgent: agent({ seed: i }), transform: { pos: [i, 0, 0], rot: [0, 0, 0, 1] } },
        `crowd-${i}`,
      );
    }
    const recorder = createEarthRecorder({ seconds: 60, maxBytes: 1024 * 1024 });
    recorder.attach(world, FRAME);
    play(world, recorder, 20);
    expect(recorder.bytes).toBeLessThanOrEqual(1024 * 1024);
    expect(recorder.seconds).toBeLessThan(20);
    expect(recorder.seconds).toBeGreaterThanOrEqual(2);
  });

  it('blends the camera between frames and holds it across a cut', () => {
    const world = earthWorld();
    const recorder = createEarthRecorder();
    recorder.attach(world, FRAME);
    play(world, recorder, 2, 60);
    const clip = recorder.snapshot();
    if (clip === undefined) throw new Error('no clip');
    // The cut was flagged on the frame that showed tick 60, 58 ticks into the clip.
    expect(clip.cuts).toEqual([58 / 60]);
    // Between frames the camera blends: the player moves 0.5 m a tick.
    const mid = clip.camera((10.5 - 2) / 60);
    expect(mid?.position[0]).toBeCloseTo(10.5 * 0.5 - 10, 6);
    expect(mid?.lookAt?.[0]).toBeCloseTo(10.5 * 0.5, 6);
    // Just before the cut it holds the frame before it, not a blend into the next camera.
    const before = clip.camera((59.5 - 2) / 60);
    expect(before?.position[0]).toBeCloseTo(59 * 0.5 - 10, 6);
    // The figures and wildlife are the frame's own.
    expect(clip.figures(0)[0]?.pos[0]).toBeCloseTo(1, 9);
    expect(clip.wildlife(1)?.seconds).toBeCloseTo(62 / 60, 9);
    // Clocks blend.
    expect(clip.environment(0.5).sky).toBeCloseTo(1000 + (2 + 30) / 60, 6);
  });

  it('places world events on the clip clock', () => {
    const world = earthWorld();
    const recorder = createEarthRecorder();
    recorder.attach(world, FRAME);
    play(world, recorder, 2);
    const clip = recorder.snapshot();
    // Emitted in step 44, so it belongs to tick 45: 43 ticks after the clip's first.
    expect(clip?.events(0, clip.duration)).toEqual([
      { time: 43 / 60, event: { type: 'vehicle-bump', payload: { vehicle: 'player' } } },
    ]);
    expect(clip?.events(1, 2)).toEqual([]);
  });

  it('freezes a snapshot against later play', () => {
    const world = earthWorld();
    const recorder = createEarthRecorder({ seconds: 2 });
    recorder.attach(world, FRAME);
    play(world, recorder, 2);
    const clip = recorder.snapshot();
    if (clip === undefined) throw new Error('no clip');
    const passive = new World({ tickRate: 60 });
    clip.apply(clip.duration, passive);
    const end = passive.get('player', Transform);
    play(world, recorder, 5);
    clip.apply(0, passive);
    clip.apply(clip.duration, passive);
    expect(passive.get('player', Transform)).toBe(end);
    expect(clip.camera(clip.duration)?.position[0]).toBeCloseTo(120 * 0.5 - 10, 6);
  });

  it('starts again on another world, and holds while paused', () => {
    const recorder = createEarthRecorder();
    const first = earthWorld();
    recorder.attach(first, FRAME);
    play(first, recorder, 2);
    expect(recorder.seconds).toBeGreaterThan(1.9);
    recorder.setPaused(true);
    play(first, recorder, 1);
    expect(recorder.seconds).toBeLessThan(2);
    recorder.setPaused(false);
    const second = earthWorld();
    recorder.attach(second, { latitude: 10, metersPerUnit: 0.98 });
    expect(recorder.seconds).toBe(0);
    expect(first.describeSystems().some((s) => s.name === 'earth-recorder')).toBe(false);
    play(second, recorder, 1);
    expect(recorder.snapshot()?.frame.latitude).toBe(10);
    recorder.dispose();
    expect(recorder.recording).toBe(false);
    expect(recorder.snapshot()).toBeUndefined();
  });

  it('does not change the world it records', () => {
    const taped = earthWorld();
    const plain = earthWorld();
    const recorder = createEarthRecorder();
    recorder.attach(taped, FRAME);
    for (let i = 0; i < 100; i++) {
      taped.step();
      plain.step();
    }
    expect(taped.get('player', Transform)).toEqual(plain.get('player', Transform));
    expect(taped.get('amb-car', AmbientAgent)).toEqual(plain.get('amb-car', AmbientAgent));
  });

  it('has nothing to snapshot before two samples', () => {
    const world = earthWorld();
    const recorder = createEarthRecorder();
    expect(recorder.snapshot()).toBeUndefined();
    recorder.attach(world, FRAME);
    world.step();
    world.step();
    expect(recorder.snapshot()).toBeUndefined();
  });

  it('keeps a marked span past the window, and lets the window trim once released', () => {
    const world = earthWorld();
    const recorder = createEarthRecorder({ seconds: 3 });
    recorder.attach(world, FRAME);
    play(world, recorder, 2);
    const span = recorder.mark();
    expect(span.whole).toBe(true);
    play(world, recorder, 8);
    // Ten seconds held: two before the window would have trimmed, then the span's eight.
    expect(span.seconds).toBeCloseTo(8, 1);
    expect(recorder.seconds).toBeGreaterThanOrEqual(8);
    const clip = span.snapshot();
    expect(clip?.duration).toBeCloseTo(8, 1);
    // The span's clip ends on the world's last state and starts at the mark.
    const passive = new World({ tickRate: 60 });
    clip?.apply(clip.duration, passive);
    expect(passive.get('player', Transform)).toBe(world.get('player', Transform));
    span.release();
    expect(span.snapshot()).toBeUndefined();
    play(world, recorder, 1);
    expect(recorder.seconds).toBeLessThanOrEqual(4);
  });

  it('cuts a span that passes the byte cap, rather than the page', () => {
    const world = earthWorld();
    for (let i = 0; i < 200; i++) {
      world.spawnRaw(
        { ambientAgent: agent({ seed: i }), transform: { pos: [i, 0, 0], rot: [0, 0, 0, 1] } },
        `crowd-${i}`,
      );
    }
    const recorder = createEarthRecorder({ seconds: 60, maxBytes: 1024 * 1024 });
    recorder.attach(world, FRAME);
    const span = recorder.mark();
    play(world, recorder, 20);
    expect(span.whole).toBe(false);
    expect(span.lost).toBe('bytes');
    expect(span.snapshot()).toBeUndefined();
    expect(recorder.bytes).toBeLessThanOrEqual(1024 * 1024);
  });

  it('ends a span when the recording starts again or stops', () => {
    const world = earthWorld();
    const recorder = createEarthRecorder();
    recorder.attach(world, FRAME);
    play(world, recorder, 1);
    const span = recorder.mark();
    play(world, recorder, 1);
    recorder.attach(earthWorld(), FRAME);
    expect(span.lost).toBe('restart');
    const later = recorder.mark();
    recorder.detach();
    expect(later.lost).toBe('detached');
    // Marked while nothing is attached: never whole.
    expect(recorder.mark().whole).toBe(false);
  });

  it('writes a clip to bytes and reads it back, answering as before', () => {
    const world = earthWorld();
    const recorder = createEarthRecorder();
    recorder.attach(world, FRAME);
    play(world, recorder, 2, 60);
    const clip = recorder.snapshot();
    if (clip === undefined) throw new Error('no clip');
    const bytes = encodeEarthClip(clip);
    expect(new TextDecoder().decode(bytes.subarray(0, 8))).toBe('MOLENCLP');
    const back = decodeEarthClip(bytes);
    expect(back.format).toBe(clip.format);
    expect(back.duration).toBeCloseTo(clip.duration, 9);
    expect(back.sampleRate).toBe(clip.sampleRate);
    expect(back.frame).toEqual(clip.frame);
    expect(back.cuts).toEqual(clip.cuts);
    expect(back.events(0, back.duration)).toEqual(clip.events(0, clip.duration));
    const a = new World({ tickRate: 60, devFreeze: false });
    const b = new World({ tickRate: 60, devFreeze: false });
    for (const t of [0, 0.5, 1, 1.4, clip.duration]) {
      clip.apply(t, a);
      back.apply(t, b);
      expect(back.tickAt(t)).toBe(clip.tickAt(t));
      expect(b.get('player', Transform)).toEqual(a.get('player', Transform));
      expect(b.get('amb-car', Transform)).toEqual(a.get('amb-car', Transform));
      expect(b.exists('amb-ped')).toBe(a.exists('amb-ped'));
      expect(back.camera(t)).toEqual(clip.camera(t));
      expect(back.figures(t)).toEqual(clip.figures(t));
      expect(back.environment(t)).toEqual(clip.environment(t));
      expect(back.entitiesAt(t)).toEqual(clip.entitiesAt(t));
    }
    // An object shared across ticks is one object again (the weather never changes).
    expect(back.get('earth-weather', 'weather', 0)).toBe(back.get('earth-weather', 'weather', 1));
    // And it is read again from bytes alone: another copy, not the original objects.
    expect(back.get('player', 'transform', 1)).not.toBe(clip.get('player', 'transform', 1));
    expect(() => decodeEarthClip(new Uint8Array(32))).toThrow(/Not a molen clip file/);
  });

  it('keeps windows up to five minutes', () => {
    const recorder = createEarthRecorder({ seconds: 600 });
    expect(recorder.window).toBe(300);
    recorder.setWindow(240);
    expect(recorder.window).toBe(240);
  });
});

describe('camera blending', () => {
  it('turns along the short arc and keeps unit quaternions', () => {
    const a: EarthClipCamera = { position: [0, 0, 0], rotation: [0, 0, 0, 1] };
    const b: EarthClipCamera = {
      position: [2, 0, 0],
      rotation: [0, -Math.SQRT1_2, 0, -Math.SQRT1_2],
    };
    const mid = blendCamera(a, b, 0.5);
    expect(mid.position).toEqual([1, 0, 0]);
    const q = mid.rotation ?? [0, 0, 0, 0];
    expect(Math.hypot(...q)).toBeCloseTo(1, 12);
    // b is the same turn as (0, √½, 0, √½): halfway is a 45° turn.
    expect(q[1]).toBeCloseTo(Math.sin(Math.PI / 8), 2);
  });
});
