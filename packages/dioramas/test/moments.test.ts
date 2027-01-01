import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { SceneManifest } from '@bendyline/molen-schema';
import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { DioramaDirector } from '../src/client/director';
import { createDioramaVisual } from '../src/client/visual';
import { createDataDiorama } from '../src/data-diorama';
import { createDiorama } from '../src/kernel';
import type {
  DioramaBounds,
  DioramaDefinition,
  DioramaInstance,
  DioramaMoment,
} from '../src/types';

const content = join(dirname(fileURLToPath(import.meta.url)), '../../../content/dioramas');
const load = (name: string): DioramaDefinition => ({
  scene: JSON.parse(readFileSync(join(content, name, 'scene.json'), 'utf8')) as SceneManifest,
  bounds: JSON.parse(readFileSync(join(content, name, 'bounds.json'), 'utf8')) as DioramaBounds,
});
/** A scene's whole state, whatever order its entities are listed in. */
const state = (playback: { keyframe(): { tick: number; entities: object } }): string => {
  const { tick, entities } = playback.keyframe();
  return JSON.stringify([tick, Object.entries(entities).sort(([a], [b]) => (a < b ? -1 : 1))]);
};

describe('seeking a scene', () => {
  it.each([
    'ferris-wheel',
    'carousel',
    'miniature-train',
    'stage-show',
  ])('reaches the state playing would have, back, on, and from a kept state: %s', (name) => {
    const definition = load(name);
    const played = createDataDiorama(definition);
    const at = new Map<number, string>();
    const kept = new Map<number, ReturnType<typeof played.keyframe>>();
    for (let tick = 0; tick <= 400; tick++) {
      if (tick > 0) played.advance(1 / played.tickRate);
      if (tick % 50 === 0) at.set(tick, state(played));
      if (tick === 250) kept.set(tick, played.keyframe());
    }
    const sought = createDataDiorama(definition);
    expect(sought.seek(300)?.delta?.baseTick).toBe(0);
    expect(state(sought)).toBe(at.get(300));
    // Back with nothing kept: from the start again, and everything is reported.
    expect(sought.seek(100)?.keyframe?.tick).toBe(100);
    expect(state(sought)).toBe(at.get(100));
    expect(sought.seek(100)).toBeUndefined();
    // On with a kept state nearer than here, and back to it.
    expect(sought.seek(350, kept.get(250))?.keyframe?.tick).toBe(350);
    expect(state(sought)).toBe(at.get(350));
    expect(sought.seek(300, kept.get(250))?.keyframe?.tick).toBe(300);
    expect(state(sought)).toBe(at.get(300));
    // Playing on from here needs no kept state.
    expect(sought.seek(301, kept.get(250))?.delta?.tick).toBe(301);
  });

  it('runs a scene whose scripts must start at the first tick from there', () => {
    const definition: DioramaDefinition = {
      bounds: { min: [-100, -1, -1], max: [100, 1, 1] },
      scene: {
        format: 'molen/scene@3',
        name: 'counter',
        entities: [
          { id: 'mover', components: { transform: { pos: [0, 0, 0], rot: [0, 0, 0, 1] } } },
        ],
        scripts: [
          {
            id: 'count',
            // State in a closure, which no keyframe holds.
            code: "let n = 0; molen.on('tick', () => { n += 1; molen.set('mover', 'transform', { pos: [n / 10, 0, 0], rot: [0, 0, 0, 1] }); });",
          },
        ],
      },
    } as unknown as DioramaDefinition;
    const x = (playback: ReturnType<typeof createDiorama>): number =>
      (playback.keyframe().entities.mover?.transform as unknown as { pos: number[] }).pos[0] ?? 0;
    const playback = createDiorama(definition);
    playback.seek(40);
    const late = x(playback);
    playback.seek(20);
    const early = x(playback);
    expect(early).toBeGreaterThan(0);
    expect(early).toBeLessThan(late);
    playback.seek(40);
    expect(x(playback)).toBe(late);
  });
});

describe('moments of a drawn scene', () => {
  const visual = async (name: string): Promise<DioramaInstance> => {
    const definition = load(name);
    return createDioramaVisual(
      definition,
      { id: name, position: [5, 1, -3], yaw: 0.6, load: async () => definition },
      { root: new THREE.Group() },
    );
  };
  const gondola = (wheel: DioramaInstance): number[] => {
    const entity = wheel.mounts?.()[0]?.entity as string;
    const pose = wheel.pose?.(entity);
    return [...(pose?.position ?? []), ...(pose?.rotation ?? [])];
  };

  it('shows a recorded wheel where it was drawn, in any order', { timeout: 60_000 }, async () => {
    const live = await visual('ferris-wheel');
    const recorded: { moment: DioramaMoment; drawn: number[] }[] = [];
    // Frames that fall between the scene's ticks, for eleven seconds.
    for (let frame = 0; frame < 11 * 47; frame++) {
      live.update(1 / 47);
      recorded.push({
        moment: live.moment?.() as DioramaMoment,
        drawn: gondola(live),
      });
    }
    const states = new Set(recorded.map(({ moment }) => moment.from));
    // A state every five seconds, shared by the frames after it.
    expect(states.size).toBe(3);
    expect(recorded.every(({ moment }) => (moment.from?.tick ?? 0) <= moment.tick)).toBe(true);
    const replay = await visual('ferris-wheel');
    for (const frame of [500, 501, 502, 60, 61, 516, 300, 299, 40]) {
      const { moment, drawn } = recorded[frame] as (typeof recorded)[number];
      replay.present?.(moment);
      gondola(replay).forEach((value, axis) => {
        expect(value, `frame ${frame} axis ${axis}`).toBeCloseTo(drawn[axis] as number, 3);
      });
    }
    // It turned: these are not all one place.
    expect(gondola(replay)).not.toEqual(recorded[500]?.drawn);
    live.dispose();
    replay.dispose();
  });
});

describe('presenting scenes', () => {
  const definition: DioramaDefinition = {
    scene: { format: 'molen/scene@3', name: 'empty', entities: [] },
    bounds: { min: [-1, -1, -1], max: [1, 1, 1] },
  };

  it('draws what is in reach by place alone, at the moments it is given', async () => {
    const present = vi.fn();
    const update = vi.fn();
    const director = new DioramaDirector({
      create: () => ({ update, present, tickRate: 20, dispose: vi.fn() }),
    });
    director.add({
      id: 'wheel',
      position: [0, 0, 0],
      enterDistance: 100,
      exitDistance: 200,
      load: async () => definition,
    });
    // Between its enter and exit distances a scene is drawn only once entered, live; a playback
    // that jumped here draws it at once.
    director.update([150, 0, 0], 0.1, 0);
    expect(director.status('wheel')).toBe('idle');
    const momentOf = vi.fn((_id: string, tickRate: number) => ({ tick: 3 * tickRate }));
    director.present([150, 0, 0], 0, momentOf);
    expect(director.loading).toBe(1);
    await director.whenIdle();
    expect(director.loading).toBe(0);
    director.present([150, 0, 0], 0, momentOf);
    expect(momentOf).toHaveBeenLastCalledWith('wheel', 20);
    expect(present).toHaveBeenLastCalledWith({ tick: 60 });
    expect(update).not.toHaveBeenCalled();
    director.present([250, 0, 0], 0, momentOf);
    expect(director.status('wheel')).toBe('idle');
    director.dispose();
  });
});
