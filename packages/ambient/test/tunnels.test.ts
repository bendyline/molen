import { Transform, World } from '@bendyline/molen-kernel/world';
import { describe, expect, it } from 'vitest';
import { AmbientAgent, installAmbient, TransportNetwork } from '../src/kernel';
import { streetFeature } from './helpers';

/** A street across a 400 m tile at world Z 0, in a tunnel from X -80 to X 80, on ground at 20 m. */
function tunnelTile(tunnelFloorAt?: (x: number, z: number) => number | undefined) {
  return {
    key: 'T',
    origin: [-200, -200] as const,
    tileSize: 400,
    features: [
      streetFeature([0, 0.5], [0.3, 0.5]),
      streetFeature([0.3, 0.5], [0.7, 0.5], { tunnel: true }),
      streetFeature([0.7, 0.5], [1, 0.5]),
    ],
    heightAt: () => 20,
    ...(tunnelFloorAt ? { tunnelFloorAt } : {}),
  };
}
/** A bore that goes down at 8% from each portal: 6.4 m under the street at its middle. */
function boreFloor(x: number): number | undefined {
  if (Math.abs(x) > 80.5) return undefined;
  return 20.32 - (80 - Math.abs(x)) * 0.08;
}

describe('tunnels', () => {
  it('runs a tunnel way on the floor of the bore the host draws for it', () => {
    const map = new TransportNetwork();
    map.registerTile(tunnelTile());
    const plain = [...map.edgeList()].filter((edge) => edge.tunnel);
    expect(plain.length).toBeGreaterThan(0);
    for (const edge of plain) {
      // Only the map's line: on the ground above, and its agents will stay hidden.
      expect(edge.bored).toBeUndefined();
      for (const y of edge.ys) expect(y).toBeCloseTo(20.32);
    }
    const bored = new TransportNetwork();
    bored.registerTile(tunnelTile(boreFloor));
    const edges = [...bored.edgeList()];
    const tunnels = edges.filter((edge) => edge.tunnel);
    expect(tunnels.length).toBeGreaterThan(0);
    for (const edge of tunnels) {
      expect(edge.bored).toBe(true);
      edge.path.points.forEach(([x], i) => {
        expect(edge.ys[i]).toBeCloseTo(boreFloor(x) as number);
      });
      // Level across the bore: every lane rides the edge's own heights.
      for (const id of edge.lanes) expect(bored.lane(id)?.ys).toBeUndefined();
    }
    // The bore's floor meets the street at each portal, and the streets stay on the ground.
    for (const edge of edges.filter((e) => !e.tunnel)) {
      expect(edge.bored).toBeUndefined();
      for (const y of edge.ys) expect(y).toBeCloseTo(20.32);
    }
    expect(Math.min(...tunnels.flatMap((edge) => [...edge.ys]))).toBeCloseTo(20.32 - 6.4);
  });

  it('keeps a tunnel hidden where the host draws no bore, and fills a short gap in one', () => {
    const none = new TransportNetwork();
    none.registerTile(tunnelTile(() => undefined));
    for (const edge of none.edgeList()) expect(edge.bored).toBeUndefined();
    // Most of the bore unanswered (its tile not in yet): not a floor to run on.
    const most = new TransportNetwork();
    most.registerTile(tunnelTile((x) => (x < -60 ? boreFloor(x) : undefined)));
    for (const edge of most.edgeList()) expect(edge.bored).toBeUndefined();
    // A few meters unanswered: those take the floor nearest them, not the ground above.
    const gap = new TransportNetwork();
    gap.registerTile(tunnelTile((x) => (x > 60 ? undefined : boreFloor(x))));
    const tunnels = [...gap.edgeList()].filter((edge) => edge.tunnel);
    expect(tunnels.length).toBeGreaterThan(0);
    for (const edge of tunnels) {
      expect(edge.bored).toBe(true);
      for (const y of edge.ys) expect(y).toBeLessThan(20.33);
      edge.path.points.forEach(([x], i) => {
        if (x > 60) expect(edge.ys[i]).toBeCloseTo(boreFloor(60) as number, 0);
      });
    }
  });

  it('shows traffic in a bore and hides it in a tunnel that is only a line', () => {
    const run = (tunnelFloorAt?: (x: number, z: number) => number | undefined) => {
      const world = new World({ tickRate: 30, seed: 'bore' });
      const ambient = installAmbient(world, {
        policy: { car: { near: 0, far: 400, keep: 800, perLaneKm: 40, max: 40 } },
      });
      ambient.registerTile(tunnelTile(tunnelFloorAt));
      ambient.setObserver({ pos: [0, 20, 0] });
      const inside: { hidden: boolean; y: number; x: number }[] = [];
      for (let tick = 0; tick < 900; tick++) {
        world.step();
        if (tick % 30 !== 0) continue;
        for (const [, agent, transform] of world.query(AmbientAgent, Transform)) {
          if (agent.kind !== 'car' || Math.abs(transform.pos[0]) > 70) continue;
          inside.push({
            hidden: agent.hidden === true,
            y: transform.pos[1],
            x: transform.pos[0],
          });
        }
      }
      return inside;
    };
    const line = run();
    expect(line.length).toBeGreaterThan(0);
    for (const car of line) {
      expect(car.hidden).toBe(true);
      expect(car.y).toBeCloseTo(20.32, 1);
    }
    const bore = run((x) => boreFloor(x));
    expect(bore.length).toBeGreaterThan(0);
    for (const car of bore) {
      expect(car.hidden).toBe(false);
      // On the bore's floor, well under the ground, within what its slope moves a car's length.
      expect(Math.abs(car.y - (boreFloor(car.x) as number))).toBeLessThan(0.3);
    }
  });
});
