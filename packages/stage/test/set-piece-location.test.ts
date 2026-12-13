// The beat clock (the pace a set piece keeps, shared by its players) and the on-location player
// (a set piece in molen-earth's live view) against a fake view that records what it is asked.

import { describe, expect, it } from 'vitest';
import { createBeatClock } from '../src/beat-clock';
import { directSetPiece } from '../src/director';
import { type LocationPoint, type LocationView, stageSetPieceOnLocation } from '../src/earth';
import { compileSetPiece, type SetPieceDoc } from '../src/index';

const doc: SetPieceDoc = {
  format: 'molen/set-piece@1',
  name: 'On location',
  seed: 'test',
  set: {
    props: [{ id: 'car', model: 'test.car', at: [-6, 2], facing: 180, size: [1.9, 1.5, 4.7] }],
  },
  marks: { gate: [10, 6] },
  cast: [
    {
      id: 'chief',
      name: 'Crew chief',
      figure: { preset: 'human.adult' },
      at: [3, -1],
      facing: 'you',
    },
    { id: 'you', figure: { preset: 'human.adult' }, at: [0, 0], facing: 'chief', silent: true },
    { id: 'guest', name: 'Ana', figure: { preset: 'human.elder' }, at: 'gate', offstage: true },
  ],
  script: [
    { pause: 1, cue: 'title' },
    { say: 'Welcome, boss.', who: 'chief', to: 'you', gesture: 'wave' },
    { do: 'enter', who: 'guest', target: 'chief' },
    { say: 'This is Ana.', who: 'chief', to: 'you', focus: 'car', gesture: 'point' },
  ],
};

function plan() {
  const compiled = compileSetPiece(doc);
  if (!compiled.ok) throw new Error(compiled.formatted);
  return compiled.plan;
}

describe('the beat clock', () => {
  it('holds a line for a tap after its least time, starts acts, says cues and shots, and ends', () => {
    const p = plan();
    const shots = directSetPiece(p, { seed: 'test' });
    const started: string[] = [];
    const finished: number[] = [];
    const cues: string[] = [];
    let outcome: string | undefined;
    const clock = createBeatClock(p, {
      shots: () => shots,
      pace: 'tap',
      acts: {
        start: (act) => started.push(`${act.who}:${act.act}`),
        finish: (beat) => finished.push(beat),
        step: () => undefined,
      },
      on: { cue: (name) => cues.push(name), end: (o) => (outcome = o) },
    });
    expect(clock.tick(0.1)).toBeUndefined();
    clock.start();
    expect(cues).toEqual(['title']);
    // The pause passes by itself; then the first line waits for a tap.
    for (let i = 0; i < 20; i++) expect(clock.tick(0.1)).toBeDefined();
    expect(clock.beat).toBe(1);
    clock.advance();
    for (let i = 0; i < 5; i++) clock.tick(0.1);
    expect(clock.beat).toBe(2);
    expect(started).toContain('chief:gesture');
    // Paused: time stands.
    clock.pause();
    const time = clock.time;
    clock.tick(1);
    expect(clock.time).toBe(time);
    clock.resume();
    clock.skip();
    expect(outcome).toBe('skipped');
    expect(clock.state).toBe('skipped');
  });

  it('moves on by itself at the pace of reading, and finishes what a beat cut short started', async () => {
    const p = plan();
    const finished: number[] = [];
    const clock = createBeatClock(p, {
      shots: () => directSetPiece(p),
      acts: {
        start: () => undefined,
        finish: (beat) => finished.push(beat),
        step: () => undefined,
      },
    });
    clock.start();
    // The walk-on (beat 2) waits for its walk; moved on early, its acts are finished.
    while (clock.beat < 2) clock.tick(0.1);
    clock.tick(0.7);
    clock.advance();
    clock.tick(0.1);
    expect(finished).toContain(2);
    for (let i = 0; i < 400 && clock.state === 'playing'; i++) clock.tick(0.1);
    await expect(clock.finished).resolves.toBe('completed');
  });
});

/** A fake molen-earth view: actors by id with places, a walker, calls recorded. */
function fakeView() {
  const actors = new Map<string, { latitude: number; longitude: number; heading: number }>();
  const calls: string[] = [];
  const ik: Array<[string, unknown]> = [];
  let camera:
    | ((now: number) => { from: LocationPoint; look: LocationPoint; fov?: number } | undefined)
    | undefined;
  let ended = 0;
  const walker = { latitude: 47.5, longitude: -122.3, heading: 0 };
  actors.set('crew-chief', { latitude: 47.5, longitude: -122.29996, heading: 0 });
  const view: LocationView = {
    stage: {
      direct(scene) {
        camera = scene.camera;
        calls.push(`direct:${scene.player}:${scene.showViewer}`);
        let resolve: (outcome: string) => void = () => undefined;
        const finished = new Promise<string>((r) => {
          resolve = r;
        });
        return {
          active: true,
          finished,
          end: () => {
            ended++;
            resolve('ended');
          },
        };
      },
      prepareShots: async (shots) => {
        calls.push(`prepare:${shots.length}`);
      },
    },
    actors: {
      add(spec) {
        const id = spec.id ?? 'actor';
        actors.set(id, {
          latitude: spec.latitude,
          longitude: spec.longitude,
          heading: spec.heading ?? 0,
        });
        calls.push(`add:${id}`);
        return id;
      },
      remove(id) {
        actors.delete(id);
        calls.push(`remove:${id}`);
      },
      pose: (id) => actors.get(id),
      setBehaviour: (id, behaviour) =>
        calls.push(`behave:${id}:${(behaviour as { kind: string }).kind}`),
      lookAt: (id) => calls.push(`look:${id}`),
      setIk: (id, goals) => ik.push([id, goals]),
    },
    walker: {
      place: (at) => calls.push(`place:${at.heading !== undefined}`),
      pose: () => walker,
    },
    project: (point) => ({ x: point.altitude ?? 0, y: 0, visible: true }),
    lineOfSight: () => true,
  };
  return { view, calls, ik, actors, camera: () => camera, ended: () => ended };
}

describe('a set piece on location', () => {
  const ANCHOR = { latitude: 47.5, longitude: -122.3, heading: 90 };

  it('films the real place: named actors, the viewer, added ones, a directed camera on the map', async () => {
    const fake = fakeView();
    const player = stageSetPieceOnLocation(fake.view, plan(), {
      anchor: ANCHOR,
      cast: { chief: { actor: 'crew-chief' }, you: 'viewer' },
      ids: { guest: 'fare' },
      keep: ['guest'],
    });
    await player.prepare();
    // Nobody is added for the named or the offstage; the ground of every shot is prepared.
    expect(fake.calls.filter((c) => c.startsWith('add:'))).toEqual([]);
    expect(fake.calls.some((c) => c.startsWith('prepare:'))).toBe(true);
    let begin: () => void = () => undefined;
    const playback = player.play({ pace: 'auto', begin: new Promise<void>((r) => (begin = r)) });
    expect(fake.calls).toContain('direct:hold:true');
    // Before the beats begin, the camera holds the opening shot, on the map near the anchor.
    const shot = fake.camera()?.(0);
    expect(shot).toBeDefined();
    expect(Math.abs((shot?.from.latitude ?? 0) - 47.5)).toBeLessThan(0.001);
    expect(shot?.fov).toBeGreaterThan(20);
    expect(playback.beat).toBe(-1);
    begin();
    await Promise.resolve();
    await Promise.resolve();
    let now = 0;
    for (let i = 0; i < 400 && playback.state === 'playing'; i++) {
      now += 100;
      fake.camera()?.(now);
      if (playback.beat === 1) playback.advance();
    }
    // The chief turned, waved and pointed; the guest was added as they walked on, and kept.
    expect(fake.calls).toContain('add:fare');
    expect(fake.calls.some((c) => c === 'behave:fare:goTo')).toBe(true);
    expect(fake.ik.some(([id, goals]) => id === 'crew-chief' && goals !== null)).toBe(true);
    expect(fake.ik.at(-1)?.[1]).toBe(null);
    await expect(playback.finished).resolves.toBe('completed');
    expect(fake.ended()).toBe(1);
    expect(fake.calls).not.toContain('remove:fare');
    expect(player.actorId('guest')).toBe('fare');
    // A speech bubble's anchor: the chief's head over the ground.
    expect(player.anchor('chief')?.x).toBeGreaterThan(1.5);
    player.dispose();
  });

  it('places the set frame on the map: its −z along the heading, +x to the right', async () => {
    const fake = fakeView();
    const p = plan();
    // Heading east: the front (−z) is east, +x is south.
    const player = stageSetPieceOnLocation(fake.view, p, { anchor: ANCHOR });
    await player.prepare();
    const added = [...fake.actors.entries()].filter(([id]) => id.startsWith('set-piece-'));
    const chief = added.find(([id]) => id === 'set-piece-chief')?.[1];
    // The chief at x 3, z −1: a metre east and three metres south.
    expect(chief).toBeDefined();
    const metres = 111_320;
    expect(
      ((chief?.longitude ?? 0) - ANCHOR.longitude) * metres * Math.cos((47.5 * Math.PI) / 180),
    ).toBeCloseTo(1, 1);
    expect(((chief?.latitude ?? 0) - ANCHOR.latitude) * metres).toBeCloseTo(-3, 1);
    // Disposed before playing: what it added goes.
    player.dispose();
    expect(fake.actors.has('set-piece-chief')).toBe(false);
  });

  it('rides the camera and the bubble on how high the people actually stand over the terrain', async () => {
    const fake = fakeView();
    // The terrain is at 10 m; the chief and the walker stand on a 0.4 m apron over it.
    fake.view.groundHeight = () => 10;
    const chief = fake.actors.get('crew-chief');
    if (chief) fake.actors.set('crew-chief', { ...chief, altitude: 10.4 } as typeof chief);
    const walkerPose = fake.view.walker.pose();
    fake.view.walker.pose = () => (walkerPose ? { ...walkerPose, altitude: 10.4 } : undefined);
    const flat = fakeView();
    const on = (view: LocationView) =>
      stageSetPieceOnLocation(view, plan(), {
        anchor: ANCHOR,
        cast: { chief: { actor: 'crew-chief' }, you: 'viewer' },
      });
    const raised = on(fake.view);
    const level = on(flat.view);
    raised.play();
    level.play();
    const a = fake.camera()?.(0);
    const b = flat.camera()?.(0);
    expect((a?.from.altitude ?? 0) - (b?.from.altitude ?? 0)).toBeCloseTo(0.4, 5);
    expect((a?.look.altitude ?? 0) - (b?.look.altitude ?? 0)).toBeCloseTo(0.4, 5);
    // The bubble's anchor: the head, 0.4 m higher too (the fake projects altitude as x).
    expect((raised.anchor('chief')?.x ?? 0) - (level.anchor('chief')?.x ?? 0)).toBeCloseTo(0.4, 5);
    raised.dispose();
    level.dispose();
  });
});
