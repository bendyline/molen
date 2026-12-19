import type { TerrainPyramidBudget } from '@bendyline/molen-terrain/client';
import { describe, expect, it } from 'vitest';
import {
  createEarthRestDetail,
  EARTH_REST_STEPS,
  type EarthRestSample,
  earthRestBudget,
} from '../src/client/rest-detail';

const MIB = 1024 * 1024;

/** A view sampled every 250 ms, orbiting at rest over 21 of 64 MiB unless told otherwise. */
function rig() {
  const rest = createEarthRestDetail();
  let nowMs = 10_000;
  const state: Omit<EarthRestSample, 'nowMs'> = {
    orbiting: true,
    movedAtMs: 0,
    loading: false,
    displayedBytes: 21 * MIB,
    budgetBytes: 64 * MIB,
    target: [0, 0],
    range: 1_800,
  };
  return {
    rest,
    state,
    now: () => nowMs,
    run(ms: number): number {
      for (let elapsed = 0; elapsed < ms; elapsed += 250) {
        nowMs += 250;
        rest.sample({ ...state, nowMs });
      }
      return rest.step;
    },
  };
}

describe('detail for a view at rest with memory to spare', () => {
  it('goes up a step at a time, each once the last has loaded', () => {
    const { rest, state, run } = rig();
    expect(run(500)).toBe(0);
    expect(run(500)).toBe(1);
    // The step's tiles are on their way: no second step on top of them.
    state.loading = true;
    expect(run(5_000)).toBe(1);
    state.loading = false;
    state.displayedBytes = 32 * MIB;
    expect(run(1_000)).toBe(2);
    expect(run(10_000)).toBe(EARTH_REST_STEPS);
    expect(rest.step).toBe(2);
  });

  it('waits for a camera that moves, and keeps what it has meanwhile', () => {
    const { state, run, now } = rig();
    run(1_000);
    for (let i = 0; i < 20; i++) {
      state.movedAtMs = now();
      expect(run(250)).toBe(1);
    }
    expect(run(1_500)).toBe(2);
  });

  it('leaves a dense city as it was', () => {
    const { state, run } = rig();
    state.displayedBytes = 41 * MIB;
    expect(run(20_000)).toBe(0);
  });

  it('gives a step up past the budget, and does not try it again in the same place', () => {
    const { state, run } = rig();
    expect(run(1_000)).toBe(1);
    state.displayedBytes = 70 * MIB;
    // Moving or loading does not excuse it.
    state.loading = true;
    expect(run(250)).toBe(0);
    state.loading = false;
    state.displayedBytes = 21 * MIB;
    expect(run(20_000)).toBe(0);
    state.target = [5_000, 0];
    expect(run(20_000)).toBe(0);
    state.target = [6_000, 0];
    expect(run(1_000)).toBe(1);
  });

  it('is gone the moment the view leaves orbit, and starts over with a new world', () => {
    const { rest, state, run } = rig();
    run(5_000);
    expect(rest.step).toBe(2);
    state.orbiting = false;
    expect(run(250)).toBe(0);
    expect(run(20_000)).toBe(0);
    state.orbiting = true;
    run(5_000);
    rest.reset();
    expect(rest.step).toBe(0);
  });

  it('asks for more tiles and a finer error, and for nothing else', () => {
    const budget: TerrainPyramidBudget = {
      maxScreenSpaceError: 10,
      viewDistance: 12_000,
      maxSelectedTiles: 16,
      maxConcurrentLoads: 4,
      maxConcurrentLayerLoads: 6,
      maxResidentTiles: 64,
      maxSurfaceTileResolution: 17,
      maxResidentBytes: 64 * MIB,
    };
    expect(earthRestBudget(budget, 0)).toBe(budget);
    expect(earthRestBudget(budget, 1)).toEqual({
      ...budget,
      maxSelectedTiles: 20,
      maxScreenSpaceError: 7,
    });
    expect(earthRestBudget(budget, EARTH_REST_STEPS).maxSelectedTiles).toBe(24);
    // Never less than a budget already has.
    expect(
      earthRestBudget({ ...budget, maxSelectedTiles: 40, maxScreenSpaceError: 5 }, 1),
    ).toMatchObject({ maxSelectedTiles: 40, maxScreenSpaceError: 5 });
  });
});
