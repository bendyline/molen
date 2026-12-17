import { TransportNetwork, type TransportNetworkDocument } from '@bendyline/molen-ambient/kernel';
import { describe, expect, it } from 'vitest';
import {
  BOAT_AUTOPILOT_SPEED,
  BoatAutopilot,
  type BoatAutopilotWater,
  DRIVE_AUTOPILOT_SPEED,
  DriveAutopilot,
  driveAutopilotBody,
  WalkAutopilot,
} from '../src/client/autopilot';

/** Streets 80 m apart with footways, three blocks each way. */
function town(): TransportNetwork {
  const ways: TransportNetworkDocument['ways'] = [];
  for (let i = 0; i <= 3; i++) {
    const c = i * 80 - 120;
    const street = { class: 'road' as const, subclass: 'residential' };
    ways.push({
      id: `ew${i}`,
      ...street,
      points: [
        [-120, c],
        [120, c],
      ],
    });
    ways.push({
      id: `ns${i}`,
      ...street,
      points: [
        [c, -120],
        [c, 120],
      ],
    });
  }
  const net = new TransportNetwork();
  net.addDocument({ format: 'molen/transport-network@1', ways, sidewalks: true });
  return net;
}

const wrap = (angle: number): number => angle - 2 * Math.PI * Math.round(angle / (2 * Math.PI));

/** Walk as the view's walker does: forward and right of the view's heading, at walking pace. */
function walk(
  pilot: WalkAutopilot,
  net: TransportNetwork | undefined,
  seconds: number,
  feet = { x: -100, z: -36 },
  look = { yaw: 0 },
  looked: (t: number) => boolean = () => false,
) {
  const dt = 1 / 30;
  let distance = 0;
  let stray = 0;
  let stood = 0;
  let heading = 0;
  for (let t = 0; t < seconds; t += dt) {
    const stride = pilot.step(net, feet, look, dt, looked(t));
    if (!stride.walking) {
      stood++;
      continue;
    }
    expect(Math.hypot(stride.forward, stride.right)).toBeCloseTo(1, 6);
    const dx = (Math.cos(look.yaw) * stride.forward - Math.sin(look.yaw) * stride.right) * 1.5 * dt;
    const dz = (Math.sin(look.yaw) * stride.forward + Math.cos(look.yaw) * stride.right) * 1.5 * dt;
    feet.x += dx;
    feet.z += dz;
    distance += Math.hypot(dx, dz);
    heading = Math.atan2(dz, dx);
    stray = Math.max(stray, net?.laneAt(feet.x, feet.z, { class: 'walk' })?.distance ?? 99);
  }
  return { distance, stray, stood, heading, feet, look };
}

describe('WalkAutopilot', () => {
  it('walks the footways without stopping and turns the view the way it goes', () => {
    const run = walk(new WalkAutopilot(), town(), 300);
    expect(run.stood).toBe(0);
    expect(run.distance).toBeGreaterThan(445);
    expect(run.stray).toBeLessThan(12);
    // Left alone, the view has come round to the way the walker is going.
    expect(Math.abs(wrap(run.heading - run.look.yaw))).toBeLessThan(0.2);
  });

  it('walks the same route while the viewer looks elsewhere', () => {
    const net = town();
    const alone = walk(new WalkAutopilot(), net, 120);
    // The viewer keeps the view turned away for the whole walk.
    const look = { yaw: 2 };
    const looking = walk(new WalkAutopilot(), net, 120, { x: -100, z: -36 }, look, () => true);
    expect(look.yaw).toBe(2);
    expect(looking.stood).toBe(0);
    expect(looking.distance).toBeCloseTo(alone.distance, 3);
    expect(looking.stray).toBeLessThan(12);
  });

  it('lets the view go again a moment after the viewer stops turning it', () => {
    const look = { yaw: 2.5 };
    const run = walk(new WalkAutopilot(), town(), 30, { x: -60, z: -36 }, look, (t) => t < 10);
    expect(Math.abs(wrap(run.heading - look.yaw))).toBeLessThan(0.2);
  });

  it('stands where there is no network or no footway in reach, and sets off when there is', () => {
    const pilot = new WalkAutopilot();
    const feet = { x: -100, z: -36 };
    const none = walk(pilot, undefined, 2, feet);
    expect(none.distance).toBe(0);
    expect(none.stood).toBe(60);
    const far = walk(pilot, town(), 2, { x: 5000, z: 5000 });
    expect(far.distance).toBe(0);
    // A view rebuilt with a new network: the same autopilot walks on it.
    const on = walk(pilot, town(), 10, feet);
    expect(on.stood).toBe(0);
    expect(on.distance).toBeGreaterThan(14);
  });
});

describe('drive autopilot', () => {
  /** Drive a simple car (a bicycle model: speed from the pedals, turn rate from the wheel). */
  function drive(pilot: DriveAutopilot, net: TransportNetwork | undefined, seconds: number) {
    const car = { x: -100, z: -40, heading: Math.PI / 2, speed: 0 };
    const dt = 1 / 30;
    let distance = 0;
    let off = 0;
    let fastest = 0;
    const streets = [-120, -40, 40, 120];
    for (let t = 0; t < seconds; t += dt) {
      const input = pilot.step(net, car, dt);
      if (!input.driving) return { distance, off, fastest, driving: false };
      car.speed = Math.max(
        0,
        car.speed + (input.throttle * 4 - (input.brake ? 8 : 0) - car.speed * 0.02) * dt,
      );
      // Turning a 4.5 m car: yaw rate = speed / wheelbase × tan(steer).
      car.heading += (car.speed / 2.8) * Math.tan(input.steering * 0.5) * dt;
      car.x += Math.sin(car.heading) * car.speed * dt;
      car.z += -Math.cos(car.heading) * car.speed * dt;
      distance += car.speed * dt;
      fastest = Math.max(fastest, car.speed);
      // How far from the nearest street's middle (lanes sit a few meters to its side).
      const near = Math.min(
        ...streets.map((c) => Math.abs(car.z - c)),
        ...streets.map((c) => Math.abs(car.x - c)),
      );
      off = Math.max(off, near);
    }
    return { distance, off, fastest, driving: true };
  }

  it('drives the road lanes at its speed, keeping to the streets', () => {
    const pilot = new DriveAutopilot();
    const run = drive(pilot, town(), 60);
    expect(run.driving).toBe(true);
    // A minute at about 40 km/h, slower through turns.
    expect(run.distance).toBeGreaterThan(300);
    expect(run.fastest).toBeLessThan(DRIVE_AUTOPILOT_SPEED + 1.5);
    expect(run.off).toBeLessThan(12);
  });

  it('holds the speed it is given, and brakes where no road is in reach', () => {
    const pilot = new DriveAutopilot();
    pilot.speed = 6;
    expect(drive(pilot, town(), 30).fastest).toBeLessThan(7.5);
    expect(
      new DriveAutopilot().step(undefined, { x: 0, z: 0, heading: 0, speed: 5 }, 1 / 30),
    ).toEqual({
      throttle: 0,
      steering: 0,
      brake: true,
      driving: false,
    });
  });
});

/** Water as rectangles [x0, z0, x1, z1]: inside one is water, elsewhere land. */
function waters(...areas: [number, number, number, number][]): BoatAutopilotWater {
  return (x, z) =>
    areas.some(([x0, z0, x1, z1]) => x >= x0 && x <= x1 && z >= z0 && z <= z1)
      ? { height: 0 }
      : null;
}

/** Steer a simple hull with the autopilot: speed from thrust and drag, turn rate from the helm. */
function sail(
  water: BoatAutopilotWater,
  start: { x: number; z: number; heading: number },
  seconds: number,
) {
  const pilot = new BoatAutopilot();
  const boat = { ...start, speed: 0, beam: 2.5 };
  const dt = 1 / 30;
  let ashore = 0;
  let minSpeed = Number.POSITIVE_INFINITY;
  for (let t = 0; t < seconds; t += dt) {
    const helm = pilot.step(water, boat, dt);
    boat.speed += (helm.throttle * 2.2 - (helm.brake ? 2 : 0) - boat.speed * 0.3) * dt;
    boat.heading += helm.steering * 0.7 * Math.min(1, Math.abs(boat.speed) / 2 + 0.2) * dt;
    boat.x += Math.sin(boat.heading) * boat.speed * dt;
    boat.z += -Math.cos(boat.heading) * boat.speed * dt;
    if (water(boat.x, boat.z) === null) ashore++;
    if (t > 10) minSpeed = Math.min(minSpeed, boat.speed);
  }
  return { boat, ashore, minSpeed };
}

describe('DriveAutopilot riding a cycle', () => {
  /** A straight road of four lanes, two each way, running east. */
  function road(): TransportNetwork {
    const net = new TransportNetwork();
    net.addDocument({
      format: 'molen/transport-network@1',
      ways: [
        {
          id: 'main',
          class: 'road',
          subclass: 'primary',
          lanes: 4,
          points: [
            [-400, 0],
            [400, 0],
          ],
        },
      ],
    });
    return net;
  }

  /** Ride east from just off the road's middle; where it rides (Z, south positive) and how it steers. */
  function ride(body: { width?: number; cycle?: boolean }, wheelbase: number) {
    const pilot = new DriveAutopilot();
    pilot.speed = 6;
    const net = road();
    const car = { x: -300, z: 1, heading: Math.PI / 2, speed: 0, ...body };
    const dt = 1 / 30;
    let previous = 0;
    let jerk = 0;
    const zs: number[] = [];
    for (let t = 0; t < 40; t += dt) {
      const input = pilot.step(net, car, dt);
      car.speed = Math.max(0, car.speed + (input.throttle * 3 - (input.brake ? 6 : 0)) * dt);
      car.heading += (car.speed / wheelbase) * Math.tan(input.steering * 0.5) * dt;
      car.x += Math.sin(car.heading) * car.speed * dt;
      car.z += -Math.cos(car.heading) * car.speed * dt;
      if (t > 1) jerk = Math.max(jerk, Math.abs(input.steering - previous));
      previous = input.steering;
      if (t > 30) zs.push(car.z);
    }
    return { z: zs.reduce((a, b) => a + b, 0) / zs.length, jerk };
  }

  it('keeps a cycle to the curb lane, by the kerb, steering gently', () => {
    const cycle = ride(driveAutopilotBody({ width: 0.62, cycle: {} }), 1.1);
    const car = ride(driveAutopilotBody({ width: 1.85 }), 2.8);
    // Traffic keeps right: the eastbound lanes lie south (+Z) of the middle. A car keeps to the
    // lane it starts beside (the inner one); a cycle moves out to the curb lane and rides on its
    // kerb side.
    expect(car.z).toBeGreaterThan(0);
    expect(cycle.z).toBeGreaterThan(car.z + 3);
    // Its steering changes smoothly from one frame to the next: no weave.
    expect(cycle.jerk).toBeLessThan(0.03);
  });

  it('tells a cycle from a car by its spec', () => {
    expect(driveAutopilotBody(undefined)).toEqual({});
    expect(driveAutopilotBody({ width: 1.8 })).toEqual({ width: 1.8 });
    expect(driveAutopilotBody({ width: 0.6, cycle: { camber: 0.9 } })).toEqual({
      width: 0.6,
      cycle: true,
    });
  });
});

describe('DriveAutopilot behind traffic', () => {
  it('stops close behind a car, crawls a little farther back and eases off farther still', () => {
    const net = town();
    const car = { x: -100, z: -36, heading: Math.PI / 2, speed: 10 };
    const pilot = new DriveAutopilot();
    const free = pilot.step(net, car, 1 / 30, () => false);
    expect(free.driving).toBe(true);
    const stop = pilot.step(net, car, 1 / 30, (near) => near === 0);
    expect(stop.throttle).toBe(0);
    expect(stop.brake).toBe(true);
    const crawl = pilot.step(net, car, 1 / 30, (near) => near > 0 && near < 10);
    expect(crawl.throttle).toBe(0);
    expect(crawl.brake).toBe(true);
    // Farther ahead: off the throttle, no hard braking.
    const ease = pilot.step(net, { ...car, speed: 6 }, 1 / 30, (near) => near >= 14);
    expect(ease.throttle).toBeLessThan(free.throttle + 1e-9);
    expect(ease.brake).toBe(false);
    // Stopped behind a car, it waits.
    const wait = pilot.step(net, { ...car, speed: 0 }, 1 / 30, (near) => near === 0);
    expect(wait.throttle).toBe(0);
  });
});

describe('BoatAutopilot', () => {
  it('follows a canal round a right-angle bend without touching the banks', () => {
    // North up a canal 24 m wide, then east along another from its head.
    const canal = waters([-12, -12, 12, 300], [-12, -12, 600, 12]);
    const { boat, ashore } = sail(canal, { x: 4, z: 280, heading: 0 }, 150);
    expect(ashore).toBe(0);
    expect(boat.x).toBeGreaterThan(200);
    expect(Math.abs(boat.z)).toBeLessThan(12);
  });

  it('keeps to the middle of a straight reach and holds its speed', () => {
    const canal = waters([-15, -2000, 15, 300]);
    const { boat, ashore, minSpeed } = sail(canal, { x: 9, z: 250, heading: 0.15 }, 60);
    expect(ashore).toBe(0);
    expect(Math.abs(boat.x)).toBeLessThan(5);
    expect(minSpeed).toBeGreaterThan(BOAT_AUTOPILOT_SPEED * 0.6);
  });

  it('goes straight over a crossing', () => {
    const crossing = waters([-12, -1000, 12, 300], [-400, -112, 400, -88]);
    const { boat, ashore } = sail(crossing, { x: 0, z: 250, heading: 0 }, 110);
    expect(ashore).toBe(0);
    // Past the crossing (88–112 m north of the start's 0) and on up the same canal.
    expect(boat.z).toBeLessThan(-150);
    expect(Math.abs(boat.x)).toBeLessThan(12);
  });

  it('turns round toward open water when it starts facing a bank', () => {
    const canal = waters([-12, -1000, 12, 300]);
    // Across the canal, its bow a few meters off the east bank.
    const { boat, ashore } = sail(canal, { x: 4, z: 200, heading: Math.PI / 2 }, 90);
    expect(ashore).toBe(0);
    expect(Math.abs(200 - boat.z)).toBeGreaterThan(100);
  });

  it('waits where no water has streamed', () => {
    const pilot = new BoatAutopilot();
    const helm = pilot.step(() => undefined, { x: 0, z: 0, heading: 0, speed: 0 }, 1 / 30);
    expect(helm.driving).toBe(false);
    expect(helm.throttle).toBe(0);
  });
});
