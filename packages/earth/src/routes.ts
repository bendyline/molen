// @bendyline/molen-earth/routes — driving a line without a view: the driver a view puts at the wheel
// (`view.setAutopilot(true, { route })`) and the car solver under it, stepped as fast as they go.
// Pure: no three.js and no Earth view, so it runs in Node, where a tool that lays out a course can
// ask whether it can be driven at all, how long a lap takes, and what line a ghost should drive.

import {
  initialVehicleState,
  stepVehicle,
  type VehicleEnvironment,
  type VehicleInputData,
  type VehicleStateData,
} from '@bendyline/molen-kernel/vehicles';
import type { VehicleSpec } from '@bendyline/molen-schema';
import { type RouteDriveOptions, RouteDriver, routeVehicle } from './client/route-driver';

export {
  type RouteDriveOptions,
  RouteDriver,
  type RouteVehicle,
  routeVehicle,
} from './client/route-driver';

/** A line in level meters: X to the east, Z to the south, as a view's world has them. */
export type RouteLine = readonly (readonly [x: number, z: number])[];

/** Where the vehicle was at a moment of the drive. */
export interface RouteMoment {
  seconds: number;
  x: number;
  /** Height of the ground it stood on, meters. */
  y: number;
  z: number;
  /** Compass heading, radians: 0 north (−Z), π/2 east. */
  heading: number;
  /** m/s. */
  speed: number;
  /** Meters along the line so far; past its length on a circuit's later rounds. */
  distance: number;
  /** Meters off the line. */
  stray: number;
}

export interface RouteTrialOptions extends RouteDriveOptions {
  /** Give up after so long (default 600 s). */
  seconds?: number;
  /** Rounds of a circuit to drive (default 1). A line with two ends is driven once. */
  rounds?: number;
  /** Meters along the line at which the drive is over, still at speed: a finish line with road after it. */
  until?: number;
  /** Give up once it is this many meters off the line: it does not keep to it, whatever comes after. */
  astray?: number;
  /** Simulation ticks a second (default 60). */
  hz?: number;
  /**
   * Ticks between the driver's looks at the road, and before what it decides is felt: a view's
   * frame. The default, 1, is a driver as quick as the simulation.
   */
  ticks?: number;
  /** Height of the ground, meters (default level). */
  groundHeight?: (x: number, z: number) => number;
  /** What it drives on (default dry pavement). */
  surface?: VehicleEnvironment['surface'];
  weather?: VehicleEnvironment['weather'];
  /** Seconds between the moments kept (default 0.25). */
  every?: number;
}

export interface RouteTrial {
  /** Seconds the drive took from a standing start; undefined when it never got there. */
  finished: number | undefined;
  /** The line's length, meters. */
  length: number;
  /** The farthest it strayed from the line, meters. */
  stray: number;
  /** The most speed it reached, m/s. */
  fastest: number;
  moments: RouteMoment[];
}

/** Distance from a point to the nearest part of a line, meters. */
function offLine(line: RouteLine, x: number, z: number): number {
  let least = Number.POSITIVE_INFINITY;
  for (let i = 1; i < line.length; i++) {
    const [ax, az] = line[i - 1] as readonly [number, number];
    const [bx, bz] = line[i] as readonly [number, number];
    const squared = (bx - ax) ** 2 + (bz - az) ** 2;
    const share =
      squared === 0
        ? 0
        : Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / squared));
    least = Math.min(least, Math.hypot(x - ax - share * (bx - ax), z - az - share * (bz - az)));
  }
  return least;
}

/**
 * Drive `line` from a standing start at its first point, facing along it, with the vehicle `spec`
 * describes. A line that ends where it starts is a circuit. There is nothing beside the road to
 * hit: `stray` says how far from the line the vehicle got, for a caller to hold against its width.
 */
export function driveRoute(
  spec: VehicleSpec,
  line: RouteLine,
  {
    seconds = 600,
    rounds = 1,
    until,
    astray = Number.POSITIVE_INFINITY,
    hz = 60,
    ticks = 1,
    groundHeight = () => 0,
    surface,
    weather,
    every = 0.25,
    ...pace
  }: RouteTrialOptions = {},
): RouteTrial {
  const driver = new RouteDriver(line, pace, routeVehicle(spec));
  const [first, second] = line as [readonly [number, number], readonly [number, number]];
  let length = 0;
  for (let i = 1; i < line.length; i++) {
    const [ax, az] = line[i - 1] as readonly [number, number];
    const [bx, bz] = line[i] as readonly [number, number];
    length += Math.hypot(bx - ax, bz - az);
  }
  // Kernel yaw: forward is (sin yaw, cos yaw).
  const yaw = Math.atan2(second[0] - first[0], second[1] - first[1]);
  let transform: Parameters<typeof stepVehicle>[0] = {
    pos: [first[0], groundHeight(first[0], first[1]), first[1]],
    rot: [0, Math.sin(yaw / 2), 0, Math.cos(yaw / 2)],
  };
  let state: VehicleStateData = initialVehicleState(yaw);
  const environment: VehicleEnvironment = { groundHeight };
  if (surface !== undefined) environment.surface = surface;
  if (weather !== undefined) environment.weather = weather;
  const moments: RouteMoment[] = [];
  const goal = until ?? (driver.closed ? length * rounds : length);
  let fastest = 0;
  let stray = 0;
  let input: VehicleInputData = { throttle: 0, steering: 0, brake: false };
  let decided = input;
  const keep = Math.max(1, Math.round(every * hz));
  for (let tick = 0; tick < seconds * hz; tick++) {
    const [x, y, z] = transform.pos;
    const forward = Math.atan2(
      2 * (transform.rot[0] * transform.rot[2] + transform.rot[3] * transform.rot[1]),
      1 - 2 * (transform.rot[0] ** 2 + transform.rot[1] ** 2),
    );
    const heading = Math.atan2(Math.sin(forward), -Math.cos(forward));
    if (tick % ticks === 0) {
      input = decided;
      const asked = driver.step({ x, z, heading, speed: state.speed }, ticks / hz);
      decided = { throttle: asked.throttle, steering: asked.steering, brake: asked.brake };
      if (ticks === 1) input = decided;
    }
    const done = driver.done || driver.distance >= goal;
    if (tick % keep === 0 || done) {
      const off = offLine(line, x, z);
      stray = Math.max(stray, off);
      moments.push({
        seconds: tick / hz,
        x,
        y,
        z,
        heading,
        speed: state.speed,
        distance: driver.distance,
        stray: off,
      });
    }
    if (done) return { finished: tick / hz, length, stray, fastest, moments };
    if (stray > astray) break;
    const next = stepVehicle(transform, state, input, spec, 1 / hz, {
      ...environment,
      time: tick / hz,
    });
    transform = next.transform;
    state = next.state;
    fastest = Math.max(fastest, state.speed);
  }
  return { finished: undefined, length, stray, fastest, moments };
}
