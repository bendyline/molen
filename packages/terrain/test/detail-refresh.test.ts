/**
 * Tiles built without detail a read failed to bring are built again later: grouped by their tile
 * at the coarsest detail level, after waits that double while the group keeps missing.
 */
import { describe, expect, it } from 'vitest';
import { createTerrainDetailRefresh } from '../src/detail-refresh';
import type { TerrainPyramidLayerRefresh } from '../src/pyramid-stream';
import type { TerrainPyramidDescriptor } from '../src/pyramid-types';

/** 16 levels over a 65,536-unit square: a level-15 tile is 2 units, a level-13 tile 8. */
const PYRAMID: TerrainPyramidDescriptor = {
  name: 'detail-refresh',
  origin: [-100, 50],
  rootSize: 65_536,
  minLevel: 0,
  maxLevel: 16,
  tileResolution: 33,
  height: { min: 0, max: 100 },
  layers: [],
  skirts: false,
};

function harness(options: { delayMs?: number; maxDelayMs?: number } = {}) {
  let clock = 0;
  const timers: Array<{ at: number; run: () => void; cancelled: boolean }> = [];
  const refreshes: TerrainPyramidLayerRefresh[] = [];
  const refresh = createTerrainDetailRefresh({
    pyramid: PYRAMID,
    minLevel: 13,
    refresh: (request) => {
      refreshes.push(request);
    },
    setTimeout: (run, ms) => {
      const timer = { at: clock + ms, run, cancelled: false };
      timers.push(timer);
      return timer;
    },
    clearTimeout: (timer) => {
      (timer as { cancelled: boolean }).cancelled = true;
    },
    now: () => clock,
    ...options,
  });
  const advance = (ms: number): void => {
    clock += ms;
    for (const timer of [...timers].sort((a, b) => a.at - b.at)) {
      if (timer.at > clock || timer.cancelled) continue;
      timers.splice(timers.indexOf(timer), 1);
      timer.run();
    }
  };
  return { refresh, refreshes, advance };
}

describe('createTerrainDetailRefresh', () => {
  it('builds again, from minLevel on, the tile at minLevel over the missed detail tiles', () => {
    const { refresh, refreshes, advance } = harness();
    // Four detail tiles under one level-13 tile (13/5/10), and one under its neighbour.
    for (const [x, z] of [
      [20, 40],
      [21, 40],
      [23, 43],
    ])
      refresh.missed({ level: 15, x, z });
    refresh.missed({ level: 14, x: 11, z: 21 });
    refresh.missed({ level: 15, x: 24, z: 40 });
    expect(refresh.pending()).toBe(2);
    advance(3999);
    expect(refreshes).toEqual([]);
    advance(1);
    expect(refreshes).toEqual([
      { bounds: [-100 + 5 * 8, 50 + 10 * 8, -100 + 6 * 8, 50 + 11 * 8], minLevel: 13 },
      { bounds: [-100 + 6 * 8, 50 + 10 * 8, -100 + 7 * 8, 50 + 11 * 8], minLevel: 13 },
    ]);
    expect(refresh.pending()).toBe(0);
  });

  it('waits twice as long each time a group misses again, up to the longest wait', () => {
    const { refresh, refreshes, advance } = harness({ delayMs: 1000, maxDelayMs: 3000 });
    const waits: number[] = [];
    let waited = 0;
    for (let round = 0; round < 4; round++) {
      refresh.missed({ level: 15, x: 0, z: 0 });
      // Misses while one is waiting add nothing.
      refresh.missed({ level: 15, x: 1, z: 1 });
      const before = refreshes.length;
      while (refreshes.length === before) {
        advance(100);
        waited += 100;
      }
      waits.push(waited);
      waited = 0;
    }
    expect(waits).toEqual([1000, 2000, 3000, 3000]);
  });

  it('starts from the first wait when a group was quiet longer than the longest wait', () => {
    const { refresh, refreshes, advance } = harness({ delayMs: 1000, maxDelayMs: 3000 });
    refresh.missed({ level: 15, x: 0, z: 0 });
    advance(1000);
    refresh.missed({ level: 15, x: 0, z: 0 });
    advance(2000);
    expect(refreshes).toHaveLength(2);
    // The second rebuild read its detail: nothing missed for a long while.
    advance(3001);
    refresh.missed({ level: 15, x: 0, z: 0 });
    advance(1000);
    expect(refreshes).toHaveLength(3);
  });

  it('asks for nothing once disposed', () => {
    const { refresh, refreshes, advance } = harness();
    refresh.missed({ level: 15, x: 0, z: 0 });
    refresh.dispose();
    refresh.missed({ level: 15, x: 9, z: 9 });
    advance(10_000);
    expect(refreshes).toEqual([]);
    expect(refresh.pending()).toBe(0);
  });

  it('refuses a bad level or delays', () => {
    const base = { pyramid: PYRAMID, refresh: () => undefined };
    expect(() => createTerrainDetailRefresh({ ...base, minLevel: -1 })).toThrow(/minLevel/);
    expect(() => createTerrainDetailRefresh({ ...base, minLevel: 13, delayMs: 0 })).toThrow(
      /delays/,
    );
    expect(() =>
      createTerrainDetailRefresh({ ...base, minLevel: 13, delayMs: 10, maxDelayMs: 5 }),
    ).toThrow(/delays/);
  });
});
