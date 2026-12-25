/**
 * Academy Museum Sphere Building: a concrete sphere cut flat over the piazza, a glass dome that
 * hangs far down over it, a square concrete block on the south, open steel stairs on both sides
 * and three bridges to the Saban Building. Local +Z faces that building on the south.
 * Measures: reference-rights/open-review.md.
 */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.86 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.53, metallic: 0.25 },
  deck: { slot: 'roof', graph: 'membrane', roughness: 0.77 },
  domeGlass: {
    slot: 'window',
    localRef: 'palette:#b4c4c6',
    name: 'Clear shingled dome glass',
    roughness: 0.3,
    metallic: 0.1,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.42],
    doubleSided: true,
  },
  linkGlass: {
    slot: 'window',
    localRef: 'palette:#adbbc0',
    name: 'Clear bridge glazing',
    roughness: 0.37,
    metallic: 0.04,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.27],
    doubleSided: true,
  },
  foldedGlass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.47 },
};
const shell = rgb('cbc9c3');
const pale = rgb('dad8d1');
const joint = rgb('a8a6a0');
const shadow = rgb('686a66');
const floor = rgb('b9b3a6');
const steel = rgb('6f7678');
const tube = rgb('d3d8d8');
const gutter = rgb('858c8d');
const rail = rgb('a3a9aa');
const glass = ['c3d0d1', 'cdd7d7', 'b9c8ca', 'c8d4d3'].map(rgb);
const farGlass = rgb('b3c0c1');
const linkTint = rgb('aebdc2');
const red = rgb('c8322b');

const centerY = 18;
const glassRadius = 21.4;
const shellRadius = 20.6;
const terraceY = 24.8;
const roofY = 25;
const footing = -1.5;
const around = (radius, y) => Math.sqrt(Math.max(0, radius * radius - (y - centerY) ** 2));
const at = (angle, r, y) => [r * Math.cos(angle), y, r * Math.sin(angle)];

/** One flat face turned to the side `toward` points to. */
function face(out, slot, points, toward, color) {
  const n = normalFor(...points);
  if (!n.every(Number.isFinite) || Math.hypot(...n) < 0.5) return;
  const turned = n[0] * toward[0] + n[1] * toward[1] + n[2] * toward[2] < 0;
  const ring = turned ? points.toReversed() : points;
  out.addTriangle(slot, 'palette:#ffffff', ring, turned ? n.map((v) => -v) : n, [[0, 0], [1, 0], [1, 1]], color);
}
const area = (a, b, c) => {
  const u = b.map((v, i) => v - a[i]);
  const v = c.map((w, i) => w - a[i]);
  return Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]);
};
function sheet(out, slot, [a, b, c, d], toward, color) {
  if (area(a, b, c) > 0.002) face(out, slot, [a, b, c], toward, color);
  if (area(a, c, d) > 0.002) face(out, slot, [a, c, d], toward, color);
}
const away = (angle, sign = 1) => [sign * Math.cos(angle), 0, sign * Math.sin(angle)];

/** Lower rim of the concrete: flat over the piazza, low on the south. */
const rimAt = (z) => 9.4 - 4.5 * Math.min(1, Math.max(0, (z + 1) / 9.5));
function lowerRim(angle) {
  let y = 8;
  for (let i = 0; i < 24; i++) y = rimAt(around(shellRadius, y) * Math.sin(angle));
  return y;
}
/** Upper rim: a parapet round the terrace that climbs to the high back wall on the south. */
const upperRim = (angle) =>
  26 + 4.4 * Math.min(1, Math.max(0, (around(shellRadius, 28) * Math.sin(angle) - 2.6) / 3));

function concrete(out, tier, n) {
  const rows = [3, 4, 8, 12][tier];
  const angle = (i) => (i / n) * Math.PI * 2;
  for (let i = 0; i < n; i++) {
    const [a, b] = [angle(i), angle(i + 1)];
    const mid = (a + b) / 2;
    const point = (q, k) => {
      const y = lowerRim(q) + ((upperRim(q) - lowerRim(q)) * k) / rows;
      return at(q, around(shellRadius, y), y);
    };
    for (let k = 0; k < rows; k++) {
      sheet(out, 'concrete', [point(a, k), point(b, k), point(b, k + 1), point(a, k + 1)], away(mid), shell);
    }
    const inner = (q, y) => at(q, around(shellRadius, y) - 0.5, y);
    const [ta, tb] = [upperRim(a), upperRim(b)];
    sheet(out, 'concrete', [point(a, rows), point(b, rows), inner(b, tb), inner(a, ta)], [0, 1, 0], pale);
    sheet(out, 'concrete', [inner(a, terraceY), inner(b, terraceY), inner(b, tb), inner(a, ta)], away(mid, -1), pale);
    face(out, 'deck', [inner(a, terraceY), inner(b, terraceY), [0, terraceY, 0]], [0, 1, 0], floor);
  }
  // The underside, ruled from side to side.
  for (let i = -n / 4; i < n / 4; i++) {
    const [p, q] = [angle(i), angle(i + 1)].map((v) => at(v, around(shellRadius, lowerRim(v)), lowerRim(v)));
    sheet(out, 'concrete', [[-p[0], p[1], p[2]], p, q, [-q[0], q[1], q[2]]], [0, -1, 0], shell);
  }
  if (tier >= 2) {
    const strips = tier === 2 ? 24 : 48;
    const lift = shellRadius + 0.04;
    for (let i = 0; i < strips; i++) {
      const a = (i / strips) * Math.PI * 2;
      const [y0, y1] = [lowerRim(a) + 0.1, upperRim(a) - 0.1];
      const steps = tier === 2 ? 5 : 8;
      for (let k = 0; k < steps; k++) {
        const [u, v] = [y0 + ((y1 - y0) * k) / steps, y0 + ((y1 - y0) * (k + 1)) / steps];
        const w = 0.0016;
        sheet(out, 'concrete', [at(a - w, around(lift, u), u), at(a + w, around(lift, u), u), at(a + w, around(lift, v), v), at(a - w, around(lift, v), v)], away(a), joint);
      }
    }
    for (const y of [11.6, 14.6, 17.6, 20.5, 23.4]) {
      for (let i = 0; i < n; i++) {
        const [a, b] = [angle(i), angle(i + 1)];
        if (Math.max(lowerRim(a), lowerRim(b)) > y - 0.2) continue;
        sheet(out, 'concrete', [at(a, around(lift, y), y), at(b, around(lift, y), y), at(b, around(lift, y + 0.07), y + 0.07), at(a, around(lift, y + 0.07), y + 0.07)], away((a + b) / 2), joint);
      }
    }
  }
  // The flat window front over the piazza.
  box(out, 'concrete', [-5.86, 13.3, -20.8], [5.6, 19.7, -16], shell);
  if (tier) {
    box(out, 'deck', [-4.5, 13.9, -20.86], [4.3, 18.5, -20.74], shadow);
    for (const x of [-2.99, -0.1, 2.79]) box(out, 'frame', [x - 1.2, 14, -20.92], [x + 1.2, 18.3, -20.82], red);
  }
  // Red doors to the west stair.
  const [d0, d1] = [Math.PI + 0.03, Math.PI + 0.125];
  if (tier) sheet(out, 'frame', [at(d0, around(20.68, 11.9), 11.9), at(d1, around(20.68, 11.9), 11.9), at(d1, around(20.68, 14), 14), at(d0, around(20.68, 14), 14)], [-1, 0, 0], red);
  // Four piers with their dark bearings.
  for (const x of [-6.6, 6.6]) {
    for (const z of [1.6, 11]) {
      box(out, 'concrete', [x - 1.22, footing, z - 3.05], [x + 1.22, 4.55, z + 3.05], pale);
      if (tier) box(out, 'frame', [x - 0.95, 4.5, z - 2.5], [x + 0.95, 5.15, z + 2.5], shadow);
      box(out, 'concrete', [x - 1.22, 5.1, z - 3.05], [x + 1.22, z < 5 ? 10.2 : 6, z + 3.05], shell);
    }
  }
}

/** The square block between the sphere and the Saban Building. */
function southBlock(out, tier) {
  box(out, 'concrete', [-17.35, 8.8, 6], [18.5, 24.55, 25.94], shell);
  box(out, 'concrete', [-17.5, 24.55, 7.6], [18.65, roofY, 26.09], pale);
  if (!tier) return;
  box(out, 'frame', [-17.42, 10, 18.5], [-17.3, 12.7, 21.9], red);
  if (tier < 2) return;
  for (const [x, side] of [[-17.39, -1], [18.54, 1]]) {
    const strip = (z0, z1, y0, y1) => sheet(out, 'concrete', [[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], [side, 0, 0], joint);
    for (const y of [14.6, 17.6, 20.5]) strip(11.2, 25.94, y, y + 0.07);
    for (const z of [14.6, 18.3, 22.1]) strip(z, z + 0.07, 13.4, 24.5);
  }
}

const top = (80 * Math.PI) / 180;
/** Lower edge of the glass: over the block's roof, under the terrace, and open in the north. */
function glassEdge(angle) {
  const north = Math.abs(((((angle + Math.PI / 2) % (2 * Math.PI)) + 3 * Math.PI) % (2 * Math.PI)) - Math.PI);
  const half = (40 * Math.PI) / 180;
  return 16.5 + (north < half ? 14.5 * Math.cos((north / half) * (Math.PI / 2)) ** 0.7 : 0);
}
function dome(out, tier, n) {
  const rows = [5, 7, 11, 18][tier];
  const angle = (i) => (i / n) * Math.PI * 2;
  const pane = tier ? 'domeGlass' : 'foldedGlass';
  const rise = (y) => Math.asin((y - centerY) / glassRadius);
  const start = rise(16.5);
  const level = (k) => start + ((top - start) * k) / rows;
  const point = (q, t, lift = 0, shift = 0) => {
    const r = (glassRadius + lift) * Math.cos(t);
    const [s, c] = [Math.sin(q), Math.cos(q)];
    return [r * c - shift * s, centerY + (glassRadius + lift) * Math.sin(t), r * s + shift * c];
  };
  const south = (i) => Math.sin((angle(i) + angle(i + 1)) / 2) > Math.sin((22.5 * Math.PI) / 180);
  for (let i = 0; i < n; i++) {
    const [a, b] = [angle(i), angle(i + 1)];
    const mid = (a + b) / 2;
    const low = south(i) ? [roofY, roofY] : [glassEdge(a), glassEdge(b)];
    const [la, lb] = low.map(rise);
    for (let k = 0; k < rows; k++) {
      const [t, u] = [level(k), level(k + 1)];
      if (u <= Math.min(la, lb) + 1e-6) continue;
      const color = tier ? glass[(i * 3 + k) % 4] : farGlass;
      sheet(out, pane, [point(a, Math.max(t, la)), point(b, Math.max(t, lb)), point(b, Math.max(u, lb)), point(a, Math.max(u, la))], [Math.cos(mid) * Math.cos(u), Math.sin(u), Math.sin(mid) * Math.cos(u)], color);
      if (!tier) continue;
      const wide = [0, 0.13, 0.08, 0.065][tier];
      const bar = [Math.max(t, la), Math.max(u, la)];
      const sides = tier === 1 ? [0.05] : [0.05, -0.05];
      if (bar[1] > bar[0] + 1e-6) {
        for (const lift of sides) {
          const s = Math.sign(lift);
          const m = (bar[0] + bar[1]) / 2;
          sheet(out, 'frame', [point(a, bar[0], lift, -wide), point(a, bar[0], lift, wide), point(a, bar[1], lift, wide), point(a, bar[1], lift, -wide)], [s * Math.cos(a) * Math.cos(m), s * Math.sin(m), s * Math.sin(a) * Math.cos(m)], tube);
        }
      }
      if (tier >= 2 && t >= Math.max(la, lb)) {
        const thick = 0.0022;
        sheet(out, 'frame', [point(a, t - thick, 0.09), point(b, t - thick, 0.09), point(b, t + thick, 0.09), point(a, t + thick, 0.09)], [Math.cos(mid) * Math.cos(t), Math.sin(t), Math.sin(mid) * Math.cos(t)], tube);
      }
    }
    face(out, pane, [point(a, top), point(b, top), [0, centerY + glassRadius, 0]], [0, 1, 0], tier ? glass[i % 4] : farGlass);
    // The lower edge of the glass.
    if (tier) {
      const e = 0.007;
      sheet(out, 'frame', [point(a, la - e, 0.12), point(b, lb - e, 0.12), point(b, lb + e, 0.12), point(a, la + e, 0.12)], away(mid), gutter);
      sheet(out, 'frame', [point(a, la - e, -0.12), point(b, lb - e, -0.12), point(b, lb + e, -0.12), point(a, la + e, -0.12)], away(mid, -1), gutter);
    }
    if (south(i) || Math.max(...low) > 16.6) continue;
    const ring = (r, y) => [at(a, r, y), at(b, r, y)];
    const band = ([p, q], [r, s], toward) => sheet(out, 'frame', [p, q, s, r], toward, gutter);
    band(ring(21.35, 15.95), ring(21.35, 16.4), away(mid));
    band(ring(20.4, 15.95), ring(21.35, 15.95), [0, -1, 0]);
    if (tier >= 2) band(ring(20.3, 20.9), ring(21.1, 20.9), [0, -1, 0]);
  }
  // The upright edges where the skirt ends beside the block.
  if (tier) {
    for (const q of [Math.PI / 8, (7 * Math.PI) / 8]) {
      for (let k = 0; k < 4; k++) {
        const [t, u] = [k, k + 1].map((v) => start + ((rise(roofY) - start) * v) / 4);
        sheet(out, 'frame', [point(q, t, -0.8), point(q, t, 0.15), point(q, u, 0.15), point(q, u, -0.8)], [0, 0, 1], rail);
      }
    }
  }
}

/** The bridges: walls and roof of glass between steel trusses. */
const links = [
  { x: [-1.64, 2.74], floor: 25.2, roof: 27.5, z: [19.2, 37.16], under: 23.8 },
  { x: [-17.37, -14.6], floor: 9.9, roof: 12.6, z: [25.8, 37.24] },
  { x: [-3.5, 0.87], floor: 5.9, roof: 8.9, z: [15.5, 37.11] },
];
function bridges(out, tier) {
  for (const { x, floor: y, roof: ceiling, z, under } of links) {
    const [left, right] = x;
    const [begin, end] = z;
    box(out, 'frame', [left, y - 0.35, begin], [right, y, end], steel);
    if (!tier) {
      box(out, 'foldedGlass', [left, y, begin], [right, ceiling, end], farGlass);
      continue;
    }
    const pane = (points, toward) => sheet(out, 'linkGlass', points, toward, linkTint);
    pane([[left, ceiling, begin], [left, ceiling, end], [right, ceiling, end], [right, ceiling, begin]], [0, 1, 0]);
    const frames = tier === 1 ? 3 : 6;
    for (const side of x) {
      pane([[side, y, begin], [side, y, end], [side, ceiling, end], [side, ceiling, begin]], [side - (left + right) / 2, 0, 0]);
      beam(out, 'frame', [side, ceiling, begin], [side, ceiling, end], 0.13, 0.14, rail);
      if (under) beam(out, 'frame', [side, under, 26.2], [side, under, end], 0.13, 0.14, rail);
      for (let i = 0; i <= frames; i++) {
        const v = begin + ((end - begin) * i) / frames;
        beam(out, 'frame', [side, y, v], [side, ceiling, v], 0.12, 0.12, rail);
        if (i === frames || tier < 2) continue;
        const next = begin + ((end - begin) * (i + 1)) / frames;
        beam(out, 'frame', [side, i % 2 ? ceiling : y, v], [side, i % 2 ? y : ceiling, next], 0.09, 0.09, rail);
      }
      if (under && tier >= 2) {
        for (let i = 0; i <= 5; i++) {
          const v = 26.2 + ((end - 26.2) * i) / 5;
          beam(out, 'frame', [side, under, v], [side, y - 0.3, v], 0.1, 0.1, rail);
        }
      }
    }
  }
}

/** A flight of steps between two landings. */
function flight(out, tier, [x0, x1], [z0, y0], [z1, y1]) {
  const x = (x0 + x1) / 2;
  const wide = Math.abs(x1 - x0) - 0.12;
  beam(out, 'frame', [x, y0 - 0.2, z0], [x, y1 - 0.2, z1], wide, 0.22, steel);
  if (tier < 2) return;
  for (const side of [x0 + 0.06, x1 - 0.06]) {
    for (const h of tier === 2 ? [1.05] : [0.35, 0.7, 1.05]) beam(out, 'frame', [side, y0 + h, z0], [side, y1 + h, z1], 0.05, 0.05, rail);
  }
  if (tier < 3) return;
  const steps = 10;
  for (let i = 0; i < steps; i++) {
    const [a, b] = [i / steps, (i + 1) / steps];
    const y = Math.max(y0 + (y1 - y0) * a, y0 + (y1 - y0) * b);
    const [za, zb] = [z0 + (z1 - z0) * a, z0 + (z1 - z0) * b];
    box(out, 'frame', [Math.min(x0, x1) + 0.1, y - 0.12, Math.min(za, zb)], [Math.max(x0, x1) - 0.1, y - 0.03, Math.max(za, zb)], rail);
  }
}
function landing(out, tier, [x0, x1], [z0, z1], y, open = []) {
  const [lo, hi] = [Math.min(x0, x1), Math.max(x0, x1)];
  box(out, 'frame', [lo, y - 0.32, z0], [hi, y, z1], steel);
  if (tier < 2) return;
  const sides = { near: [[x0, z0], [x0, z1]], far: [[x1, z0], [x1, z1]], north: [[x0, z0], [x1, z0]], south: [[x0, z1], [x1, z1]] };
  for (const [name, [a, b]] of Object.entries(sides)) {
    if (open.includes(name)) continue;
    for (const h of tier === 2 ? [1.05] : [0.35, 0.7, 1.05]) beam(out, 'frame', [a[0], y + h, a[1]], [b[0], y + h, b[1]], 0.05, 0.05, rail);
    if (tier === 3) for (let i = 0; i <= 4; i++) {
      const p = [0, 1].map((j) => a[j] + ((b[j] - a[j]) * i) / 4);
      beam(out, 'frame', [p[0], y - 0.05, p[1]], [p[0], y + 1.05, p[1]], 0.045, 0.045, rail);
    }
  }
}
const highNorth = [13.5, 17.1, 20.6, 24.1, 27.6];
const highSouth = [15.4, 18.9, 22.5, 26];
/** One open stair: a high tower beside the block, a walkway and a low stair beside the sphere. */
function stair(out, tier, side) {
  const from = side < 0 ? -17.35 : 18.5;
  const [near, far] = [from + side * 5.15, from + side * 1.15];
  const middle = (near + far) / 2;
  const post = (x, z, height) => box(out, 'frame', [x - 0.13, footing, z - 0.13], [x + 0.13, height, z + 0.13], tube);
  for (const x of [near, far]) for (const z of tier ? [15.2, 17.95, 22, 24.75] : [15.2, 24.75]) post(x, z, 30.5);
  if (!tier) {
    for (const y of [13.5, 20.6, 27.6]) box(out, 'frame', [Math.min(near, far), y - 0.4, 15.2], [Math.max(near, far), y, 24.75], steel);
    box(out, 'frame', [Math.min(near, middle), 13.1, 3], [Math.max(near, middle), 13.5, 15.2], steel);
    return;
  }
  for (const [i, y] of highNorth.entries()) landing(out, tier, [near, far], [15.2, 17.95], y, i ? ['south'] : ['south', 'north']);
  for (const y of highSouth) landing(out, tier, [near, far], [22, 24.75], y, ['north']);
  for (const [k, y] of highSouth.entries()) {
    flight(out, tier, [near, middle], [17.95, highNorth[k + 1]], [22, y]);
    flight(out, tier, [middle, far], [22, y], [17.95, highNorth[k]]);
  }
  // Walkway and low stair.
  const outer = side * 24.3;
  const inner = side * 20.9;
  const half = (outer + inner) / 2;
  landing(out, tier, [near, near - side * 1.75], [5.9, 15.2], 13.5, ['north', 'south']);
  const low = [13.5, 9.9, 6.2, 2.3];
  const lowNorth = [11.8, 8.1, 4.4, 0];
  for (const x of [outer, inner]) for (const z of [-4.7, -1.8, 3.1, 5.9]) post(x, z, 15.2);
  for (const [k, y] of low.entries()) {
    landing(out, tier, [outer, inner], [3.1, 5.9], y, ['north', ...(k ? [] : ['south'])]);
    flight(out, tier, [half, inner], [3.1, y], [-1.8, lowNorth[k]]);
    if (k < 3) {
      landing(out, tier, [outer, inner], [-4.7, -1.8], lowNorth[k], ['south']);
      flight(out, tier, [outer, half], [-1.8, lowNorth[k]], [3.1, low[k + 1]]);
    }
  }
  box(out, 'frame', [Math.min(inner, side * 19.3), 11.5, -4.2], [Math.max(inner, side * 19.3), 11.8, -1.8], steel);
}

function build(out, tier) {
  const n = [16, 32, 48, 96][tier];
  concrete(out, tier, n);
  southBlock(out, tier);
  bridges(out, tier);
  stair(out, tier, -1);
  stair(out, tier, 1);
  dome(out, tier, n);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
