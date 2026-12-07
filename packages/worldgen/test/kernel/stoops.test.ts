import { describe, expect, it } from 'vitest';
import { MeshBufferBuilder } from '../../src/kernel/mesh-buffers';
import {
  buildStoopBlocks,
  buildStoopRamp,
  doorSpot,
  type GroundAt,
  planStoop,
  STOOP_RISER,
  type Stoop,
  type StoopWall,
} from '../../src/kernel/stoops';

/** A 30 m wall along +X at z = 0; the building is on +Z, so out of it is -Z. */
const WALL: StoopWall = {
  edge: 0,
  a: [0, 0],
  along: [1, 0],
  out: [0, -1],
  length: 30,
  margin: 0.3,
};
const SURFACE = {
  slot: 'foundation' as const,
  ref: 'palette:#ffffff',
  color: [0.6, 0.6, 0.6] as const,
};

function positions(builder: MeshBufferBuilder): number[][] {
  const buffers = builder.finalize();
  const out: number[][] = [];
  for (let i = 0; i < buffers.positions.length; i += 3)
    out.push([...buffers.positions.subarray(i, i + 3)]);
  return out;
}

/** The ground the last riser of a stoop comes down to, where its smooth slope ends. */
function footGround(stoop: Stoop, ground: GroundAt): number {
  const u = stoop.risers * stoop.tread,
    w = stoop.width / 2;
  return ground(
    stoop.origin[0] + stoop.run[0] * u + stoop.across[0] * w,
    stoop.origin[1] + stoop.run[1] * u + stoop.across[1] * w,
  );
}

function expectSound(stoop: Stoop, ground: GroundAt): void {
  expect(stoop.riser).toBeLessThanOrEqual(STOOP_RISER + 1e-9);
  expect(stoop.riser).toBeGreaterThan(0.1);
  // The last riser comes down to the ground where the flight ends, within a centimeter or two.
  expect(stoop.top - stoop.risers * stoop.riser).toBeCloseTo(footGround(stoop, ground), 1);
  // Nothing of it stands inside the building.
  const builder = new MeshBufferBuilder();
  buildStoopBlocks(stoop, { ...SURFACE, color: [0.6, 0.6, 0.6] }, builder);
  for (const [x, y, z] of positions(builder)) {
    expect(z as number).toBeLessThanOrEqual(1e-5);
    expect(x as number).toBeGreaterThanOrEqual(-1e-5);
    expect(x as number).toBeLessThanOrEqual(WALL.length + 1e-5);
    expect(y as number).toBeGreaterThanOrEqual(stoop.bottom - 1e-5);
    expect(y as number).toBeLessThanOrEqual(stoop.top + 1e-5);
  }
}

describe('stoops', () => {
  it('needs none where the ground meets the threshold or stands above it', () => {
    expect(planStoop(WALL, 14, 16, 0.04, () => 0)).toBeUndefined();
    expect(planStoop(WALL, 14, 16, 0, () => 0.5)).toBeUndefined();
  });

  it('runs a few steps straight out from the door', () => {
    const ground: GroundAt = () => 0;
    const stoop = planStoop(WALL, 14, 16, 0.7, ground) as Stoop;
    expect(stoop.against).toBe('back');
    expect(stoop.risers).toBe(4);
    expect(stoop.landing + (stoop.risers - 1) * stoop.tread).toBeLessThanOrEqual(2.2);
    // The landing is wider than the doorway and covers it.
    expect(stoop.start).toBeLessThan(14);
    expect(stoop.end).toBeGreaterThan(16);
    expectSound(stoop, ground);
  });

  it('turns a long flight to run along the wall, and settles it where the ground rises', () => {
    const flat: GroundAt = () => 0;
    const along = planStoop(WALL, 14, 16, 2.4, flat) as Stoop;
    expect(along.against).toBe('side');
    expect(along.width).toBeLessThanOrEqual(1.2);
    expectSound(along, flat);
    // Ground rising toward +X along the wall shortens a flight that runs that way.
    const rising: GroundAt = (x) => 0.1 * x - 1.5;
    const uphill = planStoop(WALL, 14, 16, 2.4, rising) as Stoop;
    expect(uphill.against).toBe('side');
    expect(uphill.run[0]).toBe(1);
    expect(uphill.risers).toBeLessThan(along.risers);
    expectSound(uphill, rising);
  });

  it('runs straight out when the wall is too short to run along', () => {
    const short: StoopWall = { ...WALL, length: 4 };
    const stoop = planStoop(short, 1.5, 2.5, 2.4, () => 0) as Stoop;
    expect(stoop.against).toBe('back');
  });

  it('stands its smooth slope just above every step, ending at the ground', () => {
    const ground: GroundAt = () => 0;
    for (const top of [0.7, 2.4]) {
      const stoop = planStoop(WALL, 14, 16, top, ground) as Stoop;
      const ramp = new MeshBufferBuilder();
      buildStoopRamp(stoop, ramp);
      const ys = positions(ramp).map((p) => p[1] as number);
      expect(Math.max(...ys)).toBeCloseTo(stoop.top + 0.015, 6);
      const foot = stoop.top + 0.015 - stoop.risers * stoop.riser;
      expect(ys.some((y) => Math.abs(y - foot) < 1e-5)).toBe(true);
      expect(foot).toBeGreaterThanOrEqual(-0.03);
      // Every corner of the visible steps lies under the slope a walker stands on.
      const blocks = new MeshBufferBuilder();
      buildStoopBlocks(stoop, { ...SURFACE, color: [0.6, 0.6, 0.6] }, blocks);
      const slope = stoop.riser / stoop.tread;
      for (const [x, y, z] of positions(blocks)) {
        const u =
          ((x as number) - stoop.origin[0]) * stoop.run[0] +
          ((z as number) - stoop.origin[1]) * stoop.run[1];
        const surface = stoop.top + 0.015 - Math.max(0, u) * slope;
        expect(y as number).toBeLessThan(surface);
      }
    }
  });

  it('moves a door uphill along its wall until a few steps reach it, and only then', () => {
    // A frontage climbing 15% toward +X; the floor is level with its high end.
    const steep: GroundAt = (x) => 0.15 * x;
    const top = 4.5;
    const shop = doorSpot(WALL, 2.2, 15, top, steep, 1);
    expect(shop.center).toBeGreaterThan(22);
    expect(shop.rise).toBeLessThan(1);
    // A path leads to a house's door: it stays where it was wanted.
    expect(doorSpot(WALL, 1.1, 15, top, steep, 20).center).toBe(15);
    // On level ground nothing moves, at no cost.
    expect(doorSpot(WALL, 2.2, 15, 0, () => 0, 1)).toEqual({ center: 15, cost: 0, rise: 0 });
    // A gentle slope is left to the steps.
    expect(doorSpot(WALL, 2.2, 15, 1.2, (x) => 0.02 * x, 1).center).toBe(15);
  });
});
