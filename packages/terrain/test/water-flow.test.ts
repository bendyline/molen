/** Flowing water's surface: down its course, no higher than its banks, level with what it meets. */
import { describe, expect, it } from 'vitest';
import {
  TERRAIN_SEA_MARGIN,
  type TerrainWaterFlow,
  type TerrainWaterFlowInput,
  terrainWaterFlows,
} from '../src/water-flow';

const STEP = 20;
const SIDE = 241;
const LENGTH = STEP * (SIDE - 1);
/** A river 120 m wide down the middle of the tile, north to south. */
const inRiver = (x: number): boolean => Math.abs(x - LENGTH / 2) < 60;

/** The flow of that river over `ground`, beside other water where `beside` says (1 + its index). */
function river(
  ground: (x: number, z: number) => number,
  options: {
    seaLevel?: number;
    beside?: (x: number, z: number) => number;
    others?: TerrainWaterFlowInput['others'];
  } = {},
): TerrainWaterFlow {
  const flowing = new Uint16Array(SIDE * SIDE);
  const beside = new Uint16Array(SIDE * SIDE);
  for (let r = 0; r < SIDE; r++)
    for (let c = 0; c < SIDE; c++) {
      const other = options.beside?.(c * STEP, r * STEP) ?? 0;
      beside[r * SIDE + c] = other;
      flowing[r * SIDE + c] = other === 0 && inRiver(c * STEP) ? 1 : 0;
    }
  const steps = terrainWaterFlows({
    grid: { x0: 0, z0: 0, step: STEP, cols: SIDE, rows: SIDE },
    flowing,
    beside,
    others: options.others ?? [],
    waters: [
      {
        outline: Float64Array.from([
          LENGTH / 2 - 60,
          0,
          LENGTH / 2 + 60,
          0,
          LENGTH / 2 + 60,
          LENGTH,
          LENGTH / 2 - 60,
          LENGTH,
        ]),
        width: 120,
      },
    ],
    cell: STEP,
    ground,
    ...(options.seaLevel === undefined ? {} : { seaLevel: options.seaLevel }),
  });
  let step = steps.next();
  while (step.done !== true) step = steps.next();
  return step.value[0] as TerrainWaterFlow;
}

/** A valley falling 1 in 100, its floor 2 m under the banks. */
const valley = (x: number, z: number): number => 100 - z / 100 + (inRiver(x) ? 0 : 2);

describe('the surface of flowing water', () => {
  it('falls along its course and stands within its banks all the way', () => {
    const flow = river(valley);
    for (let z = 200; z <= LENGTH - 200; z += 200) {
      const surface = flow.at(LENGTH / 2, z);
      expect(Math.abs(surface - (100 - z / 100))).toBeLessThan(1);
      // Read flat, it stood 24 m over the banks at the foot of this tile.
      expect(surface).toBeLessThan(valley(0, z) + 1);
    }
  });

  it('comes level with a lake it flows into, and keeps its own slope above it', () => {
    const shore = LENGTH - 800;
    // The lake stands 5 m under the river's own level where they meet.
    const lake = 100 - shore / 100 - 5;
    const flow = river(valley, {
      beside: (_, z) => (z >= shore ? 1 : 0),
      others: [{ surface: lake }],
    });
    expect(flow.at(LENGTH / 2, shore - STEP)).toBeLessThan(lake + 1.2);
    expect(flow.at(LENGTH / 2, shore - 1500)).toBeCloseTo(100 - (shore - 1500) / 100, 0);
    // Without a step anywhere on the way.
    for (let z = shore - 1500; z < shore - STEP; z += STEP)
      expect(Math.abs(flow.at(LENGTH / 2, z + STEP) - flow.at(LENGTH / 2, z))).toBeLessThan(1);
  });

  it('is held under a reservoir by its dam, never drawn up to it', () => {
    const dam = 800;
    const flow = river(valley, {
      beside: (_, z) => (z <= dam ? 1 : 0),
      others: [{ surface: 140 }],
    });
    expect(flow.at(LENGTH / 2, dam + STEP)).toBeLessThan(94);
  });

  it('is the sea at the sea, and not in a basin below it', () => {
    const coast = river((x) => (inRiver(x) ? -3 : 4), { seaLevel: 0 });
    expect(coast.at(LENGTH / 2, LENGTH / 2)).toBeCloseTo(TERRAIN_SEA_MARGIN, 6);
    // A polder's: the fields lie 4 m under the sea, and the water with them.
    const polder = river((x) => (inRiver(x) ? -5 : -4), { seaLevel: 0 });
    expect(polder.at(LENGTH / 2, LENGTH / 2)).toBeLessThan(-3);
    expect(polder.at(LENGTH / 2, LENGTH / 2)).toBeGreaterThan(-7);
  });

  it('stands no lower than the sea it runs into, whatever the land beside it reads', () => {
    // Land made since the survey reads as the sea bed it was built on: Dubai's shore, at -5 m.
    const made = (x: number): number => (inRiver(x) ? -9 : -5);
    const canal = (open: boolean) =>
      river(made, {
        seaLevel: 0,
        beside: (_, z) => (z < 400 ? 1 : 0),
        others: [{ surface: TERRAIN_SEA_MARGIN, ...(open ? { open } : {}) }],
      });
    for (const z of [420, LENGTH / 2, LENGTH - 200])
      expect(canal(true).at(LENGTH / 2, z)).toBeCloseTo(TERRAIN_SEA_MARGIN, 6);
    // Beside water that is not the sea's, it is a basin's.
    expect(canal(false).at(LENGTH / 2, LENGTH - 200)).toBeLessThan(-3);
  });
});
