import { Transform, World } from '@bendyline/molen-kernel/world';
import { sampleTerrainLine } from '@bendyline/molen-terrain/kernel';
import { describe, expect, it } from 'vitest';
import {
  AmbientAgent,
  type AmbientAgentData,
  installAmbient,
  laneSample,
  TransportNetwork,
  type TransportNetworkDocument,
} from '../src/kernel';
import { agentPose, agentSample } from '../src/kernel/agents/pose';

const DEG = 180 / Math.PI;

/** The smaller angle between two headings, in degrees. */
function turn(a: number, b: number): number {
  return Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b))) * DEG;
}

/**
 * A street from the west that bends by `angle` degrees toward +Z at the origin: one way with a
 * vertex there, or (`split`) two ways of different kinds meeting end to end.
 */
function bendNetwork(angle: number, split: boolean): TransportNetwork {
  const t = angle / DEG;
  const end: [number, number] = [120 * Math.cos(t), 120 * Math.sin(t)];
  const net = new TransportNetwork();
  net.addDocument({
    format: 'molen/transport-network@1',
    ways: split
      ? [
          {
            id: 'a',
            class: 'road',
            subclass: 'residential',
            points: [
              [-120, 0],
              [0, 0],
            ],
          },
          { id: 'b', class: 'road', subclass: 'tertiary', points: [[0, 0], end] },
        ]
      : [{ id: 'a', class: 'road', subclass: 'residential', points: [[-120, 0], [0, 0], end] }],
  });
  return net;
}

/** The driving lane near a point that travels along `(dx, dz)`. */
function laneToward(net: TransportNetwork, x: number, z: number, dx: number, dz: number): string {
  for (const edge of net.edgeList())
    for (const id of edge.lanes) {
      const lane = net.lane(id);
      if (lane === undefined || lane.class !== 'road') continue;
      for (let s = 0; s <= lane.length; s += 2) {
        const p = net.sampleLane(id, s);
        if (p === undefined || Math.hypot(p.x - x, p.z - z) > 6) continue;
        if (p.dx * dx + p.dz * dz > 0.5) return id;
      }
    }
  throw new Error(`No lane toward ${dx},${dz} near ${x},${z}`);
}

describe('lanes round the bends of the line they follow', () => {
  it('turns through a bend inside an edge over metres, not at the vertex', () => {
    const net = bendNetwork(20, false);
    const id = laneToward(net, -60, 0, 1, 0);
    const lane = net.lane(id);
    let worst = 0;
    let turning = 0;
    let previous = net.sampleLane(id, 0);
    for (let s = 0.1; s <= (lane?.length ?? 0); s += 0.1) {
      const here = net.sampleLane(id, s);
      if (here === undefined || previous === undefined) throw new Error('lane not sampled');
      const step = turn(Math.atan2(here.dx, here.dz), Math.atan2(previous.dx, previous.dz));
      worst = Math.max(worst, step);
      if (step > 1e-6) turning += 0.1;
      // The lane itself never jumps: 0.1 m of lane is 0.1 m on the ground, to within the bend.
      expect(Math.hypot(here.x - previous.x, here.z - previous.z)).toBeLessThan(0.11);
      previous = here;
    }
    // Observed: 0.22° per 0.1 m, the 20° spread over 9.4 m. Unrounded it is 20° in one step.
    // More than 8 m also shows the bend is not hemmed in by the extra vertices an edge's path
    // carries every 8 m along its straight runs.
    expect(worst).toBeLessThan(0.5);
    expect(turning).toBeGreaterThan(8.5);
    // Away from the bend the lane is the mapped line: straight east, then along the new heading.
    expect(net.sampleLane(id, 20)?.dx).toBeCloseTo(1, 9);
    const far = net.sampleLane(id, (lane?.length ?? 0) - 20);
    expect(Math.atan2(far?.dz ?? 0, far?.dx ?? 1) * DEG).toBeCloseTo(20, 6);
  });

  it('stays close to the mapped corner however sharp the bend', () => {
    for (const angle of [20, 45, 90, 130]) {
      const net = bendNetwork(angle, false);
      for (const edge of net.edgeList())
        for (const id of edge.lanes) {
          const lane = net.lane(id);
          if (lane === undefined || lane.class !== 'road') continue;
          let drift = 0;
          for (let s = 0; s <= lane.length; s += 0.05) {
            const here = net.sampleLane(id, s);
            if (here === undefined) throw new Error('lane not sampled');
            const d = lane.dir === 1 ? s : edge.path.length - s;
            const mapped = sampleTerrainLine(edge.path, d, lane.dir * lane.offset);
            drift = Math.max(drift, Math.hypot(here.x - mapped.x, here.z - mapped.z));
          }
          // The edge's own line may pass 0.4 m inside the corner the pavement is painted with;
          // the lane inside the bend passes a little less, the one outside a little more.
          // Observed: 0.30 to 0.50 m, widest apart at 130°.
          expect(drift).toBeGreaterThan(0.2);
          expect(drift).toBeLessThan(0.6);
        }
    }
  });

  it('joins two edges that meet at a bend with a curve that runs forwards', () => {
    for (const angle of [20, 45, 90]) {
      const net = bendNetwork(angle, true);
      let joins = 0;
      for (const edge of net.edgeList())
        for (const id of edge.lanes) {
          const lane = net.lane(id);
          if (lane === undefined || lane.class !== 'road') continue;
          for (const move of lane.next) {
            if (move.turn !== 'straight') continue;
            joins++;
            const end = net.sampleLane(id, lane.length);
            const start = net.sampleLane(move.to, 0);
            if (end === undefined || start === undefined) throw new Error('lane not sampled');
            const cx = move.p2[0] - move.p0[0];
            const cz = move.p2[2] - move.p0[2];
            // On the inside of the bend the next lane used to start behind this one's end.
            expect(cx * end.dx + cz * end.dz).toBeGreaterThan(0);
            expect(cx * start.dx + cz * start.dz).toBeGreaterThan(0);
            // The curve leaves along the lane it comes from and arrives along the one it joins.
            const leave = Math.hypot(move.p1[0] - move.p0[0], move.p1[2] - move.p0[2]);
            expect(
              ((move.p1[0] - move.p0[0]) * end.dx + (move.p1[2] - move.p0[2]) * end.dz) / leave,
            ).toBeCloseTo(1, 6);
          }
        }
      // One driving lane each way through the bend.
      expect(joins).toBe(2);
    }
  });

  it('bows a dead end turnaround out past the end of the lane', () => {
    const net = new TransportNetwork();
    net.addDocument({
      format: 'molen/transport-network@1',
      ways: [
        {
          id: 'a',
          class: 'road',
          subclass: 'residential',
          points: [
            [-100, 0],
            [0, 0],
          ],
        },
      ],
    });
    const lane = net.lane(laneToward(net, -40, 0, 1, 0));
    const move = lane?.next[0];
    expect(move?.turn).toBe('uturn');
    // The lanes are 3 m apart; the control point lies half that past the road's end at x = 0.
    expect(move?.p0[0]).toBeCloseTo(0, 6);
    expect(move?.p2[0]).toBeCloseTo(0, 6);
    expect(move?.p1[0]).toBeCloseTo(1.5, 6);
    expect(move?.length).toBeGreaterThan(3);
  });
});

describe('connectors run forwards', () => {
  /** Every driving movement with the direction it leaves along and the one it arrives along. */
  function movements(net: TransportNetwork) {
    const out = [];
    for (const edge of net.edgeList())
      for (const id of edge.lanes) {
        const lane = net.lane(id);
        if (lane === undefined || lane.class !== 'road') continue;
        for (const move of lane.next) {
          const end = net.sampleLane(id, lane.length);
          const start = net.sampleLane(move.to, 0);
          if (end === undefined || start === undefined) throw new Error('lane not sampled');
          out.push({ move, end, start });
        }
      }
    return out;
  }

  it('keeps the chord where two lanes nearly in line would make the curve overshoot', () => {
    // A wide road narrows as it crosses a side street and kinks 4° to its right. The narrower
    // lane starts a third of a metre to the left of the wide one's line while heading right, so
    // the two tangents meet 5 m past that start: a curve through there ran on past the lane it
    // was joining and doubled back into it.
    const net = new TransportNetwork();
    const t = 4 / DEG;
    net.addDocument({
      format: 'molen/transport-network@1',
      ways: [
        {
          id: 'wide',
          class: 'road',
          subclass: 'tertiary',
          width: 9,
          lanes: 2,
          points: [
            [-150, 0],
            [0, 0],
          ],
        },
        {
          id: 'narrow',
          class: 'road',
          subclass: 'tertiary',
          width: 6,
          lanes: 2,
          points: [
            [0, 0],
            [150 * Math.cos(t), 150 * Math.sin(t)],
          ],
        },
        {
          id: 'side',
          class: 'road',
          subclass: 'residential',
          points: [
            [0, -100],
            [0, 100],
          ],
        },
      ],
    });
    const all = movements(net);
    expect(all.length).toBeGreaterThan(8);
    for (const { move, end, start } of all) {
      // No connector leaves against the lane it comes from or arrives against the one it joins.
      expect(
        (move.p1[0] - move.p0[0]) * end.dx + (move.p1[2] - move.p0[2]) * end.dz,
      ).toBeGreaterThan(-1e-6);
      expect(
        (move.p2[0] - move.p1[0]) * start.dx + (move.p2[2] - move.p1[2]) * start.dz,
      ).toBeGreaterThan(-1e-6);
    }
    const across = all.find(
      ({ move, end, start }) =>
        move.turn === 'straight' && end.dx > 0.9 && start.dx > 0.9 && end.z > 2,
    );
    if (across === undefined) throw new Error('no eastbound movement across');
    // Straight across: the control point is the chord's midpoint.
    expect(across.move.p1[0]).toBeCloseTo((across.move.p0[0] + across.move.p2[0]) / 2, 6);
    expect(across.move.p1[2]).toBeCloseTo((across.move.p0[2] + across.move.p2[2]) / 2, 6);
  });

  it('bows a turn too sharp for its lanes out past the corner', () => {
    // A four-lane branch leaves a four-lane street at 130°. Turning onto it from the outer lane
    // on that side, the branch's lane starts behind the end of the lane being left (the junction
    // would have to be 11 m across to keep them apart), and the chord between them runs back.
    const net = new TransportNetwork();
    const t = 130 / DEG;
    const wide = { class: 'road', subclass: 'primary', width: 14, lanes: 4 } as const;
    net.addDocument({
      format: 'molen/transport-network@1',
      ways: [
        {
          ...wide,
          id: 'street',
          points: [
            [-150, 0],
            [150, 0],
          ],
        },
        {
          ...wide,
          id: 'branch',
          points: [
            [0, 0],
            [120 * Math.cos(t), 120 * Math.sin(t)],
          ],
        },
      ],
    });
    const folded = movements(net).filter(
      ({ move, end }) =>
        move.turn !== 'uturn' &&
        (move.p2[0] - move.p0[0]) * end.dx + (move.p2[2] - move.p0[2]) * end.dz < -0.5,
    );
    expect(folded.length).toBeGreaterThan(0);
    for (const { move, end, start } of folded) {
      const chord = Math.hypot(move.p2[0] - move.p0[0], move.p2[2] - move.p0[2]);
      // It still leaves forwards and arrives forwards, by way of a loop longer than the chord.
      expect(
        (move.p1[0] - move.p0[0]) * end.dx + (move.p1[2] - move.p0[2]) * end.dz,
      ).toBeGreaterThan(0);
      expect(
        (move.p2[0] - move.p1[0]) * start.dx + (move.p2[2] - move.p1[2]) * start.dz,
      ).toBeGreaterThan(0);
      // Observed: a 2.33 m chord, a 2.86 m loop.
      expect(move.length).toBeGreaterThan(chord * 1.05);
    }
  });
});

describe('a body rides its route on two points', () => {
  const car = (lane: string, s: number, extra: Partial<AmbientAgentData> = {}): AmbientAgentData =>
    ({
      kind: 'car',
      type: 'proxy.sedan',
      lane,
      s,
      speed: 5,
      seed: 7,
      length: 4.6,
      width: 1.8,
      state: 'move',
      since: 0,
      hops: 0,
      spawnedTick: 0,
      ...extra,
    }) as AmbientAgentData;

  it('lies along the chord between its axles where the lane direction jumps', () => {
    const net = new TransportNetwork();
    net.addDocument({
      format: 'molen/transport-network@1',
      ways: [
        {
          id: 'a',
          class: 'road',
          subclass: 'residential',
          points: [
            [-100, 0],
            [0, 0],
          ],
        },
      ],
    });
    const id = laneToward(net, -40, 0, 1, 0);
    const lane = net.lane(id);
    const next = lane?.next[0]?.to;
    if (lane === undefined || next === undefined) throw new Error('no turnaround');
    // On the straight the pose is the lane point and the lane's direction.
    const straight = agentPose(net, car(id, 50, { next }), laneSample());
    const point = agentSample(net, car(id, 50, { next }), laneSample());
    expect(straight?.x).toBeCloseTo(point?.x ?? Number.NaN, 9);
    expect(straight?.z).toBeCloseTo(point?.z ?? Number.NaN, 9);
    expect(straight?.dx).toBeCloseTo(1, 9);
    // Centre at the lane's end: the front axle is already on the turnaround, the rear still on
    // the lane, so the body has begun to turn while the lane point still faces straight on.
    const turning = agentPose(net, car(id, lane.length, { next }), laneSample());
    const raw = agentSample(net, car(id, lane.length, { next }), laneSample());
    expect(raw?.dx).toBeCloseTo(1, 9);
    expect(turning?.dx).toBeGreaterThan(0.5);
    expect(turning?.dx).toBeLessThan(0.99);
    // Toward the other lane, which lies at -Z of this one.
    expect(turning?.dz).toBeLessThan(-0.1);
  });

  it('measures a train car back from its lead', () => {
    const net = new TransportNetwork();
    net.addDocument({
      format: 'molen/transport-network@1',
      ways: [
        {
          id: 'line',
          class: 'rail',
          subclass: 'tram',
          points: [
            [-300, 0],
            [0, 0],
            [200, 200],
          ],
        },
      ],
    });
    const edge = [...net.edgeList()][0];
    const id = edge?.lanes.find((l) => net.lane(l)?.dir === 1);
    if (id === undefined) throw new Error('no track');
    const train = { kind: 'train' as const, length: 27, width: 2.65 };
    // The lead is 20 m past the 45° vertex; the car behind it straddles the vertex.
    const lead = car(id, 320, { ...train, trail: [] });
    const behind = car(id, 0, { ...train, consist: 'lead', carIndex: 1, offset: 20 });
    const pose = agentPose(net, behind, laneSample(), lead);
    if (pose === undefined) throw new Error('no pose');
    // Its trucks are 9.45 m either side of the vertex, one on each leg: the body faces between
    // the two legs' headings and sits inside the corner, wherever the car's own `s` says.
    expect(Math.atan2(pose.dz, pose.dx) * DEG).toBeCloseTo(22.5, 0);
    expect(pose.z).toBeGreaterThan(1);
    expect(Math.hypot(pose.x, pose.z)).toBeLessThan(5);
  });
});

const twisty: TransportNetworkDocument = {
  format: 'molen/transport-network@1',
  ways: [
    // A winding street: bends inside one edge, a dead end at its west end.
    {
      id: 'winding',
      class: 'road',
      subclass: 'residential',
      points: [
        [-300, 0],
        [-220, 0],
        [-160, 25],
        [-100, 25],
        [-60, -10],
        [0, -10],
      ],
    },
    // It carries on as another kind of road (a join at a bend), round a right-angle corner.
    {
      id: 'onward',
      class: 'road',
      subclass: 'tertiary',
      points: [
        [0, -10],
        [70, 40],
        [150, 40],
        [150, 130],
      ],
    },
    // Side streets off junctions, each ending in a dead end.
    {
      id: 'side',
      class: 'road',
      subclass: 'residential',
      points: [
        [70, 40],
        [70, 160],
        [20, 200],
      ],
    },
    {
      id: 'stub',
      class: 'road',
      subclass: 'residential',
      points: [
        [-160, 25],
        [-160, 90],
      ],
    },
  ],
};

describe('traffic on a winding network', () => {
  it('never swings a car round in one tick: bends, joins, junctions or dead ends', () => {
    const world = new World({ tickRate: 60, seed: 'twisty' });
    const ambient = installAmbient(world, {
      policy: { spawnBudget: 10, car: { near: 0, far: 600, keep: 1200, perLaneKm: 40, max: 40 } },
    });
    ambient.addDocument(twisty);
    ambient.setObserver({ pos: [0, 0, 0] });
    const last = new Map<string, { yaw: number; x: number; z: number; lane: string }>();
    let worstTurn = 0;
    let worstSlip = 0;
    let turnarounds = 0;
    let joins = 0;
    let longestTrail = 0;
    for (let tick = 0; tick < 4000; tick++) {
      world.step();
      for (const [id, a, t] of world.query(AmbientAgent, Transform)) {
        // A car remembers the lanes behind it, for its rear axle to ride across a short one.
        if (a.trail !== undefined) {
          expect(a.trail[0]).toBe(a.prev);
          longestTrail = Math.max(longestTrail, a.trail.length);
        }
        const [qx, qy, qz, qw] = t.rot;
        const yaw = Math.atan2(2 * (qx * qz + qw * qy), 1 - 2 * (qx * qx + qy * qy));
        const before = last.get(id);
        if (before !== undefined && t.teleport !== true) {
          worstTurn = Math.max(worstTurn, turn(yaw, before.yaw));
          const moved = Math.hypot(t.pos[0] - before.x, t.pos[2] - before.z);
          worstSlip = Math.max(worstSlip, moved - a.speed / 60);
          if (before.lane !== a.lane) {
            const move = ambient.network.movement(a.prev, a.lane);
            if (move?.turn === 'uturn') turnarounds++;
            else if (move !== undefined && move.junction === undefined) joins++;
          }
        }
        last.set(id, { yaw, x: t.pos[0], z: t.pos[2], lane: a.lane });
      }
    }
    // The run has to have driven what it claims to cover (observed: 36 turnarounds, 27 joins).
    expect(turnarounds).toBeGreaterThan(10);
    expect(joins).toBeGreaterThan(10);
    expect(longestTrail).toBe(3);
    // Observed: 3.6° in a tick at worst (the right-angle corner at 4.6 m/s), and a body that
    // moves no more than 3 cm beyond its speed. A body posed at one point of its lane turned the
    // whole 90° of that corner, and of each half of a turnaround, in a single tick.
    expect(worstTurn).toBeLessThan(8);
    expect(worstSlip).toBeLessThan(0.1);
  });

  it('carries a train round a curve one truck at a time', () => {
    const world = new World({ tickRate: 30, seed: 'rail' });
    const ambient = installAmbient(world, {
      classes: ['train'],
      policy: { train: { near: 0, far: 3000, keep: 5000, perLaneKm: 5, max: 2 } },
      types: { train: [{ id: 'lrv', length: 27, width: 2.65, cars: 3 }] },
    });
    ambient.addDocument({
      format: 'molen/transport-network@1',
      ways: [
        {
          class: 'rail',
          subclass: 'tram',
          points: [
            [-900, 0],
            [-300, 0],
            [-200, 20],
            [-100, 60],
            [0, 120],
            [100, 150],
            [400, 150],
            [500, 250],
            [500, 700],
          ],
        },
      ],
    });
    ambient.setObserver({ pos: [0, 0, 0] });
    const last = new Map<string, number>();
    let worst = 0;
    let cars = 0;
    for (let tick = 0; tick < 30 * 300; tick++) {
      world.step();
      for (const [id, a, t] of world.query(AmbientAgent, Transform)) {
        const [qx, qy, qz, qw] = t.rot;
        const yaw = Math.atan2(2 * (qx * qz + qw * qy), 1 - 2 * (qx * qx + qy * qy));
        const before = last.get(id);
        if (before !== undefined && t.teleport !== true) {
          worst = Math.max(worst, turn(yaw, before));
          if (a.consist !== undefined) cars++;
        }
        last.set(id, yaw);
      }
    }
    expect(cars).toBeGreaterThan(1000);
    // Observed: 0.9° in a tick, lead and cars alike, through track vertices of up to 45°.
    expect(worst).toBeLessThan(3);
  });
});
