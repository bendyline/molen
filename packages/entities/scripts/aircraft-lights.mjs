/**
 * Where each aircraft type's lamps go: position lights, beacons and strobes, landing, taxi,
 * turnoff and logo lights, the cockpit flood and lit cabin windows (`spec.visual.lights`, see
 * `@bendyline/molen-schema`'s aircraft-lights.ts). Read from the type's own model, never edited:
 *
 * 1. Lenses. Most generated models already carry the lenses of their position lights and
 *    beacons as small red and green parts (`detail-red`, `detail-green`, `nav-light-red`, ...).
 *    A red and a green lens mirrored across the centreline are the left and right position
 *    lights; a small red lens on the centreline is a beacon. Their centres are the lamps.
 * 2. Surfaces. Where a model has no lenses the lamps are found on its skin: the outermost points
 *    of the wingtips at the wing's own height, the rearmost point of the tail, the top of the
 *    fin, the belly, a wing's leading edge at a given span, the nose gear from the undercarriage
 *    layout the flight model uses (`aircraftGearLayout`). Rotors, the cockpit and the
 *    undercarriage are left out of every probe.
 * 3. Family rules. What a family of aircraft carries: transports two beacons, wingtip and tail
 *    strobes, landing lights in the wing roots, a taxi light on the nose gear, logo lights;
 *    light aircraft wingtip strobes, a fin beacon and wing landing and taxi lights; helicopters
 *    beacons top and bottom and a landing light under the nose; fighters a strobe on each fin and
 *    lights on the nose gear; heritage types steady lamps and rotating beacons.
 * 4. Types checked by hand against photographs and manuals (`TYPES`), which replace or add lamps.
 *
 * `update-aircraft-lights.mjs` runs this over every aircraft bundle and writes
 * content/entities/lights/aircraft-lights.json; `generate-models.mjs` merges that file into the
 * aircraft catalog. The lamp data never touches a model or a source bundle, so it changes no
 * asset and asks for no model review.
 *
 * Gotchas: model coordinates are +Z forward and +X to the LEFT, so the red lamp has x > 0. Lens
 * colours are found by material name, then confirmed by size and by the mirror image, because
 * some types paint their liveries red or green.
 */
import {
  AIRCRAFT_LIGHT_ACTUATORS,
  AIRCRAFT_LIGHT_DEFAULTS,
  AIRCRAFT_LIGHT_GROUPS,
  aircraftGearLayout,
} from '@bendyline/molen-schema';
import { Box3, Ray, Triangle, Vector3 } from 'three';

/**
 * Give a type's components its lamps (an entry of aircraft-lights.json): `visual.lights`,
 * `visual.cabinLights`, and a switch actuator for every group they use, off at rest. In place.
 */
export function applyAircraftLights(components, entry) {
  const spec = components.aircraft.spec;
  spec.visual.lights = entry.lights;
  if (entry.cabinLights) spec.visual.cabinLights = entry.cabinLights;
  const used = new Set(
    entry.lights.map((light) => light.group ?? AIRCRAFT_LIGHT_DEFAULTS[light.kind].group),
  );
  if (entry.cabinLights) used.add('cabin');
  const switches = AIRCRAFT_LIGHT_GROUPS.filter((group) => used.has(group)).map(
    (group) => AIRCRAFT_LIGHT_ACTUATORS[group],
  );
  spec.actuators = {
    ...spec.actuators,
    ...Object.fromEntries(switches.map((name) => [name, { seconds: 0 }])),
  };
  if (components.aircraftState)
    components.aircraftState.actuators = {
      ...components.aircraftState.actuators,
      ...Object.fromEntries(switches.map((name) => [name, 0])),
    };
}

const round = (value) => Math.round(value * 1000) / 1000;
const point = (x, y, z) => [round(x), round(y), round(z)];
const name = (node) => node.userData?.name ?? node.name ?? '';
/** Undercarriage parts, left out of every probe of the skin. */
const GEAR = /gear|wheel|tire|tyre|strut|skid|bogie|oleo|axle/i;
/** Lens materials by colour, and one whose side gives its colour (a nav lens named by side). */
const GREEN_LENS = /detail-green|nav[-_]?light[-_]?green|navigation-green|nav-right|-green$/i;
const RED_LENS = /detail-red|nav[-_]?light[-_]?red|warning-red|nav-left|-red$/i;
const SIDE_LENS = /(^|-)nav-(-?1)$/i;
/** Only these reds are beacons: a livery red on the centreline is not. */
const BEACON_LENS = /detail-red|warning-red|beacon/i;
const LANDING_LENS = /landing-light/i;
/** A lens is smaller than this every way, m. */
const LENS_SIZE = 0.35;
/** Window glass of a passenger cabin. */
const CABIN_GLASS = /cabin[-_](window|glass)(?![-_]?(frame|trim))/i;

/** Families of the roster's categories. */
const FAMILY = {
  ga: 'light',
  utility: 'light',
  observation: 'light',
  heritage: 'heritage',
  'heritage-fighter': 'heritage',
  helicopter: 'helicopter',
  fighter: 'fighter',
  vtol: 'fighter',
  tiltrotor: 'tiltrotor',
  cargo: 'transport',
  regional: 'transport',
  airliner: 'transport',
  business: 'transport',
};

/**
 * The skin (its points and triangles), the undercarriage and the lenses of a model, in model
 * coordinates.
 */
function survey(model, spec) {
  model.updateMatrixWorld(true);
  const skip = new Set([
    ...spec.visual.rotors.map((rotor) => rotor.node),
    ...(spec.visual.interior?.nodes ?? []),
    'flight-controls',
  ]);
  const gearNodes = new Set([
    ...(spec.visual.gearNodes ?? []),
    ...(spec.visual.animation?.bindings ?? [])
      .filter((binding) => /gear/i.test(binding.source))
      .map((binding) => binding.node),
  ]);
  const skin = [];
  const triangles = [];
  const gear = [];
  const lenses = [];
  const parts = [];
  const materials = new Set();
  const v = new Vector3();
  model.traverse((object) => {
    if (!object.isMesh) return;
    let undercarriage = false;
    const path = [];
    for (let node = object; node; node = node.parent) {
      if (skip.has(name(node))) return;
      if (gearNodes.has(name(node)) || GEAR.test(name(node))) undercarriage = true;
      path.unshift(name(node));
    }
    const material = [object.material].flat()[0]?.name ?? '';
    materials.add(material);
    const lens = LANDING_LENS.test(material)
      ? 'landing'
      : SIDE_LENS.test(material)
        ? 'side'
        : GREEN_LENS.test(material)
          ? 'green'
          : RED_LENS.test(material)
            ? 'red'
            : undefined;
    const position = object.geometry.getAttribute('position');
    const world = new Float64Array(position.count * 3);
    for (let i = 0; i < position.count; i++) {
      v.fromBufferAttribute(position, i).applyMatrix4(object.matrixWorld);
      world[i * 3] = v.x;
      world[i * 3 + 1] = v.y;
      world[i * 3 + 2] = v.z;
      if (lens !== undefined) lenses.push({ lens, material, x: v.x, y: v.y, z: v.z });
      else if (undercarriage) gear.push(v.x, v.y, v.z);
      else skin.push(v.x, v.y, v.z);
    }
    const index = object.geometry.index;
    const corners = index ? index.count : position.count;
    const own = new Float64Array(Math.floor(corners / 3) * 9);
    for (let i = 0; i + 2 < corners; i += 3)
      for (let k = 0; k < 3; k++) {
        const at = index ? index.getX(i + k) : i + k;
        own.set([world[at * 3], world[at * 3 + 1], world[at * 3 + 2]], i * 3 + k * 3);
      }
    parts.push({
      path: path.join('/'),
      gear: undercarriage,
      lens: lens !== undefined,
      triangles: own,
      box: new Box3().setFromArray(world),
    });
    if (lens !== undefined || undercarriage) return;
    for (const value of own) triangles.push(value);
  });
  return {
    skin: Float64Array.from(skin),
    triangles: Float64Array.from(triangles),
    gear: Float64Array.from(gear),
    lenses: clusters(lenses),
    parts,
    materials,
  };
}

/** Parts of the skin: not the undercarriage (gear legs, wheels, doors) and not a lens. */
const SKIN_PART = (part) => !part.gear && !part.lens;

/**
 * Where a ray from `from` along `toward` first meets a model part passing `keep` (by default
 * the skin): that point drawn `back` metres back along the ray, off the surface, or undefined if
 * the ray meets none. Placing a lamp by a ray puts it on the surface the model really has there.
 */
function strike(parts, from, toward, keep = SKIN_PART, back = 0.02) {
  const ray = new Ray(new Vector3(...from), new Vector3(...toward).normalize());
  const a = new Vector3();
  const b = new Vector3();
  const c = new Vector3();
  const hit = new Vector3();
  let best = Infinity;
  const found = new Vector3();
  for (const part of parts) {
    if (!keep(part) || !ray.intersectsBox(part.box)) continue;
    const t = part.triangles;
    for (let o = 0; o < t.length; o += 9) {
      a.set(t[o], t[o + 1], t[o + 2]);
      b.set(t[o + 3], t[o + 4], t[o + 5]);
      c.set(t[o + 6], t[o + 7], t[o + 8]);
      if (ray.intersectTriangle(a, b, c, false, hit) === null) continue;
      const distance = hit.distanceTo(ray.origin);
      if (distance < best) {
        best = distance;
        found.copy(hit);
      }
    }
  }
  if (!Number.isFinite(best)) return undefined;
  found.addScaledVector(ray.direction, -back);
  return point(found.x, found.y, found.z);
}

/**
 * Lamps placed by rays at the model's own surfaces (`strike`): on the face met from ahead at
 * (x, y), the underside met from below at (x, z), or the side met from outboard at (y, z) on
 * `side` (1 left, -1 right). `keep` picks the parts a ray may meet (the skin by default; `near`
 * for part of the undercarriage), `back` how far off the surface the lamp stands.
 */
function placer(parts, probe) {
  const far = 200;
  return {
    front: (x, y, keep, back) => strike(parts, [x, y, probe.maxZ + far], [0, 0, -1], keep, back),
    under: (x, z, keep, back) => strike(parts, [x, probe.minY - far, z], [0, 1, 0], keep, back),
    side: (side, y, z, keep, back) =>
      strike(parts, [side * (probe.maxX + far), y, z], [-side, 0, 0], keep, back),
    ray: (from, toward, keep, back) => strike(parts, from, toward, keep, back),
  };
}

/**
 * A part filter: undercarriage parts (or, with `gear` false, skin parts) whose bounds reach into
 * the box [x0, x1] × [z0, z1]; with `pattern`, only parts whose node path it matches.
 */
function near(x0, x1, z0, z1, { gear = true, pattern } = {}) {
  return (part) =>
    (gear ? part.gear : SKIN_PART(part)) &&
    (pattern === undefined || pattern.test(part.path)) &&
    part.box.max.x >= x0 &&
    part.box.min.x <= x1 &&
    part.box.max.z >= z0 &&
    part.box.min.z <= z1;
}

/** Bounds of the undercarriage's points inside the box [x0, x1] × [z0, z1], or undefined. */
function gearBounds(gear, x0, x1, z0, z1) {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < gear.length; i += 3) {
    const x = gear[i];
    const z = gear[i + 2];
    if (x < x0 || x > x1 || z < z0 || z > z1) continue;
    for (let k = 0; k < 3; k++) {
      min[k] = Math.min(min[k], gear[i + k]);
      max[k] = Math.max(max[k], gear[i + k]);
    }
  }
  return Number.isFinite(min[0]) ? { min, max } : undefined;
}

/**
 * Lens points gathered into parts by touch: points within 0.12 m are one part, so a long red
 * stripe of livery stays one long part (and is no lens) rather than many small ones.
 */
function clusters(points) {
  const parent = points.map((_, i) => i);
  const root = (i) => {
    while (parent[i] !== i) {
      parent[i] = parent[parent[i]];
      i = parent[i];
    }
    return i;
  };
  // Neighbours through a 0.12 m grid, by material.
  const cells = new Map();
  const key = (p, dx = 0, dy = 0, dz = 0) =>
    `${p.material}|${Math.floor(p.x / 0.12) + dx},${Math.floor(p.y / 0.12) + dy},${Math.floor(p.z / 0.12) + dz}`;
  for (const [i, p] of points.entries()) {
    const k = key(p);
    const list = cells.get(k) ?? [];
    list.push(i);
    cells.set(k, list);
  }
  for (const [i, p] of points.entries())
    for (let dx = -1; dx <= 1; dx++)
      for (let dy = -1; dy <= 1; dy++)
        for (let dz = -1; dz <= 1; dz++)
          for (const j of cells.get(key(p, dx, dy, dz)) ?? []) {
            if (j <= i) continue;
            const q = points[j];
            if (Math.hypot(p.x - q.x, p.y - q.y, p.z - q.z) < 0.12) parent[root(j)] = root(i);
          }
  const parts = new Map();
  for (const [i, p] of points.entries()) {
    const r = root(i);
    let part = parts.get(r);
    if (part === undefined) {
      part = {
        lens: p.lens,
        material: p.material,
        sum: [0, 0, 0],
        min: [Infinity, Infinity, Infinity],
        max: [-Infinity, -Infinity, -Infinity],
        count: 0,
      };
      parts.set(r, part);
    }
    const at = [p.x, p.y, p.z];
    for (let k = 0; k < 3; k++) {
      part.sum[k] += at[k];
      part.min[k] = Math.min(part.min[k], at[k]);
      part.max[k] = Math.max(part.max[k], at[k]);
    }
    part.count++;
  }
  return [...parts.values()]
    .map((part) => ({
      ...part,
      center: part.sum.map((s) => s / part.count),
      size: Math.max(...part.max.map((m, k) => m - part.min[k])),
    }))
    .filter((part) => part.size < LENS_SIZE);
}

/**
 * Axis-aligned rays through the skin's triangles: every crossing along `axis` ('y' or 'z') of
 * the line through (`a`, `b`), the other two coordinates (x and z for 'y'; x and y for 'z').
 * Triangles are filed in a grid over those two coordinates, so a ray tests a cell's few.
 */
function rays(triangles, cell) {
  const count = triangles.length / 9;
  const grids = {};
  const coords = { y: [0, 2], z: [0, 1] };
  const grid = (axis) => {
    if (grids[axis]) return grids[axis];
    const [u, w] = coords[axis];
    const cells = new Map();
    for (let t = 0; t < count; t++) {
      const o = t * 9;
      const us = [triangles[o + u], triangles[o + 3 + u], triangles[o + 6 + u]];
      const ws = [triangles[o + w], triangles[o + 3 + w], triangles[o + 6 + w]];
      const u0 = Math.floor(Math.min(...us) / cell),
        u1 = Math.floor(Math.max(...us) / cell),
        w0 = Math.floor(Math.min(...ws) / cell),
        w1 = Math.floor(Math.max(...ws) / cell);
      for (let i = u0; i <= u1; i++)
        for (let j = w0; j <= w1; j++) {
          const k = `${i},${j}`;
          const list = cells.get(k);
          if (list) list.push(t);
          else cells.set(k, [t]);
        }
    }
    grids[axis] = cells;
    return cells;
  };
  return (axis, a, b) => {
    const [u, w] = coords[axis];
    const along = axis === 'y' ? 1 : 2;
    const hits = [];
    for (const t of grid(axis).get(`${Math.floor(a / cell)},${Math.floor(b / cell)}`) ?? []) {
      const o = t * 9;
      const ax = triangles[o + u],
        ay = triangles[o + w],
        bx = triangles[o + 3 + u],
        by = triangles[o + 3 + w],
        cx = triangles[o + 6 + u],
        cy = triangles[o + 6 + w];
      const area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
      if (Math.abs(area) < 1e-12) continue;
      const l1 = ((bx - a) * (cy - b) - (cx - a) * (by - b)) / area;
      const l2 = ((cx - a) * (ay - b) - (ax - a) * (cy - b)) / area;
      const l3 = 1 - l1 - l2;
      if (l1 < -1e-9 || l2 < -1e-9 || l3 < -1e-9) continue;
      hits.push(
        l1 * triangles[o + along] + l2 * triangles[o + 3 + along] + l3 * triangles[o + 6 + along],
      );
    }
    return hits;
  };
}

/** Probes of a model's skin. */
function probes(skin, triangles) {
  const count = skin.length / 3;
  /** Every skin point passing `keep`, as [x, y, z]. */
  const where = (keep) => {
    const out = [];
    for (let i = 0; i < count; i++) {
      const x = skin[i * 3],
        y = skin[i * 3 + 1],
        z = skin[i * 3 + 2];
      if (keep(x, y, z)) out.push([x, y, z]);
    }
    return out;
  };
  const extreme = (points, axis, sign) =>
    points.reduce(
      (best, p) => (best === undefined || sign * p[axis] > sign * best[axis] ? p : best),
      undefined,
    );
  const median = (values) => {
    const sorted = [...values].sort((a, b) => a - b);
    return sorted.length ? sorted[Math.floor(sorted.length / 2)] : undefined;
  };
  let maxX = 0,
    minY = Infinity,
    maxY = -Infinity,
    minZ = Infinity,
    maxZ = -Infinity;
  for (let i = 0; i < count; i++) {
    maxX = Math.max(maxX, Math.abs(skin[i * 3]));
    minY = Math.min(minY, skin[i * 3 + 1]);
    maxY = Math.max(maxY, skin[i * 3 + 1]);
    minZ = Math.min(minZ, skin[i * 3 + 2]);
    maxZ = Math.max(maxZ, skin[i * 3 + 2]);
  }
  const cast = rays(triangles, Math.max(0.05, (maxZ - minZ) / 300));
  return { where, extreme, median, cast, maxX, minY, maxY, minZ, maxZ };
}

/**
 * A wing's section at span station `x`, from rays down through it every few centimetres: its
 * top and bottom surface (the uppermost skin and the next below it), mid-height, and its leading
 * and trailing edges. Undefined where nothing is there.
 */
function wingSection(probe, x, fromZ = probe.minZ, toZ = probe.maxZ) {
  const step = Math.max(0.02, (probe.maxZ - probe.minZ) / 600);
  const rows = [];
  for (let z = fromZ; z <= toZ; z += step) {
    const hits = probe.cast('y', x, z).sort((a, b) => b - a);
    if (hits.length >= 2) rows.push({ z, top: hits[0], bottom: hits[1] });
  }
  if (rows.length === 0) return undefined;
  // The wing is the run of rows around the thickest skin at its height: a fuselage or nacelle
  // at the same station is left out by keeping rows whose top is near the median top.
  const top = probe.median(rows.map((row) => row.top));
  const wing = rows.filter((row) => Math.abs(row.top - top) < Math.max(0.4, (probe.maxX * 2) / 60));
  return {
    top,
    bottom: probe.median(wing.map((row) => row.bottom)),
    mid: probe.median(wing.map((row) => (row.top + row.bottom) / 2)),
    front: Math.max(...wing.map((row) => row.z)),
    back: Math.min(...wing.map((row) => row.z)),
  };
}

/**
 * The outermost point of a wingtip (`side` 1 left, -1 right) at the wing's own height (not the
 * top of a winglet), with the tip's leading and trailing edges there.
 */
function wingtip(probe, side) {
  const { where, median, maxX } = probe;
  // The wing's height near the tip, carried on along its dihedral.
  const inner = wingSection(probe, side * maxX * 0.72);
  const outer = wingSection(probe, side * maxX * 0.86);
  if (outer === undefined) return undefined;
  const slope = inner === undefined ? 0 : (outer.mid - inner.mid) / (maxX * 0.14);
  const heightAt = (x) => outer.mid + slope * (side * x - maxX * 0.86);
  const thickness = Math.max(0.1, outer.top - outer.bottom);
  // Skin at the wing's own height, out to wherever the wing ends: a winglet rising from it (and
  // a raked one reaching past it) leaves the band.
  const tip = where(
    (x, y) => side * x > maxX * 0.6 && Math.abs(y - heightAt(x)) < Math.max(0.25, thickness * 1.5),
  );
  if (tip.length === 0) return undefined;
  const edge = Math.max(...tip.map((p) => side * p[0]));
  const end = tip.filter((p) => side * p[0] > edge - Math.max(0.12, maxX * 0.02));
  return {
    x: side * edge,
    y: median(end.map((p) => p[1])),
    front: Math.max(...end.map((p) => p[2])),
    back: Math.min(...end.map((p) => p[2])),
  };
}

/**
 * A wing's leading edge at span station `x`: the forward-most skin of its section there, from
 * rays fore and aft through it every few centimetres of height, nudged just ahead of it.
 */
function leadingEdge(probe, x) {
  const section = wingSection(probe, x);
  if (section === undefined) return undefined;
  let best;
  for (let y = section.bottom - 0.05; y <= section.top + 0.05; y += 0.01) {
    const hits = probe.cast('z', x, y);
    if (hits.length === 0) continue;
    const front = Math.max(...hits.filter((z) => z <= section.front + 0.6));
    if (Number.isFinite(front) && (best === undefined || front > best.z)) best = { y, z: front };
  }
  return best === undefined ? undefined : point(x, best.y, best.z + 0.02);
}

/**
 * Logo lights on top of the horizontal stabilizer, aimed in and up at the fin: `share` of the way
 * from the fuselage's side (`halfWidth`) to the stabilizer's tip. None without a low stabilizer.
 */
function logoLights(probe, halfWidth, share = 0.35) {
  const tailZ = probe.minZ + (probe.maxZ - probe.minZ) * 0.2;
  const aft = probe.where((x, _y, z) => z < tailZ && Math.abs(x) > halfWidth);
  const stab = aft.reduce((most, p) => Math.max(most, Math.abs(p[0])), 0);
  if (!(stab > halfWidth + 1)) return [];
  const xs = halfWidth + (stab - halfWidth) * share;
  const lights = [];
  for (const side of [1, -1]) {
    const section = wingSection(probe, side * xs, probe.minZ, tailZ);
    if (section)
      lights.push({
        id: `logo-${side > 0 ? 'left' : 'right'}`,
        kind: 'logo',
        position: point(side * xs, section.top + 0.04, (section.front + section.back) / 2),
        direction: [-side * 0.55, 0.84, 0],
      });
  }
  return lights;
}

/** The highest (`sign` 1) or lowest centreline point between `fromZ` and `toZ`. */
function centreline(probe, sign, fromZ, toZ, halfWidth = 0.3) {
  const at = probe.where((x, _y, z) => Math.abs(x) < halfWidth && z >= fromZ && z <= toZ);
  const p = probe.extreme(at, 1, sign);
  return p === undefined ? undefined : point(0, p[1] + sign * 0.03, p[2]);
}

/**
 * The rearmost centreline point below `below` (a tail cone, or a rudder's trailing edge), so a
 * swept fin's top does not stand in for the tail cone.
 */
function tailEnd(probe, halfWidth = 0.3, below = Infinity) {
  const at = probe.where((x, y) => Math.abs(x) < halfWidth && y < below);
  const p = probe.extreme(at, 2, -1);
  return p === undefined ? undefined : point(0, p[1], p[2] - 0.03);
}

/**
 * The nose (or tail) wheel leg in model coordinates: the model's own undercarriage forward of
 * the centre of mass when it has one, else the flight model's layout. `bottom` and `top` are the
 * leg's height from the tire to where it meets the fuselage.
 */
function auxiliaryLeg(spec, gear) {
  const layout = aircraftGearLayout(spec);
  const leg = layout.legs[0];
  if (leg === undefined) return undefined;
  const mains = layout.legs.slice(1, 3).map((main) => ({
    x: spec.centerOfMass[0] + main.x,
    z: spec.centerOfMass[2] + main.z,
  }));
  const fallback = {
    x: spec.centerOfMass[0] + leg.x,
    z: spec.centerOfMass[2] + leg.z,
    tailwheel: layout.tailwheel,
    mains,
  };
  if (layout.tailwheel) return fallback;
  // The forward leg: undercarriage points ahead of the centre of mass, near the centreline.
  const ahead = spec.centerOfMass[2] + spec.length * 0.12;
  let n = 0,
    x = 0,
    z = 0,
    bottom = Infinity,
    top = -Infinity;
  for (let i = 0; i < gear.length; i += 3) {
    if (gear[i + 2] < ahead || Math.abs(gear[i]) > Math.max(0.8, spec.length * 0.03)) continue;
    n++;
    x += gear[i];
    z += gear[i + 2];
    bottom = Math.min(bottom, gear[i + 1]);
    top = Math.max(top, gear[i + 1]);
  }
  if (n < 8) return fallback;
  return { x: x / n, z: z / n, bottom, top, tailwheel: false, mains };
}

const mirror = (p) => [round(-p[0]), p[1], p[2]];
const nudge = (p, dx, dy, dz) => point(p[0] + dx, p[1] + dy, p[2] + dz);

/** Farther than this off the skin, a lamp is moved onto it, m. */
const SKIN_SNAP = 0.15;

/** `at`, or the nearest point of the skin's triangles to it, 2 cm out, when it stands off. */
function onSkin(triangles, at) {
  const target = new Vector3(...at);
  const nearest = new Vector3();
  const best = new Vector3();
  const triangle = new Triangle();
  let gap = Infinity;
  for (let o = 0; o < triangles.length; o += 9) {
    triangle.a.set(triangles[o], triangles[o + 1], triangles[o + 2]);
    triangle.b.set(triangles[o + 3], triangles[o + 4], triangles[o + 5]);
    triangle.c.set(triangles[o + 6], triangles[o + 7], triangles[o + 8]);
    triangle.closestPointToPoint(target, nearest);
    const distance = nearest.distanceTo(target);
    if (Number.isFinite(distance) && distance < gap) {
      gap = distance;
      best.copy(nearest);
    }
  }
  if (!(gap > SKIN_SNAP) || !Number.isFinite(gap)) return at;
  const out = target.sub(best).normalize().multiplyScalar(0.02).add(best);
  return point(out.x, out.y, out.z);
}

/**
 * Position lights and beacons from the model's own lenses. A red lens with no green twin counts
 * only near a wingtip (`maxX`, the half-span): elsewhere a small red part is a stencil.
 */
function fromLenses(lenses, maxX) {
  const greens = lenses.filter((l) => l.lens === 'green' || (l.lens === 'side' && l.center[0] < 0));
  const reds = lenses.filter((l) => l.lens === 'red' || (l.lens === 'side' && l.center[0] > 0));
  const right = greens.length
    ? greens.reduce((a, b) => (b.center[0] < a.center[0] ? b : a)).center
    : undefined;
  const mirrored = (p) =>
    reds.find(
      (r) =>
        Math.abs(r.center[0] + p[0]) < 0.15 &&
        Math.abs(r.center[1] - p[1]) < 0.15 &&
        Math.abs(r.center[2] - p[2]) < 0.3,
    )?.center;
  // A red twin confirms the pair; the lamp itself is the green one's mirror image, exactly (a
  // nearby red part can be a livery chip, not the lens).
  let left = right === undefined ? undefined : mirrored(right) && mirror(right);
  if (left === undefined && right !== undefined) left = mirror(right);
  // A red lens alone far out: its green twin is missing from the model.
  let rightLamp = right;
  if (right === undefined) {
    const lone = reds
      .filter((r) => r.center[0] > maxX * 0.6)
      .sort((a, b) => b.center[0] - a.center[0])[0];
    if (lone !== undefined) {
      left = lone.center;
      rightLamp = mirror(lone.center);
    }
  }
  const beacons = lenses
    .filter(
      (l) =>
        l.lens === 'red' &&
        BEACON_LENS.test(l.material) &&
        Math.abs(l.center[0]) < 0.3 &&
        l.center !== left,
    )
    .map((l) => l.center);
  const landing = lenses.filter((l) => l.lens === 'landing').map((l) => l.center);
  return {
    left: left === undefined ? undefined : point(...left),
    right: rightLamp === undefined ? undefined : point(...rightLamp),
    beacons: beacons.map((b) => point(...b)),
    landing: landing.map((b) => point(...b)),
  };
}

/** Left (+X) and right, with the suffix of their lamps' ids. */
const SIDES = [
  [1, 'left'],
  [-1, 'right'],
];
/** Undercarriage parts around the nose leg (`legs`, from `auxiliaryLeg`). */
const noseGear = (legs) => near(legs.x - 0.6, legs.x + 0.6, legs.z - 1.5, legs.z + 1.5);
/** Undercarriage parts within `reach` of (x, z): one main leg and its doors. */
const legAt = (x, z, reach = 0.8) => near(x - reach, x + reach, z - reach, z + reach);
/** Bounds of the model parts whose node path matches `pattern`, as { min, max }. */
function partBounds(parts, pattern) {
  const box = new Box3();
  for (const part of parts) if (pattern.test(part.path)) box.union(part.box);
  if (box.isEmpty()) throw Error(`no model part matches ${pattern}`);
  return { min: box.min.toArray(), max: box.max.toArray() };
}
/** Skin parts whose node path matches `pattern`. */
const skinNamed = (pattern) => (part) => SKIN_PART(part) && pattern.test(part.path);
/** A helicopter's landing light or searchlight: forward and down, a narrow beam. */
const HELI_BEAM = { direction: [0, -0.55, 1], halfAngle: 20 };

/**
 * Hand-checked types: lamps a family's rules miss or place wrong, each from the real aircraft's
 * fittings (the source is named) and set by rays onto the model's own skin or gear part there
 * (`place`). Stations are model metres, measured on each model. `replace` drops the family's
 * lamps of those kinds first; a lamp whose ray meets nothing fails the run (the model changed).
 */
const TYPES = {
  // Cessna 172S: landing (inboard) and taxi (outboard) lamps behind one lens in the left wing's
  // leading edge, about WS 104 and 114 of the 216 in semi-span; beacon on the fin tip, strobes in
  // the wingtips (172S Information Manual, section 7, lighting).
  'molen.entities.aircraft.cessna_172s': ({ probe }) => ({
    replace: ['landing', 'taxi'],
    add: (add) => {
      add({ id: 'landing', kind: 'landing', position: leadingEdge(probe, probe.maxX * 0.48) });
      add({ id: 'taxi', kind: 'taxi', position: leadingEdge(probe, probe.maxX * 0.525) });
    },
  }),
  // Cessna 182T: the same landing and taxi lamps in the left wing's leading edge (182T Pilot's
  // Information Manual, p. 7-57).
  'molen.entities.aircraft.cessna_182t': ({ probe }) => ({
    replace: ['landing', 'taxi'],
    add: (add) => {
      add({ id: 'landing', kind: 'landing', position: leadingEdge(probe, probe.maxX * 0.48) });
      add({ id: 'taxi', kind: 'taxi', position: leadingEdge(probe, probe.maxX * 0.525) });
    },
  }),
  // Cessna 208B: a landing light (outboard) and a taxi light (inboard) in each wing's leading edge
  // (Grand Caravan EX specification and description, exterior lighting).
  'molen.entities.aircraft.cessna_208b': ({ probe }) => ({
    replace: ['landing', 'taxi'],
    add: (add) => {
      for (const [side, name] of SIDES) {
        const landing = leadingEdge(probe, side * probe.maxX * 0.46);
        add({ id: `landing-${name}`, kind: 'landing', position: landing });
        add({
          id: `taxi-${name}`,
          kind: 'taxi',
          position: leadingEdge(probe, side * probe.maxX * 0.4),
        });
      }
    },
  }),
  // Cirrus SR22T G6: the landing light in the lower cowl below the spinner, and the landing and
  // recognition LEDs across the front of each wingtip (SR22T POH section 7; AOPA on the G6).
  'molen.entities.aircraft.cirrus_sr22t': ({ probe, place }) => ({
    replace: ['landing', 'taxi'],
    add: (add) => {
      add({ id: 'landing', kind: 'landing', position: place.front(0, 0.9) });
      for (const [side, name] of SIDES)
        add({
          id: `landing-tip-${name}`,
          kind: 'landing',
          position: leadingEdge(probe, side * (probe.maxX - 0.12)),
          intensity: 0.6,
        });
    },
  }),
  // Beechcraft Bonanza G36: the landing light in the nose cowling below the propeller, the taxi
  // light on the nose gear (G36 specification and description, 9.4).
  'molen.entities.aircraft.bonanza_g36': ({ place, legs }) => ({
    replace: ['landing', 'taxi'],
    add: (add) => {
      add({ id: 'landing', kind: 'landing', position: place.front(0, 0.85) });
      add({
        id: 'taxi',
        kind: 'taxi',
        position: place.front(legs.x, 0.62, noseGear(legs)),
        withGear: true,
      });
    },
  }),
  // Beechcraft Baron G58: a landing light in each wing's leading edge outboard of its nacelle and
  // the taxi light on the nose gear (Baron 58 pilot's operating manual; Twin & Turbine; Beech's
  // left and right wing landing light lenses).
  'molen.entities.aircraft.baron_g58': ({ probe, spec, place, legs }) => ({
    replace: ['landing', 'taxi'],
    add: (add) => {
      const nacelle = Math.max(...spec.engines.map((engine) => Math.abs(engine.position[0])));
      for (const [side, name] of SIDES)
        add({
          id: `landing-${name}`,
          kind: 'landing',
          position: leadingEdge(probe, side * (nacelle + 0.8)),
        });
      add({
        id: 'taxi',
        kind: 'taxi',
        position: place.front(legs.x, 0.55, noseGear(legs)),
        withGear: true,
      });
    },
  }),
  // Diamond DA42: landing and taxi lights behind flush windows under the fuselage, between the
  // nose gear bay and the wing (DA42 NG maintenance manual, lighting).
  'molen.entities.aircraft.diamond_da42': ({ place }) => ({
    replace: ['landing', 'taxi'],
    add: (add) => {
      add({
        id: 'landing',
        kind: 'landing',
        position: place.under(0.1, 1.3, undefined, 0.01),
        direction: [0, -0.15, 1],
      });
      add({
        id: 'taxi',
        kind: 'taxi',
        position: place.under(-0.1, 1.3, undefined, 0.01),
        direction: [0, -0.3, 1],
      });
    },
  }),
  // Beechcraft King Air 350: two landing lights and the taxi light on the nose gear, off with the
  // gear up (TM 1-1510-224-10 / -225-10, exterior lighting; King Air 350 LED retrofit guide).
  'molen.entities.aircraft.king_air_350i': ({ place, legs }) => ({
    replace: ['landing', 'taxi'],
    add: (add) => {
      const strut = noseGear(legs);
      const at = place.front(legs.x, 1.0, strut);
      for (const [side, name] of SIDES)
        add({
          id: `landing-${name}`,
          kind: 'landing',
          position: at && nudge(at, side * 0.06, 0, 0),
          withGear: true,
        });
      add({ id: 'taxi', kind: 'taxi', position: place.front(legs.x, 0.75, strut), withGear: true });
    },
  }),
  // Piper PA-28-180: one landing light in the nose cowl's air inlet below the spinner, no taxi
  // light (FAA AD 98-22-08 for serials 28-1 to 28-1760: its seal could be drawn into the inlet).
  'molen.entities.aircraft.pa_28_180': ({ place }) => ({
    replace: ['landing', 'taxi'],
    add: (add) => add({ id: 'landing', kind: 'landing', position: place.front(0, 0.88) }),
  }),
  // Pilatus PC-12: a landing light on each main gear leg and the taxi light on the nose gear, all
  // out with the gear (PC-12 MMEL; Whelen PC-12 lighting kit, "main gear landing light").
  'molen.entities.aircraft.pilatus_pc12': ({ place, legs, parts }) => ({
    replace: ['landing', 'taxi'],
    add: (add) => {
      for (const [side, name] of SIDES) {
        const leg = partBounds(parts, side > 0 ? /PC12-gear-1\// : /PC12-gear-2\//);
        const x = (leg.min[0] + leg.max[0]) / 2;
        add({
          id: `landing-${name}`,
          kind: 'landing',
          position: place.front(x, 0.85, legAt(x, (leg.min[2] + leg.max[2]) / 2)),
          withGear: true,
        });
      }
      add({
        id: 'taxi',
        kind: 'taxi',
        position: place.front(legs.x, 0.7, noseGear(legs)),
        withGear: true,
      });
    },
  }),
  // DHC-6 Twin Otter: a landing light in each wing's leading edge outboard of its nacelle, the
  // taxi light on the (fixed) nose gear, turning with it (Twin Otter operating manual, lighting).
  'molen.entities.aircraft.dhc_6': ({ probe, spec, place, legs }) => ({
    replace: ['landing', 'taxi'],
    add: (add) => {
      const nacelle = Math.max(...spec.engines.map((engine) => Math.abs(engine.position[0])));
      for (const [side, name] of SIDES)
        add({
          id: `landing-${name}`,
          kind: 'landing',
          position: leadingEdge(probe, side * (nacelle + 1.5)),
        });
      add({
        id: 'taxi',
        kind: 'taxi',
        position: place.front(legs.x, 0.7, noseGear(legs)),
        withGear: true,
      });
    },
  }),
  // Douglas DC-3 as flown today: steady wingtip and tail lights, a rotating red beacon above and
  // below, a landing light behind a plexiglass cover in each outer wing's leading edge outboard
  // of the nacelle (AOPA, "Flying the DC-3"), warm incandescent lamps, no strobes.
  'molen.entities.aircraft.dc_3': ({ probe }) => ({
    replace: ['landing', 'taxi'],
    warm: true,
    add: (add) => {
      for (const [side, name] of SIDES)
        add({
          id: `landing-${name}`,
          kind: 'landing',
          position: leadingEdge(probe, side * probe.maxX * 0.38),
        });
    },
  }),
  // Beechcraft 18 (E18S and later): a landing light in each wing's leading edge outboard of the
  // nacelle (earlier ones lowered theirs from under the wing there); no taxi light.
  'molen.entities.aircraft.beech_18': ({ probe, spec }) => ({
    replace: ['landing', 'taxi'],
    add: (add) => {
      const nacelle = Math.max(...spec.engines.map((engine) => Math.abs(engine.position[0])));
      for (const [side, name] of SIDES)
        add({
          id: `landing-${name}`,
          kind: 'landing',
          position: leadingEdge(probe, side * (nacelle + 1.1)),
        });
    },
  }),
  // P-51D: a single landing light inside the left main wheel well, outboard by the gear leg; it
  // swings down below the wing with the gear, and a switch keeps it dark retracted (P-51D pilot's
  // flight operating instructions, lighting); no beacon or strobes. It leaves with the left wing.
  'molen.entities.aircraft.p51d': ({ place }) => ({
    replace: ['landing', 'taxi', 'beacon', 'strobe'],
    add: (add) => {
      add({
        id: 'landing',
        kind: 'landing',
        position: place.under(1.45, 0.45, undefined, 0.06),
        direction: [0, -0.12, 1],
        withGear: true,
        part: 'left-wing',
      });
    },
  }),

  // Boeing 737-800: fixed landing and turnoff lights in the wing roots' leading edges (the
  // family's), the taxi light on the nose gear; wingtip strobes flash singly; the logo lights on
  // top of the horizontal stabilizer's tips light the fin (737 FCOM, exterior lighting).
  'molen.entities.aircraft.boeing_737_800': ({ probe, profile }) => ({
    strobe: { period: 1.1, on: 0.06 },
    replace: ['logo'],
    add: (add) => {
      for (const light of logoLights(probe, (profile.width ?? 1.2) / 2, 0.88)) add(light);
    },
  }),
  // Airbus A320neo: a retractable landing light under each wing between the fuselage and the
  // engine; taxi, take-off and the two runway turnoff lights on the nose gear (A320 ATA 33
  // course notes, HAW Hamburg); logo lights on the stabilizer's top (the family's).
  'molen.entities.aircraft.airbus_a320neo': ({ probe, place, legs }) => ({
    replace: ['landing', 'turnoff'],
    add: (add) => {
      for (const [side, name] of SIDES) {
        const x = side * 3.3;
        const section = wingSection(probe, x);
        add({
          id: `landing-${name}`,
          kind: 'landing',
          position: place.under(
            x,
            section.front - (section.front - section.back) * 0.2,
            undefined,
            0.08,
          ),
        });
      }
      // Each side of the strut, above the taxi light.
      const strut = noseGear(legs);
      const face = place.front(legs.x, 1.55, strut);
      for (const [side, name] of SIDES)
        add({
          id: `turnoff-${name}`,
          kind: 'turnoff',
          position: place.side(side, 1.55, face[2] - 0.08, strut),
          withGear: true,
        });
    },
  }),
  // Embraer E175: landing lights in the wing roots' leading edges and a third on the nose gear,
  // the taxi light on the nose gear below it, no turnoff lights (EMB-170/175 aircraft general).
  'molen.entities.aircraft.embraer_e175': ({ place, legs }) => ({
    replace: ['turnoff'],
    add: (add) => {
      add({
        id: 'landing-nose',
        kind: 'landing',
        position: place.front(legs.x, 1.4, noseGear(legs)),
        withGear: true,
      });
    },
  }),
  // Dash 8 Q400: a flare light (inboard, aimed lower) and an approach light in each wing's leading
  // edge just outboard of the nacelle, the taxi light on the nose gear's steering collar, no
  // turnoff lights (Q400 lighting system).
  'molen.entities.aircraft.dash_8_q400': ({ probe, spec }) => ({
    replace: ['landing', 'turnoff'],
    add: (add) => {
      const nacelle = Math.max(...spec.engines.map((engine) => Math.abs(engine.position[0])));
      for (const [side, name] of SIDES) {
        add({
          id: `flare-${name}`,
          kind: 'landing',
          position: leadingEdge(probe, side * (nacelle + 0.9)),
          direction: [0, -0.2, 1],
        });
        add({
          id: `landing-${name}`,
          kind: 'landing',
          position: leadingEdge(probe, side * (nacelle + 1.3)),
          direction: [-side * 0.06, -0.06, 1],
        });
      }
    },
  }),
  // Citation CJ4: two LED landing lights (dimmed for taxi, pulsing for recognition) in the
  // wing-to-body fairing's front, ahead of the spar, no turnoff lights (CJ4 pilot training
  // manual, lighting).
  'molen.entities.aircraft.citation_cj4': ({ place }) => ({
    replace: ['landing', 'turnoff'],
    add: (add) => {
      for (const [side, name] of SIDES)
        add({
          id: `landing-${name}`,
          kind: 'landing',
          position: place.front(side * 0.55, 0.85, skinNamed(/wing-body-fairing/)),
          direction: [0, -0.12, 1],
        });
    },
  }),
  // Gulfstream G650ER: pulsing landing lights in the wing roots' fairings and LED taxi lights on
  // the nose gear; no turnoff lights (Precise Flight on the G650; G650 MMEL).
  'molen.entities.aircraft.gulfstream_g650er': () => ({ replace: ['turnoff'] }),
  // ATR 72-600: a landing light in the front of each main gear fairing, the taxi and take-off
  // lights on the nose gear, no turnoff lights.
  'molen.entities.aircraft.atr_72_600': ({ place }) => ({
    replace: ['landing', 'turnoff'],
    add: (add) => {
      for (const [side, name] of SIDES)
        add({
          id: `landing-${name}`,
          kind: 'landing',
          position: place.front(side * 1.4, 1.2, skinNamed(/sponson/)),
        });
    },
  }),
  // Airbus A400M: a pair of landing and a pair of taxi lenses in the front of the main gear
  // fairings, lit with the gear up or down (Airframer; DefenceTalk on the A400M components).
  'molen.entities.aircraft.a400m': ({ place }) => ({
    replace: ['landing', 'turnoff', 'taxi'],
    add: (add) => {
      for (const [side, name] of SIDES) {
        add({ id: `landing-${name}`, kind: 'landing', position: place.front(side * 3.15, 1.75) });
        add({ id: `taxi-${name}`, kind: 'taxi', position: place.front(side * 2.85, 1.75) });
      }
    },
  }),
  // Lockheed Martin C-130J: a landing light lowered from under each wing midway between its
  // engines, and taxi lights on the main gear doors at the front of each gear fairing; no
  // turnoff or nose gear lights (C-130 flight manual; Honeywell's C-130 retractable landing light).
  'molen.entities.aircraft.c_130j': ({ probe, spec, place }) => ({
    replace: ['landing', 'turnoff', 'taxi'],
    add: (add) => {
      const engines = spec.engines.map((engine) => engine.position[0]);
      for (const [side, name] of SIDES) {
        const own = engines.filter((x) => Math.sign(x) === side);
        const x = (Math.min(...own) + Math.max(...own)) / 2;
        const section = wingSection(probe, x);
        add({
          id: `landing-${name}`,
          kind: 'landing',
          position: place.under(x, section.front - 0.6, undefined, 0.1),
          direction: [0, -0.12, 1],
        });
        add({ id: `taxi-${name}`, kind: 'taxi', position: place.front(side * 2.3, 1.6) });
      }
    },
  }),
  // Boeing C-17A: landing and taxi lights lowered from the forward fuselage's underside ahead of
  // the nose gear, left and right, and landing lights at the wingtips (AFMAN 11-2C-17 vol. 3,
  // equipment list); no turnoff or logo lights. Wingtip strobes flash singly.
  'molen.entities.aircraft.c_17a': ({ probe, place, legs, gear }) => ({
    strobe: { period: 1.1, on: 0.06 },
    replace: ['landing', 'turnoff', 'taxi'],
    add: (add) => {
      const ahead = gearBounds(gear, legs.x - 1, legs.x + 1, legs.z - 3, legs.z + 3).max[2];
      for (const [side, name] of SIDES) {
        add({
          id: `landing-nose-${name}`,
          kind: 'landing',
          position: place.under(side * 1.1, ahead + 0.8, undefined, 0.1),
        });
        add({
          id: `taxi-${name}`,
          kind: 'taxi',
          position: place.under(side * 0.7, ahead + 0.5, undefined, 0.1),
        });
        add({
          id: `landing-tip-${name}`,
          kind: 'landing',
          position: leadingEdge(probe, side * probe.maxX * 0.94),
        });
      }
    },
  }),
  // Lockheed C-5M: landing lights at the wingtips and under the nose ahead of the nose gear, the
  // taxi light on the nose gear (AFMAN 11-2C-5 vol. 3; Dover AFB photo captions); no turnoff
  // lights.
  'molen.entities.aircraft.c_5m': ({ probe, place, legs, gear }) => ({
    replace: ['landing', 'turnoff'],
    add: (add) => {
      const ahead = gearBounds(gear, legs.x - 1.5, legs.x + 1.5, legs.z - 3, legs.z + 3).max[2];
      for (const [side, name] of SIDES) {
        add({
          id: `landing-nose-${name}`,
          kind: 'landing',
          position: place.under(side * 1.2, ahead + 0.8, undefined, 0.1),
        });
        add({
          id: `landing-tip-${name}`,
          kind: 'landing',
          position: leadingEdge(probe, side * probe.maxX * 0.95),
        });
      }
    },
  }),
  // Antonov An-124: retractable PRF-4M landing and taxi lamps (unverified where: placed under the
  // forward fuselage ahead of the nose gear, as on the Il-76) and taxi lights on its two nose
  // legs; no turnoff lights.
  'molen.entities.aircraft.an_124': ({ place, legs, gear }) => ({
    replace: ['landing', 'turnoff', 'taxi'],
    add: (add) => {
      const nose = gearBounds(gear, legs.x - 2, legs.x + 2, legs.z - 3, legs.z + 3);
      for (const [side, name] of SIDES) {
        add({
          id: `landing-${name}`,
          kind: 'landing',
          position: place.under(side * 1.6, nose.max[2] + 1, undefined, 0.1),
        });
        const leg = gearBounds(
          gear,
          side > 0 ? 0.1 : -2,
          side > 0 ? 2 : -0.1,
          legs.z - 3,
          legs.z + 3,
        );
        const x = (leg.min[0] + leg.max[0]) / 2;
        add({
          id: `taxi-${name}`,
          kind: 'taxi',
          position: place.front(x, leg.min[1] + (leg.max[1] - leg.min[1]) * 0.6, noseGear(legs)),
          withGear: true,
        });
      }
    },
  }),

  // Fighters: every lamp below is on the undercarriage, out (and lit) only with the gear down.
  // Grumman F-14D: the taxi light (used for field landings too) on the front of the nose strut at
  // its top, under the fuselage, above the approach lights (Heatblur F-14 manual after NATOPS).
  'molen.entities.aircraft.f_14d': ({ place, legs }) => ({
    replace: ['landing', 'taxi'],
    add: (add) => {
      const at = place.front(legs.x, 1.55, noseGear(legs));
      add({ id: 'landing', kind: 'landing', position: at, withGear: true });
      add({ id: 'taxi', kind: 'taxi', position: at, withGear: true });
    },
  }),
  // F-15C: two lamps low on the nose strut's front above the wheel fork, the larger landing light
  // below the taxi light (Wikimedia Commons close-ups of the F-15 nose gear).
  'molen.entities.aircraft.f_15c': ({ place, legs }) => ({
    replace: ['landing', 'taxi'],
    add: (add) => {
      const strut = noseGear(legs);
      add({
        id: 'landing',
        kind: 'landing',
        position: place.front(legs.x, 0.66, strut),
        withGear: true,
      });
      add({ id: 'taxi', kind: 'taxi', position: place.front(legs.x, 0.8, strut), withGear: true });
    },
  }),
  // F-16B (Block 15): the landing light on the left main gear strut and the taxi light on the
  // right one (f-16.net; Cybermodeler F-16 versions: main gear lights through Block 30).
  'molen.entities.aircraft.f_16b': ({ spec, place }) => ({
    replace: ['landing', 'taxi'],
    add: (add) => {
      for (const [side, kind] of [
        [1, 'landing'],
        [-1, 'taxi'],
      ])
        add({
          id: kind,
          kind,
          // The oleo's front, outboard of its door, halfway up the slanted leg.
          position: place.front(side * 1.0, 0.7, legAt(side * 1.0, spec.centerOfMass[2])),
          withGear: true,
        });
    },
  }),
  // F-22A: two lamps side by side at the top of the nose strut, just below the gear well
  // (Wikimedia Commons, F-22 front view).
  'molen.entities.aircraft.f_22a': ({ place, legs }) => ({
    replace: ['landing', 'taxi'],
    add: (add) => {
      // Just below the belly at the well's front edge (y 1.09), where the beams clear it.
      const at = place.front(legs.x, 1.0, noseGear(legs));
      add({
        id: 'landing',
        kind: 'landing',
        position: at && nudge(at, 0.045, 0, 0),
        withGear: true,
      });
      add({ id: 'taxi', kind: 'taxi', position: at && nudge(at, -0.045, 0, 0), withGear: true });
    },
  }),
  // F-35A: one taxi/landing light on the upper nose strut's front, below the well (Wikimedia
  // Commons, A35-054 landing at Nellis, lit).
  'molen.entities.aircraft.f_35a': ({ place, legs }) => ({
    replace: ['landing', 'taxi'],
    add: (add) => {
      const at = place.front(legs.x, 1.1, noseGear(legs));
      add({ id: 'landing', kind: 'landing', position: at, withGear: true });
      add({ id: 'taxi', kind: 'taxi', position: at, withGear: true });
    },
  }),
  // F/A-18C: one landing/taxi light at the top of the nose strut's front, the approach lights
  // below it (Wikimedia Commons, Finnish F/A-18C nose gear).
  'molen.entities.aircraft.fa_18c': ({ place, legs }) => ({
    replace: ['landing', 'taxi'],
    add: (add) => {
      const at = place.front(legs.x, 1.3, noseGear(legs));
      add({ id: 'landing', kind: 'landing', position: at, withGear: true });
      add({ id: 'taxi', kind: 'taxi', position: at, withGear: true });
    },
  }),
  // JAS 39C Gripen: one lamp high on the nose gear's front, on the aircraft's right (Wikimedia
  // Commons, AirPower 2013 Gripen C).
  'molen.entities.aircraft.gripen_c': ({ place, legs }) => ({
    replace: ['landing', 'taxi'],
    add: (add) => {
      const face = place.front(legs.x, 1.0, noseGear(legs));
      const at = face && nudge(face, -0.05, 0, 0);
      add({ id: 'landing', kind: 'landing', position: at, withGear: true });
      add({ id: 'taxi', kind: 'taxi', position: at, withGear: true });
    },
  }),
  // MiG-29A: an FP-8 landing light on each main gear leg's door, facing forward, and the taxi
  // light on the nose strut (airwar.ru, MiG-29; NMUSAF photograph).
  'molen.entities.aircraft.mig_29a': ({ place, legs, parts }) => ({
    replace: ['landing', 'taxi'],
    add: (add) => {
      for (const [side, name] of SIDES) {
        // The door is the leg's outboard face; the lamp near its front, level with the intakes'
        // lower lips. (The intake doors move with the gear too, so the leg is found by name.)
        const leg = partBounds(parts, new RegExp(`MiG29-gear-${name}/`));
        const z = leg.max[2] - 0.2;
        add({
          id: `landing-${name}`,
          kind: 'landing',
          position: place.side(side, 1.4, z, legAt(side > 0 ? leg.max[0] : leg.min[0], z)),
          direction: [0, -0.05, 1],
          withGear: true,
        });
      }
      add({
        id: 'taxi',
        kind: 'taxi',
        position: place.front(legs.x, 0.95, noseGear(legs)),
        withGear: true,
      });
    },
  }),
  // Dassault Rafale C: two rectangular lamps, one each side of the upper nose strut (Wikimedia
  // Commons, Rafale B01 head-on and Normandie-Niemen, lit).
  'molen.entities.aircraft.rafale_c': ({ place, legs }) => ({
    replace: ['landing', 'taxi'],
    add: (add) => {
      const at = place.front(legs.x, 1.25, noseGear(legs));
      add({
        id: 'landing',
        kind: 'landing',
        position: at && nudge(at, 0.06, 0, 0),
        withGear: true,
      });
      add({ id: 'taxi', kind: 'taxi', position: at && nudge(at, -0.06, 0, 0), withGear: true });
    },
  }),
  // Eurofighter Typhoon: nothing on the nose gear; a two-lens lamp high on the front of each main
  // leg, just below the wing root (Wikimedia Commons, Qatari Typhoon).
  'molen.entities.aircraft.typhoon': ({ place, parts }) => ({
    replace: ['landing', 'taxi'],
    add: (add) => {
      for (const [, name] of SIDES) {
        const leg = partBounds(parts, new RegExp(`Typhoon-gear-${name}/`));
        const x = (leg.min[0] + leg.max[0]) / 2;
        const strut = legAt(x, (leg.min[2] + leg.max[2]) / 2);
        add({
          id: `landing-${name}`,
          kind: 'landing',
          position: place.front(x, 1.3, strut),
          withGear: true,
        });
        add({
          id: `taxi-${name}`,
          kind: 'taxi',
          position: place.front(x, 1.18, strut),
          withGear: true,
        });
      }
    },
  }),
  // AV-8B Harrier II Plus: one landing/taxi lamp on the nose leg's front, mid to upper (a lit
  // landing photograph, RIAT 2019; unverified otherwise).
  'molen.entities.aircraft.av_8b': ({ place, legs }) => ({
    replace: ['landing', 'taxi'],
    add: (add) => {
      const at = place.front(legs.x, 1.0, noseGear(legs));
      add({ id: 'landing', kind: 'landing', position: at, withGear: true });
      add({ id: 'taxi', kind: 'taxi', position: at, withGear: true });
    },
  }),

  // Helicopters and the tiltrotor: under the nose, forward and down.
  // Airbus H125: two fixed landing lights under the forward cabin floor, the larger right of the
  // centreline, the smaller aft and left of it (AS350 B3 technical data; Commons, AS350 belly).
  'molen.entities.aircraft.airbus_h125': ({ probe, place }) => ({
    replace: ['landing'],
    add: (add) => {
      add({
        id: 'landing',
        kind: 'landing',
        position: place.under(-0.25, probe.maxZ - 1.45),
        ...HELI_BEAM,
      });
      add({
        id: 'landing-aft',
        kind: 'landing',
        position: place.under(0.2, probe.maxZ - 1.9),
        ...HELI_BEAM,
        intensity: 0.6,
      });
    },
  }),
  // Bell 206B: two fixed landing lights in the nose's underside, one behind the other, the
  // forward one aimed lower (OH-58 glare study, DTIC AD0875793; PPRuNe).
  'molen.entities.aircraft.bell_206b': ({ place }) => ({
    replace: ['landing'],
    add: (add) => {
      add({
        id: 'landing',
        kind: 'landing',
        position: place.under(0, 1.38),
        direction: [0, -0.27, 1],
        halfAngle: 20,
      });
      add({
        id: 'landing-down',
        kind: 'landing',
        position: place.under(0, 1.62),
        direction: [0, -0.84, 1],
        halfAngle: 20,
      });
    },
  }),
  // Bell 407: the landing lights in the lower nose's underside ahead of the front cross tube, one
  // aimed ahead and one lower (Commons, Bell 407 in flight).
  'molen.entities.aircraft.bell_407': ({ place }) => ({
    replace: ['landing'],
    add: (add) => {
      add({
        id: 'landing',
        kind: 'landing',
        position: place.under(0, 1.7),
        direction: [0, -0.27, 1],
        halfAngle: 20,
      });
      add({
        id: 'landing-down',
        kind: 'landing',
        position: place.under(0, 1.95),
        direction: [0, -0.84, 1],
        halfAngle: 20,
      });
    },
  }),
  // Bell 412EP: as the UH-1 it grew from, a searchlight under the nose and a landing light under
  // the cabin floor ahead of the front cross tube (unverified; UH-1H layout).
  'molen.entities.aircraft.bell_412ep': ({ probe, place }) => ({
    replace: ['landing'],
    add: (add) => {
      add({
        id: 'searchlight',
        kind: 'landing',
        position: place.under(0, probe.maxZ - 0.55),
        ...HELI_BEAM,
      });
      add({
        id: 'landing',
        kind: 'landing',
        position: place.under(0, probe.maxZ - 2.1),
        ...HELI_BEAM,
      });
    },
  }),
  // CH-47: two controllable searchlights under the cockpit, either side of the centreline at
  // station 65, 1.1 m aft of the nose (TM 1-1520-240-10; TM 55-1520-240-23).
  'molen.entities.aircraft.ch_47f': ({ place }) => ({
    replace: ['landing'],
    add: (add) => {
      for (const [side, name] of SIDES)
        add({
          id: `searchlight-${name}`,
          kind: 'landing',
          position: place.under(side * 0.4, 6.5),
          ...HELI_BEAM,
        });
    },
  }),
  // Robinson R44: two fixed landing lights side by side in the nose below the windshield, set at
  // different angles (R44 maintenance manual, chapter 26; Commons, R44 Raven front).
  'molen.entities.aircraft.robinson_r44': ({ place }) => ({
    replace: ['landing'],
    add: (add) => {
      add({
        id: 'landing',
        kind: 'landing',
        position: place.front(0.14, 0.78),
        direction: [0, -0.1, 1],
        halfAngle: 20,
      });
      add({
        id: 'landing-down',
        kind: 'landing',
        position: place.front(-0.14, 0.78),
        direction: [0, -0.35, 1],
        halfAngle: 20,
      });
    },
  }),
  // UH-1H: the searchlight under the nose and the landing light under the cabin floor near the
  // front cross tube, both on the centreline (TM 55-1520-210-10, 2-67 and 2-68, figure 2-1).
  'molen.entities.aircraft.uh_1h': ({ place }) => ({
    replace: ['landing'],
    add: (add) => {
      add({ id: 'searchlight', kind: 'landing', position: place.under(0, 3.06), ...HELI_BEAM });
      add({ id: 'landing', kind: 'landing', position: place.under(0, 1.56), ...HELI_BEAM });
    },
  }),
  // UH-60: the searchlight under the nose's right side, the landing light under its left
  // (TM 1-1520-237-10, 2.73).
  'molen.entities.aircraft.uh_60m': ({ place }) => ({
    replace: ['landing'],
    add: (add) => {
      add({ id: 'landing', kind: 'landing', position: place.under(0.3, 3.67), ...HELI_BEAM });
      add({ id: 'searchlight', kind: 'landing', position: place.under(-0.3, 3.67), ...HELI_BEAM });
    },
  }),
  // MV-22B: two retractable search/landing lights under the fuselage, left and right (V-22
  // survivability, GlobalSecurity; where under the cockpit is unverified).
  'molen.entities.aircraft.mv_22b': ({ place }) => ({
    replace: ['landing'],
    add: (add) => {
      for (const [side, name] of SIDES)
        add({
          id: `landing-${name}`,
          kind: 'landing',
          position: place.under(side * 0.6, 6.3),
          ...HELI_BEAM,
        });
    },
  }),
};

/**
 * The lamps of one aircraft type, from its model and spec. `profile` is its roster entry (or the
 * same fields for a hand-built type): `id`, `category`, `width` (fuselage), `tail` ('t' for a
 * T-tail), `shape`.
 */
export function planAircraftLights(model, spec, profile) {
  const family = FAMILY[profile.category];
  if (family === undefined) throw Error(`${profile.id}: no light family for ${profile.category}`);
  const { skin, triangles, gear, lenses, parts, materials } = survey(model, spec);
  const probe = probes(skin, triangles);
  const place = placer(parts, probe);
  const lens = fromLenses(lenses, probe.maxX);
  const lights = [];
  const add = (light) => lights.push(light);
  const length = probe.maxZ - probe.minZ;
  const eye = spec.pilotEye;
  const halfWidth = (profile.width ?? 1.2) / 2;
  const legs = spec.model === 'airplane' ? auxiliaryLeg(spec, gear) : undefined;
  const wingZ = spec.airplane?.wingPosition?.[2] ?? spec.centerOfMass[2];
  // The top of the fuselage: a tail cone is below it, a fin above.
  const fuselageTop = spec.centerOfMass[1] + Math.max(halfWidth * 1.3, 0.6);
  // A fighter's fins: one on the centreline, or a pair standing off it.
  const finTop = centreline(probe, 1, probe.minZ, probe.minZ + length * 0.4, 0.25);
  const fins = [1, -1].map((side) => {
    const aft = probe.where((x, _y, z) => side * x > 0.25 && z < probe.minZ + length * 0.35);
    return probe.extreme(aft, 1, 1);
  });
  const twinFins = fins.every(
    (fin) => fin && fin[1] > (finTop?.[1] ?? 0) + 0.3 && Math.abs(fin[0]) > 0.6,
  );

  // Position lights: the lenses, or the wingtips (helicopters without lenses: the cabin sides).
  // The two tips are averaged into a mirrored pair: models are symmetric, probes not quite.
  const probed = [1, -1].map((side) => wingtip(probe, side));
  const tips =
    probed[0] && probed[1]
      ? [1, -1].map((side) => ({
          x: (side * (Math.abs(probed[0].x) + Math.abs(probed[1].x))) / 2,
          y: (probed[0].y + probed[1].y) / 2,
          front: (probed[0].front + probed[1].front) / 2,
          back: (probed[0].back + probed[1].back) / 2,
        }))
      : probed;
  const tipLamp = (side) => {
    const tip = tips[side > 0 ? 0 : 1];
    if (tip === undefined) return undefined;
    const chord = tip.front - tip.back;
    return point(
      tip.x + side * 0.02,
      tip.y,
      tip.front - Math.max(0.04, Math.min(0.25, chord * 0.12)),
    );
  };
  const navLeft = lens.left ?? tipLamp(1);
  const navRight = lens.right ?? tipLamp(-1);
  if (navLeft) add({ id: 'nav-left', kind: 'navLeft', position: navLeft });
  if (navRight) add({ id: 'nav-right', kind: 'navRight', position: navRight });

  // The white light aft: on transports at each wingtip's trailing edge, otherwise the tail.
  if (family === 'transport' && tips[0] && tips[1]) {
    for (const [side, tip] of [
      [1, tips[0]],
      [-1, tips[1]],
    ])
      add({
        id: `tail-${side > 0 ? 'left' : 'right'}`,
        kind: 'navTail',
        position: point(tip.x, tip.y, tip.back - 0.03),
      });
  } else {
    // A fighter with one fin: on its trailing edge, high up; otherwise the rearmost centreline
    // point (between twin fins, the tail of the fuselage).
    let at = tailEnd(probe, family === 'helicopter' ? 0.5 : 0.3);
    if (family === 'fighter' && !twinFins && finTop) {
      const fin = probe.where(
        (x, y, z) => Math.abs(x) < 0.25 && y > finTop[1] - 0.7 && z < probe.minZ + length * 0.35,
      );
      const back = probe.extreme(fin, 2, -1);
      if (back) at = point(0, back[1], back[2] - 0.03);
    } else if (family === 'fighter' || family === 'transport') {
      at = tailEnd(probe, 0.3, fuselageTop) ?? at;
    }
    if (at) add({ id: 'tail', kind: 'navTail', position: at });
  }

  // Anti-collision lights.
  const flashing = family !== 'heritage';
  // A helicopter's lower beacon sits aft of the centre of mass, clear of its landing light.
  const belly =
    family === 'helicopter' || family === 'tiltrotor'
      ? centreline(probe, -1, spec.centerOfMass[2] - length * 0.18, spec.centerOfMass[2] - 0.2, 0.4)
      : centreline(probe, -1, wingZ - length * 0.12, wingZ + length * 0.12, 0.35);
  const beacons = [...lens.beacons];
  if (family === 'transport' || family === 'helicopter' || family === 'tiltrotor') {
    // Above and below the fuselage, flashing in turn.
    if (!beacons.some((b) => b[1] > spec.centerOfMass[1])) {
      const top = centreline(probe, 1, wingZ - length * 0.1, wingZ + length * 0.1, 0.3);
      if (top) beacons.push(top);
    }
    if (!beacons.some((b) => b[1] < spec.centerOfMass[1]) && belly) beacons.push(belly);
  } else if ((family === 'light' || family === 'heritage') && beacons.length === 0 && finTop) {
    beacons.push(finTop);
  }
  if (family !== 'fighter' && profile.id !== 'molen.entities.aircraft.p51d')
    for (const at of beacons) {
      const below = at[1] < spec.centerOfMass[1];
      add({
        id: beacons.length === 1 ? 'beacon' : below ? 'beacon-lower' : 'beacon-upper',
        kind: 'beacon',
        position: at,
        ...(below ? { direction: [0, -1, 0] } : {}),
        ...(family === 'heritage'
          ? { pattern: { period: 1.5, on: 0.55, sweep: true, phase: below ? 0.75 : 0 } }
          : below
            ? { pattern: { period: 1.2, on: 0.13, phase: 0.6 } }
            : {}),
      });
    }

  // Strobes: in the wingtips beside the position lights, and the tail cone of a transport; a
  // fighter's on top of each fin.
  if (flashing && family !== 'helicopter' && family !== 'fighter') {
    if (navLeft && (lens.left !== undefined ? Math.abs(navLeft[0]) > probe.maxX * 0.7 : true))
      add({ id: 'strobe-left', kind: 'strobe', position: nudge(navLeft, 0, 0, -0.1) });
    if (navRight && (lens.right !== undefined ? Math.abs(navRight[0]) > probe.maxX * 0.7 : true))
      add({ id: 'strobe-right', kind: 'strobe', position: nudge(navRight, 0, 0, -0.1) });
    if (family === 'transport') {
      const cone = tailEnd(probe, 0.3, fuselageTop);
      if (cone) add({ id: 'strobe-tail', kind: 'strobe', position: nudge(cone, 0, 0.05, 0) });
    }
  }
  if (family === 'fighter') {
    const tops = twinFins
      ? fins.map((fin) => point(fin[0], fin[1] + 0.03, fin[2]))
      : finTop
        ? [finTop]
        : [];
    for (const [i, at] of tops.entries())
      add({
        id: tops.length === 1 ? 'strobe' : i === 0 ? 'strobe-left' : 'strobe-right',
        kind: 'strobe',
        position: at,
        direction: [0, 1, 0],
        halfAngle: 120,
      });
  }

  // Landing, taxi and turnoff lights.
  if (family === 'transport') {
    // The landing lights in the wing roots' leading edges, a turnoff light just inboard of each
    // on the edge's own line (a swept edge is farther forward there).
    const root = halfWidth + Math.max(0.6, probe.maxX * 0.06);
    for (const side of [1, -1]) {
      const at = leadingEdge(probe, side * root);
      if (at) {
        add({ id: `landing-${side > 0 ? 'left' : 'right'}`, kind: 'landing', position: at });
        const turnoff = leadingEdge(probe, side * (root - 0.35));
        if (turnoff)
          add({ id: `turnoff-${side > 0 ? 'left' : 'right'}`, kind: 'turnoff', position: turnoff });
      }
    }
  } else if (family === 'light' || family === 'heritage') {
    // A landing light in the left wing and a taxi light in the right, outboard of any engines.
    const engines = (spec.engines ?? []).map((engine) => Math.abs(engine.position[0]));
    const outboard = Math.max(0, ...engines.filter((x) => x > 0.5));
    const station = outboard > 0 ? outboard + 1.0 : probe.maxX * 0.4;
    const left = leadingEdge(probe, station, 0.2);
    const right = leadingEdge(probe, -station, 0.2);
    if (left) add({ id: 'landing', kind: 'landing', position: left });
    if (right) add({ id: 'taxi', kind: 'taxi', position: right });
  } else if (family === 'helicopter' || family === 'tiltrotor') {
    // Under the nose, ahead of the lower beacon.
    const nose = centreline(probe, -1, spec.centerOfMass[2] + 0.4, probe.maxZ - length * 0.04, 0.5);
    const at = lens.landing[0] ?? nose;
    if (at)
      add({
        id: 'landing',
        kind: 'landing',
        position: at,
        direction: [0, -0.55, 1],
        halfAngle: 20,
      });
  }
  if ((family === 'transport' || family === 'fighter') && legs && !legs.tailwheel) {
    // On the nose gear strut's front, two thirds of the way up the leg, out with the gear.
    const bellyAtNose = centreline(probe, -1, legs.z - 0.6, legs.z + 0.6, 0.4);
    const y =
      legs.bottom !== undefined
        ? legs.bottom + (legs.top - legs.bottom) * 0.62
        : Math.max(0.5, (bellyAtNose?.[1] ?? 1.6) * 0.65);
    const strut = near(legs.x - 0.5, legs.x + 0.5, legs.z - 1.5, legs.z + 1.5);
    const onStrut = (height) =>
      place.front(legs.x, height, strut) ?? point(legs.x, height, legs.z + 0.25);
    add({
      id: family === 'fighter' ? 'landing' : 'taxi',
      kind: family === 'fighter' ? 'landing' : 'taxi',
      position: onStrut(y),
      withGear: true,
    });
    if (family === 'fighter')
      add({ id: 'taxi', kind: 'taxi', position: onStrut(y - 0.12), withGear: true });
  }

  // Logo lights on the stabilizer's top, lighting the fin: airliners and regionals with a low tail.
  if ((profile.category === 'airliner' || profile.category === 'regional') && profile.tail !== 't')
    for (const light of logoLights(probe, halfWidth)) add(light);

  // The cockpit flood, over the pilot's shoulder toward the panel.
  add({
    id: 'flood',
    kind: 'cockpit',
    position: point(family === 'fighter' ? eye[0] : 0, eye[1] + 0.3, eye[2] + 0.2),
  });

  // Hand-checked types.
  const type = TYPES[profile.id]?.({ probe, spec, lens, place, legs, gear, parts, profile });
  let out = lights;
  if (type?.replace) out = out.filter((light) => !type.replace.includes(light.kind));
  if (type?.add) {
    const extra = [];
    type.add((light) => {
      // A ray that met nothing: the model has changed under a hand-checked lamp.
      if (light.position === undefined)
        throw Error(`${profile.id}: lamp ${light.id} found no surface on the model`);
      extra.push(light);
    });
    out = [...out, ...extra];
  }
  if (type?.strobe)
    out = out.map((light) =>
      light.kind === 'strobe' ? { ...light, pattern: { ...type.strobe } } : light,
    );
  if (type?.warm)
    out = out.map((light) =>
      ['landing', 'taxi', 'turnoff', 'navTail'].includes(light.kind)
        ? { ...light, color: '#ffe2b4' }
        : light,
    );
  // Ids stay unique if a rule and a type both placed one.
  const seen = new Set();
  out = out.filter((light) => !seen.has(light.id) && seen.add(light.id));
  // A lamp found off the skin (a mirrored lens on an asymmetric tail) moves onto it. Not the
  // cockpit flood, inside the cabin, nor a lamp on the gear, which is not part of the skin.
  out = out.map((light) =>
    light.kind === 'cockpit' || light.withGear
      ? light
      : { ...light, position: onSkin(triangles, light.position) },
  );

  const cabin = [...materials].filter((material) => CABIN_GLASS.test(material)).sort();
  return {
    lights: out,
    ...(cabin.length && family === 'transport' && profile.category !== 'cargo'
      ? { cabinLights: { materials: cabin } }
      : cabin.length && family === 'heritage' && profile.category !== 'heritage-fighter'
        ? { cabinLights: { materials: cabin } }
        : {}),
  };
}
