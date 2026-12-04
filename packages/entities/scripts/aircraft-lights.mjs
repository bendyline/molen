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
import { Triangle, Vector3 } from 'three';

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
  const materials = new Set();
  const v = new Vector3();
  model.traverse((object) => {
    if (!object.isMesh) return;
    let undercarriage = false;
    for (let node = object; node; node = node.parent) {
      if (skip.has(name(node))) return;
      if (gearNodes.has(name(node)) || GEAR.test(name(node))) undercarriage = true;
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
    if (lens !== undefined || undercarriage) return;
    const index = object.geometry.index;
    const corners = index ? index.count : position.count;
    for (let i = 0; i + 2 < corners; i += 3)
      for (let k = 0; k < 3; k++) {
        const at = index ? index.getX(i + k) : i + k;
        triangles.push(world[at * 3], world[at * 3 + 1], world[at * 3 + 2]);
      }
  });
  return {
    skin: Float64Array.from(skin),
    triangles: Float64Array.from(triangles),
    gear: Float64Array.from(gear),
    lenses: clusters(lenses),
    materials,
  };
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

/**
 * Hand-checked types: lamps a family's rules miss or place wrong. Each names its source.
 * `replace` drops the family's lamps of those kinds first.
 */
const TYPES = {
  // Cessna 172S: landing and taxi lights side by side in the left wing's leading edge, the
  // beacon on the fin tip, strobes in the wingtips (172S Information Manual, section 7, lighting).
  'molen.entities.aircraft.cessna_172s': ({ probe }) => ({
    replace: ['landing', 'taxi'],
    add: (add) => {
      const landing = leadingEdge(probe, 2.45);
      const taxi = leadingEdge(probe, 2.15);
      if (landing) add({ id: 'landing', kind: 'landing', position: landing });
      if (taxi) add({ id: 'taxi', kind: 'taxi', position: taxi });
    },
  }),
  // Boeing 737-800: wingtip strobes flash singly (Boeing), the white aft position lights are on
  // the wingtips' trailing edges, logo lights on the stabilizer tips light the fin (737 FCOM,
  // exterior lighting).
  'molen.entities.aircraft.boeing_737_800': () => ({ strobe: { period: 1.1, on: 0.06 } }),
  'molen.entities.aircraft.c_17a': () => ({ strobe: { period: 1.1, on: 0.06 } }),
  // Douglas DC-3 as flown today: steady wingtip and tail lights, a rotating red beacon above and
  // below, landing lights in the outer wings' leading edges, warm incandescent lamps, no strobes.
  'molen.entities.aircraft.dc_3': ({ probe }) => ({
    replace: ['landing', 'taxi'],
    warm: true,
    add: (add) => {
      for (const side of [1, -1]) {
        const at = leadingEdge(probe, side * probe.maxX * 0.55, 0.25);
        if (at)
          add({ id: `landing-${side > 0 ? 'left' : 'right'}`, kind: 'landing', position: at });
      }
    },
  }),
  // P-51D: a single landing light in the left main gear bay, out with the gear (T.O. 1F-51D-1),
  // and no beacon or strobes.
  'molen.entities.aircraft.p51d': ({ spec }) => ({
    replace: ['landing', 'taxi', 'beacon', 'strobe'],
    add: (add) => {
      const legs = auxiliaryLeg(spec);
      const left = legs?.mains.find((leg) => leg.x > 0);
      if (left)
        add({
          id: 'landing',
          kind: 'landing',
          position: point(left.x, 0.9, left.z + 0.35),
          direction: [0, -0.08, 1],
          withGear: true,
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
  const { skin, triangles, gear, lenses, materials } = survey(model, spec);
  const probe = probes(skin, triangles);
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
    const root = halfWidth + Math.max(0.6, probe.maxX * 0.06);
    for (const side of [1, -1]) {
      const at = leadingEdge(probe, side * root, 0.2);
      if (at) {
        add({ id: `landing-${side > 0 ? 'left' : 'right'}`, kind: 'landing', position: at });
        add({
          id: `turnoff-${side > 0 ? 'left' : 'right'}`,
          kind: 'turnoff',
          position: nudge(at, -side * 0.35, -0.05, 0),
        });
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
    // On the nose gear strut, two thirds of the way up the leg, out with the gear.
    const bellyAtNose = centreline(probe, -1, legs.z - 0.6, legs.z + 0.6, 0.4);
    const y =
      legs.bottom !== undefined
        ? legs.bottom + (legs.top - legs.bottom) * 0.62
        : Math.max(0.5, (bellyAtNose?.[1] ?? 1.6) * 0.65);
    add({
      id: family === 'fighter' ? 'landing' : 'taxi',
      kind: family === 'fighter' ? 'landing' : 'taxi',
      position: point(legs.x, y, legs.z + 0.25),
      withGear: true,
    });
    if (family === 'fighter')
      add({
        id: 'taxi',
        kind: 'taxi',
        position: point(legs.x, y - 0.12, legs.z + 0.25),
        withGear: true,
      });
  }

  // Logo lights on the stabilizer's top, lighting the fin: airliners and regionals with a low tail.
  if (
    (profile.category === 'airliner' || profile.category === 'regional') &&
    profile.tail !== 't'
  ) {
    const tailZ = probe.minZ + length * 0.2;
    const aft = probe.where((x, _y, z) => z < tailZ && Math.abs(x) > halfWidth);
    const stab = Math.max(0, ...aft.map((p) => Math.abs(p[0])));
    if (stab > halfWidth + 1) {
      const xs = halfWidth + (stab - halfWidth) * 0.35;
      for (const side of [1, -1]) {
        const section = wingSection(probe, side * xs, probe.minZ, tailZ);
        if (section)
          add({
            id: `logo-${side > 0 ? 'left' : 'right'}`,
            kind: 'logo',
            position: point(side * xs, section.top + 0.04, (section.front + section.back) / 2),
            direction: [-side * 0.55, 0.84, 0],
          });
      }
    }
  }

  // The cockpit flood, over the pilot's shoulder toward the panel.
  add({
    id: 'flood',
    kind: 'cockpit',
    position: point(family === 'fighter' ? eye[0] : 0, eye[1] + 0.3, eye[2] + 0.2),
  });

  // Hand-checked types.
  const type = TYPES[profile.id]?.({ probe, spec, lens });
  let out = lights;
  if (type?.replace) out = out.filter((light) => !type.replace.includes(light.kind));
  if (type?.add) {
    const extra = [];
    type.add((light) => extra.push(light));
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
