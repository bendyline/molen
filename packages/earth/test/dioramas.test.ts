import * as THREE from 'three';
import { describe, expect, it, vi } from 'vitest';
import { EarthDioramaDirector, EarthLandmarkScenes } from '../src/client/dioramas';

const visuals = vi.hoisted(() => ({ create: vi.fn(), dispose: vi.fn() }));
vi.mock('@bendyline/molen-dioramas/client', async (original) => ({
  ...(await original<typeof import('@bendyline/molen-dioramas/client')>()),
  createDioramaVisual: visuals.create,
}));

describe('geographic diorama placement', () => {
  it('follows refined terrain under the rotated footprint without restarting playback', async () => {
    visuals.create.mockReset();
    const setPosition = vi.fn();
    visuals.create.mockImplementation(() => ({ update: vi.fn(), dispose: vi.fn(), setPosition }));
    const load = vi.fn(async () => ({
      scene: { format: 'molen/scene@3' as const, name: 'test', entities: [] },
      bounds: {
        min: [-10, -8, -5] as [number, number, number],
        max: [10, 5, 5] as [number, number, number],
      },
    }));
    const director = new EarthDioramaDirector(
      {
        placements: [
          {
            id: 'field',
            latitude: 0,
            longitude: 0,
            yaw: Math.PI / 2,
            groundFootprint: [10, 5],
            load,
          },
        ],
      },
      vi.fn(),
    );
    const frame = {
      root: new THREE.Group(),
      camera: new THREE.PerspectiveCamera(),
      position: [0, 30, 0] as [number, number, number],
      dt: 0.1,
      timeMs: 0,
      toWorld: (): [number, number] => [0, 0],
      groundHeight: (x: number): number => 20 + x,
    };
    director.update(frame);
    await vi.waitFor(() => expect(director.status('field')).toBe('playing'));
    expect(setPosition.mock.lastCall?.[0][1]).toBeCloseTo(25.15);
    director.update({ ...frame, groundHeight: (x: number) => 21 + x });
    expect(setPosition.mock.lastCall?.[0][1]).toBeCloseTo(26.15);
    expect(load).toHaveBeenCalledOnce();
    director.dispose();
  });
  it('stands a scene its groundLift above the highest ground, 0 exactly on it', async () => {
    visuals.create.mockReset();
    const setPosition = vi.fn();
    visuals.create.mockImplementation(() => ({ update: vi.fn(), dispose: vi.fn(), setPosition }));
    const load = vi.fn(async () => ({
      scene: { format: 'molen/scene@3' as const, name: 'test', entities: [] },
      bounds: {
        min: [-1, -1, -1] as [number, number, number],
        max: [1, 1, 1] as [number, number, number],
      },
    }));
    const director = new EarthDioramaDirector(
      {
        placements: [
          { id: 'track', latitude: 0, longitude: 0, groundFootprint: [10, 5], groundLift: 0, load },
        ],
      },
      vi.fn(),
    );
    director.update({
      root: new THREE.Group(),
      camera: new THREE.PerspectiveCamera(),
      position: [0, 30, 0] as [number, number, number],
      dt: 0.1,
      timeMs: 0,
      toWorld: (): [number, number] => [0, 0],
      groundHeight: (x: number): number => 20 + x,
    });
    await vi.waitFor(() => expect(director.status('track')).toBe('playing'));
    expect(visuals.create.mock.lastCall).toBeDefined();
    const placed =
      setPosition.mock.lastCall?.[0][1] ?? visuals.create.mock.lastCall?.[0]?.position?.[1];
    expect(placed).toBeCloseTo(30);
    expect(
      () =>
        new EarthDioramaDirector(
          { placements: [{ id: 'bad', latitude: 0, longitude: 0, groundLift: -1, load }] },
          vi.fn(),
        ),
    ).toThrow(/ground lift/);
    director.dispose();
  });
  it('waits for ground, anchors once, and rebuilds on a terrain re-anchor', async () => {
    visuals.create.mockReset();
    visuals.dispose.mockReset();
    visuals.create.mockImplementation(() => ({ update: vi.fn(), dispose: visuals.dispose }));
    const load = vi.fn(async () => ({
      scene: { format: 'molen/scene@3' as const, name: 'test', entities: [] },
      bounds: {
        min: [-1, -1, -1] as [number, number, number],
        max: [1, 1, 1] as [number, number, number],
      },
    }));
    const director = new EarthDioramaDirector(
      { placements: [{ id: 'field', latitude: 10, longitude: 20, load }] },
      vi.fn(),
    );
    const frame = {
      root: new THREE.Group(),
      camera: new THREE.PerspectiveCamera(),
      position: [10, 12, 20] as [number, number, number],
      dt: 0.1,
      timeMs: 0,
      toWorld: (lat: number, lon: number): [number, number] => [lat, lon],
      groundHeight: (): number | undefined => undefined,
    };
    director.update(frame);
    expect(load).not.toHaveBeenCalled();
    director.update({ ...frame, groundHeight: () => 12 });
    await vi.waitFor(() => expect(director.status('field')).toBe('playing'));
    expect(visuals.create.mock.calls[0]?.[1].position).toEqual([10, 12, 20]);
    const root = new THREE.Group();
    director.update({ ...frame, root, groundHeight: () => 18 });
    await vi.waitFor(() => expect(load).toHaveBeenCalledTimes(2));
    expect(visuals.dispose).toHaveBeenCalledOnce();
    expect(director.list()).toEqual(['field']);
    director.update({ ...frame, root, position: [1000, 12, 20], groundHeight: () => 18 });
    expect(director.status('field')).toBe('idle');
    expect(visuals.dispose).toHaveBeenCalledTimes(2);
    director.update({ ...frame, root, groundHeight: () => 18 });
    await vi.waitFor(() => expect(director.status('field')).toBe('playing'));
    expect(load).toHaveBeenCalledTimes(3);
    director.remove('field');
    expect(director.list()).toEqual([]);
    director.dispose();
  });
});

describe('EarthLandmarkScenes', () => {
  /** A fake scene registry: statuses the test sets, and what was added and removed. */
  function fakes() {
    const statuses = new Map<string, string>();
    const added: {
      id: string;
      ref?: string;
      yaw?: number;
      altitude?: number;
      enterDistance?: number;
    }[] = [];
    const removed: string[] = [];
    const hidden: string[] = [];
    const dioramas = {
      add: (spec: {
        id: string;
        ref?: string;
        yaw?: number;
        altitude?: number;
        enterDistance?: number;
      }) => {
        added.push(spec);
        statuses.set(spec.id, 'idle');
      },
      remove: (id: string) => {
        removed.push(id);
        statuses.delete(id);
      },
      status: (id: string) => statuses.get(id) as never,
    };
    return { statuses, added, removed, hidden, dioramas };
  }
  const wheel = {
    entry: { id: 'test.wheel', scene: { ref: 'great-wheel', enterDistance: 300 } },
    position: [100, 4, -50] as [number, number, number],
    heading: -2.7,
  };
  const plain = {
    entry: { id: 'test.tower' },
    position: [0, 0, 0] as [number, number, number],
    heading: 0,
  };

  it("plays a landmark's scene in its frame and hides the model only while the scene is drawn", () => {
    const { statuses, added, removed, hidden, dioramas } = fakes();
    const scenes = new EarthLandmarkScenes(dioramas as never);
    const stack = {};
    let found: unknown[] = [wheel, plain];
    const frame = (now: number) => ({
      stack,
      now,
      position: [0, 0, 0] as [number, number, number],
      frames: () => found as never,
      toGeo: (x: number, z: number) => ({ latitude: z / 1000, longitude: x / 1000 }),
      setHidden: (id: string, on: boolean) => hidden.push(`${id}:${on}`),
    });
    scenes.update(frame(0));
    // Only the landmark with a scene, at its frame: its elevation, its heading as the yaw.
    expect(added).toEqual([
      expect.objectContaining({
        id: 'landmark:test.wheel',
        ref: 'great-wheel',
        altitude: 4,
        yaw: -2.7,
        enterDistance: 300,
        latitude: -0.05,
        longitude: 0.1,
      }),
    ]);
    expect(hidden).toEqual([]);
    // Drawn (playing, or held far off): the model goes, in the same update.
    statuses.set('landmark:test.wheel', 'playing');
    scenes.update(frame(16));
    expect(hidden).toEqual(['test.wheel:true']);
    statuses.set('landmark:test.wheel', 'held');
    scenes.update(frame(32));
    expect(hidden).toEqual(['test.wheel:true']);
    // Gone (out of range, failed): the model is back.
    statuses.set('landmark:test.wheel', 'idle');
    scenes.update(frame(48));
    expect(hidden).toEqual(['test.wheel:true', 'test.wheel:false']);
    // Not seen for five seconds: let go.
    statuses.set('landmark:test.wheel', 'playing');
    scenes.update(frame(64));
    found = [];
    scenes.update(frame(6_000));
    expect(removed).toEqual(['landmark:test.wheel']);
    expect(hidden.at(-1)).toBe('test.wheel:false');
    expect(scenes.list()).toEqual([]);
  });

  it('starts again with new scenery, showing the models it hid', () => {
    const { statuses, removed, hidden, dioramas } = fakes();
    const scenes = new EarthLandmarkScenes(dioramas as never);
    const base = {
      now: 0,
      position: [0, 0, 0] as [number, number, number],
      frames: () => [wheel] as never,
      toGeo: () => ({ latitude: 0, longitude: 0 }),
      setHidden: (id: string, on: boolean) => hidden.push(`${id}:${on}`),
    };
    scenes.update({ ...base, stack: {} });
    statuses.set('landmark:test.wheel', 'playing');
    scenes.update({ ...base, stack: base });
    // The new stack forgot the scene: it was let go (and its model shown), then bound again.
    expect(removed).toEqual(['landmark:test.wheel']);
    expect(scenes.list()).toEqual(['landmark:test.wheel']);
  });
});
