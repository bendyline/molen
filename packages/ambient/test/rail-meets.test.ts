import { Transform, World } from '@bendyline/molen-kernel/world';
import { describe, expect, it } from 'vitest';
import { AmbientAgent, type AmbientSolid, installAmbient } from '../src/kernel';

/**
 * A single track east to west from -1200 to 1200, mapped as ways end to end: long ones a train can
 * start on, and between them two shorter than a train is, as streamed tiles and switches cut it.
 */
function line() {
  const ends = [-1200];
  for (let x = -1200; x < 1200; x += 300) ends.push(x + 220, x + 260, x + 300);
  return {
    format: 'molen/transport-network@1' as const,
    ways: ends.slice(1).map((x, i) => ({
      id: `w${i}`,
      class: 'rail' as const,
      subclass: 'rail',
      points: [
        [ends[i], 0],
        [x, 0],
      ] as [number, number][],
    })),
  };
}

function railway(seed: string, trains: number) {
  const world = new World({ tickRate: 20, seed });
  const ambient = installAmbient(world, {
    classes: ['train'],
    policy: {
      train: { near: 0, far: 3000, keep: 5000, perLaneKm: 5, max: trains },
    },
    types: { train: [{ id: 'car', length: 20, width: 3, cars: 6 }] },
  });
  ambient.addDocument(line());
  ambient.setObserver({ pos: [0, 0, 0] });
  return { world, ambient };
}

const units = (world: World) =>
  [...world.query(AmbientAgent, Transform)].map(([id, a, t]) => ({
    train: a.consist ?? id,
    lead: a.consist === undefined,
    a,
    x: t.pos[0],
    z: t.pos[2],
  }));

describe('ambient trains on one track', () => {
  it('never run through one another, and do not stand nose to nose for good', () => {
    let met = 0;
    for (const seed of ['a', 'b', 'c']) {
      const { world } = railway(seed, 3);
      let longest = 0;
      const standing = new Map<string, number>();
      for (let t = 0; t < 20 * 420; t++) {
        world.step();
        if (t % 5) continue;
        const all = units(world);
        for (const [i, a] of all.entries()) {
          if (a.lead) {
            const still = a.a.speed < 0.1 ? (standing.get(a.train) ?? 0) + 5 : 0;
            standing.set(a.train, still);
            longest = Math.max(longest, still);
          }
          for (const b of all.slice(i + 1)) {
            if (a.train === b.train) continue;
            const apart = Math.hypot(a.x - b.x, a.z - b.z);
            if (apart < 60) met++;
            expect(apart).toBeGreaterThan(19.9);
          }
        }
      }
      expect(longest).toBeLessThan(20 * 150);
    }
    // The trains did get in each other's way.
    expect(met).toBeGreaterThan(0);
  });

  it('stop short of a host rail car on the line, then back out', () => {
    const { world, ambient } = railway('host', 1);
    const lead = () => units(world).find((unit) => unit.lead);
    // Once it is under way in the middle of the line, a car standing up the way it runs.
    let before = 0;
    let start = 0;
    do {
      before = start;
      world.step();
      start = lead()?.x ?? 0;
    } while (world.tick < 20 * 300 && (Math.abs(start) > 300 || (lead()?.a.speed ?? 0) < 12));
    const way = Math.sign(start - before);
    const x = start + way * 500;
    const circles = (rail: boolean): AmbientSolid[] =>
      [-6, -3, 0, 3, 6].map((d) => ({
        x: x + d,
        z: 0,
        y: 0,
        radius: 1.5,
        ...(rail ? { rail } : {}),
      }));
    ambient.setSolids(circles(true));
    let nearest = Number.POSITIVE_INFINITY;
    let backed = false;
    let stood = false;
    for (let t = 0; t < 20 * 200; t++) {
      world.step();
      for (const unit of units(world)) nearest = Math.min(nearest, Math.abs(unit.x - x));
      const now = lead();
      if (now && now.a.speed < 0.05 && Math.abs(now.x - x) < 60) stood = true;
      if (stood && now && now.a.speed > 2) backed = true;
    }
    expect(stood).toBe(true);
    expect(backed).toBe(true);
    // Its nose (10 m ahead of its middle) never reached the car's end.
    expect(nearest).toBeGreaterThan(17.5);
  });
});
