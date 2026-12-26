import {
  fbox,
  outwardRing,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

/**
 * Torre Telecom Italia, Naples. +X runs east along the slab, +Z points south, y = 0 is the ground.
 * Two glass slabs with a recessed middle part between them step down to the south; two pale
 * cores stand through the roofs. Plan from the mapped outline, steps and cores from three
 * photographs that show the tower at a known distance.
 */
const plain = (name, slot, roughness, metallic = 0) => ({
  localRef: 'palette:#ffffff',
  name,
  slot,
  roughness,
  metallic,
});
export const surfaces = {
  glass: plain('dark blue reflective glazing', 'window', 0.24, 0.15),
  concrete: { slot: 'wall', graph: 'concrete_panel', roughness: 0.82, metallic: 0 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.62, metallic: 0.1 },
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.88, metallic: 0 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.9, metallic: 0 },
};

const GLASS = rgb('2b4a68');
const SKY = rgb('5d86a8');
const DEEP = rgb('1b2f45');
const JOINT = rgb('466f95');
const LOUVRE = rgb('17212c');
const BLIND = rgb('9db1bd');
const CAP = rgb('33475a');
const PALE = rgb('d8d3c6');
const SEAM = rgb('b3ada0');
const DARK = rgb('252a2e');
const PLINTH = rgb('8d8b86');
const FELT = rgb('7d7f7d');
const WHITE = rgb('e6e6e1');
const RED = rgb('b43a2c');
const STEEL = rgb('a9aeb1');

const HALF = 29.25;
const ROW = 1.62;
const FOOT = -0.6;
/** Glass rows count from the south roof; 63 rows below it start over the ground floor. */
const SOUTH = 107.9;
const MIDDLE = SOUTH + 3 * ROW;
const NORTH = SOUTH + 6 * ROW;
const GROUND = SOUTH - 63 * ROW;
const EDGE = 0.38;
const Z = [-9.6, -2.25, 1.55, 4.6, 9.6];
const BACK = 26.25;
const CORE = [14.95, 20.75];

const sub = (a, b) => a.map((v, i) => v - b[i]);
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];
const UP = [0, 1, 0];
const UV = [
  [0, 0],
  [1, 0],
  [1, 1],
  [0, 1],
];
function flat(out, slot, points, color, toward) {
  const n = cross(sub(points[1], points[0]), sub(points[2], points[0]));
  const flip = dot(n, toward) < 0;
  const d = Math.hypot(...n) * (flip ? -1 : 1);
  out.addQuad(
    slot,
    'palette:#ffffff',
    flip ? points.toReversed() : points,
    n.map((v) => v / d),
    UV,
    color,
  );
}
const front = (f) => sub(f.P(0, 0, 1), f.P(0, 0, 0));
const rect = (out, slot, f, u0, u1, y0, y1, d, color) =>
  flat(
    out,
    slot,
    [f.P(u0, y0, d), f.P(u1, y0, d), f.P(u1, y1, d), f.P(u0, y1, d)],
    color,
    front(f),
  );
const plate = (out, slot, x0, z0, x1, z1, y, color) =>
  flat(
    out,
    slot,
    [
      [x0, y, z0],
      [x1, y, z0],
      [x1, y, z1],
      [x0, y, z1],
    ],
    color,
    UP,
  );
const ring = (x0, z0, x1, z1) =>
  outwardRing([
    [x0, z0],
    [x1, z0],
    [x1, z1],
    [x0, z1],
  ]);
function block(out, slot, x0, z0, x1, z1, y0, y1, color, top = true) {
  const r = ring(x0, z0, x1, z1);
  r.forEach((a, i) => {
    const f = wallFace(a, r[(i + 1) % 4]);
    rect(out, slot, f, 0, f.length, y0, y1, 0, color);
  });
  if (top) plate(out, slot, x0, z0, x1, z1, y1, color);
}

/** Repeatable value 0–1 for one pane. */
const chance = (i, j, k) => {
  const v = Math.sin(i * 127.1 + j * 311.7 + k * 74.7) * 43758.5453;
  return v - Math.floor(v);
};
/** Soft bands of sky and city that the panes mirror. */
const mirror = (u, y, k) =>
  0.5 +
  0.28 * Math.sin(u * 0.21 + k * 2.1 + Math.sin(y * 0.09 + k)) +
  0.22 * Math.sin(y * 0.16 + u * 0.05 + k * 1.3);
const GRID = {
  3: { wide: 1.125, rows: 1, gap: [0.06, 0.14], d: 0.04 },
  2: { wide: 2.25, rows: 2, gap: [0.09, 0.2], d: 0.05 },
  1: { wide: 6.6, rows: 6, gap: [0.2, 0.4], d: 0.08 },
  0: { wide: 20, rows: 21, gap: [0.4, 0.8], d: 0.12 },
};
/** Share of the joints in the finest grid, so that the coarse grids keep the same mean color. */
const LINES = 1 - ((1.125 - 0.06) / 1.125) * ((ROW - 0.14) / ROW);

/** Curtain wall between two heights: blue joints behind, one plate for every pane or group. */
function glazing(out, f, u0, u1, y0, y1, level, k, skip) {
  rect(out, 'glass', f, u0, u1, y0, y1, 0, JOINT);
  const g = GRID[level];
  const n = Math.max(1, Math.round((u1 - u0) / g.wide));
  const wide = (u1 - u0) / n;
  const rows = Math.max(1, Math.round((y1 - y0) / (g.rows * ROW)));
  const high = (y1 - y0) / rows;
  const share = 1 - ((wide - g.gap[0]) / wide) * ((high - g.gap[1]) / high);
  const fill = Math.max(0, (LINES - share) / (1 - share));
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < rows; j++) {
      const [a, b] = [u0 + i * wide, y0 + j * high];
      if (skip?.(a + wide / 2, b + high / 2)) continue;
      const m = mirror(a + wide / 2, b + high / 2, k);
      const r = chance(i, j, k);
      let c = m > 0.5 ? mix(GLASS, SKY, (m - 0.5) * 0.7) : mix(GLASS, DEEP, (0.5 - m) * 1.1);
      if (level === 3)
        c = r > 0.997 ? BLIND : mix(c, r > 0.5 ? SKY : DEEP, Math.abs(r - 0.5) * 0.2);
      rect(
        out,
        'glass',
        f,
        a + g.gap[0] / 2,
        a + wide - g.gap[0] / 2,
        b + g.gap[1] / 2,
        b + high - g.gap[1] / 2,
        g.d,
        mix(c, JOINT, fill),
      );
    }
  }
}
/** Full height of one outer wall: plinth, dark ground floor with piers, curtain wall, edge. */
function side(out, a, b, top, level, k, { ends = [0, 0], louvre = false } = {}) {
  const f = wallFace(a, b);
  const L = f.length;
  rect(out, 'base', f, 0, L, FOOT, 0.45, 0, PLINTH);
  rect(out, 'glass', f, 0, L, 0.45, GROUND - 0.7, 0, DEEP);
  rect(out, 'metal', f, 0, L, GROUND - 0.7, GROUND, 0, CAP);
  if (level > 1 && L > 2) {
    const n = Math.max(1, Math.round(L / 4.5));
    for (let i = 0; i <= n; i++) {
      const u = Math.min(L - 0.3, Math.max(0.3, (i * L) / n));
      rect(out, 'metal', f, u - 0.18, u + 0.18, 0.45, GROUND - 0.7, 0.05, CAP);
    }
  }
  const band = [top - 3 * ROW, top - 2 * ROW];
  const inside = (u, y) => louvre && y > band[0] && y < band[1] && u > 4.4 && u < L - 4.4;
  glazing(out, f, 0, L, GROUND, top, level, k, level > 1 ? inside : undefined);
  if (louvre && level) {
    rect(out, 'metal', f, 4.5, L - 4.5, band[0] + 0.05, band[1] - 0.05, 0.1, LOUVRE);
    if (level === 3) {
      const n = Math.round((L - 9) / 1.125);
      for (let i = 1; i < n; i++) {
        const u = 4.5 + ((L - 9) * i) / n;
        rect(out, 'metal', f, u - 0.05, u + 0.05, band[0] + 0.05, band[1] - 0.05, 0.14, CAP);
      }
    }
  }
  fbox(out, 'metal', f, ends[0], L - ends[1], top, top + EDGE, -0.35, 0.08, CAP, { bottom: true });
}

/** Pale core that rises through the roofs and shows as a strip on the south side. */
function core(out, x0, x1, top, level) {
  const [z0, z1] = [-5.7, 9.9];
  block(out, 'concrete', x0, 9.1, x1, z1, FOOT, 105, PALE, false);
  block(out, 'concrete', x0, z0, x1, z1, 105, top, PALE);
  if (level < 2) return;
  const r = ring(x0, z0, x1, z1);
  r.forEach((a, i) => {
    const f = wallFace(a, r[(i + 1) % 4]);
    const south = front(f)[2] > 0.5;
    const from = south ? 0 : front(f)[2] < -0.5 ? NORTH : SOUTH;
    const step = level === 3 ? 2 * ROW : 4 * ROW;
    for (let y = SOUTH - 33 * 2 * ROW; y < top - 0.5; y += step) {
      if (y > from + 0.3) rect(out, 'concrete', f, 0, f.length, y - 0.05, y + 0.05, 0.03, SEAM);
    }
    if (level === 3) {
      const n = Math.round(f.length / 2.6);
      for (let j = 1; j < n; j++) {
        const u = (f.length * j) / n;
        rect(out, 'concrete', f, u - 0.04, u + 0.04, south ? 1 : from + 0.4, top - 0.4, 0.06, SEAM);
      }
    }
  });
}

/** Lattice mast with cross bars. */
function mast(out, x, z, y0, y1, level) {
  const w = 0.5;
  if (level < 2) {
    if (level) block(out, 'metal', x - 0.22, z - 0.22, x + 0.22, z + 0.22, y0, y1, STEEL);
    return;
  }
  for (const [a, b] of [
    [-w, -w],
    [w, -w],
    [w, w],
    [-w, w],
  ]) {
    block(
      out,
      'metal',
      x + a - 0.05,
      z + b - 0.05,
      x + a + 0.05,
      z + b + 0.05,
      y0,
      y1 - 1.6,
      STEEL,
    );
  }
  for (let y = y0 + 0.9; y < y1 - 1.7; y += 0.95) {
    for (const s of [-w, w]) {
      fbox(
        out,
        'metal',
        wallFace([x - w, z + s], [x + w, z + s]),
        0.05,
        2 * w - 0.05,
        y,
        y + 0.07,
        -0.03,
        0.03,
        STEEL,
        { bottom: true },
      );
      fbox(
        out,
        'metal',
        wallFace([x + s, z - w], [x + s, z + w]),
        0.05,
        2 * w - 0.05,
        y,
        y + 0.07,
        -0.03,
        0.03,
        STEEL,
        { bottom: true },
      );
    }
  }
  block(
    out,
    'metal',
    x - w - 0.1,
    z - w - 0.1,
    x + w + 0.1,
    z + w + 0.1,
    y1 - 1.6,
    y1 - 1.5,
    STEEL,
  );
  block(out, 'metal', x - 0.05, z - 0.05, x + 0.05, z + 0.05, y1 - 1.5, y1, STEEL);
}
/** Antenna drum on a short pole. */
function drum(out, x, z, y, r) {
  block(out, 'metal', x - 0.06, z - 0.06, x + 0.06, z + 0.06, y, y + 0.9, STEEL);
  block(out, 'metal', x - r, z - r, x + r, z + r, y + 0.9, y + 0.9 + 2 * r, WHITE);
}
/** Window-cleaning cradle: a body on rails with two jibs. */
function cradle(out, x, z, y, color, sign) {
  block(out, 'metal', x - 1.3, z - 0.7, x + 1.3, z + 0.7, y + 0.35, y + 1.45, color);
  for (const a of [-0.8, 0.8]) {
    block(out, 'metal', x + a - 0.1, z - 0.5, x + a + 0.1, z + 0.5, y, y + 0.35, DARK, false);
    block(out, 'metal', x + a - 0.09, z - 0.09, x + a + 0.09, z + 0.09, y + 1.45, y + 2.9, RED);
    const [p, q] = [z + 0.09 * sign, z + 1.5 * sign];
    block(
      out,
      'metal',
      x + a - 0.07,
      Math.min(p, q),
      x + a + 0.07,
      Math.max(p, q),
      y + 2.6,
      y + 2.75,
      RED,
    );
  }
}

function build(out, level) {
  const [n0, n1, s0, m1, s1] = Z;
  // North slab.
  side(out, [HALF, n0], [-HALF, n0], NORTH, level, 1, { louvre: true });
  side(out, [-HALF, n0], [-HALF, n1], NORTH, level, 2, { ends: [0.35, 0.35] });
  side(out, [HALF, n1], [HALF, n0], NORTH, level, 3, { ends: [0.35, 0.35] });
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-HALF, -BACK] : [BACK, HALF];
    side(out, [a, n1], [b, n1], NORTH, level, 4 + s, { ends: s < 0 ? [0, 0.01] : [0.01, 0] });
    side(out, [b, s0], [a, s0], SOUTH, level, 7 + s, { ends: s < 0 ? [0.35, 0] : [0, 0.35] });
  }
  const upper = wallFace([-BACK, n1], [BACK, n1]);
  glazing(out, upper, 0, upper.length, MIDDLE, NORTH, level, 9);
  fbox(out, 'metal', upper, 0, upper.length, NORTH, NORTH + EDGE, -0.35, 0.08, CAP);
  plate(out, 'roof', -HALF + 0.1, n0 + 0.1, HALF - 0.1, n1 - 0.1, NORTH - 0.05, FELT);
  // Middle part: recessed at both ends, steps over the south slab.
  for (const s of [-1, 1]) {
    const x = s * BACK;
    const at = (z0, z1) => (s < 0 ? wallFace([x, z0], [x, z1]) : wallFace([x, z1], [x, z0]));
    side(out, [x, s < 0 ? n1 : s0], [x, s < 0 ? s0 : n1], MIDDLE, level, 11 + s, {
      ends: s < 0 ? [0.09, 0] : [0, 0.09],
    });
    const f = at(s0, m1);
    glazing(out, f, 0, f.length, SOUTH, MIDDLE, level, 13 + s);
    fbox(
      out,
      'metal',
      f,
      s < 0 ? 0 : 0.35,
      f.length - (s < 0 ? 0.35 : 0),
      MIDDLE,
      MIDDLE + EDGE,
      -0.35,
      0.08,
      CAP,
    );
  }
  const step = wallFace([-BACK, m1], [BACK, m1]);
  glazing(out, step, 0, step.length, SOUTH, MIDDLE, level, 15);
  fbox(out, 'metal', step, 0, step.length, MIDDLE, MIDDLE + EDGE, -0.35, 0.08, CAP);
  plate(out, 'roof', -BACK + 0.1, n1 + 0.01, BACK - 0.1, m1 - 0.1, MIDDLE - 0.05, FELT);
  // South slab.
  side(out, [-HALF, s1], [HALF, s1], SOUTH, level, 17);
  side(out, [-HALF, s0], [-HALF, s1], SOUTH, level, 18, { ends: [0.35, 0.35] });
  side(out, [HALF, s1], [HALF, s0], SOUTH, level, 19, { ends: [0.35, 0.35] });
  for (const s of [-1, 1]) {
    const [a, b] = s < 0 ? [-HALF + 0.1, -BACK - 0.01] : [BACK + 0.01, HALF - 0.1];
    plate(out, 'roof', a, s0 + 0.1, b, m1, SOUTH - 0.05, FELT);
  }
  plate(out, 'roof', -HALF + 0.1, m1, HALF - 0.1, s1 - 0.1, SOUTH - 0.05, FELT);
  // Cores.
  core(out, -CORE[1], -CORE[0], 121.5, level);
  core(out, CORE[0], CORE[1], 119, level);
  mast(out, -18.2, -2.6, 121.5, 129, level);
  if (level > 0) {
    const dark = wallFace([CORE[0], 6], [CORE[0], 8.1]);
    rect(out, 'metal', dark, 0, dark.length, 114.8, 116.1, 0.09, DARK);
    cradle(out, -HALF + 3.4, 7.2, SOUTH - 0.05, WHITE, 1);
    cradle(out, -11, -7.6, NORTH - 0.05, RED, -1);
  }
  if (level > 1) {
    drum(out, -17.5, 2.8, 121.5, 0.55);
    drum(out, -16.4, -0.2, 121.5, 0.35);
    drum(out, -19.6, 6.5, 121.5, 0.4);
    for (const z of [-1, 1.4, 3.8, 6.2]) drum(out, 16, z, 119, 0.3);
    for (const [x, z, h] of [
      [-15.4, -5.2, 5],
      [-20.3, 5.2, 4.2],
    ]) {
      block(out, 'metal', x - 0.05, z - 0.05, x + 0.05, z + 0.05, 121.5, 121.5 + h, STEEL);
    }
    for (const [x, z, w] of [
      [-2, -6, 2.4],
      [6, -5.4, 1.8],
      [23, -6, 2.2],
    ]) {
      block(out, 'metal', x - w, z - 1.1, x + w, z + 1.1, NORTH - 0.05, NORTH + 0.9, STEEL);
    }
  }
}
export const buildMaster = (out) => build(out, 3);
export const buildStreet = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
