import { describe, expect, it } from 'vitest';
import {
  cablewayLoop,
  cablewayPlan,
  cablewaySupports,
  hangRope,
  loopLength,
  loopPlace,
  placeAt,
  planAt,
  ropeAt,
  ropeSag,
  TERMINAL,
  timeOf,
  tramPlace,
  tramShuttle,
} from '../src/client/cableway-line';

/** A line 600 m north, then 400 m north-east. */
const plan = cablewayPlan([
  [0, 0],
  [0, -600],
  [400 * Math.SQRT1_2, -600 - 400 * Math.SQRT1_2],
]);

describe('a cableway on paper', () => {
  it('pulls a rope over a wide valley tighter than its slack asks', () => {
    // The usual span hangs as it always did; three kilometers of it would hang 592 m.
    expect(ropeSag(120, 0.5, 1900)).toBeCloseTo((120 * 120) / (8 * 1900), 9);
    expect(ropeSag(3000, 0.5, 1900)).toBeCloseTo(210, 6);
    expect(ropeSag(3000, 0, 1900)).toBe(0);
  });

  it('measures along its corners', () => {
    expect(plan.length).toBeCloseTo(1000, 6);
    expect(planAt(plan, 300)).toMatchObject({ x: 0, z: -300, dx: 0, dz: -1 });
    const late = planAt(plan, 800);
    expect(late.x).toBeCloseTo(200 * Math.SQRT1_2, 6);
    expect(late.dx).toBeCloseTo(Math.SQRT1_2, 6);
    expect(planAt(plan, 1000).x).toBeCloseTo(400 * Math.SQRT1_2, 6);
  });

  it('spaces towers evenly, or stands them where they are', () => {
    const even = cablewaySupports(1000, 100);
    const towers = even.filter((support) => !support.station).map((support) => support.d);
    expect(towers).toHaveLength(11);
    // One just outside each station.
    expect(towers[0]).toBe(TERMINAL + 20);
    expect(towers[10]).toBe(1000 - TERMINAL - 20);
    for (let i = 1; i < towers.length; i++)
      expect((towers[i] as number) - (towers[i - 1] as number)).toBeLessThanOrEqual(100);
    expect(even.filter((support) => support.station).map((support) => support.d)).toEqual([
      0,
      TERMINAL,
      1000 - TERMINAL,
      1000,
    ]);
    // Given ones in order; one inside a station is not a tower.
    const given = cablewaySupports(1000, 100, [500, 200, 5]);
    expect(given.filter((support) => !support.station).map((support) => support.d)).toEqual([
      200, 500,
    ]);
    expect(cablewaySupports(1000, 100, []).every((support) => support.station)).toBe(true);
    expect(cablewaySupports(300, 400).every((support) => support.station)).toBe(true);
  });

  it('hangs level through a station and in curves between towers, clear of a hill', () => {
    const slope = (d: number): number => d * 0.2;
    const supports = cablewaySupports(1000, 100);
    const rules = { height: 10, clearance: 6, slack: 1500 };
    const rope = hangRope(supports, [3, 203], slope, rules);
    expect(ropeAt(rope, 0)).toBe(3);
    expect(ropeAt(rope, TERMINAL)).toBe(3);
    expect(ropeAt(rope, 1000)).toBe(203);
    const [first, second] = supports.filter((support) => !support.station).slice(3) as [
      { d: number },
      { d: number },
    ];
    expect(ropeAt(rope, first.d)).toBeCloseTo(slope(first.d) + 10, 6);
    const middle = (first.d + second.d) / 2;
    expect(ropeAt(rope, middle)).toBeLessThan(slope(middle) + 10);
    // A hill between two towers raises them.
    const hill = (d: number): number => slope(d) + 9 * Math.exp(-(((d - middle) / 20) ** 2));
    const over = hangRope(supports, [3, 203], hill, rules);
    for (let d = 70; d <= 930; d += 5)
      expect(ropeAt(over, d)).toBeGreaterThan(hill(d) + rules.clearance - 0.6);
    expect(ropeAt(over, first.d)).toBeGreaterThan(ropeAt(rope, first.d) + 1);
    // Ground that has not streamed is no obstacle.
    expect(() => hangRope(supports, [3, 203], () => undefined, rules)).not.toThrow();
  });

  it('runs chairs round a loop, slow in the stations, never backwards', () => {
    const table = cablewayLoop(1000, 5, 5, 1);
    const round = loopLength(1000, 5);
    expect(placeAt(table, 0)).toBe(0);
    let last = 0;
    for (let t = 0.5; t < table.period; t += 0.5) {
      const place = placeAt(table, t);
      expect(place).toBeGreaterThan(last);
      expect(place - last).toBeLessThanOrEqual(2.6);
      last = place;
    }
    expect(round - last).toBeLessThan(3);
    const speedAt = (s: number): number => {
      const t = timeOf(table, s);
      return (placeAt(table, t + 0.5) - placeAt(table, t - 0.5)) / 1;
    };
    expect(speedAt(500)).toBeCloseTo(5, 1);
    expect(speedAt(4)).toBeCloseTo(1, 1);
    expect(speedAt(1002)).toBeCloseTo(1, 1);
    expect(placeAt(table, timeOf(table, 730))).toBeCloseTo(730, 3);
    // One speed throughout: the whole way at it.
    expect(cablewayLoop(1000, 5, 2.5, 2.5).period).toBeCloseTo(round / 2.5, 3);
  });

  it('keeps chairs apart, closest in the stations', () => {
    const table = cablewayLoop(1000, 5, 5, 1);
    const chairs = 60;
    const gap = (t: number): number => {
      const ahead = placeAt(table, t + table.period / chairs);
      const here = placeAt(table, t);
      return ahead > here ? ahead - here : ahead + loopLength(1000, 5) - here;
    };
    const gaps = Array.from({ length: 200 }, (_, i) => gap((table.period * i) / 200));
    expect(Math.min(...gaps)).toBeGreaterThan(3);
    expect(Math.max(...gaps)).toBeGreaterThan(Math.min(...gaps) * 3);
  });

  it('goes out on the right, round the wheel, and back on the other side, in one piece', () => {
    const gauge = 5;
    const out = loopPlace(plan, gauge, 300);
    // Northbound, the right is east.
    expect(out).toMatchObject({ way: 'out', dz: -1 });
    expect(out.x).toBeCloseTo(2.5, 6);
    const back = loopPlace(plan, gauge, 2 * 1000 + (Math.PI * gauge) / 2 - 300);
    expect(back).toMatchObject({ way: 'back', dz: 1 });
    expect(back.x).toBeCloseTo(-2.5, 6);
    // Straight, no step of the way is longer than the distance run, and it faces where it goes.
    const straight = cablewayPlan([
      [0, 0],
      [0, -200],
    ]);
    const round = loopLength(200, gauge);
    let previous = loopPlace(straight, gauge, 0);
    for (let s = 0.25; s <= round; s += 0.25) {
      const here = loopPlace(straight, gauge, s);
      const step = Math.hypot(here.x - previous.x, here.z - previous.z);
      expect(step).toBeLessThan(0.26);
      expect(step).toBeGreaterThan(0.2);
      const facing = ((here.x - previous.x) * here.dx + (here.z - previous.z) * here.dz) / step;
      expect(facing).toBeGreaterThan(0.99);
      previous = here;
    }
    expect(loopPlace(straight, gauge, 200 + (Math.PI * gauge) / 4)).toMatchObject({
      way: 'turning',
    });
    expect(loopPlace(straight, gauge, 200 + (Math.PI * gauge) / 4).z).toBeCloseTo(-202.5, 6);
  });

  it('shuttles two tram cabins that wait and pass each other half way', () => {
    const table = tramShuttle(1000, 8, 20);
    expect(placeAt(table, 10)).toBe(0);
    expect(placeAt(table, table.period / 2 + 10)).toBe(1000);
    const passing = table.period / 4 + 10;
    expect(placeAt(table, passing)).toBeCloseTo(500, 0);
    // Gentle away from the station: a meter in the first seconds.
    expect(placeAt(table, 22)).toBeLessThan(2);
    let last = 0;
    for (let t = 0; t < table.period; t += 0.5) {
      const place = placeAt(table, t);
      expect(place).toBeGreaterThanOrEqual(last);
      expect(place - last).toBeLessThanOrEqual(4.01);
      last = place;
    }
    const up = tramPlace(plan, 8, 300, 1);
    const down = tramPlace(plan, 8, 1700, -1);
    expect(up).toMatchObject({ way: 'out', dz: -1 });
    expect(down).toMatchObject({ way: 'back', dz: -1 });
    expect(up.d).toBe(300);
    expect(down.d).toBe(300);
    expect(up.x).toBeCloseTo(4, 6);
    expect(down.x).toBeCloseTo(-4, 6);
  });
});
