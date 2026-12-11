// What dispose() leaves of a handle the host goes on holding (src/client/disposed-shell.ts).

import { setFlagsFromString } from 'node:v8';
import { runInNewContext } from 'node:vm';
import { describe, expect, it } from 'vitest';
import { leaveDisposedShell } from '../src/client/disposed-shell';

setFlagsFromString('--expose-gc');
const gc = runInNewContext('gc') as () => void;
async function collectGarbage(): Promise<void> {
  for (let i = 0; i < 4; i++) {
    await new Promise((resolve) => setTimeout(resolve, 0));
    gc();
  }
}

class Engine {
  readonly bytes = new Uint8Array(1 << 20);
  drawn = 0;
}

/** A handle as a view makes one: every member a function made in one scope, around `engine`. */
function makeHandle(engine: Engine) {
  let mode = 'orbit';
  const listeners = new Set<() => void>();
  return {
    engine,
    canvas: { width: 640, height: 480 },
    get mode() {
      return mode;
    },
    get engineByGetter() {
      return engine;
    },
    get credits() {
      return [{ name: 'Terrain', url: 'https://example.test/terrain' }];
    },
    get console() {
      // One of the view's own objects: data and a method together.
      return { subject: 'p51', show: () => engine.drawn++ };
    },
    setMode(next: string) {
      mode = next;
      engine.drawn++;
    },
    onFrame(listener: () => void) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    stats() {
      return { mode, frames: engine.drawn, tiles: { shown: 3, loading: 1 } };
    },
    getCamera: () => ({ latitude: 47.6, longitude: -122.3, heading: 90 }),
    async whenIdle() {
      await Promise.resolve(engine.drawn);
    },
    prefetch: (points: readonly unknown[]) => Promise.resolve({ requested: points.length }),
    dispose() {
      listeners.clear();
    },
  };
}

describe('leaveDisposedShell', () => {
  it('lets go of everything the handle reached, while the host keeps the handle', async () => {
    let engine: Engine | undefined = new Engine();
    const held = new WeakRef(engine);
    const handle = makeHandle(engine);
    engine = undefined;
    await collectGarbage();
    // Any one method keeps the scope they were all made in.
    expect(held.deref() !== undefined).toBe(true);
    leaveDisposedShell(handle, { returns: { stats: handle.stats() } });
    await collectGarbage();
    expect(held.deref() === undefined).toBe(true);
    // Still the same object, with the same members.
    expect(Object.keys(handle)).toContain('setMode');
  });

  it('cannot let go of what a function the handle gave out still holds', async () => {
    let engine: Engine | undefined = new Engine();
    const held = new WeakRef(engine);
    const handle = makeHandle(engine);
    engine = undefined;
    // The host keeps an unsubscribe function: it was made in the same scope.
    let unsubscribe: (() => void) | undefined = handle.onFrame(() => {});
    leaveDisposedShell(handle);
    await collectGarbage();
    expect(held.deref() !== undefined).toBe(true);
    unsubscribe = undefined;
    await collectGarbage();
    expect(held.deref() === undefined).toBe(true);
    expect(unsubscribe).toBeUndefined();
  });

  it('goes on answering what it was told to, with a copy for each caller', async () => {
    const handle = makeHandle(new Engine());
    handle.setMode('fly');
    leaveDisposedShell(handle, {
      returns: { stats: handle.stats(), getCamera: handle.getCamera() },
      resolves: { prefetch: { requested: 0 } },
    });
    expect(handle.stats()).toEqual({ mode: 'fly', frames: 1, tiles: { shown: 3, loading: 1 } });
    const first = handle.stats();
    first.tiles.shown = 99;
    expect(handle.stats().tiles.shown).toBe(3);
    // Unbound, as a host that took the method off the handle calls it.
    const { getCamera } = handle;
    expect(getCamera()).toEqual({ latitude: 47.6, longitude: -122.3, heading: 90 });
    await expect(handle.prefetch([1, 2])).resolves.toEqual({ requested: 0 });
  });

  it('makes every other method do nothing, and an async one resolve', async () => {
    const engine = new Engine();
    const handle = makeHandle(engine);
    leaveDisposedShell(handle);
    expect(handle.setMode('walk')).toBeUndefined();
    expect(handle.stats()).toBeUndefined();
    expect(handle.dispose()).toBeUndefined();
    await expect(handle.whenIdle()).resolves.toBeUndefined();
    expect(engine.drawn).toBe(0);
    expect(handle.mode).toBe('orbit');
  });

  it('keeps plain data of a property', () => {
    const handle = makeHandle(new Engine());
    handle.setMode('drive');
    leaveDisposedShell(handle);
    expect(handle.mode).toBe('drive');
    expect(handle.canvas).toEqual({ width: 640, height: 480 });
    expect(handle.credits).toEqual([{ name: 'Terrain', url: 'https://example.test/terrain' }]);
  });

  it("leaves an inert stand-in for each of the view's own objects", async () => {
    class Fleet {
      readonly cars = new Map<string, object>([['a', {}]]);
      readonly parked = [new Engine()];
      count = 1;
      constructor(readonly engine: Engine) {}
      get busy() {
        return this.count > 0;
      }
      remove(id: string) {
        this.cars.delete(id);
        this.count--;
      }
      async arrive() {
        await Promise.resolve();
        return this.count;
      }
    }
    let engine: Engine | undefined = new Engine();
    const held = new WeakRef(engine);
    let fleet: Fleet | undefined = new Fleet(engine);
    const handle = { ...makeHandle(engine), fleet };
    engine = undefined;
    const original = fleet;
    fleet = undefined;
    leaveDisposedShell(handle);
    // By property and by getter: another object with the same names.
    expect(handle.fleet).not.toBe(original);
    expect(Object.keys(handle.fleet).sort()).toEqual(
      ['arrive', 'busy', 'cars', 'count', 'engine', 'parked', 'remove'].sort(),
    );
    // Late cleanup does nothing, where it would have thrown on a missing object.
    expect(handle.fleet.remove('a')).toBeUndefined();
    await expect(handle.fleet.arrive()).resolves.toBeUndefined();
    expect(original.count).toBe(1);
    // Plain values stay, by field and by getter; anything deeper does not.
    expect(handle.fleet.count).toBe(1);
    expect(handle.fleet.busy).toBe(true);
    expect(handle.fleet.engine).toBeUndefined();
    expect(handle.fleet.cars).toBeUndefined();
    expect(handle.console.subject).toBe('p51');
    expect(handle.console.show()).toBeUndefined();
    expect(handle.engineByGetter.drawn).toBe(0);
    expect(handle.engineByGetter.bytes).toBeUndefined();
    // The object itself was not changed, and the stand-in does not keep it.
    expect(original.cars.size).toBe(1);
    expect(original.parked).toHaveLength(1);
    original.parked.length = 0;
    expect(held.deref() !== undefined).toBe(true);
    (original as { engine: unknown }).engine = undefined;
    await collectGarbage();
    expect(held.deref() === undefined).toBe(true);
  });

  it('goes on returning an empty list from a method named as returning one', () => {
    const fleet = { list: () => ['a', 'b'], pose: (id: string) => ({ id }), count: 2 };
    const handle = { fleet, list: () => [fleet], names: () => ['x'] };
    leaveDisposedShell(handle, { lists: ['list'] });
    // On the handle and on its objects: a host maps over it without asking.
    expect(handle.list()).toEqual([]);
    expect(handle.fleet.list().map((id) => id.length)).toEqual([]);
    expect(handle.fleet.list()).not.toBe(handle.fleet.list());
    // Not named: nothing.
    expect(handle.names()).toBeUndefined();
    expect(handle.fleet.pose('a')).toBeUndefined();
  });

  it('leaves a list of objects empty, and a map or a typed array undefined', () => {
    const handle = {
      engines: [new Engine()],
      byName: new Map([['a', 1]]),
      heights: new Float32Array(4),
    };
    leaveDisposedShell(handle);
    expect(handle.engines).toEqual([]);
    expect(handle.byName).toBeUndefined();
    expect(handle.heights).toBeUndefined();
  });

  it('does not keep content: data past a few hundred values is dropped', () => {
    const handle = {
      small: Array.from({ length: 100 }, (_, i) => i),
      large: Array.from({ length: 5000 }, (_, i) => ({ i })),
      deep: { a: { b: { c: { d: { e: { f: { g: { h: { i: 1 } } } } } } } } },
    };
    leaveDisposedShell(handle);
    expect(handle.small).toHaveLength(100);
    // Too much to keep: a long list is left empty, a deep object a stand-in without its depths.
    expect(handle.large).toEqual([]);
    expect(handle.deep).toEqual({ a: undefined });
  });

  it('leaves a property it cannot redefine as it is', () => {
    const handle = { name: 'view' } as { name: string; fixed?: () => number };
    Object.defineProperty(handle, 'fixed', { value: () => 1, configurable: false });
    leaveDisposedShell(handle);
    expect(handle.fixed?.()).toBe(1);
    expect(handle.name).toBe('view');
  });
});
