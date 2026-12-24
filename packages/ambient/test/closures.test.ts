import { Transform, World } from '@bendyline/molen-kernel/world';
import { describe, expect, it } from 'vitest';
import { AmbientAgent, type AmbientHandle, installAmbient } from '../src/kernel';
import { gridDocument } from './helpers';

/** The middle east-west street of a 4 × 4 grid of 90 m blocks, out to its last junctions. */
const STREET = {
  points: [
    [-90, 0],
    [90, 0],
  ] as [number, number][],
  width: 14,
};

function city(seed: string): { world: World; ambient: AmbientHandle } {
  const world = new World({ tickRate: 30, seed });
  const ambient = installAmbient(world, {
    classes: ['car', 'pedestrian'],
    policy: {
      spawnBudget: 8,
      car: { near: 0, far: 400, keep: 800, perLaneKm: 30, max: 50 },
      pedestrian: { near: 0, far: 400, keep: 800, perLaneKm: 30, max: 40 },
    },
  });
  ambient.addDocument({ ...gridDocument(4, 90), sidewalks: true });
  ambient.setObserver({ pos: [0, 0, 0] });
  return { world, ambient };
}

function run(world: World, ticks: number, each?: () => void): void {
  for (let i = 0; i < ticks; i++) {
    world.step();
    each?.();
  }
}

/** Middles of agents of a kind on the closed strip. */
function onStrip(world: World, kind: 'car' | 'pedestrian', half = STREET.width / 2): string[] {
  const found: string[] = [];
  for (const [id, a, t] of world.query(AmbientAgent, Transform))
    if (a.kind === kind && Math.abs(t.pos[0]) <= 90 && Math.abs(t.pos[2]) <= half) found.push(id);
  return found;
}

describe('ground closed to traffic', () => {
  it('is cleared at once and kept clear, while the streets around it go on', () => {
    const { world, ambient } = city('closed');
    run(world, 900);
    expect(onStrip(world, 'car').length).toBeGreaterThan(0);
    ambient.setClosures([STREET]);
    let moved = 0;
    run(world, 1, () => expect(onStrip(world, 'car')).toEqual([]));
    run(world, 2700, () => {
      expect(onStrip(world, 'car')).toEqual([]);
      for (const [, a] of world.query(AmbientAgent)) if (a.kind === 'car' && a.speed > 3) moved++;
    });
    // Drivers turn off before it, so traffic still flows.
    expect(moved / 2700).toBeGreaterThan(3);
    const cars = [...world.query(AmbientAgent)].filter(([, a]) => a.kind === 'car').length;
    expect(cars).toBeGreaterThan(10);
  });

  it('holds pedestrians at the curb', () => {
    const { world, ambient } = city('curb');
    run(world, 600);
    ambient.setClosures([STREET]);
    // A walker's own point: their footway runs along the street's edge, outside the strip.
    run(world, 1500, () => expect(onStrip(world, 'pedestrian', 6.5)).toEqual([]));
    const walkers = [...world.query(AmbientAgent)].filter(([, a]) => a.kind === 'pedestrian');
    expect(walkers.length).toBeGreaterThan(5);
  });

  it('fills again once it opens', () => {
    const { world, ambient } = city('open');
    ambient.setClosures([STREET]);
    run(world, 900);
    expect(onStrip(world, 'car')).toEqual([]);
    ambient.setClosures([]);
    let seen = 0;
    run(world, 1500, () => {
      seen = Math.max(seen, onStrip(world, 'car').length);
    });
    expect(seen).toBeGreaterThan(0);
  });

  it('may hold only cars', () => {
    const { world, ambient } = city('cars');
    ambient.setClosures([{ ...STREET, kinds: ['car'] }]);
    let crossed = 0;
    run(world, 2400, () => {
      expect(onStrip(world, 'car')).toEqual([]);
      crossed = Math.max(crossed, onStrip(world, 'pedestrian', 4).length);
    });
    expect(crossed).toBeGreaterThan(0);
  });

  it('leaves a bridge over it open, and closes one that carries it', () => {
    const across = (closure: [number, number][]): number => {
      const world = new World({ tickRate: 30, seed: 'bridge' });
      const ambient = installAmbient(world, {
        policy: {
          spawnBudget: 8,
          car: { near: 0, far: 400, keep: 800, perLaneKm: 30, max: 20 },
        },
      });
      ambient.addDocument({
        format: 'molen/transport-network@1',
        ways: [
          {
            id: 'over',
            class: 'road',
            subclass: 'primary',
            bridge: true,
            layer: 1,
            points: [
              [0, -200],
              [0, 200],
            ],
          },
        ],
      });
      ambient.setObserver({ pos: [0, 0, 0] });
      ambient.setClosures([{ points: closure, width: 20 }]);
      let most = 0;
      run(world, 900, () => {
        let on = 0;
        for (const [, , t] of world.query(AmbientAgent, Transform))
          if (Math.abs(t.pos[2]) < 8) on++;
        most = Math.max(most, on);
      });
      return most;
    };
    expect(
      across([
        [-100, 0],
        [100, 0],
      ]),
    ).toBeGreaterThan(0);
    expect(
      across([
        [0, -60],
        [0, 60],
      ]),
    ).toBe(0);
  });
});
