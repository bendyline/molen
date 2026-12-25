import type { SnowCoverData, VehicleSpec } from '@bendyline/molen-schema';
import { describe, expect, it } from 'vitest';
import type { TransformData } from '../src/component';
import {
  initialVehicleState,
  snowDrag,
  stepVehicle,
  type VehicleEnvironment,
  type VehicleInputData,
  type VehicleStateData,
  vehicleSurface,
} from '../src/vehicles';
import { molenVehicle } from './helpers/entities';

const sedan = molenVehicle('molen.entities.vehicle.sedan').spec;
const offroad = molenVehicle('molen.entities.vehicle.offroad').spec;
const skateboard = molenVehicle('molen.entities.cycle.skateboard').spec;
/** Skis as the kernel sees them: a balanced pair of runners with edges, pushed by poling. */
const skis: VehicleSpec = {
  ...skateboard,
  runners: { friction: 0.05, pushSpeed: 4 },
  rollingResistance: 0,
  aerodynamicResistance: 0.0042,
  grip: 7,
  // A hockey stop: edges set across the hill hold about 0.6 g.
  brakeDeceleration: 6,
  maxSpeed: 38,
  maxSlope: 0.95,
  supportTolerance: 0.3,
  // Fixed loads on the two contacts: a standing rider's weight does not pitch onto the tips
  // under air drag, which would turn the pair tail-first at speed.
  pitchStiffness: 0,
};
/** Snow exactly `depth` meters deep everywhere, whatever the height. */
const snow = (depth: number): SnowCoverData => ({
  level: -100_000,
  transition: 0,
  depth,
  depthGain: 0,
  maxDepth: 10,
});
type Drive = { transform: TransformData; state: VehicleStateData };
const parked = (speed = 0): Drive => ({
  transform: { pos: [0, 0, 0], rot: [0, 0, 0, 1] },
  state: { ...initialVehicleState(), speed },
});
/** Ground falling away ahead (+Z) at `degrees`; 0 is flat. */
const slope = (degrees: number): VehicleEnvironment['groundHeight'] => {
  const grade = Math.tan((degrees * Math.PI) / 180);
  return (_x, z) => -z * grade;
};
function drive(
  seconds: number,
  controls: (state: VehicleStateData, time: number) => VehicleInputData,
  spec: VehicleSpec,
  env: VehicleEnvironment,
  start = parked(),
  watch: (result: Drive) => void = () => {},
): Drive {
  let result = start;
  // Stand the vehicle on its ground first.
  const { pos } = result.transform;
  pos[1] = env.groundHeight(pos[0], pos[2]) ?? 0;
  for (let tick = 0; tick < Math.round(seconds * 60); tick++) {
    result = stepVehicle(
      result.transform,
      result.state,
      controls(result.state, tick / 60),
      spec,
      1 / 60,
      { ...env, time: tick / 60 },
    );
    watch(result);
  }
  return result;
}
const floored = (): VehicleInputData => ({ throttle: 1, steering: 0, brake: false });
const coasting = (): VehicleInputData => ({ throttle: 0, steering: 0, brake: false });
const braking = (): VehicleInputData => ({ throttle: 0, steering: 0, brake: true });
const flat = slope(0);

describe('wheels in lying snow', () => {
  it('leaves a snow-free drive exactly as it was', () => {
    const bare = drive(4, floored, sedan, { groundHeight: flat });
    // A cover whose line is far above the car changes nothing, bit for bit.
    const below = drive(4, floored, sedan, {
      groundHeight: flat,
      weather: { snowCover: { level: 3000 } },
    });
    expect(below).toEqual(bare);
    expect(bare.state.snowDepth).toBeUndefined();
    expect(bare.state.stuck).toBeUndefined();
    expect(bare.state.surfaceGrip).toBeUndefined();
  });

  it('grips like snow, and reports the depth under the wheels', () => {
    const env: VehicleEnvironment = { groundHeight: flat, weather: { snowCover: snow(0.04) } };
    const stop = (weather: VehicleEnvironment): number =>
      drive(12, braking, sedan, weather, parked(20)).transform.pos[2];
    expect(stop(env)).toBeGreaterThan(stop({ groundHeight: flat }) * 1.8);
    const rolling = drive(1, coasting, sedan, env, parked(10));
    expect(rolling.state.snowDepth).toBeCloseTo(0.04, 6);
    expect(rolling.state.surfaceGrip).toBeCloseTo(0.35, 6);
    // Falling snow on top of lying snow costs little more than the cover already did.
    const falling = drive(1, coasting, sedan, {
      ...env,
      weather: { ...env.weather, precipitation: { kind: 'snow', intensity: 0.7 } },
    });
    expect(falling.state.surfaceGrip).toBeCloseTo(0.35, 6);
  });

  it('keeps less of it on a ploughed road than on open ground', () => {
    const weather = { snowCover: snow(0.3) };
    const on = (kind: string | undefined): VehicleStateData =>
      drive(1, coasting, sedan, {
        groundHeight: flat,
        weather,
        ...(kind === undefined ? {} : { surface: () => vehicleSurface(kind) }),
      }).state;
    expect(on('asphalt').snowDepth).toBeCloseTo(0.09, 6);
    expect(on('grass').snowDepth).toBeCloseTo(0.3, 6);
    // No surface report: the snow lies as deep as the weather says.
    expect(on(undefined).snowDepth).toBeCloseTo(0.3, 6);
  });

  it('drags harder the deeper it lies against the wheel', () => {
    expect(snowDrag(0, 0.33)).toEqual({ packed: 0, deep: 0 });
    const shallow = snowDrag(0.05, 0.33);
    const deep = snowDrag(0.25, 0.33);
    expect(shallow.packed).toBeCloseTo(0.6, 6);
    expect(shallow.deep).toBeLessThan(0.25);
    expect(deep.packed).toBeCloseTo(0.6, 6);
    expect(deep.deep).toBeGreaterThan(4);
    // A bigger wheel rides over the same snow more easily, and off-road tread helps.
    expect(snowDrag(0.25, 0.45).deep).toBeLessThan(deep.deep * 0.6);
    expect(snowDrag(0.25, 0.33, 1).deep).toBeCloseTo(deep.deep * 0.6, 6);
  });

  it('lets a sedan through road snow and bogs it down in a deep field', () => {
    const through = (depth: number, spec = sedan): Drive =>
      drive(6, floored, spec, { groundHeight: flat, weather: { snowCover: snow(depth) } });
    const road = through(0.05);
    // Observed 19.8 m: the driven wheels slip a little as they pull.
    expect(road.transform.pos[2]).toBeGreaterThan(18);
    expect(road.state.stuck).toBeUndefined();
    const field = through(0.3);
    expect(field.transform.pos[2]).toBe(0);
    expect(field.state.speed).toBe(0);
    expect(field.state.stuck).toBe(true);
    // Off-road tires on all four wheels still make way where the sedan cannot.
    const truck = through(0.3, offroad);
    expect(truck.transform.pos[2]).toBeGreaterThan(5);
    expect(truck.state.stuck).toBeUndefined();
    // Half a meter stops it too.
    expect(through(0.6, offroad).state.stuck).toBe(true);
  });

  it('stops a car that drives off the road into deep snow, and does not call a parked one stuck', () => {
    const env: VehicleEnvironment = { groundHeight: flat, weather: { snowCover: snow(0.35) } };
    let farthest = 0;
    const end = drive(8, floored, sedan, env, parked(15), (r) => {
      farthest = Math.max(farthest, r.state.speed);
    });
    // It ploughs on for a few car lengths, then the snow has it.
    expect(farthest).toBeLessThanOrEqual(15);
    expect(end.state.speed).toBe(0);
    expect(end.state.stuck).toBe(true);
    expect(end.transform.pos[2]).toBeGreaterThan(5);
    expect(end.transform.pos[2]).toBeLessThan(80);
    // Lifting off, it simply stands there.
    expect(drive(1, coasting, sedan, env, end).state.stuck).toBeUndefined();
  });
});

describe('runners', () => {
  const snowy = (degrees: number, depth = 0.5): VehicleEnvironment => ({
    groundHeight: slope(degrees),
    weather: { snowCover: snow(depth) },
  });

  it('slide downhill from rest under gravity and reach a terminal speed', () => {
    let peak = 0;
    const run = drive(30, coasting, skis, snowy(25), parked(), (r) => {
      peak = Math.max(peak, r.state.speed);
    });
    // 25 degrees: gravity 4.1 m/s² against 0.44 of friction and the air, about 106 km/h.
    expect(run.state.speed).toBeGreaterThan(26);
    expect(run.state.speed).toBeLessThan(33);
    expect(peak).toBeLessThanOrEqual(skis.maxSpeed);
    expect(run.state.grounded).toBe(true);
    // Three seconds in, it is already moving at a run: 3.7 m/s² net.
    expect(drive(3, coasting, skis, snowy(25)).state.speed).toBeGreaterThan(9);
    // Deep snow does not bog runners, and they are never stuck.
    expect(run.state.stuck).toBeUndefined();
    expect(run.state.snowDepth).toBeCloseTo(0.5, 6);
  });

  it('stand on a slope too gentle to beat their friction, and on any slope under the brake', () => {
    // tan(2°) = 0.035, under the 0.05 friction coefficient.
    const gentle = drive(5, coasting, skis, snowy(2));
    expect(gentle.state.speed).toBe(0);
    expect(gentle.transform.pos[2]).toBe(0);
    // A glide across it runs out instead of creeping on for ever.
    const glide = drive(40, coasting, skis, snowy(2), parked(3));
    expect(glide.state.speed).toBe(0);
    const held = drive(5, braking, skis, snowy(25));
    expect(held.state.speed).toBe(0);
    expect(held.transform.pos[2]).toBe(0);
  });

  it('stop on the brake from speed, on their edges', () => {
    const start = drive(8, coasting, skis, snowy(20));
    expect(start.state.speed).toBeGreaterThan(15);
    const stop = drive(12, braking, skis, snowy(20), start);
    expect(stop.state.speed).toBe(0);
  });

  it('are pushed along the flat only to a poling pace', () => {
    const poled = drive(20, floored, skis, snowy(0));
    expect(poled.state.speed).toBeGreaterThan(3);
    expect(poled.state.speed).toBeLessThanOrEqual(4.05);
  });

  it('scrape to a stop off the snow and will not slide there', () => {
    const bare: VehicleEnvironment = { groundHeight: slope(10) };
    expect(drive(5, coasting, skis, bare).state.speed).toBe(0);
    const scraped = drive(6, coasting, skis, { groundHeight: flat }, parked(8));
    expect(scraped.state.speed).toBe(0);
    expect(scraped.transform.pos[2]).toBeLessThan(15);
    // The same glide on snow carries on for a long way.
    expect(drive(6, coasting, skis, snowy(0), parked(8)).state.speed).toBeGreaterThan(4);
  });

  it('lie on a slope across them and hold a traverse on their edges', () => {
    // Ground falling away to the right (-X) at 20 degrees; the skis point across it.
    const grade = Math.tan((20 * Math.PI) / 180);
    const traverse: VehicleEnvironment = {
      groundHeight: (x) => x * grade,
      weather: { snowCover: snow(0.5) },
    };
    const end = drive(4, coasting, skis, traverse, parked(6));
    // Right side down is positive roll: the skis sit on the hill, not half buried in it.
    expect(end.state.roll).toBeCloseTo((20 * Math.PI) / 180, 2);
    // The edges hold: after 20 m along the hill it has slipped down it by less than a meter.
    expect(end.transform.pos[2]).toBeGreaterThan(15);
    expect(Math.abs(end.transform.pos[0])).toBeLessThan(1);
    // A wheeled cycle on the same hill still balances upright on its tire line.
    expect(drive(2, coasting, skateboard, traverse, parked(3)).state.roll).toBe(0);
  });

  it('turn across the fall line and lose their speed', () => {
    // The real pair: edges with a sidecut, on a rider who leans as far as skiers do.
    const carvers = molenVehicle('molen.entities.cycle.skis').spec;
    const start = drive(6, coasting, carvers, snowy(20));
    const turned = drive(
      6,
      () => ({ throttle: 0, steering: 1, brake: false }),
      carvers,
      snowy(20),
      start,
    );
    expect(Math.abs(turned.state.yaw)).toBeGreaterThan(1);
    expect(turned.state.speed).toBeLessThan(start.state.speed);
  });
});

describe('runners in the air', () => {
  const weather = { snowCover: snow(0.5) };
  /** A 20 degree run with a kicker: over its last 8 m the snow turns up, `lip` meters at its end. */
  const kicker =
    (lip: number) =>
    (_x: number, z: number): number => {
      const run = -z * Math.tan((20 * Math.PI) / 180);
      return z < 40 || z > 48 ? run : run + ((z - 40) / 8) ** 2 * lip;
    };
  /** Already sliding down that run. */
  const skiing = (speed: number): Drive => {
    const start = parked(speed);
    start.state.vy = -speed * Math.tan((20 * Math.PI) / 180);
    return start;
  };
  const flight = (ground: VehicleEnvironment['groundHeight'], start: Drive, seconds = 8) => {
    let air = 0;
    let highest = 0;
    let fell = 0;
    const end = drive(seconds, coasting, skis, { groundHeight: ground, weather }, start, (r) => {
      const over = r.transform.pos[1] - (ground(r.transform.pos[0], r.transform.pos[2]) ?? 0);
      if (!r.state.grounded) air += 1 / 60;
      highest = Math.max(highest, over);
      fell = Math.max(fell, r.state.fallen ?? 0);
    });
    return { air, highest, fell, end };
  };

  it('take off from a lip with the climb it gave them, and land on the slope below on their feet', () => {
    const jump = flight(kicker(1.2), skiing(9));
    expect(jump.air).toBeGreaterThan(0.9);
    expect(jump.air).toBeLessThan(1.4);
    expect(jump.highest).toBeGreaterThan(1.8);
    expect(jump.fell).toBe(0);
    expect(jump.end.state.grounded).toBe(true);
    expect(jump.end.state.speed).toBeGreaterThan(12);
  });

  it('fall when a jump drops them on the slope from far above it', () => {
    const jump = flight(kicker(3), skiing(9));
    expect(jump.air).toBeGreaterThan(1.8);
    expect(jump.fell).toBeGreaterThan(0);
  });

  it('keep to snow whose slope only breaks a little, however fast', () => {
    // A height map: a point every 12 m, half a meter up or down, straight between them.
    const bumpy = (_x: number, z: number): number => {
      const at = z / 12;
      const low = Math.floor(at);
      const bump = (i: number): number => 0.5 * Math.sin(i * 2.4);
      return -z * 0.3 + bump(low) + (bump(low + 1) - bump(low)) * (at - low);
    };
    const run = flight(bumpy, parked(6), 20);
    expect(run.air).toBeLessThan(0.8);
    expect(run.fell).toBe(0);
    expect(run.end.transform.pos[2]).toBeGreaterThan(250);
  });

  it('go off a cliff instead of stopping dead at its edge, and fall at the bottom', () => {
    const cliff = (_x: number, z: number): number => (z < 20 ? 0 : -8);
    let down = false;
    const end = drive(9, coasting, skis, { groundHeight: cliff, weather }, parked(8), (r) => {
      down ||= (r.state.fallen ?? 0) > 0;
    });
    expect(down).toBe(true);
    // Up again, and beyond the foot of it.
    expect(end.state.fallen).toBeUndefined();
    expect(end.state.grounded).toBe(true);
    expect(end.transform.pos[1]).toBe(-8);
    expect(end.transform.pos[2]).toBeGreaterThan(24);
  });

  it('slide down ground steeper than they can lie on', () => {
    // 60 degrees for 12 m of drop, between two gentler slopes.
    const steep = (_x: number, z: number): number =>
      z < 20 ? -z * 0.2 : z < 27 ? -4 - (z - 20) * 1.73 : -16.1 - (z - 27) * 0.3;
    const run = flight(steep, parked(4), 14);
    expect(run.air).toBeGreaterThan(0.3);
    // The drop ends on much flatter ground: they fall there, slide on, and are up again.
    expect(run.fell).toBeGreaterThan(0);
    expect(run.end.state.fallen).toBeUndefined();
    expect(run.end.transform.pos[2]).toBeGreaterThan(45);
  });

  it('fall when they run into something, lie there without steering, and get up', () => {
    const wall: VehicleEnvironment = {
      groundHeight: slope(12),
      weather,
      canOccupy: (pos) => pos[2] < 25,
    };
    const leans: number[] = [];
    let fell = 0;
    const end = drive(
      9,
      () => ({ throttle: 0, steering: 0, brake: false }),
      skis,
      wall,
      parked(9),
      (r) => {
        fell = Math.max(fell, r.state.fallen ?? 0);
        if (r.state.fallen) leans.push(Math.abs(r.state.bodyRoll ?? 0));
      },
    );
    expect(fell).toBeGreaterThan(1);
    expect(Math.max(...leans)).toBeGreaterThan(1);
    expect(Math.abs(end.state.bodyRoll ?? 0)).toBeLessThan(0.3);
    expect(end.transform.pos[2]).toBeLessThan(25);
  });

  it('stay up after a bump at a walking pace', () => {
    const wall: VehicleEnvironment = {
      groundHeight: flat,
      weather,
      canOccupy: (pos) => pos[2] < 3,
    };
    drive(5, coasting, skis, wall, parked(3), (r) => expect(r.state.fallen).toBeUndefined());
  });
});

describe('a rider working the runners', () => {
  const snowy = (degrees: number, depth = 0.5): VehicleEnvironment => ({
    groundHeight: slope(degrees),
    weather: { snowCover: snow(depth) },
  });
  const pair = molenVehicle('molen.entities.cycle.skis').spec;
  const board = molenVehicle('molen.entities.cycle.snowboard').spec;
  const rides: [string, VehicleSpec][] = [
    ['skis', pair],
    ['snowboard', board],
  ];
  const backing = (): VehicleInputData => ({ throttle: -1, steering: 0, brake: false });
  const digging = (): VehicleInputData => ({ ...coasting(), dig: true });
  const pivoting = (pivot: number) => (): VehicleInputData => ({ ...coasting(), pivot });
  const skidding = (): VehicleInputData => ({ ...coasting(), skid: 1 });

  it.each(rides)('%s: does nothing new unless asked, bit for bit', (_name, spec) => {
    const turning = (): VehicleInputData => ({ throttle: 0.5, steering: 0.4, brake: false });
    const plain = drive(5, turning, spec, snowy(12));
    const asked = drive(
      5,
      () => ({ ...turning(), dig: false, pivot: 0, skid: 0 }),
      spec,
      snowy(12),
    );
    expect(asked).toEqual(plain);
    for (const key of ['stroke', 'plant', 'across', 'poles'] as const)
      expect(plain.state[key], key).toBeUndefined();
  });

  it('leaves wheels alone: a car and a skateboard ignore all three', () => {
    for (const spec of [sedan, skateboard]) {
      const plain = drive(3, floored, spec, { groundHeight: flat });
      const asked = drive(3, () => ({ ...floored(), dig: true, pivot: 1, skid: 1 }), spec, {
        groundHeight: flat,
      });
      expect(asked).toEqual(plain);
    }
  });

  it.each(
    rides,
  )('%s: back up at a shuffle, on snow or bare ground, up a hill or down', (name, spec) => {
    for (const env of [snowy(0), { groundHeight: flat }, snowy(20), snowy(-20)]) {
      const end = drive(6, backing, spec, env, parked(), (r) =>
        // Never sliding on forward down the hill between two steps.
        expect(r.state.speed).toBeLessThanOrEqual(1e-9),
      );
      expect(end.state.speed, name).toBeLessThan(-0.4);
      expect(end.state.speed, name).toBeGreaterThan(-1);
      expect(end.transform.pos[2], name).toBeLessThan(-2);
      expect(end.state.paddle, name).toBe(1);
    }
  });

  it.each(
    rides,
  )('%s: stop from speed before backing up, and stand where they were let go', (_name, spec) => {
    let forward = true;
    const end = drive(9, backing, spec, snowy(8), parked(8), (r) => {
      if (r.state.speed < 0) forward = false;
      // Backward only ever after a stop: the feet or poles are not down at speed.
      if (r.state.speed > 0.5) expect(r.state.paddle ?? 0).toBe(0);
    });
    expect(forward).toBe(false);
    // Facing down 8 degrees with the brake on, they hold; it is gravity that starts them again.
    const held = drive(3, braking, spec, snowy(8), end);
    expect(held.state.speed).toBe(0);
  });

  it.each([
    ['skis', pair, 5, 8],
    ['snowboard', board, 3.5, 6],
  ] as const)('%s: dig in to pick up speed the plain push never reaches', (_name, spec, soon, late) => {
    const pushed = drive(12, floored, spec, snowy(0)).state.speed;
    expect(drive(3, digging, spec, snowy(0)).state.speed).toBeGreaterThan(soon);
    const dug = drive(12, digging, spec, snowy(0)).state.speed;
    expect(dug).toBeGreaterThan(late);
    expect(dug).toBeGreaterThan(pushed * 1.5);
    // It tells down a hill too, and never beats the machine's own top speed.
    const run = drive(6, coasting, spec, snowy(10)).state.speed;
    expect(drive(6, digging, spec, snowy(10)).state.speed).toBeGreaterThan(run + 1);
  });

  it('pushes in strokes, and finishes one that is only tapped', () => {
    const gains: number[] = [];
    let before = 0;
    let strokes = 0;
    let phase = 0;
    drive(5, digging, pair, snowy(0), parked(), (r) => {
      const at = r.state.stroke ?? 0;
      if (at < phase) strokes++;
      phase = at;
      gains.push(r.state.speed - before);
      before = r.state.speed;
    });
    expect(strokes).toBeGreaterThanOrEqual(4);
    // Between two pushes it only glides.
    expect(Math.min(...gains.slice(60))).toBeLessThan(0);
    expect(Math.max(...gains)).toBeGreaterThan(0.03);
    const tap = drive(1.2, (_state, time) => (time < 0.1 ? digging() : coasting()), pair, snowy(0));
    expect(tap.state.speed).toBeGreaterThan(1.5);
    expect(tap.state.stroke).toBeUndefined();
    expect(tap.state.poles).toBeUndefined();
  });

  it.each(rides)('%s: turn harder round a planted pole or hand than by steering', (_name, spec) => {
    const steered = (steering: number) => (): VehicleInputData => ({ ...coasting(), steering });
    for (const speed of [6, 12]) {
      const carved = drive(1.5, steered(1), spec, snowy(0), parked(speed));
      const swung = drive(1.5, pivoting(1), spec, snowy(0), parked(speed));
      // Right is a falling yaw.
      expect(carved.state.yaw).toBeLessThan(-0.2);
      expect(swung.state.yaw).toBeLessThan(carved.state.yaw * 1.4);
      expect(swung.state.speed).toBeLessThan(carved.state.speed);
      expect(swung.state.plant).toBe(1);
      // The other way it is the mirror image.
      const left = drive(1.5, pivoting(-1), spec, snowy(0), parked(speed));
      expect(left.state.yaw).toBeCloseTo(-swung.state.yaw, 6);
      expect(left.state.plant).toBe(-1);
    }
    // Let go, the pole comes back up.
    const done = drive(
      1,
      coasting,
      spec,
      snowy(0),
      drive(1, pivoting(1), spec, snowy(0), parked(8)),
    );
    expect(done.state.plant).toBeUndefined();
  });

  it.each(rides)('%s: step round on the spot at a stand', (_name, spec) => {
    const end = drive(1.5, pivoting(-1), spec, snowy(0));
    expect(end.state.yaw).toBeGreaterThan(0.4);
    expect(Math.hypot(end.transform.pos[0], end.transform.pos[2])).toBeLessThan(0.3);
  });

  it.each(
    rides,
  )('%s: thrown across the way they slow to a stop, still going the same way', (_name, spec) => {
    let most = 0;
    const end = drive(4, skidding, spec, snowy(0), parked(15), (r) => {
      most = Math.max(most, Math.abs(r.state.across ?? 0));
      // Across is only how they lie: the way they are going does not swing round with them.
      expect(Math.abs(r.state.yaw)).toBeLessThan(0.05);
      if (r.state.across && r.state.speed > 5) expect(r.state.skid).toBeGreaterThan(0);
    });
    expect(most).toBe(1);
    expect(end.state.speed).toBe(0);
    expect(end.transform.pos[2]).toBeGreaterThan(8);
    // A glide the same time long would hardly have slowed.
    expect(drive(4, coasting, spec, snowy(0), parked(15)).state.speed).toBeGreaterThan(9);
    // On a hill it stops them too, holds them there, and lets them run on when released.
    const hill = drive(10, skidding, spec, snowy(20), parked(15));
    expect(hill.state.speed).toBe(0);
    const away = drive(3, coasting, spec, snowy(20), hill);
    expect(away.state.across).toBeUndefined();
    expect(away.state.speed).toBeGreaterThan(3);
  });

  it('keeps both feet on a board that coasts, turns or skids, and flat on the snow across the way', () => {
    // Never pushed off since it was mounted: the rear foot is not on its way down for a kick.
    for (const [spec, env] of [
      [board, snowy(10)],
      [skateboard, { groundHeight: slope(4) }],
    ] as const)
      expect(drive(2, coasting, spec, env, parked(6)).state.kick).toBe(0);
    expect(drive(1, pivoting(1), board, snowy(10), parked(8)).state.kick).toBe(0);
    // Mid-kick, throwing the board across brings the foot back.
    const kicking = drive(0.5, digging, board, snowy(0), parked(4));
    expect(kicking.state.kick).toBe(1);
    const thrown = drive(0.5, () => ({ ...skidding(), steering: 1 }), board, snowy(0), kicking);
    expect(thrown.state.kick).toBe(0);
    // Turning as it skids, the rider still leans, but the board is not stood up on one end.
    const skid = drive(1, () => ({ ...skidding(), steering: 1 }), board, snowy(0), parked(12));
    expect(Math.abs(skid.state.bodyRoll ?? 0)).toBeGreaterThan(0.2);
    expect(Math.abs(skid.transform.rot[2])).toBeLessThan(0.01);
  });

  it('skids toward the turn it is in, and only once moving', () => {
    const into = (steering: number): number =>
      drive(0.5, () => ({ ...skidding(), steering }), pair, snowy(0), parked(12)).state.across ?? 0;
    expect(into(0.5)).toBeGreaterThan(0.9);
    expect(into(-0.5)).toBeLessThan(-0.9);
    expect(drive(1, skidding, pair, snowy(0)).state.across).toBeUndefined();
  });

  it('carries the poles only while they are worked, each in its own hand', () => {
    const poles = (controls: () => VehicleInputData, seconds: number, speed = 0) =>
      drive(seconds, controls, pair, snowy(0), parked(speed)).state.poles;
    expect(poles(coasting, 1, 6)).toBeUndefined();
    const push = poles(digging, 0.3);
    expect(push?.left).toEqual(push?.right);
    // Turning right, the right pole goes down out to the right and the left stays in the air.
    const turn = poles(pivoting(1), 1, 8);
    expect(turn?.right.reach[0]).toBeLessThan(0);
    expect(turn?.right.reach[1]).toBeLessThan(0);
    expect(turn?.left.reach[1]).toBeGreaterThan(0);
    // Backing up they are planted ahead (tips forward, a negative tilt), half a step apart.
    const back = poles(backing, 3);
    expect(back?.left.tilt).toBeLessThan(0);
    expect(back?.right.tilt).toBeLessThan(0);
    expect(back?.left.tilt).not.toBeCloseTo(back?.right.tilt ?? 0, 2);
    // A boarder has none.
    expect(drive(0.3, digging, board, snowy(0)).state.poles).toBeUndefined();
  });

  it('does none of it lying down after a fall', () => {
    const down = parked(9);
    down.state.fallen = 0.8;
    const asked = drive(
      0.5,
      () => ({ ...digging(), pivot: 1, skid: 1 }),
      pair,
      snowy(0),
      structuredClone(down),
    );
    const left = drive(0.5, coasting, pair, snowy(0), structuredClone(down));
    expect(asked).toEqual(left);
  });
});
