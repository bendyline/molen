/**
 * Caja Mágica, Madrid: three tennis courts in one box of woven metal mesh over a shallow lake, each with a
 * roof plate of its own. +X runs east-northeast to the river, -Z north; level 0 is the lake.
 */
import {
  cross,
  normalize,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import earcut from '../../../../../../../../packages/worldgen/scripts/polygon-triangulation.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];

/** Twice the signed area of a plan ring in x and z. */
const area = (ring) =>
  ring.reduce((sum, [x, z], i) => {
    const [u, v] = ring[(i + 1) % ring.length];
    return sum + x * v - u * z;
  }, 0);

/** The normal of a flat polygon by its own winding. */
function newell(points) {
  const n = [0, 0, 0];
  points.forEach((a, i) => {
    const b = points[(i + 1) % points.length];
    n[0] += (a[1] - b[1]) * (a[2] + b[2]);
    n[1] += (a[2] - b[2]) * (a[0] + b[0]);
    n[2] += (a[0] - b[0]) * (a[1] + b[1]);
  });
  return normalize(n);
}

/** A flat convex polygon that faces the side `toward` points to. */
function poly(out, slot, points, toward, color) {
  let p = points;
  let n = newell(p);
  if (dot(n, toward) < 0) {
    p = [...points].reverse();
    n = n.map((v) => -v);
  }
  if (p.length === 4) quad(out, slot, p, n, color);
  else out.addConvexPolygon(slot, 'metal', p, n, (q) => [q[0], q[2]], color);
}

/** A level or sloping surface over any plan outline, holes after the outer ring. */
function cap(out, slot, rings, height, up, color) {
  const points = rings.flat();
  const holes = [];
  let count = 0;
  for (const ring of rings) {
    if (count) holes.push(count);
    count += ring.length;
  }
  const y = typeof height === 'function' ? height : () => height;
  const ids = earcut(points.flat(), holes);
  for (let i = 0; i < ids.length; i += 3) {
    const p = ids.slice(i, i + 3).map((k) => [points[k][0], y(...points[k]), points[k][1]]);
    poly(out, slot, p, [0, up, 0], color);
  }
}

/** Upright faces along a plan ring, looking away from its inside (or into it). */
function wall(out, slot, ring, y0, y1, color, { inward = false, open = false } = {}) {
  const side = area(ring) > 0 !== inward ? 1 : -1;
  for (let i = 0; i < ring.length - (open ? 1 : 0); i++) {
    const [a, b] = [ring[i], ring[(i + 1) % ring.length]];
    const points = [
      [a[0], y0, a[1]],
      [b[0], y0, b[1]],
      [b[0], y1, b[1]],
      [a[0], y1, a[1]],
    ];
    poly(out, slot, points, [(b[1] - a[1]) * side, 0, (a[0] - b[0]) * side], color);
  }
}

/** An upright block over a plan ring: walls, top and, on request, its underside. */
function solid(out, slot, ring, y0, y1, color, { bottom = false, top = slot, topColor } = {}) {
  wall(out, slot, ring, y0, y1, color);
  cap(out, top, [ring], y1, 1, topColor ?? color);
  if (bottom) cap(out, slot, [ring], y0, -1, color);
}

/** The plan ring of a rectangle by its middle, half sizes and turn (radians, x toward z). */
function rect(cx, cz, hx, hz, turn = 0) {
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  return [
    [-hx, -hz],
    [hx, -hz],
    [hx, hz],
    [-hx, hz],
  ].map(([x, z]) => [cx + x * c - z * s, cz + x * s + z * c]);
}

/** A round or square bar without end faces. */
function bar(out, slot, a, b, radius, color, sides = 4) {
  const axis = normalize(b.map((v, i) => v - a[i]));
  const across = normalize(cross(axis, Math.abs(axis[1]) < 0.95 ? [0, 1, 0] : [1, 0, 0]));
  const other = cross(axis, across);
  const ring = (at) =>
    Array.from({ length: sides }, (_, i) => {
      const t = ((i + 0.5) / sides) * Math.PI * 2;
      const [u, v] = [Math.cos(t) * radius, Math.sin(t) * radius];
      return at.map((n, k) => n + across[k] * u + other[k] * v);
    });
  const [p, q] = [ring(a), ring(b)];
  for (let i = 0; i < sides; i++) {
    const k = (i + 1) % sides;
    const t = ((i + 1) / sides) * Math.PI * 2;
    const way = across.map((n, j) => n * Math.cos(t) + other[j] * Math.sin(t));
    poly(out, slot, [p[i], p[k], q[k], q[i]], way, color);
  }
}

export const surfaces = {
  mesh: { graph: 'metal_painted', slot: 'wall', roughness: 0.62, metallic: 0.15 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.55, metallic: 0.15 },
  sheet: { graph: 'metal_corrugated', slot: 'trim', roughness: 0.5, metallic: 0.15 },
  roof: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.65, metallic: 0.1 },
  concrete: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  stand: {
    localRef: 'palette:#ffffff',
    name: 'stands and court',
    slot: 'foundation',
    roughness: 0.9,
    metallic: 0,
  },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'ground floor glazing',
    slot: 'window',
    roughness: 0.3,
    metallic: 0.1,
  },
};
const veil = [
  [0.31, 0.31, 0.29],
  [0.285, 0.285, 0.27],
  [0.33, 0.33, 0.31],
];
const veilTop = [0.39, 0.39, 0.37];
const clip = [0.52, 0.52, 0.5];
const silver = [0.56, 0.57, 0.57];
const pale = [0.44, 0.45, 0.45];
const shade = [0.06, 0.055, 0.05];
const dark = [0.03, 0.033, 0.036];
const cement = [0.4, 0.385, 0.35];
const step = [0.3, 0.3, 0.29];
const seat = [0.33, 0.035, 0.04];
const clay = [0.42, 0.12, 0.05];
const line = [0.72, 0.68, 0.6];
const board = [0.12, 0.3, 0.36];

/** Outer lines from OpenStreetMap: ways 28816128, 1278602947 and 1278602948. */
const box0 = { x0: -97, x1: 74.6, z0: -83.8, z1: 80.7 };
const LEDGE = 0.7;
const SOFFIT = 7;
const TOP = 29.5;
const ROOF = 29.2;
/** Clay in the middle of ways 1372039529, 1372039530 and 1372039531, with the openings over it. */
const courts = [
  {
    field: [-53.6, -21.5, -33.6, 18.5],
    hole: [-90, -34, 3, 31],
    back: [-93.5, -50, 6.5, 47],
    rows: 1,
  },
  {
    field: [33.8, -48.4, 51.8, -12.3],
    hole: [17, -49, 69, -11],
    back: [15, -60, 71, -1],
    rows: 0.6,
  },
  { field: [33.8, 23.4, 51.8, 59.4], hole: [17, 22, 69, 61], back: [15, 11, 71, 72], rows: 0.6 },
];

const plate = ([x0, z0, x1, z1]) => [
  [x0, z0],
  [x1, z0],
  [x1, z1],
  [x0, z1],
];

/** Points along one side of the box, `off` meters in front of it; u runs from the left as seen from outside. */
const sides = [
  { from: [box0.x1, box0.z0], to: [box0.x0, box0.z0], away: [0, 0, -1] },
  { from: [box0.x0, box0.z0], to: [box0.x0, box0.z1], away: [-1, 0, 0] },
  { from: [box0.x0, box0.z1], to: [box0.x1, box0.z1], away: [0, 0, 1] },
  { from: [box0.x1, box0.z1], to: [box0.x1, box0.z0], away: [1, 0, 0] },
];
function upright(out, slot, side, u0, u1, y0, y1, off, color) {
  const [a, b] = [side.from, side.to];
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const p = (u, y) => [
    a[0] + ((b[0] - a[0]) * u) / l + side.away[0] * off,
    y,
    a[1] + ((b[1] - a[1]) * u) / l + side.away[2] * off,
  ];
  poly(out, slot, [p(u0, y0), p(u1, y0), p(u1, y1), p(u0, y1)], side.away, color);
}

function base(out, detail) {
  const grow = (g) => plate([box0.x0 - g, box0.z0 - g, box0.x1 + g, box0.z1 + g]);
  solid(out, 'concrete', grow(0.9), -5, LEDGE, cement);
  const inner = grow(-7);
  wall(out, 'glass', inner, LEDGE, SOFFIT, dark);
  cap(out, 'concrete', [grow(0), inner.toReversed()], SOFFIT, -1, [0.2, 0.195, 0.18]);
  if (!detail) return;
  for (const side of sides) {
    const l = Math.hypot(side.to[0] - side.from[0], side.to[1] - side.from[1]);
    const n = Math.round(l / 14.4);
    for (let i = 0; i <= n; i++) {
      const u = 1.6 + ((l - 3.2) * i) / n;
      const at = (k) =>
        side.from[k] + ((side.to[k] - side.from[k]) * u) / l - side.away[k * 2] * 1.4;
      const along = side.away[0] === 0;
      wall(
        out,
        'concrete',
        rect(at(0), at(1), along ? 0.8 : 0.5, along ? 0.5 : 0.8),
        LEDGE,
        SOFFIT,
        cement,
      );
    }
    if (detail < 2) continue;
    const posts = Math.round((l - 14) / 4.8);
    for (let i = 0; i <= posts; i++) {
      const u = 7 + ((l - 14) * i) / posts;
      upright(out, 'metal', side, u - 0.1, u + 0.1, LEDGE, SOFFIT, -6.94, pale);
    }
  }
}

function veils(out, detail) {
  for (const side of sides) {
    const l = Math.hypot(side.to[0] - side.from[0], side.to[1] - side.from[1]);
    // The four sheets end short of the corners, where a pale rain box closes the slot at the top.
    const [a, b] = [1.7, l - 1.7];
    const n = detail ? Math.round((b - a) / 7.2) : 1;
    for (let i = 0; i < n; i++) {
      const [u, v] = [a + ((b - a) * i) / n, a + ((b - a) * (i + 1)) / n];
      const gap = detail > 1 ? 0.13 : 0;
      const tone = detail ? veil[(i * 5 + (l > 168 ? 1 : 0)) % 3] : veil[0];
      if (detail) {
        upright(out, 'mesh', side, u + gap, v - gap, SOFFIT, 26.4, 0.35, tone);
        upright(out, 'mesh', side, u + gap, v - gap, 26.4, TOP, 0.35, veilTop);
      } else upright(out, 'mesh', side, u, v, SOFFIT, TOP, 0.35, tone);
      if (detail < 1) continue;
      if (detail > 1) {
        // Clips hold the sheet to its mast every 1.5 m.
        upright(out, 'metal', side, v - 0.13, v + 0.13, SOFFIT, TOP, 0.3, [0.16, 0.16, 0.155]);
        const clips = detail > 2 ? 15 : 0;
        for (let k = 0; k < clips; k++) {
          const y = SOFFIT + 0.4 + (k * (TOP - SOFFIT - 1.2)) / (clips - 1);
          upright(out, 'metal', side, v - 0.2, v + 0.2, y, y + 0.7, 0.42, clip);
        }
      } else if (i % 2) upright(out, 'metal', side, v - 0.2, v + 0.2, SOFFIT, TOP, 0.42, clip);
    }
    // What stands behind the mesh: floors, light walls and diagonal ties.
    upright(out, 'metal', side, 0.9, l - 0.9, SOFFIT, TOP, -1.4, [0.1, 0.1, 0.095]);
    if (detail > 2)
      for (const y of [8, 13.6, 19.2, 24.4])
        upright(out, 'metal', side, 2, l - 2, y, y + 0.6, -1.3, [0.3, 0.3, 0.29]);
  }
  for (const [x, z] of plate([box0.x0, box0.z0, box0.x1, box0.z1])) {
    const [i, j] = [Math.sign(x), Math.sign(z)];
    solid(out, 'metal', rect(x - i * 0.7, z - j * 0.7, 0.75, 0.75), 25.4, TOP + 0.4, silver, {
      bottom: true,
    });
    if (detail > 1) wall(out, 'metal', rect(x - i * 1, z - j * 1, 0.25, 0.25), SOFFIT, 25.4, pale);
  }
}

/** Rows of a rectangular bowl from the field up to its back wall under the fixed roof. */
function bowl(out, court, detail) {
  const { field, hole, back } = court;
  const count = Math.max(2, Math.round([0, 3, 9, 18][detail] * court.rows + (detail > 1 ? 2 : 0)));
  const [floor, high] = court.rows === 1 ? [3.2, 24.2] : [6.4, 22.4];
  const inner = [field[0] - 1.5, field[1] - 1.5, field[2] + 1.5, field[3] + 1.5];
  const ring = (t) => plate(inner.map((v, k) => v + (back[k] - v) * t));
  const flat = (rect0, y, slot, color) => cap(out, slot, [rect0], y, 1, color);
  flat(plate(inner), floor, 'stand', [0.2, 0.2, 0.2]);
  flat(plate(field), floor + 0.04, 'stand', clay);
  wall(out, 'stand', ring(0), floor, floor + 1.3, court.rows === 1 ? board : [0.06, 0.12, 0.2], {
    inward: true,
  });
  for (let i = 0; i < count; i++) {
    const [t, u] = [i / count, (i + 1) / count];
    // A walkway parts the lower gray rows from the red upper ones.
    const rise = (k) =>
      floor + 1.3 + (high - floor - 1.3) * (k <= 0.42 ? k * 0.75 : 0.315 + (k - 0.42) * 1.181);
    const [low, up] = [ring(t), ring(u)];
    const y = rise(u);
    const tone = (t + u) / 2 > 0.42 ? seat : step;
    for (let k = 0; k < 4; k++) {
      const m = (k + 1) % 4;
      const p = [low[k], low[m], up[m], up[k]].map(([x, z]) => [x, y, z]);
      poly(out, 'stand', p, [0, 1, 0], i % 2 && detail > 2 ? tone.map((v) => v * 0.86) : tone);
    }
    wall(
      out,
      'stand',
      low,
      rise(t),
      y,
      (t + u) / 2 > 0.42 && detail > 1 ? step : tone.map((v) => v * 0.75),
      { inward: true },
    );
    if (detail > 1 && (t + u) / 2 > 0.42)
      for (let s = 1; s < 6; s++) {
        // Stairs cut each side into blocks.
        for (const [a, b] of [
          [0, 1],
          [1, 2],
          [2, 3],
          [3, 0],
        ]) {
          const q = (r, d) => r[a].map((v, n) => v + (r[b][n] - v) * (s / 6 + d));
          const w = 0.55 / Math.hypot(low[b][0] - low[a][0], low[b][1] - low[a][1]);
          const p = [q(low, -w), q(low, w), q(up, w), q(up, -w)].map(([x, z]) => [x, y + 0.03, z]);
          poly(out, 'stand', p, [0, 1, 0], [0.42, 0.42, 0.41]);
        }
      }
  }
  wall(out, 'glass', plate(back), high, ROOF - 0.4, [0.08, 0.09, 0.095], { inward: true });
  // The deep silver edge round the opening.
  wall(out, 'sheet', plate(hole), 25, ROOF + 1, silver, { inward: true });
  wall(
    out,
    'sheet',
    plate([hole[0] - 0.5, hole[1] - 0.5, hole[2] + 0.5, hole[3] + 0.5]),
    ROOF,
    ROOF + 1,
    silver,
  );
  cap(
    out,
    'metal',
    [plate([hole[0] - 0.5, hole[1] - 0.5, hole[2] + 0.5, hole[3] + 0.5]), plate(hole).toReversed()],
    ROOF + 1,
    1,
    silver,
  );
  if (detail > 1)
    cap(
      out,
      'metal',
      [plate([back[0], back[1], back[2], back[3]]), plate(hole).toReversed()],
      25,
      -1,
      shade,
    );
  if (detail < 2) return;
  // Lines of the tennis court.
  const [cx, cz] = [(field[0] + field[2]) / 2, (field[1] + field[3]) / 2];
  const mark = (x0, z0, x1, z1) =>
    flat(plate([cx + x0, cz + z0, cx + x1, cz + z1]), floor + 0.09, 'stand', line);
  for (const x of [-5.5, -4.1, 4.1, 5.5]) mark(x - 0.07, -11.9, x + 0.07, 11.9);
  for (const z of [-11.9, -6.4, 6.4, 11.9]) mark(-5.5, z - 0.07, 5.5, z + 0.07);
  mark(-0.07, -6.4, 0.07, 6.4);
  solid(out, 'stand', rect(cx, cz, 6.4, 0.08), floor, floor + 1, [0.05, 0.06, 0.06]);
}

/** A roof plate five meters deep over the plan x0..x1, z0..z1, raised at its north edge by `turn`. */
function lid(out, [x0, z0, x1, z1], y, turn, detail) {
  const [c, s] = [Math.cos(turn), Math.sin(turn)];
  const at = (x, d, h) => [x, y + d * s + h * c, z1 - d * c + h * s];
  const deep = z1 - z0;
  const [n, u, v] = [
    [0, s, -c],
    [0, c, s],
    [0, -c, -s],
  ];
  const H = 5;
  const face = (slot, p, way, color) => poly(out, slot, p, way, color);
  const strips = [1, 3, 8, 14][detail];
  for (let i = 0; i < strips; i++) {
    const [a, b] = [x0 + ((x1 - x0) * i) / strips, x0 + ((x1 - x0) * (i + 1)) / strips];
    face(
      'roof',
      [at(a, 0, H), at(b, 0, H), at(b, deep, H), at(a, deep, H)],
      u,
      i % 2 ? pale : pale.map((q) => q * 0.95),
    );
  }
  face('sheet', [at(x0, 0, 0), at(x1, 0, 0), at(x1, deep, 0), at(x0, deep, 0)], v, shade);
  face('sheet', [at(x0, deep, 0), at(x1, deep, 0), at(x1, deep, H), at(x0, deep, H)], n, silver);
  face(
    'sheet',
    [at(x0, 0, 0), at(x1, 0, 0), at(x1, 0, H), at(x0, 0, H)],
    n.map((q) => -q),
    silver,
  );
  face('sheet', [at(x0, 0, 0), at(x0, deep, 0), at(x0, deep, H), at(x0, 0, H)], [-1, 0, 0], silver);
  face('sheet', [at(x1, 0, 0), at(x1, deep, 0), at(x1, deep, H), at(x1, 0, H)], [1, 0, 0], silver);
  return at;
}

function lids(out, detail) {
  const deck = ROOF + 1.1;
  // The great roof as in the open photograph of 2018: rolled 65 m north and tilted up by 12 degrees.
  const tilt = (12 * Math.PI) / 180;
  const at = lid(out, [-95, -103, 8, -30], deck, tilt, detail);
  lid(out, [12, -89, 74, -45], deck, 0, detail);
  lid(out, [12, 19.4, 74, 63.4], deck, 0, detail);
  for (const x of [-89, 2]) {
    // Two legs of fixed length hold the raised edge.
    const foot = [x, ROOF, -79];
    for (const d of [47, 56]) bar(out, 'metal', foot, at(x, d, 0.2), 0.55, pale, 4);
    if (!detail) continue;
    solid(out, 'metal', rect(x, -79, 0.8, 2.2), ROOF, ROOF + 0.9, pale);
    solid(out, 'metal', rect(x, -31.5, 0.8, 1.8), ROOF, deck, pale);
  }
  if (!detail) return;
  for (const [x0, x1, z0, z1] of [
    [15, 71, -80, -47],
    [15, 71, 23, 60],
  ])
    for (const x of [x0, x1])
      for (const z of [z0, z1]) solid(out, 'metal', rect(x, z, 0.5, 1.4), ROOF, deck, pale);
  // Rails on the fixed roof.
  if (detail > 1)
    for (const x of [-94, 7.5, 13.5, 73])
      solid(
        out,
        'metal',
        plate([x - 0.3, -83, x + 0.3, x > 10 ? 66 : 38]),
        ROOF,
        ROOF + 0.35,
        clip,
      );
}

function build(out, detail) {
  base(out, detail);
  veils(out, detail);
  const holes = [courts[0], courts[1]];
  const ring = plate([box0.x0 + 0.4, box0.z0 + 0.4, box0.x1 - 0.4, box0.z1 - 0.4]);
  cap(
    out,
    'roof',
    [ring, ...holes.map((c) => plate(c.hole).toReversed())],
    ROOF,
    1,
    [0.36, 0.365, 0.36],
  );
  for (const court of holes) bowl(out, court, detail);
  lids(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
