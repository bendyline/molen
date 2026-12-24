/**
 * Great Belt Bridge, the East Bridge (Østbroen) of the Great Belt Fixed Link, Denmark (COWI with
 * Dissing+Weitling, 1991-1998): the 1,624 m main span between two portal pylons 254 m high, the 535 m side
 * spans tied down by the open triangular anchor blocks, and the box-girder viaducts on 19 piers that carry
 * the motorway from Sprogø in the west to Halsskov on Zealand in the east.
 *
 * Frame (footprint.json): origin at the middle of the main span, +X east to Zealand, +Z south, Y above sea
 * level. The bridge is straight from Sprogø to x = 3289 and then bends south, so everything along the road is
 * placed by `at(x, u, dy)`: `x` is the station, `u` the offset toward +Z, `dy` the height over the road.
 * The model's road ends at S0 and S1, flush with the map's own motorway there.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, fan, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_panel', roughness: 0.92 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.6, metallic: 0.1 },
  road: { slot: 'roof', graph: 'concrete_plain', roughness: 0.94 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.8 },
};

const CONCRETE = rgb('b8b5ad'),
  CONCRETE_LIGHT = rgb('c0bdb5'),
  CONCRETE_SHADE = rgb('a5a29b'),
  CONCRETE_WET = rgb('7a7770');
const GIRDER = rgb('707b85'),
  SOFFIT = rgb('656f79'),
  FASCIA = rgb('9ca5ab'),
  CABLE = rgb('8f989f'),
  CLAMP = rgb('6f7981'),
  HANGER = rgb('78828a'),
  RAIL = rgb('8d959a');
const ROAD = rgb('66655f'),
  SHOULDER = rgb('716f68'),
  LINE = rgb('e6e4da');

export const S0 = -2903.7,
  S1 = 3865.5;
export const PYLON = 811;
const JOINT = 1347, // where the suspended girder meets the viaduct, over the anchor block
  POST = 1420, // the first support of the viaduct, on the back of the anchor block
  BEND = 3289;
const TOP = 254.1, // of the pylons' concrete
  SADDLE = 254.9, // middle of the cables there
  LOW = 74.8, // middle of the cables at midspan
  CABLE_Z = 13.5,
  ANCHOR_TOP = 63,
  CABLE_END = [1343.5, 61.6];

/** Road height: a crest over the suspended spans, then straight grades down to the two shores. */
export function deck(x) {
  if (x < -JOINT) return 57.9 + (x + JOINT) * 0.02178;
  if (x > JOINT) return 58 - (x - JOINT) * 0.01815;
  return 70.6 - (x < 0 ? 12.7 : 12.6) * (x / JOINT) ** 2;
}
/** The centreline between the two mapped carriageways: straight, then this bend to the shore. */
const EAST = [[3170, 0], [3289, 0], [3396.3, 1.2], [3511.25, 2.75], [3626.5, 5.95], [3745.9, 11.15], [3865.5, 19.1], [3931, 24.9]];
export function centre(x) {
  if (x <= BEND) return { z: 0, slope: 0 };
  let i = 2;
  while (i < EAST.length - 2 && EAST[i][0] < x) i++;
  const grade = (k) => (k < 2 ? 0 : (EAST[k + 1][1] - EAST[k - 1][1]) / (EAST[k + 1][0] - EAST[k - 1][0]));
  const [a, b] = [EAST[i - 1], EAST[i]],
    w = b[0] - a[0],
    q = (x - a[0]) / w,
    m0 = grade(i - 1) * w,
    m1 = grade(i) * w,
    c2 = 3 * (b[1] - a[1]) - 2 * m0 - m1,
    c3 = 2 * (a[1] - b[1]) + m0 + m1;
  return { z: a[1] + m0 * q + c2 * q * q + c3 * Math.pow(q, 3), slope: (m0 + 2 * c2 * q + 3 * c3 * q * q) / w };
}
/** The point `u` to the south of the centreline at station x, `dy` over the road. */
export function at(x, u, dy = 0) {
  const c = centre(x),
    n = Math.hypot(1, c.slope);
  return [x - (c.slope / n) * u, deck(x) + dy, c.z + u / n];
}

/** Stations from a to b, `step` metres apart, closer together along the bend. */
function stations(a, b, step) {
  const parts = a < BEND && b > BEND ? [[a, BEND], [BEND, b]] : [[a, b]];
  const out = [a];
  for (const [from, to] of parts) {
    const n = Math.max(1, Math.round((to - from) / (to > BEND ? Math.min(step, 116) : step)));
    for (let i = 1; i <= n; i++) out.push(from + ((to - from) * i) / n);
  }
  return out;
}
const STEP = [480, 193, 96, 48];

/** A flat convex face that looks toward `dir`. */
function face(out, key, points, dir, color) {
  const [a, b, c] = points;
  const u = b.map((v, i) => v - a[i]),
    v = c.map((w, i) => w - a[i]);
  const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
  fan(out, key, n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? [...points].reverse() : points, color);
}
/** A closed member along the road: `corners(x)` gives [dy, u] clockwise seen from the west with south to the
 * right, `looks[i]` the [surface, color] of the side from corner i to the next, or null where it stays open. */
function tube(out, xs, corners, looks, ends = []) {
  const rings = xs.map((x) => corners(x).map(([dy, u]) => at(x, u, dy)));
  for (let i = 1; i < rings.length; i++)
    looks.forEach((look, k) => {
      if (!look) return;
      const m = (k + 1) % looks.length;
      fan(out, look[0], [rings[i - 1][k], rings[i - 1][m], rings[i][m], rings[i][k]].reverse(), look[1]);
    });
  if (ends[0]) face(out, ends[0][0], rings[0], [-1, 0, 0], ends[0][1]);
  if (ends[1]) face(out, ends[1][0], rings.at(-1), [1, 0, 0], ends[1][1]);
}

const EDGE = 11.75; // of the asphalt
/** Half sections of the two girders, [dy, u] from the bottom to the edge of the asphalt. */
const VIADUCT = [[-6.7, 6.1], [-1.3, 12.25], [-1.1, 12.55], [0.02, 12.55], [0, EDGE]];
const SPAN = [[-4.34, 9.6], [-1.75, 15.5], [-1.5, 15.5], [0.02, 12.55], [0, EDGE]];
const NARROW = [[-4.34, 9.6], [-1.75, 12.45], [-1.5, 12.55], [0.02, 12.55], [0, EDGE]];

function girder(out, detail) {
  const full = (half) => [...half.map(([y, u]) => [y, -u]), ...[...half].reverse()];
  const web = ['steel', GIRDER],
    edge = ['steel', FASCIA],
    under = ['steel', SOFFIT],
    top = ['road', ROAD];
  if (detail === 0) {
    const box = (half) => [half[0], half[2], half[4]].map(([y, u], i) => [i === 2 ? 0 : y, i === 2 ? 12.4 : u]);
    const looks = [web, edge, top, edge, web, under];
    tube(out, stations(S0, -JOINT, 800), () => full(box(VIADUCT)), looks, [under, under]);
    tube(out, stations(-JOINT, JOINT, 337), () => full(box(SPAN)), looks);
    tube(out, stations(JOINT, S1, 971), () => full(box(VIADUCT)), looks, [under, under]);
    return;
  }
  const looks = [web, edge, edge, edge, top, edge, edge, edge, web, under];
  const step = STEP[detail];
  tube(out, stations(S0, -JOINT, step), () => full(VIADUCT), looks, [under, under]);
  tube(out, stations(JOINT, S1, step), () => full(VIADUCT), looks, [under, under]);
  // The suspended girder loses its noses where it passes between the frames of the anchor blocks.
  const cut = JOINT - 11;
  tube(out, [-JOINT, -cut - 2], () => full(NARROW), looks, [under, null]);
  tube(out, [-cut - 2, -cut], (x) => full(x < -cut - 1 ? NARROW : SPAN), looks);
  tube(out, stations(-cut, cut, step), () => full(SPAN), looks);
  tube(out, [cut, cut + 2], (x) => full(x > cut + 1 ? NARROW : SPAN), looks);
  tube(out, [cut + 2, JOINT], () => full(NARROW), looks, [null, under]);
}

/** Road markings, the crash barrier between the carriageways and the parapets. */
function road(out, detail) {
  if (detail === 0) return;
  const xs = stations(S0, S1, STEP[detail]);
  const flat = (key, x0, x1, u, w, y, color) =>
    fan(out, key, [at(x0, u + w, y), at(x1, u + w, y), at(x1, u - w, y), at(x0, u - w, y)], color);
  const strip = (key, u, w, y, color) => {
    for (let i = 1; i < xs.length; i++) flat(key, xs[i - 1], xs[i], u, w, y, color);
  };
  /** A band seen from both sides, upright along the road. */
  const upright = (u, y0, y1, color) => {
    for (let i = 1; i < xs.length; i++) {
      const p = [at(xs[i - 1], u, y0), at(xs[i], u, y0), at(xs[i], u, y1), at(xs[i - 1], u, y1)];
      fan(out, 'steel', p, color);
      fan(out, 'steel', [...p].reverse(), color);
    }
  };
  if (detail === 1) {
    for (const u of [-11.95, 11.95]) upright(u, 0, 1.1, RAIL);
    upright(0, 0, 0.9, RAIL);
    return;
  }
  const w = detail === 3 ? 0.12 : 0.2;
  for (const s of [-1, 1]) {
    for (const u of [1.35, 8.75]) strip('paint', s * u, w, 0.05, LINE);
    if (detail === 3) strip('road', s * 10.3, 1.35, 0.03, SHOULDER);
    const [dash, gap] = detail === 3 ? [5, 10] : [10, 20];
    for (let x = S0 + 4; x + dash < S1 - 2; x += dash + gap) flat('paint', x, x + dash, s * 5.05, w, 0.05, LINE);
  }
  if (detail === 2) {
    for (const u of [-11.95, 11.95]) for (const y of [0.5, 1.12]) upright(u, y, y + 0.16, RAIL);
    upright(0, 0.5, 0.85, RAIL);
  } else {
    const rail = (u, y, h, d) =>
      tube(
        out,
        xs,
        () => [[y, u - d], [y + h, u - d], [y + h, u + d], [y, u + d]],
        Array.from({ length: 4 }, () => ['steel', RAIL]),
        [['steel', RAIL], ['steel', RAIL]],
      );
    for (const u of [-11.95, 11.95]) {
      for (const y of [0.42, 0.72, 1]) rail(u, y, 0.09, 0.05);
      rail(u, 1.24, 0.11, 0.08);
    }
    rail(0, 0.5, 0.34, 0.16);
  }
  // Posts, as crossed plates.
  const every = detail === 3 ? 6 : 24;
  for (let x = S0 + 1.5; x < S1 - 1; x += every)
    for (const [u, h] of [[-11.95, 1.24], [0, 0.55], [11.95, 1.24]]) {
      const t = detail === 3 ? 0.09 : 0.16;
      const p = [at(x, u - t, 0), at(x, u + t, 0), at(x, u + t, h), at(x, u - t, h)];
      const q = [at(x - t, u, 0), at(x + t, u, 0), at(x + t, u, h), at(x - t, u, h)];
      for (const plate of detail === 3 ? [p, q] : [q]) {
        fan(out, 'steel', plate, RAIL);
        fan(out, 'steel', [...plate].reverse(), RAIL);
      }
    }
}

/** Middle of the main cables at x. */
export function cable(x) {
  const a = Math.abs(x);
  if (a <= PYLON) return LOW + (SADDLE - LOW) * (a / PYLON) ** 2;
  const t = (a - PYLON) / (CABLE_END[0] - PYLON),
    sag = ((SADDLE - LOW) * (CABLE_END[0] - PYLON) ** 2) / (4 * PYLON ** 2);
  return SADDLE + (CABLE_END[1] - SADDLE) * t - 4 * sag * t * (1 - t);
}
/** Hangers every 24 m, the first 19 m from the pylons. */
const HANGERS = [];
for (let x = -792; x <= 792; x += 24) HANGERS.push(x);
for (let i = 0; i < 21; i++) HANGERS.push(PYLON + 19 + 24 * i, -PYLON - 19 - 24 * i);

function cables(out, detail) {
  const radius = [0.95, 0.68, 0.5, 0.42][detail],
    sides = [3, 4, 6, 8][detail];
  const main = [10, 22, 34, 68][detail],
    back = [3, 7, 11, 22][detail];
  const line = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
  for (const z of [-CABLE_Z, CABLE_Z]) {
    for (const xs of [line(-CABLE_END[0], -PYLON, back), line(-PYLON, PYLON, main), line(PYLON, CABLE_END[0], back)]) {
      const rings = xs.map((x) => {
        const e = 0.5,
          rise = (cable(x + (x > PYLON - 1 && xs[0] < 0 ? -e : 0) + (x === xs[0] ? e : 0)) - cable(x - (x === xs[0] ? 0 : e))) / e,
          n = Math.hypot(1, rise);
        return Array.from({ length: sides }, (_, k) => {
          const w = (2 * Math.PI * (k + 0.5)) / sides,
            r = radius * Math.cos(w);
          return [x - (rise / n) * r, cable(x) + r / n, z - radius * Math.sin(w)];
        });
      });
      loft(out, 'steel', rings, CABLE, { cap: false });
    }
    if (detail === 0) continue;
    for (const x of HANGERS) {
      const foot = deck(x) - (detail === 3 ? 0.5 : 0.62),
        head = cable(x) - radius * 0.6;
      if (head - foot < 1.5) continue;
      if (detail === 1) {
        const p = [[x - 0.2, foot, z], [x + 0.2, foot, z], [x + 0.2, head, z], [x - 0.2, head, z]];
        fan(out, 'steel', p, HANGER);
        fan(out, 'steel', [...p].reverse(), HANGER);
        continue;
      }
      const r = detail === 3 ? 0.08 : 0.15;
      for (const dx of detail === 3 ? [-0.32, 0.32] : [0]) {
        const ring = (y) => [[x + dx - r, y, z + r * 0.6], [x + dx + r, y, z + r * 0.6], [x + dx, y, z - r]];
        loft(out, 'steel', [ring(foot), ring(head)], HANGER, { cap: false });
      }
      if (detail === 3) {
        const slope = cable(x + 0.6) - cable(x),
          h = 0.56;
        const end = (d) => [[-h, h], [h, h], [h, -h - 0.25], [-h, -h - 0.25]].map(([a, b]) => [x + d, cable(x) + b + (d / 0.6) * slope, z + a]);
        loft(out, 'steel', [end(-0.6), end(0.6)], CLAMP);
        abox(out, 'steel', [x - 0.55, foot - 0.5, z - 0.2], [x + 0.55, foot + 0.55, z + 0.2], CLAMP);
      }
    }
  }
}

const lerp = (rows, y, column) => {
  let i = 1;
  while (i < rows.length - 1 && rows[i][0] < y) i++;
  const [a, b] = [rows[i - 1], rows[i]];
  return a[column] + ((b[column] - a[column]) * (y - a[0])) / (b[0] - a[0]);
};
/** Pylon by height: [y, outer edge z, inner edge z, half thickness along the road]. */
const LEG = [
  [-30, 31.5, 16.2, 9.6],
  [0, 29.5, 16.2, 8.6],
  [20.5, 28.1, 16.2, 7.5],
  [68, 24.9, 16.2, 5.1],
  [130, 22, 14.1, 4.6],
  [240, 16.85, 10.5, 3.85],
  [TOP, 16.2, 10, 3.75],
];
function pylon(out, dir, detail) {
  const X = dir * PYLON;
  const lifts = detail === 0 ? [20.5, 68, TOP] : detail === 1 ? [20.5, 68, 130, TOP] : [20.5, 36, 52, 68, 88, 108, 130, 152, 174, 196, 218, 240, TOP];
  const bands = [CONCRETE, CONCRETE_LIGHT, CONCRETE, rgb('b2afa8')];
  // The wall that joins the feet of the legs stands in the water.
  const foot = detail < 2 ? [-28, 20.5] : [-28, 2.2, 20.5];
  for (let i = 1; i < foot.length; i++) {
    const ring = (y) => {
      const [z, t] = [lerp(LEG, y, 1), lerp(LEG, y, 3)];
      return [[X - t, y, z], [X + t, y, z], [X + t, y, -z], [X - t, y, -z]];
    };
    loft(out, 'concrete', [ring(foot[i - 1]), ring(foot[i])], detail >= 2 && i === 1 ? CONCRETE_WET : CONCRETE, { cap: false });
  }
  const t0 = lerp(LEG, 20.5, 3);
  face(out, 'concrete', [[X - t0, 20.5, 16.2], [X + t0, 20.5, 16.2], [X + t0, 20.5, -16.2], [X - t0, 20.5, -16.2]], [0, 1, 0], CONCRETE_SHADE);
  for (const s of [-1, 1]) {
    const ring = (y) => {
      const [o, i, t] = [1, 2, 3].map((c) => lerp(LEG, y, c));
      const p = [[X - t, y, s * o], [X + t, y, s * o], [X + t, y, s * i], [X - t, y, s * i]];
      return s > 0 ? p : p.reverse();
    };
    for (let i = 1; i < lifts.length; i++)
      loft(out, 'concrete', [ring(lifts[i - 1]), ring(lifts[i])], detail < 2 ? CONCRETE : bands[i % 4], { cap: false });
    face(out, 'concrete', ring(TOP), [0, 1, 0], CONCRETE_SHADE);
    if (detail > 1) {
      // The saddle's housing and the beacon on it.
      const z = s * CABLE_Z;
      abox(out, 'steel', [X - 2.6, TOP - 0.1, z - 1.3], [X + 2.6, TOP + 2.1, z + 1.3], CLAMP);
      if (detail === 3) abox(out, 'steel', [X - 0.12, TOP + 2.1, z - 0.12], [X + 0.12, TOP + 5.6, z + 0.12], CLAMP);
    }
  }
  for (const [y0, y1] of [[124, 136], [240, TOP]]) {
    const ring = (y) => {
      const [z, t] = [lerp(LEG, y, 2) + 0.05, lerp(LEG, y, 3) - 0.35];
      return [[X - t, y, z], [X + t, y, z], [X + t, y, -z], [X - t, y, -z]];
    };
    loft(out, 'concrete', [ring(y0), ring(y1)], CONCRETE_SHADE, { cap: false });
    face(out, 'concrete', ring(y0), [0, -1, 0], CONCRETE_SHADE);
    face(out, 'concrete', ring(y1), [0, 1, 0], CONCRETE_SHADE);
    if (detail > 1)
      for (const e of [-1, 1]) {
        const x = X + e * (lerp(LEG, y1, 3) - 0.6);
        const z = lerp(LEG, y1, 2);
        const p = [[x, y1 + 0.5, -z], [x, y1 + 0.5, z], [x, y1 + 1.15, z], [x, y1 + 1.15, -z]];
        fan(out, 'steel', p, RAIL);
        fan(out, 'steel', [...p].reverse(), RAIL);
      }
  }
}

/** Anchor block: two leaning triangular frames that take the cables down, a portal between their front legs
 * under the girder, and the post on the back of the block that carries the viaduct. a = |x|. */
function anchorage(out, dir, detail) {
  const zo = (y) => 24.5 - (6.7 * Math.max(0, y)) / ANCHOR_TOP;
  const zi = 12.95;
  const outer = [[1325, -26], [1325, 0], [1327.3, 9], [1341, ANCHOR_TOP], [1351.5, ANCHOR_TOP], [1353, 56], [1426.2, 9], [1434, 4], [1434, -26]];
  const hole = [[1338, 9], [1399, 9], [1349.5, 40]];
  const parts = [
    [outer[0], outer[1], outer[7], outer[8]],
    [outer[1], outer[2], outer[6], outer[7]],
    [outer[2], outer[3], hole[2], hole[0]],
    [outer[3], outer[4], outer[5], hole[2]],
    [outer[5], outer[6], hole[1], hole[2]],
  ];
  const P = ([a, y], z) => [dir * a, y, z];
  for (const s of [-1, 1]) {
    for (const part of parts) {
      const wet = detail > 1 && part === parts[0];
      face(out, 'concrete', part.map((p) => P(p, s * zo(p[1]))), [0, 0, s], wet ? CONCRETE_WET : CONCRETE_LIGHT);
      if (part[0][1] >= 0) face(out, 'concrete', part.map((p) => P(p, s * zi)), [0, 0, -s], CONCRETE_SHADE);
    }
    for (let i = 1; i < outer.length; i++) {
      const [p, q] = [outer[i - 1], outer[i]];
      if (p[0] === 1325 && q[0] === 1325 && detail === 0) continue;
      const n = [dir * -(q[1] - p[1]), q[0] - p[0], 0];
      face(out, 'concrete', [P(p, s * zi), P(q, s * zi), P(q, s * zo(q[1])), P(p, s * zo(p[1]))], n, i === 1 && detail > 1 ? CONCRETE_WET : CONCRETE);
    }
    hole.forEach((p, i) => {
      const q = hole[(i + 1) % 3];
      const n = [dir * -(q[1] - p[1]), q[0] - p[0], 0];
      face(out, 'concrete', [P(p, s * zi), P(q, s * zi), P(q, s * zo(q[1])), P(p, s * zo(p[1]))], n, CONCRETE_SHADE);
    });
    if (detail === 3) {
      // The cable's collar where it enters the concrete.
      const [a, y] = CABLE_END;
      abox(out, 'steel', [dir > 0 ? a - 3.4 : -a - 0.4, y - 0.4, s * CABLE_Z - 0.75], [dir > 0 ? a + 0.4 : -a + 3.4, y + 2.35, s * CABLE_Z + 0.75], CLAMP);
    }
  }
  // Between the frames: the foot of the portal, its beam under the girder and the floor behind.
  const slab = (corners, color) => {
    corners.forEach((p, i) => {
      const q = corners[(i + 1) % corners.length];
      face(out, 'concrete', [P(p, -zi), P(q, -zi), P(q, zi), P(p, zi)], [dir * -(q[1] - p[1]), q[0] - p[0], 0], color);
    });
  };
  slab([[1325, -26], [1325, 0], [1327.3, 9], [1335, 9], [1335, 5], [1434, 5], [1434, -26]], CONCRETE);
  if (detail > 0) {
    slab([[1336, 43.5], [1337.6, 50], [1347.5, 50], [1347.5, 43.5]], CONCRETE_SHADE);
    pier(out, dir * POST, detail, 5);
  } else pier(out, dir * POST, 0, 5);
}

/** A pier of the viaduct: a shaft that spreads toward the water, with a notch between the two bearings. */
function pier(out, x, detail, base = -9) {
  const soffit = deck(x) - 6.7;
  const top = detail > 1 ? soffit - 0.55 : soffit + 0.15;
  const kink = base > 0 ? base : Math.max(3.5, soffit * 0.47 - 2.4);
  const c = centre(x),
    n = Math.hypot(1, c.slope);
  const Q = (a, y, b) => [x + (a - c.slope * b) / n, y, c.z + (b + c.slope * a) / n];
  const half = (y) => {
    const f = Math.max(0, kink - y) * 0.095;
    return [2.35 + f * 0.8, 6 + f];
  };
  const ring = (y) => {
    const [a, b] = half(y);
    return [Q(-a, y, b), Q(a, y, b), Q(a, y, -b), Q(-a, y, -b)];
  };
  const rows = base > 0 || detail === 0 ? [base] : detail === 1 ? [base, kink] : [base, 1.6, kink];
  for (let i = 1; i < rows.length; i++)
    loft(out, 'concrete', [ring(rows[i - 1]), ring(rows[i])], detail > 1 && i === 1 ? CONCRETE_WET : CONCRETE_LIGHT, { cap: false });
  if (detail < 2) {
    loft(out, 'concrete', [ring(detail === 0 ? base : kink), ring(top)], CONCRETE, { cap: false });
    return;
  }
  const [a, b] = [2.35, 6];
  const profile = [[-b, top], [-3.1, top], [-1.9, top - 1.7], [1.9, top - 1.7], [3.1, top], [b, top]];
  for (const e of [-1, 1]) {
    for (const part of [
      [[-b, kink], [-b, top], [-3.1, top], [-1.9, top - 1.7], [-1.9, kink]],
      [[-1.9, kink], [-1.9, top - 1.7], [1.9, top - 1.7], [1.9, kink]],
      [[b, kink], [b, top], [3.1, top], [1.9, top - 1.7], [1.9, kink]],
    ])
      face(out, 'concrete', part.map(([z, y]) => Q(e * a, y, z)), [e, 0, e * c.slope], CONCRETE);
    face(out, 'concrete', [Q(-a, kink, e * b), Q(a, kink, e * b), Q(a, top, e * b), Q(-a, top, e * b)], [-c.slope * e, 0, e], CONCRETE_LIGHT);
    // The bearing between the shaft and the girder.
    const block = (y) => [Q(-1, y, e * 4.5 + 1), Q(1, y, e * 4.5 + 1), Q(1, y, e * 4.5 - 1), Q(-1, y, e * 4.5 - 1)];
    loft(out, 'steel', [block(top - 0.05), block(soffit + 0.05)], CLAMP, { cap: false });
  }
  for (let i = 1; i < profile.length; i++) {
    const [p, q] = [profile[i - 1], profile[i]];
    face(out, 'concrete', [Q(-a, p[1], p[0]), Q(a, p[1], p[0]), Q(a, q[1], q[0]), Q(-a, q[1], q[0])], [0, 1, 0], CONCRETE_SHADE);
  }
}

export const PIERS = [
  ...Array.from({ length: 7 }, (_, i) => -POST - 192.5 * (i + 1)),
  ...Array.from({ length: 12 }, (_, i) => POST + 192.2 * (i + 1)),
];

/** The abutment under each end of the road, in the bank. */
function abutment(out, x, inland, detail) {
  if (detail === 0) return;
  const y = deck(x);
  const corners = (d, u, dy) => {
    const c = at(x, u, 0),
      s = centre(x).slope,
      n = Math.hypot(1, s);
    return [c[0] + (inland * d) / n, y + dy, c[2] + (inland * d * s) / n];
  };
  const box = (d0, d1, y0, y1) => {
    const ring = (dy) => [corners(d0, -13, dy), corners(d1, -13, dy), corners(d1, 13, dy), corners(d0, 13, dy)];
    loft(out, 'concrete', [ring(y0), ring(y1)], CONCRETE, { cap: true });
  };
  box(-4, 3, -y - 3, -6.75);
  box(0.12, 3, -6.75, -0.5);
}

function build(out, detail) {
  girder(out, detail);
  road(out, detail);
  cables(out, detail);
  for (const dir of [-1, 1]) {
    pylon(out, dir, detail);
    anchorage(out, dir, detail);
  }
  for (const x of PIERS) pier(out, x, detail);
  abutment(out, S0, -1, detail);
  abutment(out, S1, 1, detail);
}

export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};

const wrap = (level, maxTriangles) => layered(outward(level, { maxTriangles }), { over: ['concrete', 'steel', 'road', 'paint'] });

export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
