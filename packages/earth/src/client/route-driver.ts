/**
 * Driving a line of its own: the autopilot at the wheel given a `route`, as a driver on a race
 * circuit or a skier down a run has one, instead of the road lanes.
 *
 * It is a driver, not a rail. It works the wheel and the pedals the vehicle has, so what comes out
 * is a lap that vehicle could drive: a ghost to race, a time to judge others by, a check that a
 * course can be finished at all. Before setting off it reads the whole line once and works out how
 * fast each point can be taken (sideways grip and the lock of the wheel in the bends, brakes before
 * them); then every frame it
 * finds its place on the line, steers for a point ahead of it, and holds that speed.
 *
 * Vehicles answer the wheel differently, and the same one differently at speed. Rather than know
 * each one, it watches how much turn a push of the wheel brings and steers by that.
 *
 * Used by `DriveAutopilot` (autopilot.ts); reached through `EarthView.setAutopilot`.
 */

import type { DriveAutopilotCar, DriveAutopilotInput } from './autopilot';

/** How hard a route is driven. */
export interface RouteDriveOptions {
  /** Most speed, m/s (default 40 on a route). */
  speed?: number;
  /** Sideways acceleration used in the bends, m/s²; about 4 is brisk, 8 all a street tire has (default 5). */
  grip?: number;
  /** Braking before the bends, m/s² (default 5). */
  braking?: number;
}

/** What an Earth view's autopilot may be asked for at the wheel (`EarthView.setAutopilot`). */
export interface EarthDriveHold extends RouteDriveOptions {
  /** The line to drive, WGS84 [longitude, latitude]; one that ends where it starts is a circuit. */
  route?: readonly (readonly [longitude: number, latitude: number])[];
}

/** Meters between the points the line is read at. */
const STEP = 2;
/** Points either side a bend's radius is measured over. */
const SPAN = 3;
/**
 * Meters ahead along the line it steers for: at least so many, then so many seconds of travel, and
 * more seconds the faster it goes. What it does is felt a frame or two later, and a car answers the
 * wheel slower at speed: aiming half a second ahead at 130 km/h and 25 frames a second, it wove
 * from side to side, wider each time, until it hit something.
 */
const AIM_LEAST = 6;
const AIM_SECONDS = 0.55;
const AIM_MORE = 0.016;
/** Meters along the line it looks for its place on from where it last was. */
const SEARCH = 60;
/** Off the line by this much it is lost and looks along all of it again. */
const LOST = 40;
/** The first point and the last this close make a circuit. */
const CLOSED = 6;

/**
 * Turn (1/m) a full push of the wheel brings an ordinary car at a speed: its lock at a crawl, what
 * its tires hold when it goes faster. Each vehicle's own answer is learned as a share of this.
 */
const usualAnswer = (speed: number): number => 1 / (7 + (speed * speed) / 7);
/** Share of the wheel a bend may ask for, leaving some to correct with; and the crawl for hairpins. */
const WHEEL_SHARE = 0.95;
const CRAWL = 3;
/** The most speed the wheel still brings a bend (1/m) at. */
const steerable = (bend: number): number =>
  Math.max(CRAWL, Math.sqrt(Math.max(0, 7 * (WHEEL_SHARE / bend - 7))));

const aim = (speed: number): number =>
  Math.max(AIM_LEAST, speed * (AIM_SECONDS + AIM_MORE * speed));

/** Seconds a vehicle takes to answer the wheel, on top of the frame before it is told and half the frame it lasts. */
const ANSWER_SECONDS = 0.12;

const wrap = (angle: number): number => angle - 2 * Math.PI * Math.round(angle / (2 * Math.PI));

export class RouteDriver {
  private readonly xs: number[] = [];
  private readonly zs: number[] = [];
  /** The speed each point can be taken at, m/s. */
  private readonly speeds: number[] = [];
  /** The line ends where it starts: it is driven round and round. */
  readonly closed: boolean;
  private index = -1;
  /** How this vehicle answers the wheel, beside the usual car. */
  private answer = 1;
  private last: { heading: number; steering: number } | undefined;
  private rounds = 0;

  constructor(line: readonly (readonly [number, number])[], options: RouteDriveOptions = {}) {
    const first = line[0];
    const end = line.at(-1);
    if (first === undefined || end === undefined || line.length < 2)
      throw new Error('a route needs two points at least');
    this.closed = line.length > 3 && Math.hypot(first[0] - end[0], first[1] - end[1]) <= CLOSED;
    let left = 0;
    for (let i = 1; i < line.length; i++) {
      const [ax, az] = line[i - 1] as readonly [number, number];
      const [bx, bz] = line[i] as readonly [number, number];
      const length = Math.hypot(bx - ax, bz - az);
      for (let d = left; d < length; d += STEP) {
        this.xs.push(ax + ((bx - ax) * d) / length);
        this.zs.push(az + ((bz - az) * d) / length);
      }
      left = (((left - length) % STEP) + STEP) % STEP;
    }
    if (!this.closed) {
      this.xs.push(end[0]);
      this.zs.push(end[1]);
    }
    this.smooth();
    this.pace(options);
  }

  /** Meters along the line now; grows past its length on a circuit. */
  get distance(): number {
    return (this.rounds * this.xs.length + Math.max(0, this.index)) * STEP;
  }

  /** The end of a line that is not a circuit has been reached. */
  get done(): boolean {
    return !this.closed && this.index >= this.xs.length - 2;
  }

  /** One frame at the wheel. */
  step(now: DriveAutopilotCar, dt: number): DriveAutopilotInput {
    const car = this.soon(now, dt);
    this.locate(car);
    if (this.done) return { throttle: 0, steering: 0, brake: true, driving: true };
    const forward: [number, number] = [Math.sin(car.heading), -Math.cos(car.heading)];
    const right: [number, number] = [Math.cos(car.heading), Math.sin(car.heading)];
    const ahead = this.at(this.index + Math.max(2, Math.round(aim(car.speed) / STEP)));
    const ax = (this.xs[ahead] as number) - car.x;
    const az = (this.zs[ahead] as number) - car.z;
    const reach = Math.max(2, Math.hypot(ax, az));
    const angle = Math.atan2(ax * right[0] + az * right[1], ax * forward[0] + az * forward[1]);
    this.watch(now, dt);
    // The arc that leads through the point ahead, and the push of the wheel that brings it.
    const turn = (2 * Math.sin(Math.max(-1.5, Math.min(1.5, angle)))) / reach;
    const steering = Math.max(-1, Math.min(1, turn / (this.answer * usualAnswer(car.speed))));
    this.last = { heading: now.heading, steering };
    // Facing well away from the line: round at a crawl.
    const target =
      Math.abs(angle) > 1 ? Math.min(5, this.target(car.speed)) : this.target(car.speed);
    const gap = target - car.speed;
    return {
      throttle: gap <= 0 ? 0 : Math.min(1, 0.25 + gap * 0.5),
      steering,
      brake: gap < -1,
      driving: true,
    };
  }

  /** Where the vehicle will be, and facing, by the time it feels what is decided now. */
  private soon(car: DriveAutopilotCar, dt: number): DriveAutopilotCar {
    const lag = Math.min(0.4, dt * 1.5 + ANSWER_SECONDS);
    const turning = this.last && dt > 0 ? wrap(car.heading - this.last.heading) / dt : 0;
    const heading = car.heading + Math.max(-1.5, Math.min(1.5, turning)) * lag;
    const way = (car.heading + heading) / 2;
    return {
      ...car,
      heading,
      x: car.x + Math.sin(way) * car.speed * lag,
      z: car.z - Math.cos(way) * car.speed * lag,
    };
  }

  /** The speed to be at by the time the pedals have answered. */
  private target(speed: number): number {
    const ahead = Math.round((speed * 0.15) / STEP);
    return Math.min(
      this.speeds[this.at(this.index)] as number,
      this.speeds[this.at(this.index + ahead)] as number,
    );
  }

  /** What the vehicle made of the last push of the wheel, remembered over a second or so. */
  private watch(car: DriveAutopilotCar, dt: number): void {
    const last = this.last;
    if (last === undefined || !(dt > 0) || car.speed < 3 || Math.abs(last.steering) < 0.08) return;
    const turned = wrap(car.heading - last.heading) / (car.speed * dt);
    const answer = turned / last.steering / usualAnswer(car.speed);
    if (!Number.isFinite(answer) || answer <= 0) return;
    const share = 1 - Math.exp(-dt / 0.6);
    this.answer += (Math.max(0.2, Math.min(3, answer)) - this.answer) * share;
  }

  private at(index: number): number {
    const count = this.xs.length;
    return this.closed
      ? ((index % count) + count) % count
      : Math.min(count - 1, Math.max(0, index));
  }

  /** The point of the line nearest the vehicle: near where it last was, or anywhere at first. */
  private locate(car: { x: number; z: number }): void {
    const count = this.xs.length;
    const near = (from: number, to: number): [number, number] => {
      let best = from;
      let least = Number.POSITIVE_INFINITY;
      for (let i = from; i <= to; i++) {
        const at = this.at(i);
        const away = Math.hypot((this.xs[at] as number) - car.x, (this.zs[at] as number) - car.z);
        if (away < least) {
          least = away;
          best = i;
        }
      }
      return [best, least];
    };
    if (this.index >= 0) {
      const last = this.index + Math.round(SEARCH / STEP);
      const [found, away] = near(this.index, this.closed ? last : Math.min(count - 1, last));
      if (away <= LOST) {
        if (found >= count) this.rounds++;
        this.index = this.at(found);
        return;
      }
    }
    this.index = near(0, count - 1)[0];
  }

  /** Round the corners a hand-drawn line has: no vehicle turns on a point. */
  private smooth(): void {
    for (let pass = 0; pass < 2; pass++) {
      const xs = [...this.xs];
      const zs = [...this.zs];
      for (let i = 0; i < xs.length; i++) {
        if (!this.closed && (i === 0 || i === xs.length - 1)) continue;
        let [x, z, n] = [0, 0, 0];
        const reach = this.closed ? 2 : Math.min(2, i, xs.length - 1 - i);
        for (let k = -reach; k <= reach; k++) {
          x += xs[this.at(i + k)] as number;
          z += zs[this.at(i + k)] as number;
          n++;
        }
        this.xs[i] = x / n;
        this.zs[i] = z / n;
      }
    }
  }

  /** How fast each point can be taken: the bend it is in, then the brakes before slower ones. */
  private pace({ speed = 40, grip = 5, braking = 5 }: RouteDriveOptions): void {
    const count = this.xs.length;
    for (let i = 0; i < count; i++) {
      const [a, b, c] = [this.at(i - SPAN), i, this.at(i + SPAN)];
      const inX = (this.xs[b] as number) - (this.xs[a] as number);
      const inZ = (this.zs[b] as number) - (this.zs[a] as number);
      const outX = (this.xs[c] as number) - (this.xs[b] as number);
      const outZ = (this.zs[c] as number) - (this.zs[b] as number);
      const turned = Math.abs(wrap(Math.atan2(outZ, outX) - Math.atan2(inZ, inX)));
      const length = (Math.hypot(inX, inZ) + Math.hypot(outX, outZ)) / 2;
      const bend = length > 0.1 ? turned / length : 0;
      this.speeds.push(
        bend > 1e-4 ? Math.min(speed, Math.sqrt(grip / bend), steerable(bend)) : speed,
      );
    }
    if (!this.closed) this.speeds[count - 1] = 0;
    // Twice round a circuit, for the bend after its line.
    for (let i = (this.closed ? 2 : 1) * count - 2; i >= 0; i--) {
      const after = this.speeds[this.at(i + 1)] as number;
      const here = this.at(i);
      this.speeds[here] = Math.min(
        this.speeds[here] as number,
        Math.sqrt(after * after + 2 * braking * STEP),
      );
    }
  }
}
