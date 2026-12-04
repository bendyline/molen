import { describe, expect, it, vi } from 'vitest';
import { DioramaDirector } from '../src/client/director';
import type { DioramaDefinition, DioramaInstance } from '../src/types';

const definition: DioramaDefinition = {
  scene: { format: 'molen/scene@3', name: 'empty', entities: [] },
  bounds: { min: [-1, -1, -1], max: [1, 1, 1] },
};
function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

describe('on-demand lifecycle', () => {
  it('uses the latest anchor when asynchronous visual construction finishes', async () => {
    const ready = deferred<DioramaInstance>();
    const create = vi.fn(() => ready.promise);
    const setPosition = vi.fn();
    const director = new DioramaDirector({ create });
    director.add({ id: 'field', position: [0, 0, 0], load: async () => definition });
    director.update([0, 0, 0], 0, 0);
    await vi.waitFor(() => expect(create).toHaveBeenCalledOnce());
    director.setPosition('field', [0, 3, 0]);
    ready.resolve({ update: vi.fn(), dispose: vi.fn(), setPosition });
    await director.whenIdle();
    expect(setPosition).toHaveBeenLastCalledWith([0, 3, 0]);
    director.setPosition('field', [0, 4, 0]);
    expect(setPosition).toHaveBeenLastCalledWith([0, 4, 0]);
    expect(create).toHaveBeenCalledOnce();
    director.dispose();
  });
  it('loads only nearby, honors schedules and hysteresis, and releases its slot', async () => {
    const dispose = vi.fn(),
      update = vi.fn(),
      load = vi.fn(async () => definition);
    const director = new DioramaDirector({ maxActive: 1, create: () => ({ dispose, update }) });
    director.add({
      id: 'a',
      position: [0, 0, 0],
      enterDistance: 10,
      exitDistance: 15,
      load,
      active: (time) => time >= 100,
    });
    director.update([0, 0, 0], 0, 0);
    director.update([20, 0, 0], 0, 100);
    await director.whenIdle();
    expect(load).not.toHaveBeenCalled();
    director.update([0, 0, 0], 0, 100);
    await director.whenIdle();
    expect(director.status('a')).toBe('playing');
    director.update([14, 0, 0], 0.1, 101);
    expect(update).toHaveBeenCalledWith(0.1);
    director.update([16, 0, 0], 0.1, 102);
    expect(dispose).toHaveBeenCalledTimes(1);
    director.update([0, 0, 0], 0, 200);
    await director.whenIdle();
    expect(load).toHaveBeenCalledTimes(2);
    director.update([0, 0, 0], 0, 0);
    expect(dispose).toHaveBeenCalledTimes(2);
  });

  it('counts loading slots and never resurrects a removed placement from a late load', async () => {
    const pending = deferred<DioramaDefinition>();
    const create = vi.fn(() => ({ dispose: vi.fn(), update: vi.fn() }));
    let signal: AbortSignal | undefined;
    const director = new DioramaDirector({ maxActive: 1, create });
    director.add({
      id: 'a',
      position: [0, 0, 0],
      load: async (s) => {
        signal = s;
        return pending.promise;
      },
    });
    const other = vi.fn(async () => definition);
    director.add({ id: 'b', position: [5, 0, 0], load: other });
    director.update([0, 0, 0], 0, 0);
    await Promise.resolve();
    expect(other).not.toHaveBeenCalled();
    director.remove('a');
    pending.resolve(definition);
    await director.whenIdle();
    expect(signal?.aborted).toBe(true);
    expect(create).not.toHaveBeenCalled();
    director.update([0, 0, 0], 0, 0);
    await director.whenIdle();
    expect(other).toHaveBeenCalledOnce();
  });

  it('disposes a visual that finishes construction after cancellation', async () => {
    const ready = deferred<DioramaInstance>();
    const create = vi.fn(() => ready.promise);
    const dispose = vi.fn();
    const director = new DioramaDirector({ create });
    director.add({ id: 'a', position: [0, 0, 0], load: async () => definition });
    director.update([0, 0, 0], 0, 0);
    await vi.waitFor(() => expect(create).toHaveBeenCalled());
    director.dispose();
    ready.resolve({ dispose, update: vi.fn() });
    await director.whenIdle();
    expect(dispose).toHaveBeenCalledOnce();
  });

  it('isolates load and script failures without retry storms', async () => {
    const load = vi.fn(async () => {
      throw new Error('offline');
    });
    const error = vi.fn();
    const director = new DioramaDirector({
      create: () => ({
        update: () => {
          throw new Error('script');
        },
        dispose: vi.fn(),
      }),
      onError: error,
    });
    director.add({ id: 'bad', position: [0, 0, 0], load });
    director.add({ id: 'script', position: [0, 0, 0], load: async () => definition });
    director.update([0, 0, 0], 0, 0);
    await director.whenIdle();
    for (let i = 0; i < 5; i++) director.update([0, 0, 0], 0.1, i);
    expect(load).toHaveBeenCalledOnce();
    expect(error).toHaveBeenCalledTimes(2);
    expect(director.status('script')).toBe('failed');
    director.retry('bad');
    director.update([0, 0, 0], 0, 0);
    await director.whenIdle();
    expect(load).toHaveBeenCalledTimes(2);
  });

  it('holds a scene drawn but not stepped in its hold band, and never lets it crowd out play', async () => {
    const instances = new Map<string, { update: ReturnType<typeof vi.fn>; dispose: () => void }>();
    const dispose = vi.fn();
    const director = new DioramaDirector({
      maxActive: 2,
      create: (_definition, placement) => {
        const instance = { update: vi.fn(), dispose };
        instances.set(placement.id, instance);
        return instance;
      },
    });
    const load = vi.fn(async () => definition);
    director.add({
      id: 'wheel',
      position: [0, 0, 0],
      enterDistance: 100,
      exitDistance: 120,
      holdDistance: 1000,
      load,
    });
    // Far off, inside the hold band: loaded and drawn, but held.
    director.update([800, 0, 0], 0.1, 0);
    await director.whenIdle();
    expect(director.status('wheel')).toBe('held');
    director.update([800, 0, 0], 0.1, 1);
    expect(instances.get('wheel')?.update).not.toHaveBeenCalled();
    // Within enter it plays, until exit; past exit it is held again, not reloaded.
    director.update([90, 0, 0], 0.1, 2);
    expect(director.status('wheel')).toBe('playing');
    expect(instances.get('wheel')?.update).toHaveBeenCalledWith(0.1);
    director.update([110, 0, 0], 0.1, 3);
    expect(director.status('wheel')).toBe('playing');
    director.update([130, 0, 0], 0.1, 4);
    expect(director.status('wheel')).toBe('held');
    expect(instances.get('wheel')?.update).toHaveBeenCalledTimes(2);
    expect(load).toHaveBeenCalledOnce();
    // A scene the viewer walks up to plays first; a held one keeps its slot over a new held one.
    director.add({
      id: 'carousel',
      position: [300, 0, 0],
      enterDistance: 100,
      holdDistance: 1000,
      load,
    });
    director.add({ id: 'stall', position: [500, 0, 0], enterDistance: 50, load });
    director.update([500, 0, 0], 0.1, 5);
    await director.whenIdle();
    director.update([500, 0, 0], 0.1, 6);
    expect(director.status('stall')).toBe('playing');
    expect(director.status('wheel')).toBe('held');
    expect(director.status('carousel')).toBe('idle');
    // With the stall left behind, the carousel takes its slot, held.
    director.update([300, 0, 900], 0.1, 7);
    await director.whenIdle();
    expect(director.status('stall')).toBe('idle');
    expect(director.status('carousel')).toBe('held');
    // Past the hold band each is released.
    director.update([5000, 0, 0], 0.1, 8);
    expect(director.status('wheel')).toBe('idle');
    expect(director.status('carousel')).toBe('idle');
    expect(() =>
      director.add({
        id: 'bad',
        position: [0, 0, 0],
        enterDistance: 100,
        exitDistance: 200,
        holdDistance: 150,
        load,
      }),
    ).toThrow('Invalid diorama placement');
    director.dispose();
  });
});

describe('pins', () => {
  it('keeps a pinned scene playing past its exit, its schedule and other scenes, until released', async () => {
    const updates: string[] = [];
    const disposed: string[] = [];
    const director = new DioramaDirector({
      maxActive: 1,
      create: (_definition, placement) => ({
        update: () => updates.push(placement.id),
        dispose: () => disposed.push(placement.id),
        mounts: () => [{ entity: 'car', seats: [], entries: [], exits: [], reach: 2 }],
        pose: (entity) =>
          entity === 'car' ? { position: [1, 2, 3], rotation: [0, 0, 0, 1] } : undefined,
      }),
    });
    let open = true;
    director.add({
      id: 'ride',
      position: [0, 0, 0],
      enterDistance: 10,
      load: async () => definition,
      active: () => open,
    });
    director.add({
      id: 'other',
      position: [100, 0, 0],
      enterDistance: 10,
      load: async () => definition,
    });
    director.update([0, 0, 0], 0, 0);
    await director.whenIdle();
    expect(director.status('ride')).toBe('playing');
    expect(director.mounts('ride').map((mount) => mount.entity)).toEqual(['car']);
    expect(director.pose('ride', 'car')?.position).toEqual([1, 2, 3]);
    expect(director.mounts('other')).toEqual([]);
    const release = director.pin('ride');
    open = false;
    // Far beyond its exit, beside another scene that would play, and out of its schedule.
    director.update([100, 0, 0], 0.1, 1);
    await director.whenIdle();
    expect(director.status('ride')).toBe('playing');
    expect(director.status('other')).toBe('idle');
    expect(updates.at(-1)).toBe('ride');
    release();
    release();
    director.update([100, 0, 0], 0.1, 2);
    await director.whenIdle();
    expect(disposed).toContain('ride');
    expect(director.status('other')).toBe('playing');
    director.dispose();
  });
});
