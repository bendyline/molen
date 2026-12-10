import type {
  AircraftCollisionProbe,
  AircraftContact,
  VehicleCollisionPart,
  VehicleDamageState,
  VehicleSpec,
} from '@bendyline/molen-schema';
import type { TransformData } from './component';
import { dmath as m } from './dmath';
import { applyPlanarContactImpulse, type PlanarBody, planarIncoming } from './dynamics/contact';
import { quatFromAxisAngle, quatRotateVec3 } from './math3d';

type Vec3 = [number, number, number];

/**
 * `v` turned by the unit quaternion `q`, written to `out`: quatRotateVec3's arithmetic,
 * without the arrays (it runs for every probe of every vehicle each physics tick).
 */
function rotateInto(q: readonly number[], vx: number, vy: number, vz: number, out: number[]): void {
  const qx = q[0] as number,
    qy = q[1] as number,
    qz = q[2] as number,
    qw = q[3] as number;
  const tx = 2 * (qy * vz - qz * vy);
  const ty = 2 * (qz * vx - qx * vz);
  const tz = 2 * (qx * vy - qy * vx);
  out[0] = vx + qw * tx + qy * tz - qz * ty;
  out[1] = vy + qw * ty + qz * tx - qx * tz;
  out[2] = vz + qw * tz + qx * ty - qy * tx;
}

const hinged: number[] = [0, 0, 0];
const turned: number[] = [0, 0, 0];

export function vehiclePartProbes(
  t: TransformData,
  spec: VehicleSpec,
  state: VehicleDamageState & { actuators?: Record<string, number> },
): AircraftCollisionProbe[] {
  const probes: AircraftCollisionProbe[] = [];
  for (const part of spec.collisionParts ?? []) {
    if (state.damage?.[part.id]?.detached) continue;
    const hinge = part.hinge;
    // The same turn for every probe of the part.
    const swing =
      hinge === undefined
        ? undefined
        : quatFromAxisAngle(hinge.axis, hinge.angle * (state.actuators?.[hinge.actuator] ?? 0));
    for (const local of part.probes) {
      let x = local[0],
        y = local[1],
        z = local[2];
      if (hinge !== undefined && swing !== undefined) {
        rotateInto(
          swing,
          x - (hinge.pivot[0] ?? 0),
          y - (hinge.pivot[1] ?? 0),
          z - (hinge.pivot[2] ?? 0),
          hinged,
        );
        x = (hinged[0] as number) + (hinge.pivot[0] ?? 0);
        y = (hinged[1] as number) + (hinge.pivot[1] ?? 0);
        z = (hinged[2] as number) + (hinge.pivot[2] ?? 0);
      }
      rotateInto(t.rot, x, y, z, turned);
      probes.push({
        part: part.id,
        center: [
          (turned[0] as number) + (t.pos[0] ?? 0),
          (turned[1] as number) + (t.pos[1] ?? 0),
          (turned[2] as number) + (t.pos[2] ?? 0),
        ],
        radius: part.radius,
      });
    }
  }
  return probes;
}

export function vehiclePartAuthority(
  spec: VehicleSpec,
  state: VehicleDamageState,
  role: VehicleCollisionPart['role'],
): number {
  const parts = spec.collisionParts?.filter((p) => p.role === role) ?? [];
  return parts.length
    ? parts.reduce((sum, p) => sum + (state.damage?.[p.id]?.detached ? 0 : 1), 0) / parts.length
    : 1;
}

/** Contact speed damages only the touched joint. Returns the largest closing speed. */
export function resolveVehiclePartContacts(
  t: TransformData,
  state: VehicleDamageState,
  spec: VehicleSpec,
  contacts: readonly AircraftContact[],
  motion: { velocity: Vec3; yawRate: number },
  travel: number,
  transferImpulse = true,
): number {
  const seen = new Set<string>();
  const com = quatRotateVec3(t.rot, spec.centerOfMass).map((v, i) => v + (t.pos[i] ?? 0)) as Vec3;
  // On its wheels a car moves in the plane of its road: the contact pushes and turns it there.
  const body: PlanarBody = {
    mass: spec.mass,
    yawInertia: spec.yawInertia ?? (spec.mass * (spec.length ** 2 + spec.width ** 2)) / 12,
    velocity: motion.velocity,
    yawRate: motion.yawRate,
  };
  let impact = 0;
  const ordered = contacts
    .filter((c) => c.depth >= 0 && [...c.point, ...c.normal, c.depth].every(Number.isFinite))
    .map((c) => ({
      ...c,
      normal: c.normal.map((v) => v / m.max(1e-9, m.hypot(...c.normal))) as Vec3,
    }))
    .sort((a, b) => {
      if (a.part !== b.part) return a.part < b.part ? -1 : 1;
      return (
        b.depth - a.depth ||
        a.point[0] - b.point[0] ||
        a.point[1] - b.point[1] ||
        a.point[2] - b.point[2] ||
        a.normal[0] - b.normal[0] ||
        a.normal[1] - b.normal[1] ||
        a.normal[2] - b.normal[2]
      );
    });
  for (const contact of ordered) {
    const part = spec.collisionParts?.find((p) => p.id === contact.part);
    if (!part || state.damage?.[part.id]?.detached || seen.has(part.id)) continue;
    const arm: Vec3 = contact.point.map((v, i) => v - (com[i] ?? 0)) as Vec3;
    const incoming = planarIncoming(body, arm, contact.normal);
    if (incoming <= 0) continue;
    seen.add(part.id);
    impact = m.max(impact, incoming);
    const integrity = m.max(
      0,
      (state.damage?.[part.id]?.integrity ?? 1) -
        (incoming > 2 ? (incoming / part.breakSpeed) ** 2 : 0),
    );
    const detached = integrity === 0;
    if (incoming > 2) state.damage = { ...state.damage, [part.id]: { integrity, detached } };
    if (detached) {
      const offset = quatRotateVec3(t.rot, part.center);
      const center = offset.map((v, i) => v + (t.pos[i] ?? 0)) as Vec3;
      state.debris = [
        ...(state.debris ?? []),
        {
          part: part.id,
          pos: center,
          rot: [...t.rot],
          velocity: [
            (motion.velocity[0] +
              body.yawRate * (center[2] - com[2]) +
              contact.normal[0] * incoming * 0.2) *
              travel,
            motion.velocity[1] + m.min(2, incoming * 0.1),
            (motion.velocity[2] -
              body.yawRate * (center[0] - com[0]) +
              contact.normal[2] * incoming * 0.2) *
              travel,
          ],
          angularVelocity: [0, body.yawRate, incoming * 0.15 * m.sign(part.center[0])],
          age: 0,
        },
      ];
    }
    // Ground support already resolves the vertical axis. Parts transfer horizontal impact
    // and yaw only; separation caps the impulse that a mirror or wheel can carry.
    if (!transferImpulse) continue;
    const joint = detached
      ? m.min(1, part.breakSpeed / incoming) * m.min(0.25, part.massFraction * 3)
      : 1;
    // Pushed by what the car's horizontal motion closes on it: the plane's own rise and fall
    // is the support's to answer.
    const pushing = planarIncoming(body, arm, [contact.normal[0], 0, contact.normal[2]]);
    if (pushing > 0)
      applyPlanarContactImpulse(body, arm, contact.normal, pushing, { bounce: 1.05, joint });
    motion.yawRate = body.yawRate;
  }
  return impact;
}
