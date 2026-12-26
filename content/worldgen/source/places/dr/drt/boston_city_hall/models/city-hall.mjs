/**
 * Boston City Hall: tall concrete piers on a brick base, council hoods that push out between them,
 * and three office floors that step outward under a deep cornice, with fins between the windows.
 */
import { radialRing } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  fan,
  fbox,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from './site-controls.json' with { type: 'json' };

export const surfaces = {
  brick: { graph: 'brick', slot: 'foundation', roughness: 0.87, metallic: 0 },
  concrete: { graph: 'concrete_boardformed', slot: 'wall', roughness: 0.84, metallic: 0 },
  trim: { graph: 'concrete_plain', slot: 'trim', roughness: 0.85, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.86, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'bronze-framed civic glazing',
    slot: 'window',
    doubleSided: true,
    roughness: 0.28,
    metallic: 0.08,
  },
};

const BRICK = rgb('8d5145');
const BRICK_DARK = rgb('7b453b');
const COPING = rgb('8f6f5e');
const CONCRETE = rgb('c6bfb1');
const PRECAST = rgb('cfc8ba');
const SHADE = rgb('a39d91');
const GROOVE = rgb('6f6b63');
const GLASS = rgb('39474d');
const BRONZE = rgb('4a4339');
const ROOF = rgb('8d8c85');

// The plan is worked out square about its own middle and then turned onto the mapped outline.
const MIDDLE = [10.3, 2.2];
const TURN = 0.0135;
const toLocal = ([x, z]) => {
  const dx = x - MIDDLE[0];
  const dz = z - MIDDLE[1];
  return [dx - TURN * dz, dz + TURN * dx];
};
function placed(build) {
  return (out, ...rest) => {
    const c = 1 / Math.sqrt(1 + TURN * TURN);
    const s = TURN * c;
    const turn = ([x, y, z]) => [x * c + z * s, y, z * c - x * s];
    const at = (p) => {
      const [x, y, z] = turn(p);
      return [x + MIDDLE[0], y, z + MIDDLE[1]];
    };
    const draw = (method) => (slot, ref, points, normal, ...more) =>
      out[method](slot, ref, points.map(at), turn(normal), ...more);
    const turned = {
      addQuad: draw('addQuad'),
      addTriangle: draw('addTriangle'),
      addConvexPolygon: (slot, ref, points, normal, uv, color) =>
        out.addConvexPolygon(slot, ref, points.map(at), turn(normal), () => [0, 0], color),
      addCap: (slot, ref, outer, holes, height, normal, uv, color) => {
        const flat = ([x, z]) => {
          const [a, , b] = at([x, 0, z]);
          return [a, b];
        };
        return out.addCap(slot, ref, outer.map(flat), holes.map((h) => h.map(flat)), height, normal, uv, color);
      },
    };
    return build(turned, ...rest);
  };
}

// Half sizes of the three office floors and the cornice, each one stepping out over the last.
const HALF = [
  [45.7, 35.45],
  [46.9, 36.65],
  [48.1, 37.85],
  [49.25, 38.75],
];
const LEVEL = [16.8, 20.3, 23.8, 27.3];
const TOP = 29.2;
const BAND = 1.1;
const RECESS = 1.1;
const BASE = -0.6;
const TERRACE = 5.6;
// West of this line the lowest office floor stops and the piers rise a story higher.
const TALL_FROM = 6.9;

/** A side of the building: t runs to the right as one looks at it, d outward from the middle. */
const sides = {
  west: { P: (t, y, d) => [t, y, d], long: true },
  south: { P: (t, y, d) => [d, y, -t], long: false },
  east: { P: (t, y, d) => [-t, y, -d], long: true },
  north: { P: (t, y, d) => [-d, y, t], long: false },
};
const reach = (side, k) => HALF[k][side.long ? 0 : 1];
const face = (side, k) => HALF[k][side.long ? 1 : 0];
const FINS = { long: { count: 45, pitch: 2.136 }, short: { count: 35, pitch: 2.162 } };
const PIERS = {
  long: [3, 7, 9, 13, 17, 21, 25, 27, 31, 35, 37, 41],
  short: [2, 6, 8, 12, 14, 20, 22, 26, 28, 32],
};
const finAt = (side, i) => {
  const { count, pitch } = side.long ? FINS.long : FINS.short;
  return (i - (count - 1) / 2) * pitch;
};
/** Where on a side the lowest office floor is left out. */
const tallRange = (name) =>
  name === 'west' ? [TALL_FROM, Infinity] : name === 'south' ? [-Infinity, -9.5] : [1, 0];
const isTall = (name, t) => {
  const [a, b] = tallRange(name);
  return t >= a && t <= b;
};

function finBlock(out, side, t, w, k, detail) {
  const inner = face(side, k) - RECESS;
  const wall = face(side, k);
  const outer = face(side, k + 1) - 0.03;
  const sill = LEVEL[k] + BAND;
  const top = LEVEL[k + 1];
  const low = sill - 0.42;
  const nose = sill + 0.38;
  const a = t - w / 2;
  const b = t + w / 2;
  const p = side.P;
  if (detail.fins === 'plain') {
    quad4(out, 'trim', p(a, low, wall), p(b, low, wall), p(b, top, outer), p(a, top, outer), PRECAST);
    fan(out, 'trim', [p(a, low, wall), p(a, top, outer), p(a, top, wall)], CONCRETE);
    fan(out, 'trim', [p(b, low, wall), p(b, top, wall), p(b, top, outer)], CONCRETE);
    return;
  }
  quad4(out, 'trim', p(a, nose, outer), p(b, nose, outer), p(b, top, outer), p(a, top, outer), PRECAST);
  quad4(out, 'trim', p(a, low, wall), p(b, low, wall), p(b, nose, outer), p(a, nose, outer), SHADE);
  for (const [u, back] of [
    [a, true],
    [b, false],
  ]) {
    const near = [p(u, low, wall), p(u, nose, outer), p(u, top, outer), p(u, top, wall)];
    const deep = [p(u, sill, inner), p(u, sill, wall), p(u, top, wall), p(u, top, inner)];
    if (back) {
      fan(out, 'trim', near, CONCRETE);
      quad4(out, 'trim', ...deep, CONCRETE);
    } else {
      fan(out, 'trim', [...near].reverse(), CONCRETE);
      quad4(out, 'trim', ...[...deep].reverse(), CONCRETE);
    }
  }
  if (!detail.grooves) return;
  const g = 0.09;
  const o = outer + 0.03;
  quad4(out, 'trim', p(t - g, nose, o), p(t + g, nose, o), p(t + g, top - 0.05, o), p(t - g, top - 0.05, o), GROOVE);
}

function officeFloor(out, name, k, detail) {
  const side = sides[name];
  const p = side.P;
  const wall = face(side, k);
  const full = reach(side, k);
  let t0 = -full;
  let t1 = full;
  if (k === 0 && name === 'west') t1 = TALL_FROM;
  if (k === 0 && name === 'south') t0 = -9.5;
  const y0 = LEVEL[k];
  const sill = y0 + BAND;
  const top = LEVEL[k + 1];
  const g = wall - RECESS;
  const cut = (t, by) => (Math.abs(t) === full ? t - Math.sign(t) * by : t);
  quad4(out, 'trim', p(t0, y0, wall), p(t1, y0, wall), p(t1, sill, wall), p(t0, sill, wall), PRECAST);
  quad4(out, 'trim', p(t0, sill, wall), p(t1, sill, wall), p(cut(t1, RECESS), sill, g), p(cut(t0, RECESS), sill, g), SHADE);
  quad4(out, 'glass', p(cut(t0, RECESS), sill, g), p(cut(t1, RECESS), sill, g), p(cut(t1, RECESS), top, g), p(cut(t0, RECESS), top, g), GLASS);
  const next = face(side, k + 1);
  const wide = reach(side, k + 1);
  quad4(out, 'trim', p(cut(t0, RECESS), top, g), p(cut(t1, RECESS), top, g), p(Math.abs(t1) === full ? wide * Math.sign(t1) : t1, top, next), p(Math.abs(t0) === full ? wide * Math.sign(t0) : t0, top, next), SHADE);
  const { count, pitch } = side.long ? FINS.long : FINS.short;
  for (let i = 0; i < count; i++) {
    const t = finAt(side, i);
    if (Math.abs(t) > full - 0.7 || t < t0 + 0.4 || t > t1 - 0.4) continue;
    if (detail.fins === 'flat') {
      if (i % 4 !== 2) continue;
      const o = next - 0.03;
      quad4(out, 'trim', p(t - 1.8, sill, wall + 0.03), p(t + 1.8, sill, wall + 0.03), p(t + 1.8, top, o), p(t - 1.8, top, o), CONCRETE);
      continue;
    }
    finBlock(out, side, t, 0.95, k, detail);
  }
  if (detail.coffers)
    for (let i = 0; i + 1 < count; i += 2)
      for (const m of [0.5, 1, 1.5]) coffer(out, side, finAt(side, i) + m * pitch, y0 + 0.36, wall, [t0, t1]);
}

function coffer(out, side, t, y, d, [t0, t1]) {
  if (t < t0 + 0.6 || t > t1 - 0.6) return;
  const p = side.P;
  const o = d + 0.03;
  quad4(out, 'trim', p(t - 0.24, y, o), p(t + 0.24, y, o), p(t + 0.24, y + 0.46, o), p(t - 0.24, y + 0.46, o), SHADE);
}

/** The splayed solid corner between the last fins of two sides. */
function corner(out, sx, sz, k) {
  if (k === 0 && sx > 0 && sz > 0) return;
  const ring = (y, [hx, hz], depth) => {
    const x0 = hx * sx;
    const z0 = hz * sz;
    const x1 = (hx - depth) * sx;
    const z1 = (hz - depth) * sz;
    const pts = [
      [x0, y, z0],
      [x1, y, z0],
      [x1, y, z1],
      [x0, y, z1],
    ];
    return sx * sz > 0 ? pts : pts.reverse();
  };
  const sill = LEVEL[k] + BAND;
  const outer = HALF[k + 1].map((v) => v - 0.03);
  const rings = [
    ring(sill - 0.42, HALF[k], 1.2),
    ring(sill + 0.38, outer, 2.4),
    ring(LEVEL[k + 1], outer, 2.4),
  ];
  for (let j = 1; j < rings.length; j++)
    for (let i = 0; i < 4; i++) {
      const n = (i + 1) % 4;
      quad4(out, 'trim', rings[j - 1][n], rings[j - 1][i], rings[j][i], rings[j][n], CONCRETE);
    }
}

const rect = ([hx, hz], y) => [
  [-hx, y, hz],
  [hx, y, hz],
  [hx, y, -hz],
  [-hx, y, -hz],
];
function flatRing(out, slot, outer, inner, y, color, up = true) {
  for (let i = 0; i < 4; i++) {
    const n = (i + 1) % 4;
    const q = [
      [outer[i][0], y, outer[i][1]],
      [outer[n][0], y, outer[n][1]],
      [inner[n][0], y, inner[n][1]],
      [inner[i][0], y, inner[i][1]],
    ];
    quad4(out, slot, ...(up ? q : q.reverse()), color);
  }
}
const corners = (x0, z0, x1, z1) => [
  [x0, z1],
  [x1, z1],
  [x1, z0],
  [x0, z0],
];

// The light court widens upward: its walls step back at the two highest floors.
const COURT = [
  corners(-19.0, -8.0, 2.1, 8.5),
  corners(-23.4, -12.2, 6.2, 13.0),
  corners(-27.8, -16.6, 6.2, 17.4),
];

function cornice(out, detail) {
  const outer = HALF[3];
  for (const name of Object.keys(sides)) {
    const side = sides[name];
    const p = side.P;
    const t = reach(side, 3);
    const d = face(side, 3);
    quad4(out, 'trim', p(-t, LEVEL[3], d), p(t, LEVEL[3], d), p(t, TOP, d), p(-t, TOP, d), PRECAST);
    const { count, pitch } = side.long ? FINS.long : FINS.short;
    if (detail.coffers)
      for (let i = 0; i + 1 < count; i += 2)
        for (const m of [0.5, 1, 1.5]) coffer(out, side, finAt(side, i) + m * pitch, LEVEL[3] + 0.3, d, [-t, t]);
  }
  const at = (inset) => corners(-outer[0] + inset, -outer[1] + inset, outer[0] - inset, outer[1] - inset);
  const roofY = TOP - 0.75;
  flatRing(out, 'trim', at(0), at(0.6), TOP, PRECAST);
  const rim = at(0.6);
  for (let i = 0; i < 4; i++) {
    const n = (i + 1) % 4;
    quad4(out, 'trim', [rim[n][0], roofY, rim[n][1]], [rim[i][0], roofY, rim[i][1]], [rim[i][0], TOP, rim[i][1]], [rim[n][0], TOP, rim[n][1]], SHADE);
  }
  flatRing(out, 'roof', rim, COURT[2], roofY, ROOF);
  courtWalls(out, COURT[2], LEVEL[2], TOP - 0.2, detail);
  flatRing(out, 'roof', COURT[2], COURT[1], LEVEL[2], SHADE);
  courtWalls(out, COURT[1], LEVEL[1], LEVEL[2] + 0.5, detail);
  flatRing(out, 'roof', COURT[1], COURT[0], LEVEL[1], SHADE);
  courtWalls(out, COURT[0], LEVEL[0], LEVEL[1] + 0.5, detail);
  courtWalls(out, COURT[0], 13.1, LEVEL[0], detail);
}

function courtWalls(out, ring, y0, y1, detail) {
  for (let i = 0; i < 4; i++) {
    const a = ring[(i + 1) % 4];
    const b = ring[i];
    const quad = (slot, lo, hi, color, off = 0) => {
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const nx = (-(b[1] - a[1]) / len) * off;
      const nz = ((b[0] - a[0]) / len) * off;
      quad4(out, slot, [a[0] + nx, lo, a[1] + nz], [b[0] + nx, lo, b[1] + nz], [b[0] + nx, hi, b[1] + nz], [a[0] + nx, hi, a[1] + nz], color);
    };
    quad('concrete', y0, y1, CONCRETE);
    if (detail.court) quad('glass', y0 + 1.1, y0 + 2.9, GLASS, 0.04);
  }
}

/** The recessed story of windows between the piers, under the offices. */
function recessedStory(out, name, t0, t1, y0, y1, detail) {
  const side = sides[name];
  const p = side.P;
  const d = face(side, 0) - 1.7;
  const sill = y0 + 1.25;
  quad4(out, 'trim', p(t0, y0, d), p(t1, y0, d), p(t1, sill, d), p(t0, sill, d), PRECAST);
  quad4(out, 'glass', p(t0, sill, d - 0.35), p(t1, sill, d - 0.35), p(t1, y1, d - 0.35), p(t0, y1, d - 0.35), GLASS);
  quad4(out, 'trim', p(t0, sill, d), p(t1, sill, d), p(t1, sill, d - 0.35), p(t0, sill, d - 0.35), SHADE);
  const under = face(side, y1 > LEVEL[0] + 0.1 ? 1 : 0);
  // The underside of the offices runs on round the corners.
  const ends = [t0, t1].map((t) => (Math.abs(t) > reach(side, 0) - 2 ? Math.sign(t) * (reach(side, 0) + 1.2) : t));
  const deep = d - 8;
  quad4(out, 'trim', p(ends[0], y1, deep), p(ends[1], y1, deep), p(ends[1], y1, under), p(ends[0], y1, under), SHADE);
  quad4(out, 'concrete', p(t0, y0, d - 8), p(t1, y0, d - 8), p(t1, y0, d), p(t0, y0, d), GROOVE);
  if (!detail.mullions) return;
  const { count } = side.long ? FINS.long : FINS.short;
  for (let i = 0; i < count; i++) {
    const t = finAt(side, i);
    if (t < t0 + 0.4 || t > t1 - 0.4) continue;
    fbox(out, 'trim', side, t - 0.32, t + 0.32, sill, y1, d - 0.35, d - 0.02, CONCRETE);
  }
}

function piers(out, name, detail) {
  const side = sides[name];
  const d = face(side, 0) - 0.35;
  for (const i of side.long ? PIERS.long : PIERS.short) {
    const t = finAt(side, i) * (name === 'south' ? -1 : 1);
    const at = name === 'east' ? -t : t;
    const top = isTall(name, at) ? LEVEL[1] : LEVEL[0];
    if (detail.fins) {
      const p = side.P;
      const [a, b] = [at - 0.65, at + 0.65];
      const wall = (t0, d0, t1, d1) =>
        quad4(out, 'concrete', p(t0, BASE, d0), p(t1, BASE, d1), p(t1, top, d1), p(t0, top, d0), CONCRETE);
      wall(a, d, b, d);
      wall(a, d - 3.9, a, d);
      wall(b, d, b, d - 3.9);
      continue;
    }
    fbox(out, 'concrete', side, at - 0.65, at + 0.65, BASE, top, d - 3.9, d, CONCRETE);
    if (!detail.joints) continue;
    for (const y of [7.4, 10.6, 13.8]) {
      const p = side.P;
      const o = d + 0.03;
      quad4(out, 'concrete', p(at - 0.65, y, o), p(at + 0.65, y, o), p(at + 0.65, y + 0.07, o), p(at - 0.65, y + 0.07, o), GROOVE);
    }
  }
}

/** A concrete hood: a header over deep fins with the glass far back between them. */
function hood(out, name, { t0, t1, y0, y1, d, bays, header = 1.2, back = 3.1, wide = 0.62 }, detail) {
  const side = sides[name];
  const p = side.P;
  const inner = face(side, 0) - 2;
  const front = y1 - header;
  if (detail.fins === 'flat') {
    fbox(out, 'concrete', side, t0, t1, y0, y1, inner, d - 0.4, CONCRETE, { bottom: true });
    quad4(out, 'glass', p(t0 + 1, y0 + 0.9, d - 0.34), p(t1 - 1, y0 + 0.9, d - 0.34), p(t1 - 1, front, d - 0.34), p(t0 + 1, front, d - 0.34), GLASS);
    return;
  }
  fbox(out, 'concrete', side, t0, t1, front, y1, inner, d, CONCRETE);
  const step = (t1 - t0 - wide) / bays;
  const nose = y0 + 0.75;
  for (let i = 0; i <= bays; i++) {
    if (!detail.hoodFins && i > 0 && i < bays) continue;
    const a = t0 + i * step;
    const b = a + wide;
    const profile = (t) => [p(t, y0, inner), p(t, y0, d - 0.9), p(t, nose, d), p(t, front, d), p(t, front, inner)];
    fan(out, 'concrete', profile(a), CONCRETE);
    fan(out, 'concrete', profile(b).reverse(), CONCRETE);
    quad4(out, 'concrete', p(a, nose, d), p(b, nose, d), p(b, front, d), p(a, front, d), PRECAST);
    quad4(out, 'concrete', p(a, y0, d - 0.9), p(b, y0, d - 0.9), p(b, nose, d), p(a, nose, d), SHADE);
  }
  const g = d - back;
  const sill = y0 + 0.35;
  quad4(out, 'glass', p(t0, y0, g), p(t1, y0, g), p(t1, front, g), p(t0, front, g), GLASS);
  // The floor of the hood, and its sloping lip in front of the glass.
  quad4(out, 'concrete', p(t0, y0, inner), p(t1, y0, inner), p(t1, y0, d - 1.5), p(t0, y0, d - 1.5), SHADE);
  quad4(out, 'concrete', p(t0, y0, d - 1.5), p(t1, y0, d - 1.5), p(t1, sill + 0.8, g), p(t0, sill + 0.8, g), SHADE);
  if (detail.hoodFins)
    for (let i = 0; i < bays; i++) {
      const a = t0 + wide + i * step;
      // A splayed panel closes the southern half of each bay.
      quad4(out, 'concrete', p(a + (step - wide) * 0.42, y0 + 0.4, g + 0.04), p(a + step - wide, y0 + 0.4, d - 1.1), p(a + step - wide, front, d - 1.1), p(a + (step - wide) * 0.42, front, g + 0.04), CONCRETE);
    }
}

const letters = {
  B: [[0, 0, 0, 1], [0, 1, 0.7, 1], [0, 0.5, 0.7, 0.5], [0, 0, 0.7, 0], [0.7, 0, 0.7, 1]],
  O: [[0, 0, 0, 1], [0, 1, 0.75, 1], [0.75, 1, 0.75, 0], [0, 0, 0.75, 0]],
  S: [[0, 1, 0.65, 1], [0, 1, 0, 0.5], [0, 0.5, 0.65, 0.5], [0.65, 0.5, 0.65, 0], [0, 0, 0.65, 0]],
  T: [[0, 1, 0.8, 1], [0.4, 0, 0.4, 1]],
  N: [[0, 0, 0, 1], [0, 1, 0.75, 0], [0.75, 0, 0.75, 1]],
  C: [[0, 0, 0, 1], [0, 1, 0.7, 1], [0, 0, 0.7, 0]],
  I: [[0.3, 0, 0.3, 1]],
  Y: [[0, 1, 0.4, 0.5], [0.8, 1, 0.4, 0.5], [0.4, 0.5, 0.4, 0]],
  H: [[0, 0, 0, 1], [0.75, 0, 0.75, 1], [0, 0.5, 0.75, 0.5]],
  A: [[0, 0, 0.4, 1], [0.4, 1, 0.8, 0], [0.2, 0.4, 0.6, 0.4]],
  L: [[0, 0, 0, 1], [0, 0, 0.65, 0]],
};
/** The name cut into the hood, drawn as thin dark strokes. */
function lettering(out, side, text, t0, y0, height, d) {
  const p = side.P;
  const w = height * 0.72;
  [...text].forEach((letter, i) => {
    for (const [x0, h0, x1, h1] of letters[letter] ?? []) {
      const a = [t0 + (i + x0) * w, y0 + h0 * height];
      const b = [t0 + (i + x1) * w, y0 + h1 * height];
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const nx = (-(b[1] - a[1]) / len) * 0.05;
      const ny = ((b[0] - a[0]) / len) * 0.05;
      quad4(out, 'trim', p(a[0] - nx, a[1] - ny, d), p(b[0] - nx, b[1] - ny, d), p(b[0] + nx, b[1] + ny, d), p(a[0] + nx, a[1] + ny, d), GROOVE);
    }
  });
}

function hoods(out, detail) {
  const west = sides.west;
  const p = west.P;
  hood(out, 'west', { t0: -15.7, t1: 7.0, y0: 9.7, y1: 15.8, d: 41.2, bays: 5 }, detail);
  // Between the two hoods: a lower block with a balcony behind a rail.
  const d = 41.6;
  fbox(out, 'concrete', west, 10.7, 12.3, 9.3, 15.4, 33, d, CONCRETE, { bottom: true });
  fbox(out, 'concrete', west, 12.3, 19.3, 14.1, 15.3, 33, d - 0.05, CONCRETE, { bottom: true });
  fbox(out, 'concrete', west, 12.3, 19.3, 9.3, 10.5, 33, d - 0.05, CONCRETE, { bottom: true });
  quad4(out, 'glass', p(12.3, 10.5, d - 1.7), p(19.3, 10.5, d - 1.7), p(19.3, 14.1, d - 1.7), p(12.3, 14.1, d - 1.7), GLASS);
  if (detail.mullions)
    for (const t of [13.4, 14.8, 16.2, 17.6]) fbox(out, 'trim', west, t, t + 0.42, 10.5, 14.1, d - 1.7, d - 1.1, PRECAST);
  // The council chamber's hood carries the name of the building.
  hood(out, 'west', { t0: 19.3, t1: 30.2, y0: 10.2, y1: 21.2, d: 42.9, bays: 2, header: 2.1, back: 3.6, wide: 1.15 }, detail);
  if (detail.lettering) lettering(out, west, 'BOSTON CITY HALL', 20.0, 19.75, 0.86, 42.93);
  if (detail.steps)
    for (let j = 0; j < 5; j++) fbox(out, 'concrete', west, 20.4, 29.6, 9.3 - j * 0.75, 10.25 - j * 0.75, 31, 40.3 - j * 1.35, SHADE, { bottom: true });
  hood(out, 'east', { t0: -8.0, t1: 14.1, y0: 9.7, y1: 15.8, d: 41.8, bays: 5 }, detail);
  hood(out, 'east', { t0: -43.1, t1: -30.2, y0: 9.7, y1: 15.8, d: 41.7, bays: 3 }, detail);
  hood(out, 'south', { t0: -9.4, t1: 30.4, y0: 9.7, y1: 15.8, d: 52.0, bays: 9 }, detail);
}

const partRing = (id) => site.parts.find((p) => p.id === id).outline.map(toLocal);
function brickBlock(out, [x0, z0, x1, z1], top, color, coping) {
  const side = { P: (t, y, d) => [t, y, d] };
  fbox(out, 'brick', side, x0, x1, BASE, top, z0, z1, color);
  if (coping) fbox(out, 'brick', side, x0 - 0.06, x1 + 0.06, top, top + 0.22, z0 - 0.06, z1 + 0.06, COPING);
}

function lowerTier(out, detail) {
  // Brick terraces along Congress Street, and the two brick masses at the northern end.
  extrude(out, 'brick', partRing(35185792381987), BASE, 5, BRICK);
  if (!detail.far) extrude(out, 'brick', partRing(35185792381988), BASE, 8, BRICK_DARK);
  extrude(out, 'brick', partRing(35185792381989), BASE, 11.4, BRICK);
  extrude(out, 'brick', partRing(35185792381986), BASE, 6.2, BRICK);
  brickBlock(out, [-45.55, -35.3, 9.4, 35.3], TERRACE, BRICK, !detail.far);
  brickBlock(out, [9.4, -35.3, 45.55, -20], TERRACE, BRICK_DARK, !detail.far);
  // Long low walls in front of the northern half, facing the plaza.
  brickBlock(out, [-14.5, 35.3, 9.8, 38.4], TERRACE, BRICK, !detail.far);
  if (detail.steps) {
    const side = sides.west;
    const p = side.P;
    const n = 14;
    for (let i = 0; i < n; i++) {
      const t1 = 6.5 - i * 1.25;
      const y = 1.5 + ((TERRACE - 1.5) * (i + 1)) / n;
      const low = y - (TERRACE - 1.5) / n;
      quad4(out, 'brick', p(t1 - 1.25, y, 40.7), p(t1, y, 40.7), p(t1, y, 38.4), p(t1 - 1.25, y, 38.4), COPING);
      quad4(out, 'brick', p(t1, low, 40.7), p(t1, low, 38.4), p(t1, y, 38.4), p(t1, y, 40.7), BRICK_DARK);
      quad4(out, 'brick', p(t1 - 1.25, BASE, 40.7), p(t1, BASE, 40.7), p(t1, y + 0.75, 40.7), p(t1 - 1.25, y + 0.75, 40.7), BRICK);
    }
  }
  // The rounded brick stair tower with its plaque beside the plaza entrance.
  const n = detail.drum;
  const ring = (y) => radialRing(y, 2.75, 2.75, n, [29.2, 34.4]);
  const low = ring(BASE);
  const high = ring(14.9);
  for (let i = 0; i < n; i++) {
    const k = (i + 1) % n;
    quad4(out, 'brick', low[i], low[k], high[k], high[i], BRICK);
  }
  fan(out, 'brick', high, COPING);
  brickBlock(out, [22.4, 31.4, 26.6, 36.4], 11.2, BRICK_DARK, !detail.far);
  if (detail.mullions) {
    const at = (u, y) => [29.2 + 2.95 * 0.6 + u * 0.8, y, 34.4 + 2.95 * 0.8 - u * 0.6];
    quad4(out, 'trim', at(-0.85, 6), at(0.85, 6), at(0.85, 9.8), at(-0.85, 9.8), BRONZE);
  }
}

/** The glazed walls far behind the piers, and the plaza lobby's doors. */
function halls(out, detail) {
  const x0 = -37;
  const x1 = 37.6;
  const z0 = -26.5;
  const z1 = 26.4;
  const walls = [
    ['west', x0, x1, z1],
    ['south', -z1, -z0, x1],
    ['east', -x1, -x0, -z0],
    ['north', z0, z1, -x0],
  ];
  for (const [name, t0, t1, d] of walls) {
    const side = sides[name];
    const p = side.P;
    const top = LEVEL[1] - 4.2;
    quad4(out, 'concrete', p(t0, BASE, d), p(t1, BASE, d), p(t1, top, d), p(t0, top, d), SHADE);
    const from = name === 'west' ? 11 : t0;
    const step = 4.3;
    if (!detail.court) continue;
    for (let t = from + 0.6; t + step < t1; t += step) {
      const low = name === 'west' || (name === 'south' && t < 0) ? 1.9 : TERRACE + 0.4;
      quad4(out, 'glass', p(t, low, d + 0.05), p(t + step - 0.9, low, d + 0.05), p(t + step - 0.9, 11.8, d + 0.05), p(t, 11.8, d + 0.05), GLASS);
      if (detail.mullions)
        for (const m of [0.33, 0.67]) {
          const u = t + (step - 0.9) * m;
          quad4(out, 'trim', p(u - 0.07, low, d + 0.09), p(u + 0.07, low, d + 0.09), p(u + 0.07, 11.8, d + 0.09), p(u - 0.07, 11.8, d + 0.09), BRONZE);
        }
    }
  }
  // The floor of the plaza lobby in front of the doors, and the court's brick floor with its skylight.
  const side = sides.west;
  fbox(out, 'brick', side, 9.8, 44.8, BASE, 1.86, -20, 35.4, COPING);
  const court = COURT[0];
  quad4(out, 'brick', ...court.map(([x, z]) => [x, 7.6, z]), COPING);
  const peak = [-8.4, 11, 0.2];
  const base = corners(-15.4, -5.6, -1.4, 6.0).map(([x, z]) => [x, 8.0, z]);
  for (let i = 0; i < 4; i++) fan(out, 'glass', [base[i], base[(i + 1) % 4], peak], rgb('7d8d90'));
}

function roofHouses(out, detail) {
  for (const part of site.parts) {
    if (part.height !== 32) continue;
    const ring = part.outline.map(toLocal);
    extrude(out, 'concrete', ring, TOP - 0.8, 32, CONCRETE, { topSlot: 'roof', topColor: ROOF });
    if (!detail.mullions) continue;
    const xs = ring.map((v) => v[0]);
    const zs = ring.map((v) => v[1]);
    const z = Math.max(...zs) + 0.09;
    const [a, b] = [Math.min(...xs) + 1, Math.max(...xs) - 1];
    quad4(out, 'trim', [a, 30, z], [b, 30, z], [b, 31.4, z], [a, 31.4, z], GROOVE);
  }
}

function cityHall(out, detail) {
  lowerTier(out, detail);
  halls(out, detail);
  for (const name of Object.keys(sides)) {
    const side = sides[name];
    piers(out, name, detail);
    const full = reach(side, 0) - 1.7;
    if (name === 'west') {
      recessedStory(out, name, -full, TALL_FROM, 13.1, LEVEL[0], detail);
      recessedStory(out, name, TALL_FROM, full, 16, LEVEL[1], detail);
    } else if (name === 'south') {
      recessedStory(out, name, -full, -9.5, 16, LEVEL[1], detail);
      recessedStory(out, name, -9.5, full, 13.1, LEVEL[0], detail);
    } else recessedStory(out, name, -full, full, 13.1, LEVEL[0], detail);
    for (let k = 0; k < 3; k++) officeFloor(out, name, k, detail);
  }
  // End walls where the lowest office floor stops.
  const w = sides.west;
  quad4(out, 'concrete', w.P(TALL_FROM, LEVEL[0], HALF[0][1]), w.P(TALL_FROM, LEVEL[0], HALF[0][1] - 2.1), w.P(TALL_FROM, LEVEL[1], HALF[0][1] - 2.1), w.P(TALL_FROM, LEVEL[1], HALF[0][1]), CONCRETE);
  const s = sides.south;
  quad4(out, 'concrete', s.P(-9.5, LEVEL[0], HALF[0][0] - 2.1), s.P(-9.5, LEVEL[0], HALF[0][0]), s.P(-9.5, LEVEL[1], HALF[0][0]), s.P(-9.5, LEVEL[1], HALF[0][0] - 2.1), CONCRETE);
  if (!detail.far)
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) for (let k = 0; k < 3; k++) corner(out, sx, sz, k);
  hoods(out, detail);
  cornice(out, detail);
  roofHouses(out, detail);
}

const MASTER = { grooves: true, coffers: true, court: true, mullions: true, joints: true, hoodFins: true, lettering: true, steps: true, drum: 18 };
const DISTRICT = { fins: 'plain', court: true, hoodFins: true, drum: 10 };
const SKYLINE = { fins: 'flat', far: true, drum: 6 };
const level = (detail, options) =>
  layered(outward(placed((out) => cityHall(out, detail)), { open: ['glass'], ...options }), { over: ['roof', 'window'] });
export const buildMaster = level(MASTER);
export const buildDistrict = level(DISTRICT, { maxTriangles: 4000 });
export const buildSkyline = level(SKYLINE, { maxTriangles: 1000 });
