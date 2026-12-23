/**
 * Rail cars off the rails: each slides, slews and leans to rest as a rigid body on the ground,
 * shoving and shoved by the cars it meets. `vehicleState.derailed` marks one; its motion is in
 * the state's own `speed`, `lateralSpeed`, `yawRate` and `vy`, so a car at rest costs nothing.
 */
import type { VehicleData, VehicleSpec } from '@bendyline/molen-schema';
import { type ComponentType, defineComponent, Transform, type TransformData } from './component';
import { dmath as m } from './dmath';
import { vehicleRotation } from './vehicle-rotation';
import type { VehicleStateData } from './vehicles';
import type { World } from './world';

const Vehicle: ComponentType<VehicleData> = defineComponent<VehicleData>('vehicle');
const VehicleState: ComponentType<VehicleStateData> =
  defineComponent<VehicleStateData>('vehicleState');

const G = 9.81;
/** Deceleration of a car ploughing through ballast and earth, m/s², and of its slewing, rad/s². */
const SLIDE = 3.6;
const SLEW = 1.1;
/** How fast a car leans over, rad/s, and how far its wheels sink in, meters. */
const LEAN_RATE = 1.3;
const SINK = 0.12;
/** Steepest a derailed car lies along the ground, radians. */
const MAX_PITCH = 0.35;
/** Overlap left between touching bodies, meters, and how much of a hit they give back. */
const SLOP = 0.02;
const RESTITUTION = 0.05;

/** A rail car's footprint in motion: derailed, or on its rails and not to be moved. */
export interface RailBody {
  id: string;
  x: number;
  z: number;
  yaw: number;
  /** Half its length and width, meters. */
  halfLength: number;
  halfWidth: number;
  vx: number;
  vz: number;
  yawRate: number;
  /** Inverse mass and yaw inertia: zero for a car on its rails. */
  inverseMass: number;
  inverseInertia: number;
}

/** Whether a derailed car still moves (or has yet to lean to where it will lie). */
export function derailedMoving(state: Readonly<VehicleStateData>): boolean {
  return (
    state.derailed !== undefined &&
    (state.speed !== 0 ||
      (state.lateralSpeed ?? 0) !== 0 ||
      (state.yawRate ?? 0) !== 0 ||
      state.vy !== 0 ||
      m.abs(state.derailed.lean - state.roll) > 1e-3)
  );
}

/** The footprint of a rail car as it stands, moving as its state says. */
export function railBody(
  id: string,
  t: Readonly<TransformData>,
  state: Readonly<VehicleStateData>,
  spec: VehicleSpec,
): RailBody {
  const fx = m.sin(state.yaw),
    fz = m.cos(state.yaw);
  const slide = state.derailed !== undefined ? (state.lateralSpeed ?? 0) : 0;
  const loose = state.derailed !== undefined;
  return {
    id,
    x: t.pos[0],
    z: t.pos[2],
    yaw: state.yaw,
    halfLength: spec.length / 2,
    halfWidth: spec.width / 2,
    vx: fx * state.speed + fz * slide,
    vz: fz * state.speed - fx * slide,
    yawRate: loose ? (state.yawRate ?? 0) : 0,
    inverseMass: loose ? 1 / spec.mass : 0,
    inverseInertia: loose
      ? 12 / (spec.mass * (spec.length * spec.length + spec.width * spec.width))
      : 0,
  };
}

/** How two footprints overlap: the shortest way apart, from `a` toward `b`; undefined if clear. */
export function railOverlap(
  a: RailBody,
  b: RailBody,
): { nx: number; nz: number; depth: number } | undefined {
  const dx = b.x - a.x,
    dz = b.z - a.z;
  const reach = a.halfLength + a.halfWidth + b.halfLength + b.halfWidth;
  if (m.abs(dx) > reach || m.abs(dz) > reach) return undefined;
  const afx = m.sin(a.yaw),
    afz = m.cos(a.yaw),
    bfx = m.sin(b.yaw),
    bfz = m.cos(b.yaw);
  let best: { nx: number; nz: number; depth: number } | undefined;
  for (const [nx, nz] of [
    [afx, afz],
    [afz, -afx],
    [bfx, bfz],
    [bfz, -bfx],
  ] as const) {
    const apart = dx * nx + dz * nz;
    const ra = a.halfLength * m.abs(afx * nx + afz * nz) + a.halfWidth * m.abs(afz * nx - afx * nz);
    const rb = b.halfLength * m.abs(bfx * nx + bfz * nz) + b.halfWidth * m.abs(bfz * nx - bfx * nz);
    const depth = ra + rb - m.abs(apart);
    if (depth <= 0) return undefined;
    if (!best || depth < best.depth) {
      const sense = apart < 0 ? -1 : 1;
      best = { nx: nx * sense, nz: nz * sense, depth };
    }
  }
  return best;
}

/** Corners of `a` inside `b`, added to a running sum. */
function cornersInside(a: RailBody, b: RailBody, sum: { x: number; z: number; n: number }): void {
  const fx = m.sin(a.yaw),
    fz = m.cos(a.yaw),
    gx = m.sin(b.yaw),
    gz = m.cos(b.yaw);
  for (const along of [a.halfLength, -a.halfLength])
    for (const across of [a.halfWidth, -a.halfWidth]) {
      const x = a.x + fx * along + fz * across,
        z = a.z + fz * along - fx * across;
      const dx = x - b.x,
        dz = z - b.z;
      if (m.abs(dx * gx + dz * gz) > b.halfLength || m.abs(dx * gz - dz * gx) > b.halfWidth)
        continue;
      sum.x += x;
      sum.z += z;
      sum.n++;
    }
}

/** Push two overlapping bodies apart and take out the speed they close at. */
function separate(a: RailBody, b: RailBody): boolean {
  const total = a.inverseMass + b.inverseMass;
  if (total === 0) return false;
  const hit = railOverlap(a, b);
  if (!hit || hit.depth <= SLOP) return false;
  const { nx, nz } = hit;
  const sum = { x: 0, z: 0, n: 0 };
  cornersInside(a, b, sum);
  cornersInside(b, a, sum);
  const px = sum.n ? sum.x / sum.n : (a.x + b.x) / 2,
    pz = sum.n ? sum.z / sum.n : (a.z + b.z) / 2;
  const move = (hit.depth - SLOP) / total;
  a.x -= nx * move * a.inverseMass;
  a.z -= nz * move * a.inverseMass;
  b.x += nx * move * b.inverseMass;
  b.z += nz * move * b.inverseMass;
  // A point r from a body turning at w moves at w (rz, -rx).
  const ax = px - a.x,
    az = pz - a.z,
    bx = px - b.x,
    bz = pz - b.z;
  const closing =
    (b.vx + b.yawRate * bz - a.vx - a.yawRate * az) * nx +
    (b.vz - b.yawRate * bx - a.vz + a.yawRate * ax) * nz;
  if (closing >= 0) return true;
  const armA = az * nx - ax * nz,
    armB = bz * nx - bx * nz;
  const impulse =
    (-(1 + RESTITUTION) * closing) /
    (total + armA * armA * a.inverseInertia + armB * armB * b.inverseInertia);
  a.vx -= impulse * nx * a.inverseMass;
  a.vz -= impulse * nz * a.inverseMass;
  a.yawRate -= impulse * armA * a.inverseInertia;
  b.vx += impulse * nx * b.inverseMass;
  b.vz += impulse * nz * b.inverseMass;
  b.yawRate += impulse * armB * b.inverseInertia;
  return true;
}

/** Slide one derailed car for `dt` seconds: friction, slewing, leaning over, and the ground. */
function slide(
  t: Readonly<TransformData>,
  state: Readonly<VehicleStateData>,
  spec: VehicleSpec,
  dt: number,
  groundHeight: (x: number, z: number, y?: number) => number | undefined,
): { transform: TransformData; state: VehicleStateData } {
  const body = railBody('', t, state, spec);
  const speed = m.hypot(body.vx, body.vz);
  const left = speed > 0 ? m.max(0, 1 - (SLIDE * dt) / speed) : 0;
  const vx = body.vx * left,
    vz = body.vz * left;
  const slew = body.yawRate;
  const yawRate = m.abs(slew) <= SLEW * dt ? 0 : slew - m.sign(slew) * SLEW * dt;
  const x = t.pos[0] + vx * dt,
    z = t.pos[2] + vz * dt;
  const yaw = state.yaw + yawRate * dt;
  const lean = state.derailed?.lean ?? 0;
  const roll = state.roll + m.clamp(lean - state.roll, -LEAN_RATE * dt, LEAN_RATE * dt);
  // It lies on the ground under its ends, its low side down on it.
  const half = (spec.rail?.truckCenters ?? spec.wheelbase) / 2;
  const fx = m.sin(yaw),
    fz = m.cos(yaw);
  const y0 = t.pos[1];
  const front = groundHeight(x + fx * half, z + fz * half, y0 + 1),
    rear = groundHeight(x - fx * half, z - fz * half, y0 + 1);
  let y = y0;
  let vy = 0;
  let pitch = state.pitch;
  if (front !== undefined && rear !== undefined) {
    const rest = (front + rear) / 2 + (spec.width / 2) * m.abs(m.sin(roll)) - SINK;
    if (y0 > rest + 1e-3) {
      vy = state.vy - G * dt;
      y = y0 + vy * dt;
      if (y <= rest) {
        y = rest;
        vy = 0;
      }
    } else y = m.min(rest, y0 + 6 * dt);
    const slope = m.clamp(m.atan2(rear - front, 2 * half), -MAX_PITCH, MAX_PITCH);
    pitch += m.clamp(slope - pitch, -0.6 * dt, 0.6 * dt);
  }
  const gx = m.sin(yaw),
    gz = m.cos(yaw);
  return {
    transform: { ...t, pos: [x, y, z], rot: vehicleRotation(yaw, pitch, roll) },
    state: {
      ...state,
      speed: vx * gx + vz * gz,
      lateralSpeed: vx * gz - vz * gx,
      yawRate,
      yaw,
      pitch,
      roll,
      vy,
      grounded: vy === 0,
    },
  };
}

/**
 * Step every derailed car among `rails` (the world's rail vehicles): those that move slide on,
 * and none is left inside another car, on the rails or off them.
 */
export function stepDerailed(
  world: World,
  rails: readonly string[],
  dt: number,
  groundHeight: (x: number, z: number, y?: number) => number | undefined,
): void {
  const wrecks: string[] = [];
  let moving = false;
  for (const id of rails) {
    const state = world.get(id, VehicleState);
    if (state === undefined) continue;
    if (state.derailed === undefined) {
      moving ||= state.speed !== 0;
      continue;
    }
    wrecks.push(id);
    if (!derailedMoving(state)) continue;
    moving = true;
    const t = world.get(id, Transform);
    const spec = world.get(id, Vehicle)?.spec;
    if (!t || !spec) continue;
    const next = slide(t, state, spec, dt, groundHeight);
    world.set(id, Transform, next.transform);
    world.set(id, VehicleState, next.state);
  }
  if (!moving || wrecks.length === 0) return;
  const bodies = new Map<string, RailBody>();
  const bodyOf = (id: string): RailBody | undefined => {
    let body = bodies.get(id);
    if (body === undefined) {
      const t = world.get(id, Transform);
      const state = world.get(id, VehicleState);
      const spec = world.get(id, Vehicle)?.spec;
      if (!t || !state || !spec) return undefined;
      body = railBody(id, t, state, spec);
      bodies.set(id, body);
    }
    return body;
  };
  const still = (body: RailBody): boolean => body.vx === 0 && body.vz === 0 && body.yawRate === 0;
  const touched = new Set<RailBody>();
  for (const [i, id] of wrecks.entries()) {
    const a = bodyOf(id);
    if (!a) continue;
    const y = world.get(id, Transform)?.pos[1] ?? 0;
    for (const other of rails) {
      // Each pair of wrecks once.
      const at = wrecks.indexOf(other);
      if (at >= 0 && at <= i) continue;
      const b = bodyOf(other);
      if (!b || (still(a) && still(b))) continue;
      if (m.abs((world.get(other, Transform)?.pos[1] ?? 0) - y) > 4) continue;
      if (!separate(a, b)) continue;
      touched.add(a);
      if (at >= 0) touched.add(b);
    }
  }
  for (const body of touched) {
    const t = world.get(body.id, Transform);
    const state = world.get(body.id, VehicleState);
    if (!t || !state) continue;
    const fx = m.sin(body.yaw),
      fz = m.cos(body.yaw);
    world.set(body.id, Transform, { ...t, pos: [body.x, t.pos[1], body.z] });
    world.set(body.id, VehicleState, {
      ...state,
      speed: body.vx * fx + body.vz * fz,
      lateralSpeed: body.vx * fz - body.vz * fx,
      yawRate: body.yawRate,
    });
  }
}
