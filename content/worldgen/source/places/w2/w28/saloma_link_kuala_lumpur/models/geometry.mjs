/** Saloma Link: a drop-shaped tunnel of diamond scales that ends in three overlapping leaves, with its two approaches. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, tube, tubePath } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  deck: { slot: 'wall', graph: 'concrete_plain', roughness: 0.86 },
  frame: { slot: 'trim', graph: 'metal_painted', metallic: 0.15, roughness: 0.5 },
  panel: {
    slot: 'wall',
    localRef: 'palette:#a4c4c4',
    baseColorFactor: [1, 1, 1, 1],
    doubleSided: true,
    roughness: 0.46,
    metallic: 0.2,
  },
  facet: {
    slot: 'window',
    localRef: 'palette:#86aeb7',
    baseColorFactor: [0.9, 0.98, 0.99, 0.6],
    alphaMode: 'BLEND',
    doubleSided: true,
    roughness: 0.3,
    metallic: 0.1,
  },
};
const scaleTints = [rgb('b4babd'), rgb('c1c6c8'), rgb('a7afb3')],
  glass = rgb('6aa6b0'),
  clear = rgb('c9cdcc'),
  rim = rgb('9aa3a2'),
  steel = rgb('8b9695'),
  dark = rgb('3d454a'),
  floor = rgb('85898a'),
  pale = rgb('d3d3cc'),
  shade = rgb('b4b4ab'),
  rail = rgb('bac6c3');
export const baseElevation = 42.7;
export const raisedSouthWalk = [
  [34.5, 0.16, 0],
  [36.9, 0.16, 0],
  [59.008, -2.82, -62.318],
  [98.664, -5.63, -56.793],
  [123.238, -9.92, -44.827],
];
export const upperNorthWalk = [
  [-68.72, -0.08, 0],
  [-60.6, -0.05, 0],
  [-34.5, -0.03, 0],
];
export const spanHeight = (x) =>
  -0.03 + (0.19 * (x + 34.5)) / 69 + 0.18 * Math.cos((Math.PI * x) / 69);

const mix = (a, b, t) => a.map((v, k) => v + (b[k] - v) * t);
const lift = (p, y) => [p[0], p[1] + y, p[2]];
function tri(out, key, a, b, c, color) {
  out.addTriangle(
    key,
    'palette:#ffffff',
    [a, b, c],
    normalFor(a, b, c),
    [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
    color,
  );
}
function quad(out, key, a, b, c, d, color) {
  tri(out, key, a, b, c, color);
  tri(out, key, a, c, d, color);
}

// ---- The skin -------------------------------------------------------------------------------
// Everything hangs on one bottom chord 3.8 m under the deck. A cross section is a drop: pointed at the
// chord, widest above the parapet, round on top. Heights and widths follow open photographs of the west side.
const CHORD = -3.8,
  NOTCH = 1.6, // the skin is cut into teeth between the chord and this height
  TOOTH = 69 / 8,
  LEAF_STEP = 8.2, // the second and third leaf repeat the first one this much farther along
  LOWER = 0.36; // share of the half section below the notches
function curve(table) {
  return (x) => {
    const n = table.length;
    if (x <= table[0][0]) return table[0][1];
    if (x >= table[n - 1][0]) return table[n - 1][1];
    const i = table.findIndex((p, k) => k + 1 < n && x < table[k + 1][0]);
    const slope = (k) => {
      const a = table[Math.max(0, k - 1)],
        b = table[Math.min(n - 1, k + 1)];
      return (b[1] - a[1]) / (b[0] - a[0]);
    };
    const [x0, y0] = table[i],
      [x1, y1] = table[i + 1],
      h = x1 - x0,
      t = (x - x0) / h;
    return (
      y0 * (1 + 2 * t) * (1 - t) ** 2 +
      slope(i) * h * t * (1 - t) ** 2 +
      y1 * t * t * (3 - 2 * t) +
      slope(i + 1) * h * t * t * (t - 1)
    );
  };
}
const crown = curve([
  [-43.4, 8.7],
  [-38, 7.6],
  [-29, 6.6],
  [-20, 6.1],
  [-12.7, 6.25],
  [-7.5, 6.7],
  [0.5, 7.8],
  [6, 8.65],
  [12, 9.9],
  [18, 11.4],
  [24, 12.95],
]);
const halfWidth = curve([
  [-43.4, 5.0],
  [-38, 4.75],
  [-29, 4.1],
  [-18, 3.7],
  [-9, 3.7],
  [2, 4.25],
  [12, 5.0],
  [24, 5.9],
]);
const widest = curve([
  [-43.4, 3.5],
  [-29, 3.1],
  [-12, 3.1],
  [2, 3.8],
  [12, 4.7],
  [24, 5.6],
]);
const leaves = [
  [-34.5, -34.5 + 5.5 * TOOTH],
  [-34.5 + 5.5 * TOOTH, -34.5 + 6.5 * TOOTH],
  [-34.5 + 6.5 * TOOTH, 34.5],
];
/** Where the free edge of a leaf stands at a given height. */
function edge(n, y) {
  if (n === 2) return 34.5 + 5.9 * Math.pow(Math.max(0, (y - CHORD) / 16.8), 1.55);
  return leaves[n][1] + (n === 0 ? 11 : 10.6) * Math.max(0, (y - NOTCH) / 11.35);
}
function root(n, y) {
  if (n === 0) return -34.5 - (8.5 * (y - CHORD)) / 12.4;
  const t = Math.min(1, Math.max(0, (y - NOTCH) / 1.8));
  return edge(n - 1, y) - 1.7 * t * t * (3 - 2 * t);
}
/** Point of leaf n at station u along the chord and share v of the half section, on one side. */
function skin(n, u, v, side, push = 0) {
  const [u0, u1] = leaves[n],
    t = Math.min(1, Math.max(0, (u - u0) / (u1 - u0))),
    shift = n * LEAF_STEP;
  let x = u,
    y = 0;
  for (let k = 0; k < 5; k++) {
    const top = crown(x - shift),
      y0 = widest(x - shift);
    if (v <= LOWER) y = CHORD + ((NOTCH - CHORD) * v) / LOWER;
    else {
      const low = Math.asin((NOTCH - y0) / (y0 - CHORD)),
        a = low + ((Math.PI / 2 - low) * (v - LOWER)) / (1 - LOWER);
      y = y0 + (a < 0 ? y0 - CHORD : top - y0) * Math.sin(a);
    }
    const [p, q] = n === 0 ? [2.5, 2] : [1, 1];
    x = u + (root(n, y) - u0) * Math.pow(1 - t, p) + (edge(n, y) - u1) * Math.pow(t, q);
  }
  const top = crown(x - shift),
    y0 = widest(x - shift),
    w = halfWidth(x - shift);
  const z =
    y >= y0
      ? w * Math.pow(Math.max(0, 1 - ((y - y0) / (top - y0)) ** 2), 0.62)
      : w * (1 - ((y0 - y) / (y0 - CHORD)) ** 2);
  const out = [0, (y - y0) / (y >= y0 ? (top - y0) ** 2 : (y0 - CHORD) ** 2), Math.max(z, 0.02) / w ** 2],
    l = Math.hypot(...out);
  return [x, y + (push * out[1]) / l, side * (z + (push * out[2]) / l)];
}
/** The part of a convex polygon where a*u + b*v + c is not negative. */
function clip(poly, a, b, c) {
  const kept = [];
  poly.forEach((p, i) => {
    const q = poly[(i + 1) % poly.length],
      d = a * p[0] + b * p[1] + c,
      e = a * q[0] + b * q[1] + c;
    if (d >= -1e-9) kept.push(p);
    if ((d > 1e-9 && e < -1e-9) || (d < -1e-9 && e > 1e-9))
      kept.push([p[0] + ((q[0] - p[0]) * d) / (d - e), p[1] + ((q[1] - p[1]) * d) / (d - e)]);
  });
  return kept.filter((p, i) => {
    const q = kept[(i + 1) % kept.length];
    return Math.hypot(p[0] - q[0], (p[1] - q[1]) * 20) > 0.02;
  });
}
function emit(out, key, n, poly, side, color) {
  if (poly.length < 3) return;
  const p = poly.map(([u, v]) => skin(n, u, v, side));
  for (let i = 1; i + 1 < p.length; i++) {
    const [a, b, c] = [p[0], p[i], p[i + 1]];
    const ab = b.map((v, k) => v - a[k]),
      ac = c.map((v, k) => v - a[k]);
    const area = Math.hypot(
      ab[1] * ac[2] - ab[2] * ac[1],
      ab[2] * ac[0] - ab[0] * ac[2],
      ab[0] * ac[1] - ab[1] * ac[0],
    );
    if (area < 1e-3) continue;
    if (side > 0) tri(out, key, a, b, c, color);
    else tri(out, key, a, c, b, color);
  }
}
/** Which scales are glass: about half of those between the parapet and the ridge, none near a free edge. */
function isGlass(i, j, u, v, u0, u1) {
  if (v < 0.4 || v > 0.86 || u - u0 < 1.2 || u1 - u < 1) return false;
  let h = Math.imul(i + 17, 374761393) ^ Math.imul(j + 5, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296 < (v < 0.5 || v > 0.78 ? 0.25 : 0.46);
}
/** Tall diamond scales of metal with glass ones among them; the metal ones stand off at their lower tip. */
function scales(out, columns, rows, relief) {
  const du = 69 / columns,
    dv = 1 / rows;
  for (let n = 0; n < 3; n++) {
    const [u0, u1] = leaves[n];
    for (let j = 0; j <= rows; j++)
      for (let i = 0; i <= columns; i++) {
        if ((i + j) % 2) continue;
        const u = -34.5 + i * du,
          v = j * dv;
        if (u + du <= u0 + 1e-6 || u - du >= u1 - 1e-6) continue;
        const metal = !isGlass(i, j, u, v, u0, u1),
          key = metal ? 'panel' : 'facet',
          color = metal ? scaleTints[(i * 5 + j * 3) % 7 % 3] : glass;
        let poly = [
          [u - du, v],
          [u, v - dv],
          [u + du, v],
          [u, v + dv],
        ];
        const whole = u - du >= u0 - 1e-6 && u + du <= u1 + 1e-6 && v + dv <= 1 + 1e-6;
        if (whole && v - dv >= LOWER - 1e-6) {
          for (const side of [1, -1]) {
            const [l, , r, t] = poly.map(([a, b]) => skin(n, a, b, side)),
              d = skin(n, u, v - dv * (relief && metal ? 1.12 : 1), side, metal ? relief : 0);
            if (side > 0) {
              tri(out, key, t, l, d, color);
              tri(out, key, t, d, r, color);
            } else {
              tri(out, key, t, d, l, color);
              tri(out, key, t, r, d, color);
            }
          }
          continue;
        }
        poly = clip(clip(clip(clip(poly, 1, 0, -u0), -1, 0, u1), 0, -1, 1), 0, 1, 0);
        if (poly.length < 3) continue;
        if (poly.every((p) => p[1] >= LOWER - 1e-9)) {
          for (const side of [1, -1]) emit(out, key, n, poly, side, color);
          continue;
        }
        for (let k = 0; k <= 8; k++) {
          const c = -34.5 + k * TOOTH,
            slope = (2 * LOWER) / TOOTH;
          if (Math.abs(u - c) > TOOTH / 2 + du) continue;
          let part = clip(clip(poly, 1, 0, TOOTH / 2 - c), -1, 0, TOOTH / 2 + c);
          part = clip(clip(part, -slope, 1, slope * c), slope, 1, -slope * c);
          for (const side of [1, -1]) emit(out, key, n, part, side, color);
        }
      }
  }
}
function halfSection(n, u, from, count, push) {
  return Array.from({ length: count + 1 }, (_, i) => from + ((1 - from) * i) / count).map((v) =>
    skin(n, u, v, 1, push),
  );
}
function hoop(out, n, u, from, count, radius, sides, color, push = 0) {
  const half = halfSection(n, u, from, count, push),
    path = [...half, ...half.slice(0, -1).reverse().map(([x, y, z]) => [x, y, -z])];
  tubePath(out, 'frame', path, radius, color, sides);
}
function shell(out, detail) {
  if (detail === 0) scales(out, 18, 4, 0);
  if (detail === 1) scales(out, 64, 9, 0);
  if (detail === 2) scales(out, 116, 16, 0.12);
  if (detail === 3) scales(out, 176, 22, 0.13);
  const steps = [4, 7, 12, 18][detail],
    sides = [3, 4, 6, 8][detail];
  // Free edges: the heavy hoop at the north end, a lighter one on each leaf.
  hoop(out, 0, -34.5, 0.02, steps + 2, 0.24, sides, rim, 0.04);
  hoop(out, 0, leaves[0][1], LOWER, steps, 0.14, sides, rim, 0.03);
  hoop(out, 1, leaves[1][1], LOWER, steps, 0.14, sides, rim, 0.03);
  hoop(out, 2, 34.5, 0.02, steps + 2, 0.16, sides, rim, 0.03);
  // Bottom chord and the teeth above it.
  tube(out, 'frame', [-34.7, CHORD, 0], [34.7, CHORD, 0], 0.24, steel, Math.max(4, sides));
  if (detail === 0) return;
  // Ridge pole under the crown of each leaf.
  for (let n = 0; n < 3; n++) {
    const [u0, u1] = leaves[n],
      m = n === 0 ? steps + 2 : 3;
    tubePath(
      out,
      'frame',
      Array.from({ length: m + 1 }, (_, i) => skin(n, u0 + ((u1 - u0) * i) / m, 1, 1, -0.16)).map(
        ([x, y]) => [x, y, 0],
      ),
      0.11,
      steel,
      Math.min(6, sides),
    );
  }
  for (let k = 0; k < 8; k++) {
    const c = -34.5 + k * TOOTH,
      m = c + TOOTH / 2,
      leafAt = (u) => (u < leaves[0][1] + 0.1 ? 0 : u < leaves[1][1] + 0.1 ? 1 : 2);
    for (const side of [1, -1]) {
      const tip = skin(leafAt(m), m, LOWER, side, -0.1),
        sill = [m, -0.55, side * 2.3];
      for (const at of [c, c + TOOTH]) {
        const foot = [at, CHORD, 0],
          half = (at + m) / 2,
          belly = skin(leafAt(half), half, LOWER / 2, side, -0.1);
        if (detail === 1) beam(out, 'frame', foot, tip, 0.2, 0.2, steel);
        else tubePath(out, 'frame', [foot, belly, tip], 0.12, steel, sides);
        if (detail >= 2) tube(out, 'frame', foot, sill, 0.1, steel, sides);
      }
      if (detail >= 2) {
        tube(out, 'frame', [m, CHORD, 0], sill, 0.1, steel, sides);
        tube(out, 'frame', sill, tip, 0.09, steel, sides);
      }
    }
    if (detail >= 2) beam(out, 'frame', [m, -0.55, -2.3], [m, -0.55, 2.3], 0.16, 0.2, steel);
  }
  for (const side of [1, -1])
    beam(out, 'frame', [-37, -0.55, side * 2.3], [34.6, -0.42, side * 2.3], 0.18, 0.26, steel);
  if (detail < 2) return;
  // Hoops and slanting ribs that carry the scales inside.
  for (let k = 1; k < 8; k++) {
    const u = -34.5 + k * TOOTH,
      n = u < leaves[0][1] ? 0 : u < leaves[1][1] ? 1 : 2;
    hoop(out, n, u, 0.05, steps, 0.1, sides === 8 ? 6 : 4, steel, -0.2);
  }
  if (detail < 3) return;
  const reach = 13.2; // metres along the chord that a rib gains from the notches to the crown
  for (let k = -3; k < 15; k++)
    for (const way of [1, -1])
      for (const side of [1, -1]) {
        const [u0, u1] = leaves[0],
          foot = u0 + (k + 0.5) * (TOOTH / 2) + (way < 0 ? reach : 0);
        const [f0, f1] = [(u0 + 0.05 - foot) / (way * reach), (u1 - 0.05 - foot) / (way * reach)];
        const from = Math.max(0, Math.min(f0, f1)),
          to = Math.min(1, Math.max(f0, f1));
        if (to - from < 0.15) continue;
        const path = Array.from({ length: 11 }, (_, i) => {
          const f = from + ((to - from) * i) / 10;
          return skin(0, foot + way * reach * f, LOWER + (1 - LOWER) * f, side, -0.1);
        });
        tubePath(out, 'frame', path, 0.05, steel, 3);
      }
}

// ---- Walks ----------------------------------------------------------------------------------
function balustrade(out, p, q, detail) {
  if (!detail) return;
  beam(out, 'frame', lift(p, 1.1), lift(q, 1.1), 0.07, 0.06, rail);
  if (detail >= 2) quad(out, 'facet', lift(p, 0.1), lift(q, 0.1), lift(q, 1.05), lift(p, 1.05), clear);
  if (detail < 2) return;
  const n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[2] - p[2]) / (detail === 2 ? 2.6 : 1.9)));
  for (let i = 0; i <= n; i++) {
    const r = mix(p, q, i / n);
    beam(out, 'frame', lift(r, -0.02), lift(r, 1.09), 0.05, 0.06, rail);
  }
}
function track(out, path, width, detail) {
  const corners = path.map((point, i) => {
    const a = path[Math.max(0, i - 1)],
      b = path[Math.min(path.length - 1, i + 1)];
    const dx = b[0] - a[0],
      dz = b[2] - a[2],
      radius = Math.hypot(dx, dz);
    return [1, -1].map((side) => [
      point[0] - (((side * dz) / radius) * width) / 2,
      point[1],
      point[2] + (((side * dx) / radius) * width) / 2,
    ]);
  });
  const end = (i, flip) => {
    const [a, b] = corners[i];
    if (flip) quad(out, 'deck', a, lift(a, -0.57), lift(b, -0.57), b, pale);
    else quad(out, 'deck', b, lift(b, -0.57), lift(a, -0.57), a, pale);
  };
  end(0, false);
  end(path.length - 1, true);
  for (let i = 1; i < path.length; i++) {
    const [[a, b], [c, d]] = [corners[i - 1], corners[i]];
    quad(out, 'deck', a, c, d, b, floor);
    quad(out, 'deck', lift(a, -0.57), lift(b, -0.57), lift(d, -0.57), lift(c, -0.57), shade);
    quad(out, 'deck', a, lift(a, -0.57), lift(c, -0.57), c, pale);
    quad(out, 'deck', d, lift(d, -0.57), lift(b, -0.57), b, pale);
    balustrade(out, a, c, detail);
    balustrade(out, b, d, detail);
  }
}
/** A box between two four-cornered faces, both listed counterclockwise from above. */
function block(out, key, low, high, color, topColor = color) {
  quad(out, key, high[0], high[1], high[2], high[3], topColor);
  quad(out, key, low[3], low[2], low[1], low[0], color);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad(out, key, low[i], low[j], high[j], high[i], color);
  }
}
/** White box girder from the platform to the thick column under the north hoop. */
function girder(out, detail) {
  const s = [
      [-61.95, -0.06, 2.6],
      [-37.5, -0.03, 2.6],
      [-37.5, -0.03, -2.6],
      [-60.12, -0.055, -2.6],
    ],
    under = s.map(([x, , z], i) => [x, i === 1 || i === 2 ? -1.72 : -1.62, z * 0.86]);
  block(out, 'deck', under, s, pale, floor);
  balustrade(out, s[0], s[1], detail);
  balustrade(out, s[3], s[2], detail);
  tube(out, 'deck', [-38.7, -14.4, 0], [-38.7, -1.6, 0], 0.95, pale, [6, 8, 14, 20][detail]);
}
function supports(out, detail) {
  const sides = [5, 7, 10, 14][detail];
  for (const z of [-1.34, 1.34])
    tube(out, 'deck', [35.55, -12.6, z], [35.55, -0.12, z], 0.62, pale, sides);
  box(out, 'deck', [34.75, -1.3, -2.05], [36.35, -0.5, 2.05], pale);
  for (const [x, y, z, ground] of [
    [43.0, -0.72, -17.1, -10.9],
    [49.7, -1.86, -37.3, -10.0],
    [55.5, -2.51, -54.2, -9.0],
    [70.4, -3.64, -60.7, -11.9],
    [84.7, -4.6, -58.7, -13.5],
    [101.9, -6.2, -55.25, -13.55],
  ])
    tube(out, 'deck', [x, ground, z], [x, y - 0.43, z], 0.69, pale, sides);
}
/** Kampung Baru platform: open deck on columns round a lift shaft, with stairs and a thin canopy. */
function platform(out, detail) {
  // s runs across the platform toward the bridge, l along it toward the viewpoint in the south-west.
  const at = (s, y, l) => [-66.75 + 0.943 * s - 0.331 * l, y, 2.4 + 0.331 * s + 0.943 * l];
  const plate = (s0, y0, l0, s1, y1, l1, color = pale, top = color) => {
    const ring = (y) => [at(s0, y, l1), at(s1, y, l1), at(s1, y, l0), at(s0, y, l0)];
    block(out, 'deck', ring(y0), ring(y1), color, top);
  };
  // Deck with an opening over the last flight.
  plate(-4.6, -0.72, -9.85, 2.1, -0.08, 9.85, pale, floor);
  plate(2.1, -0.72, 2.4, 4.6, -0.08, 9.85, pale, floor);
  plate(2.1, -0.72, -9.85, 4.6, -0.08, -6.6, pale, floor);
  if (detail >= 1) {
    const p = (s, l) => at(s, -0.08, l);
    balustrade(out, p(-4.5, -9.7), p(-4.5, 9.7), detail);
    balustrade(out, p(-4.5, 9.7), p(4.5, 9.7), detail);
    balustrade(out, p(4.5, 9.7), p(4.5, -1.2), detail);
    balustrade(out, p(4.5, -7.1), p(4.5, -9.7), detail);
    balustrade(out, p(4.5, -9.7), p(-4.5, -9.7), detail);
    balustrade(out, p(2.1, -6.6), p(2.1, 2.4), detail);
    balustrade(out, p(2.1, 2.4), p(4.5, 2.4), detail);
  }
  // Lift shaft, dark machine box and the wide thin canopy.
  plate(-3.05, -12.4, -4.1, -0.15, 3.5, -0.9, shade);
  plate(-3.2, 3.5, -4.25, 0, 5.8, -0.75, dark);
  const wing = (s, y, l) => [at(-1.6 - s, y, -2.5 + l), at(-1.6 + s, y, -2.5 + l), at(-1.6 + s, y, -2.5 - l), at(-1.6 - s, y, -2.5 - l)];
  block(out, 'deck', wing(1.7, 3.1, 1.9), wing(4.7, 3.42, 7), shade, rgb('8f8a83'));
  block(out, 'deck', wing(4.7, 3.42, 7), wing(4.7, 3.6, 7), pale, rgb('8f8a83'));
  if (detail >= 2) {
    block(out, 'frame', [at(-0.17, 0, -1.9), at(-0.1, 0, -1.9), at(-0.1, 0, -3.1), at(-0.17, 0, -3.1)], [at(-0.17, 2.2, -1.9), at(-0.1, 2.2, -1.9), at(-0.1, 2.2, -3.1), at(-0.17, 2.2, -3.1)], dark);
  }
  const sides = [4, 6, 10, 14][detail];
  for (const [s, l] of [
    [-4, 9.2],
    [4, 9.2],
    [-4, 0],
    [-4, -9.2],
    [4, -9.2],
  ])
    tube(out, 'deck', at(s, -12.8, l), at(s, -0.6, l), l > 9 ? 0.6 : 0.48, pale, sides);
  // Two floors between the street and the deck, and the flights that join them.
  const floors = [-10.33, -6.92, -3.5, -0.08];
  for (const y of floors.slice(1, 3)) {
    plate(-4.6, y - 0.36, -9.85, -0.05, y, 2.4, pale, floor);
    plate(-0.05, y - 0.36, -9.85, 4.6, y, -6.6, pale, floor);
    plate(-0.05, y - 0.36, 2.4, 4.6, y, 4.2, pale, floor);
    if (detail >= 1) {
      balustrade(out, at(-4.5, y, -9.7), at(-4.5, y, 2.3), detail);
      balustrade(out, at(4.5, y, -9.7), at(-4.5, y, -9.7), detail);
      balustrade(out, at(-4.5, y, 2.3), at(-0.05, y, 2.3), detail);
      balustrade(out, at(4.5, y, 4.1), at(-0.05, y, 4.1), detail);
    }
  }
  for (const [k, s, l0, l1] of [
    [0, 3.35, 2.4, -6.6],
    [1, 1.02, -6.6, 2.4],
    [2, 3.35, 2.4, -6.6],
  ]) {
    const n = [1, 4, 10, 20][detail],
      a = floors[k],
      b = floors[k + 1];
    for (let i = 0; i < n; i++) {
      const m0 = l0 + ((l1 - l0) * i) / n,
        m1 = l0 + ((l1 - l0) * (i + 1)) / n,
        y = a + ((b - a) * (i + 1)) / n - (i + 1 === n ? 0.03 : 0);
      plate(s - 1.05, y - (detail ? 0.42 : 0.6), Math.min(m0, m1), s + 1.05, y, Math.max(m0, m1));
    }
    if (detail >= 2)
      for (const e of [-1.05, 1.05])
        beam(out, 'frame', at(s + e, a + 1.1, l0), at(s + e, b + 1.1, l1), 0.06, 0.07, rail);
  }
}
function build(out, detail) {
  const n = [2, 6, 12, 18][detail];
  const main = Array.from({ length: n + 1 }, (_, i) => {
    const x = -37.5 + (72 * i) / n;
    return [x, spanHeight(x), 0];
  });
  track(out, main, 4, detail);
  track(out, raisedSouthWalk, 4, detail);
  girder(out, detail);
  supports(out, detail);
  platform(out, detail);
  shell(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
