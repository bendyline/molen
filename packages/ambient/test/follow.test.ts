import { describe, expect, it } from 'vitest';
import { LaneFollower, type LaneFollowerStep, TransportNetwork } from '../src/kernel';
import { gridDocument } from './helpers';

/** A town of 80 m blocks whose streets have footways. */
function town(): TransportNetwork {
  const net = new TransportNetwork();
  net.addDocument({ ...gridDocument(3, 80), sidewalks: true });
  return net;
}

/** Walk a body the way the follower says, at `speed`, and report where it went. */
function walk(
  follower: LaneFollower,
  start: [number, number],
  seconds: number,
  {
    speed = 1.5,
    hold,
    onStep,
  }: {
    speed?: number;
    /** True to keep the body where it is this step: something stands in its way. */
    hold?: (t: number, step: LaneFollowerStep) => boolean;
    onStep?: (t: number, step: LaneFollowerStep) => void;
  } = {},
): { x: number; z: number; distance: number; steps: number; lanes: Set<string>; farthest: number } {
  const dt = 1 / 30;
  let [x, z] = start;
  let distance = 0;
  let steps = 0;
  let farthest = 0;
  const lanes = new Set<string>();
  const net = (follower as unknown as { network: TransportNetwork }).network;
  for (let t = 0; t < seconds; t += dt) {
    const step = follower.step(x, z, dt, [1, 0]);
    if (step === undefined) continue;
    steps++;
    lanes.add(step.lane);
    expect(Math.hypot(step.dx, step.dz)).toBeCloseTo(1, 6);
    onStep?.(t, step);
    if (hold?.(t, step)) continue;
    x += step.dx * speed * dt;
    z += step.dz * speed * dt;
    distance += speed * dt;
    // How far the body strays from any footway.
    const near = net.laneAt(x, z, { class: 'walk', radius: 60 });
    farthest = Math.max(farthest, near?.distance ?? 60);
  }
  return { x, z, distance, steps, lanes, farthest };
}

describe('LaneFollower', () => {
  it('walks footways without stopping, around corners and across streets', () => {
    const net = town();
    const run = walk(new LaneFollower(net), [-100, -35], 400);
    // Ten minutes' worth of blocks: it never stood still and never left the footways. The
    // widest stray is a street crossed corner to corner.
    expect(run.steps).toBe(Math.round(400 * 30));
    expect(run.distance).toBeGreaterThan(590);
    expect(run.lanes.size).toBeGreaterThan(6);
    expect(run.farthest).toBeLessThan(12);
  });

  it('keeps to the curb lane of a carriageway when asked, on either driving side', () => {
    // A straight road of four lanes, two each way, and a body just off its middle heading east.
    const road = (drivingSide?: 'left') => {
      const net = new TransportNetwork();
      net.addDocument({
        format: 'molen/transport-network@1',
        ...(drivingSide ? { drivingSide } : {}),
        ways: [
          {
            id: 'main',
            class: 'road',
            subclass: 'primary',
            lanes: 4,
            points: [
              [-300, 0],
              [300, 0],
            ],
          },
        ],
      });
      return net;
    };
    for (const side of ['right', 'left'] as const) {
      const net = road(side === 'left' ? 'left' : undefined);
      const lane = (follower: LaneFollower) => {
        const step = follower.step(-200, side === 'right' ? 1 : -1, 1 / 30, [1, 0]);
        return net.lane(step?.lane ?? '');
      };
      const nearest = lane(new LaneFollower(net, { class: 'road' }));
      const curb = lane(new LaneFollower(net, { class: 'road', lanes: 'curb' }));
      expect(nearest?.dir).toBe(curb?.dir);
      // Offsets are to the right of travel: the curb lane is the farthest right where traffic
      // keeps right, the farthest left where it keeps left.
      const sign = side === 'right' ? 1 : -1;
      expect((curb?.offset ?? 0) * sign).toBeGreaterThan((nearest?.offset ?? 0) * sign + 2);
      // The step says which way its lane runs at the aim.
      const step = new LaneFollower(net, { class: 'road', lanes: 'curb' }).step(
        -200,
        0,
        1 / 30,
        [1, 0],
      );
      expect(step?.tx).toBeCloseTo(1, 3);
      expect(step?.tz).toBeCloseTo(0, 3);
    }
  });

  it('starts along the nearest footway the way the body faces', () => {
    const net = town();
    const east = new LaneFollower(net).step(-100, -36, 0, [1, 0]);
    const west = new LaneFollower(net).step(-100, -36, 0, [-1, 0]);
    expect(east?.dx).toBeGreaterThan(0.5);
    expect(west?.dx).toBeLessThan(-0.5);
    expect(east?.lane).not.toBe(west?.lane);
  });

  it('walks the same route from the same seed, and another from another', () => {
    const net = town();
    const a = walk(new LaneFollower(net, { seed: 7 }), [-100, -35], 300);
    const b = walk(new LaneFollower(net, { seed: 7 }), [-100, -35], 300);
    const c = walk(new LaneFollower(net, { seed: 8 }), [-100, -35], 300);
    expect([a.x, a.z]).toEqual([b.x, b.z]);
    expect(Math.hypot(a.x - c.x, a.z - c.z)).toBeGreaterThan(5);
  });

  it('keeps to a block when it prefers one turn', () => {
    const net = town();
    const run = walk(new LaneFollower(net, { prefer: 'right' }), [-30, -35], 600);
    // Right turns only: four footways around one block, again and again.
    expect(run.distance).toBeGreaterThan(850);
    expect(Math.abs(run.x)).toBeLessThan(130);
    expect(Math.abs(run.z)).toBeLessThan(130);
    expect(run.lanes.size).toBeLessThanOrEqual(8);
  });

  it('reports a held body as blocked, tries a way round, and then turns it around', () => {
    const net = town();
    const follower = new LaneFollower(net);
    const first = follower.step(-100, -36, 1 / 30, [1, 0]);
    expect(first?.blocked).toBe(false);
    expect(first?.around).toBe(false);
    let blockedAt: number | undefined;
    let turnedAt: number | undefined;
    const sides: number[] = [];
    for (let t = 0; t < 7; t += 1 / 30) {
      const step = follower.step(-100, -36, 1 / 30, [1, 0]);
      if (step === undefined) continue;
      if (step.blocked && blockedAt === undefined) blockedAt = t;
      if (!step.around && step.dx < -0.5 && turnedAt === undefined) turnedAt = t;
      // Heading east, the right of the route is +Z.
      if (step.around && turnedAt === undefined) sides.push(Math.sign(step.dz));
      if (step.around) expect(Math.hypot(step.dx, step.dz)).toBeCloseTo(1, 3);
    }
    expect(blockedAt).toBeGreaterThan(1);
    expect(blockedAt).toBeLessThan(1.5);
    // Round to the right, then for longer to the left, both still pressing on.
    const right = sides.filter((side) => side > 0).length;
    const left = sides.filter((side) => side < 0).length;
    expect(sides[0]).toBe(1);
    expect(sides.at(-1)).toBe(-1);
    expect(right).toBeGreaterThan(30);
    expect(left).toBeGreaterThan(right * 1.5);
    expect(turnedAt).toBeGreaterThan(4.5);
    expect(turnedAt).toBeLessThan(5.5);
  });

  it('does not take sliding along a wall across its way for headway', () => {
    const net = town();
    const follower = new LaneFollower(net);
    // The body moves, but only sideways: along a wall that stands across the footway.
    let z = -36;
    let turnedAt: number | undefined;
    for (let t = 0; t < 7 && turnedAt === undefined; t += 1 / 30) {
      const step = follower.step(-100, z, 1 / 30, [1, 0]);
      if (step === undefined) continue;
      if (!step.around && step.dx < -0.5) turnedAt = t;
      z += step.dz * 1.5 * (1 / 30);
    }
    expect(turnedAt).toBeGreaterThan(4.5);
    expect(turnedAt).toBeLessThan(5.5);
  });

  it('gets past what stands on the footway by going round it', () => {
    const net = town();
    const follower = new LaneFollower(net, { prefer: 'straight' });
    const dt = 1 / 30;
    let [x, z] = [-100, -36];
    // A hoarding square across the footway 12 m along, 2.4 m wide: a body walking the line
    // meets it flat on and cannot slide off it.
    const line = follower.step(x, z, 0, [1, 0])?.z ?? Number.NaN;
    const hoarding = { x: -88, depth: 0.5, half: 1.2 };
    let around = 0;
    for (let t = 0; t < 30; t += dt) {
      const step = follower.step(x, z, dt, [1, 0]);
      if (step === undefined) continue;
      if (step.around) around++;
      const nx = x + step.dx * 1.5 * dt;
      const nz = z + step.dz * 1.5 * dt;
      const inside = (px: number, pz: number): boolean =>
        px > hoarding.x && px < hoarding.x + hoarding.depth && Math.abs(pz - line) < hoarding.half;
      // A walker's collision: the step that would enter it is taken along its face instead.
      if (!inside(nx, nz)) [x, z] = [nx, nz];
      else if (!inside(x, nz)) z = nz;
      else if (!inside(nx, z)) x = nx;
    }
    expect(around).toBeGreaterThan(0);
    // Well past it, and back on the footway.
    expect(x).toBeGreaterThan(-75);
    expect(Math.abs(z - line)).toBeLessThan(1);
  });

  it('takes another way where the way on turned it back before', () => {
    const net = town();
    const follower = new LaneFollower(net, { prefer: 'straight' });
    // A wall across the third footway of the route: the body is held on that lane every time.
    const route: string[] = [];
    let walled: string | undefined;
    let entered = 0;
    let last: string | undefined;
    const run = walk(follower, [-100, -35], 900, {
      onStep: (_t, step) => {
        if (step.lane !== last) {
          route.push(step.lane);
          if (walled === undefined && route.length === 3) walled = step.lane;
          if (step.lane === walled) entered++;
          last = step.lane;
        }
      },
      hold: (_t, step) => step.lane === walled && step.s > 4,
    });
    expect(walled).toBeDefined();
    // Turned back on it once, and it found other ways from then on instead of trying it again.
    expect(entered).toBe(1);
    expect(run.distance).toBeGreaterThan(1200);
    expect(new Set(route).size).toBeGreaterThan(6);
  });

  it('answers nothing where no footway is in reach, and picks one up when it is', () => {
    const net = town();
    const follower = new LaneFollower(net, { reach: 40 });
    expect(follower.step(900, 900, 1 / 30)).toBeUndefined();
    expect(follower.step(-100, -30, 1 / 30)).toBeDefined();
  });

  it('starts again when its lane leaves the network', () => {
    const net = town();
    const follower = new LaneFollower(net);
    expect(follower.step(-100, -36, 1 / 30, [1, 0])).toBeDefined();
    net.clear();
    expect(follower.step(-100, -36, 1 / 30, [1, 0])).toBeUndefined();
    net.addDocument({ ...gridDocument(3, 80), sidewalks: true });
    expect(follower.step(-100, -36, 1 / 30, [1, 0])).toBeDefined();
  });
});
