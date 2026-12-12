/**
 * Pavement edges at grade: the ground a wheel stands on beside the open edge of a draped surface.
 *
 * Earth's surfaces are draped over the terrain grid at heights that keep them apart in the depth
 * buffer, not at heights anything stands at: land cover 0.18 m above the grid, streets 0.32,
 * footpaths 0.43, sidewalks 0.45, airport pavement 0.48. Read as solid ground, the edge where one
 * meets another (a street and the lawn beside it, a taxiway and the grass) was a ledge of 10 to 50
 * cm with nothing under it, and vehicles met it as one: a car crossing a lawn edge at 30 mph
 * struck it nearly to a stop, at 80 mph it went over, and an airliner taxiing off a taxiway at 10
 * kt was thrown into the air coming back onto it.
 *
 * Built, such edges meet flush. So the lower ground beside an edge is raised toward the edge at a
 * gentle grade (`gradedSupport`): a wheel rolls up onto the higher surface over a meter or a few,
 * and a driver still feels the rise. The higher surface itself is untouched, so a vehicle on it
 * stands exactly where it is drawn; only beside it does a wheel ride a few centimeters above the
 * lower surface. An edge with a face under it, a curb's riser or a wall, is a real step and stays
 * one, as does anything taller than the drape's lifts (`maxRise`).
 *
 * Only ground is graded toward (`ground`): what stands on the ground is not an edge of it. Any
 * level face did once, and the top of a hydrant or a bollard 40 to 50 cm up, a bike rack, a bench,
 * a desk seen through a shop's door, raised the open street round it for five meters, a mound
 * nobody could see that threw a car up as it drove past (Pike Place, Seattle). Their sides did not
 * stop it: the way to the edge is checked just above the street, under a cap or a seat.
 *
 * Used by EarthVehicles' `support`, over the collision neighborhood its contacts use. Aircraft
 * stand on airport pavement through molen-terrain's `sampleAirportSupport`, which grades the
 * pavement's edge the same way.
 */
import type { CollisionTree } from '@bendyline/molen-client/navigation';
import * as THREE from 'three';

export interface PavementEdgeGrade {
  /** Rise over run at which the ground beside an open edge rises to it. */
  grade: number;
  /** Lowest step that is graded, m: paint, joints and seams below it are spanned by the tire. */
  minRise: number;
  /** Tallest step that is a drape's lift rather than a ledge, m. */
  maxRise: number;
}

/**
 * Cars: a lawn's 14 cm edge is met over 1.4 m, a 48 cm taxiway edge over 4.8 m. Steeper grades
 * still threw a sports car off a 30 cm edge at 50 km/h; at this one no car tried, square or
 * oblique, struck an edge or went over at any speed up to 130 km/h.
 */
export const VEHICLE_PAVEMENT_EDGES: PavementEdgeGrade = {
  grade: 0.1,
  minRise: 0.05,
  maxRise: 0.55,
};

/** A face this near upright under an edge is its riser; nearer level, a surface to grade toward. */
const RISER_NORMAL = 0.5;
const LEVEL_NORMAL = 0.8;
/** Height above the lower ground (m) at which the way to an edge is checked for a face under it. */
const RISER_PROBE = 0.05;
/** Ground steeper than this has no draped edges worth grading. */
const MAX_GROUND_SLOPE = 0.6;
/** Graded edges tried for a riser at each point, highest first, before the point is left as it is. */
const MAX_TRIES = 4;

const box = new THREE.Box3();
const ray = new THREE.Ray();
const hit = new THREE.Vector3();
const risers: THREE.Triangle[] = [];
const candidates: { value: number; x: number; z: number; low: number }[] = [];
const pool: { value: number; x: number; z: number; low: number }[] = [];

/** The point of triangle abc's plan nearest (px, pz), and the triangle's height there. */
function nearestInPlan(
  t: THREE.Triangle,
  px: number,
  pz: number,
  out: { x: number; z: number; y: number; d: number },
): boolean {
  const { a, b, c } = t;
  const det = (b.z - c.z) * (a.x - c.x) + (c.x - b.x) * (a.z - c.z);
  if (Math.abs(det) < 1e-9) return false;
  const bary = (x: number, z: number): [number, number] => [
    ((b.z - c.z) * (x - c.x) + (c.x - b.x) * (z - c.z)) / det,
    ((c.z - a.z) * (x - c.x) + (a.x - c.x) * (z - c.z)) / det,
  ];
  let [u, v] = bary(px, pz);
  let x = px,
    z = pz;
  if (u < 0 || v < 0 || u + v > 1) {
    // Outside: the nearest point on its nearest side.
    let best = Infinity;
    for (const [p, q] of [
      [a, b],
      [b, c],
      [c, a],
    ] as const) {
      const ex = q.x - p.x,
        ez = q.z - p.z;
      const length = ex * ex + ez * ez;
      const s =
        length > 0 ? Math.max(0, Math.min(1, ((px - p.x) * ex + (pz - p.z) * ez) / length)) : 0;
      const sx = p.x + ex * s,
        sz = p.z + ez * s;
      const d = (sx - px) * (sx - px) + (sz - pz) * (sz - pz);
      if (d < best) {
        best = d;
        x = sx;
        z = sz;
      }
    }
    [u, v] = bary(x, z);
  }
  out.x = x;
  out.z = z;
  out.y = u * a.y + v * b.y + (1 - u - v) * c.y;
  out.d = Math.hypot(x - px, z - pz);
  return true;
}

const near = { x: 0, z: 0, y: 0, d: 0 };

/**
 * The ground under a wheel at (x, z), in `tree`'s frame, where the surface under it is `height`:
 * raised toward any open edge of a higher draped surface within reach, at `edges.grade`.
 * `slope` is the gradient of the ground the wheel is on (rise per meter along x and z), so that a
 * surface uphill is not taken for a step; `ceiling` is the highest surface that may count (a deck
 * overhead does not). `ground` picks the level faces that are ground, whose edges are graded
 * toward (default: every level face); every upright face still counts as a riser. Returns
 * `height` where no edge is near.
 */
export function gradedSupport(
  tree: CollisionTree,
  x: number,
  z: number,
  height: number,
  ceiling: number,
  slope: readonly [number, number],
  edges: PavementEdgeGrade = VEHICLE_PAVEMENT_EDGES,
  ground?: (triangle: THREE.Triangle) => boolean,
): number {
  const [gx, gz] = slope;
  const steep = Math.hypot(gx, gz);
  if (!(steep <= MAX_GROUND_SLOPE) || !(edges.grade > 0) || !Number.isFinite(height)) return height;
  const reach = edges.maxRise / edges.grade;
  const lean = reach * steep;
  box.min.set(x - reach, height - lean - 0.01, z - reach);
  box.max.set(x + reach, Math.min(ceiling, height + edges.maxRise + lean), z + reach);
  risers.length = 0;
  candidates.length = 0;
  let used = 0;
  tree.forEachTriangleIn(box, (triangle) => {
    const { a, b, c } = triangle;
    // Quick plan and height rejection before any arithmetic of its own.
    if (
      Math.max(a.x, b.x, c.x) < box.min.x ||
      Math.min(a.x, b.x, c.x) > box.max.x ||
      Math.max(a.z, b.z, c.z) < box.min.z ||
      Math.min(a.z, b.z, c.z) > box.max.z ||
      Math.max(a.y, b.y, c.y) < box.min.y ||
      Math.min(a.y, b.y, c.y) > box.max.y
    )
      return;
    const ux = b.x - a.x,
      uy = b.y - a.y,
      uz = b.z - a.z;
    const vx = c.x - a.x,
      vy = c.y - a.y,
      vz = c.z - a.z;
    const nx = uy * vz - uz * vy,
      ny = uz * vx - ux * vz,
      nz = ux * vy - uy * vx;
    const length = Math.hypot(nx, ny, nz);
    if (!(length > 1e-12)) return;
    const up = ny / length;
    if (Math.abs(up) < RISER_NORMAL) {
      risers.push(triangle);
      return;
    }
    if (up < LEVEL_NORMAL) return;
    if (ground !== undefined && !ground(triangle)) return;
    if (!nearestInPlan(triangle, x, z, near) || near.d > reach) return;
    if (near.y > ceiling) return;
    const dx = near.x - x,
      dz = near.z - z;
    // The lower ground carried on to that point at the terrain's slope.
    const low = height + gx * dx + gz * dz;
    const rise = near.y - low;
    if (rise < edges.minRise || rise > edges.maxRise) return;
    const value = height + rise - near.d * edges.grade;
    if (value <= height) return;
    const entry = pool[used] ?? { value: 0, x: 0, z: 0, low: 0 };
    pool[used++] = entry;
    entry.value = value;
    entry.x = near.x;
    entry.z = near.z;
    entry.low = low;
    candidates.push(entry);
  });
  if (candidates.length === 0) return height;
  candidates.sort((p, q) => q.value - p.value);
  for (let i = 0; i < Math.min(MAX_TRIES, candidates.length); i++) {
    const candidate = candidates[i] as (typeof candidates)[number];
    // The way from the wheel to the edge, just above the lower ground: a curb's riser or a wall
    // across it makes the edge a real step.
    ray.origin.set(x, height + RISER_PROBE, z);
    ray.direction.set(candidate.x - x, candidate.low - height, candidate.z - z);
    const distance = ray.direction.length();
    if (distance < 1e-6) return candidate.value;
    ray.direction.multiplyScalar(1 / distance);
    let blocked = false;
    for (const riser of risers) {
      const at = ray.intersectTriangle(riser.a, riser.b, riser.c, false, hit);
      if (at !== null && at.distanceTo(ray.origin) <= distance + 0.02) {
        blocked = true;
        break;
      }
    }
    if (!blocked) return candidate.value;
  }
  return height;
}
