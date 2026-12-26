/**
 * Front gate of the new campus of Sanaa University as open photographs of 2010 show it: a
 * terracotta stone gate with two carriageway arches whose halves are shifted against each other,
 * an open book over the university shield in the middle, a frieze with pale inlays, side doors
 * under lattice windows, and two sloping end towers.
 *
 * Meters. The origin lies on the road in the middle of the gate. Local +Z faces the approach
 * from the roundabout.
 */
import {
  abox,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: { graph: 'stone_ashlar', slot: 'wall', metallic: 0, roughness: 0.9 },
  sand: { graph: 'stone_limestone', slot: 'foundation', metallic: 0, roughness: 0.88 },
  trim: { graph: 'plaster_lime', slot: 'trim', metallic: 0, roughness: 0.86 },
  iron: { graph: 'metal_painted', slot: 'door', metallic: 0.2, roughness: 0.6 },
};
const brick = rgb('bd8d74'),
  brickDark = rgb('a4715a'),
  page = rgb('b98469'),
  cream = rgb('dccbab'),
  pale = rgb('e6d8be'),
  joint = rgb('a99a80'),
  edge = rgb('e3c4ad'),
  dark = rgb('33302e'),
  black = rgb('24262a'),
  yellow = rgb('dfc12c'),
  green = rgb('74ab80'),
  sunny = rgb('d9803a'),
  white = rgb('ece9e0'),
  red = rgb('b7362f'),
  night = rgb('464440');
const tint = (c, k) => c.map((v) => v * k);

const FOOT = -1.2,
  DEEP = 1.6,
  BLOCK = 11.35,
  TOP = 11.15,
  BAY = 13.7,
  BAYTOP = 10.5;
/** Front and back view of a wall: x keeps its sign, d counts out of the wall. */
const side = (s, z) => ({ s, P: (x, y, d = 0) => [x, y, s * (z + d)] });
const FRONT = side(1, DEEP),
  BACK = side(-1, DEEP);

function face(out, slot, S, pts, d, color) {
  let area = 0;
  for (let i = 0; i < pts.length; i++) {
    const [a, b] = pts[i],
      [c, e] = pts[(i + 1) % pts.length];
    area += a * e - c * b;
  }
  const p = (area * S.s > 0 ? pts : pts.slice().reverse()).map(([x, y]) => S.P(x, y, d));
  if (p.length === 4) quad4(out, slot, ...p, color);
  else if (p.length === 3) tri(out, slot, ...p, color);
}
const rect = (out, slot, S, x0, x1, y0, y1, d, color) =>
  face(out, slot, S, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], d, color);
/** A quad with the given rough direction of its normal. */
function toward(out, slot, pts, n, color) {
  const [a, b, c] = pts,
    u = b.map((v, i) => v - a[i]),
    w = c.map((v, i) => v - a[i]),
    m = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  const ok = m[0] * n[0] + m[1] * n[1] + m[2] * n[2] > 0;
  quad4(out, slot, ...(ok ? pts : pts.slice().reverse()), color);
}
/** Star-shaped outline as triangles round its middle. */
function star(out, slot, S, pts, d, color) {
  const m = [0, 1].map((k) => pts.reduce((s, p) => s + p[k], 0) / pts.length);
  for (let i = 0; i < pts.length; i++) face(out, slot, S, [m, pts[i], pts[(i + 1) % pts.length]], d, color);
}

const arcPoints = (cx, cy, r, a0, a1, n) =>
  Array.from({ length: n + 1 }, (_, i) => {
    const a = a0 + ((a1 - a0) * i) / n;
    return [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  });
/** Right carriageway arch: a lower inner half and a higher outer half that meet in a step. */
const STEP = 6.88;
const INNER = { x: 6.4, y: 3.95, r: 3.3 },
  OUTER = { x: 5.7, y: 4.3, r: 3.57 };
const angleAt = (c, r, x) => Math.acos((x - c.x) / r);
const lowHalf = (n, k = 0) => arcPoints(INNER.x, INNER.y, INNER.r + k, Math.PI, angleAt(INNER, INNER.r + k, STEP), n);
const highHalf = (n, k = 0) => arcPoints(OUTER.x, OUTER.y, OUTER.r + k, angleAt(OUTER, OUTER.r + k, STEP), 0, n);
const mirror = (pts) => pts.map(([x, y]) => [-x, y]).reverse();
const doorway = (n) => [[11.72, FOOT], ...arcPoints(12.52, 2.32, 0.8, Math.PI, 0, n), [13.32, FOOT]];

/** A wall from x0 to x1 up to `top`, with openings given as outlines from left to right. */
function pierced(out, slot, S, x0, x1, top, openings, color) {
  let x = x0;
  for (const o of openings) {
    rect(out, slot, S, x, o[0][0], FOOT, top, 0, color);
    for (let i = 0; i + 1 < o.length; i++) {
      const [a, b] = o[i],
        [c, d] = o[i + 1];
      if (c - a > 1e-6) face(out, slot, S, [[a, b], [c, d], [c, top], [a, top]], 0, color);
    }
    x = o[o.length - 1][0];
  }
  rect(out, slot, S, x, x1, FOOT, top, 0, color);
}
/** The inside of an opening between two depths. */
function reveal(out, slot, o, z0, z1, color) {
  for (let i = 0; i + 1 < o.length; i++) {
    const [a, b] = o[i],
      [c, d] = o[i + 1];
    toward(out, slot, [[a, b, z0], [a, b, z1], [c, d, z1], [c, d, z0]], [d - b, a - c, 0], color);
  }
}

function arches(out, tier) {
  const n = [3, 7, 14][tier];
  const right = [[INNER.x - INNER.r, FOOT], ...lowHalf(n), ...highHalf(n), [OUTER.x + OUTER.r, FOOT]],
    left = mirror(right);
  for (const S of [FRONT, BACK]) {
    pierced(out, 'wall', S, -BLOCK, BLOCK, TOP, [left, right], brick);
    if (tier === 0) {
      for (const s of [-1, 1]) rect(out, 'trim', S, s * 2.4, s * 11.2, 9.12, 9.65, 0.06, cream);
      continue;
    }
    // Nothing is known of the inner side, so its band simply runs through.
    if (S === BACK) rect(out, 'sand', S, -2.2, 2.2, 8.49, 9.65, 0.05, cream);
    for (const s of [-1, 1]) {
      const m = (pts) => pts.map(([x, y]) => [s * x, y]);
      // Pale band under the frieze, deeper beside the book, and the edge that runs into the arch.
      face(out, 'sand', S, m([[5.2, 9.12], [BLOCK, 9.12], [BLOCK, 9.65], [5.2, 9.65]]), 0.05, cream);
      face(out, 'sand', S, m([[2.2, 8.49], [5.2, 8.49], [5.2, 9.65], [2.2, 9.65]]), 0.05, cream);
      const w = 0.22,
        top = OUTER.y + OUTER.r;
      face(out, 'trim', S, m([[5.2, top], [5.42, top], [5.42, 9.12], [5.2, 9.12]]), 0.06, edge);
      face(out, 'trim', S, m([[5.42, 8.94], [BLOCK, 8.94], [BLOCK, 9.12], [5.42, 9.12]]), 0.06, edge);
      face(out, 'trim', S, m([[5.42, top], [OUTER.x, top], [OUTER.x, top + w], [5.42, top + w]]), 0.06, edge);
      if (tier === 2) face(out, 'trim', S, m([[2.35, 8.36], [5.2, 8.36], [5.2, 8.49], [2.35, 8.49]]), 0.06, edge);
      const ring = (a, b) => {
        for (let i = 0; i + 1 < a.length; i++) face(out, 'trim', S, m([a[i], a[i + 1], b[i + 1], b[i]]), 0.06, edge);
      };
      const hi = (k) => arcPoints(OUTER.x, OUTER.y, OUTER.r + k, Math.PI / 2, 0, n + 2);
      ring([...hi(0), [OUTER.x + OUTER.r, FOOT]], [...hi(w), [OUTER.x + OUTER.r + w, FOOT]]);
      const lo = (k) => arcPoints(INNER.x, INNER.y, INNER.r + k, Math.PI, angleAt(INNER, INNER.r, STEP), n + 2);
      const cut = (pts) => pts.map(([x, y]) => [Math.min(x, STEP), y]);
      ring([[INNER.x - INNER.r, FOOT], ...cut(lo(0))], [[INNER.x - INNER.r - w, FOOT], ...cut(lo(w))]);
    }
  }
  for (const o of [left, right]) reveal(out, 'wall', o, -DEEP, DEEP, tint(brick, 0.92));
  for (const s of [-1, 1])
    toward(
      out,
      'wall',
      [[s * BLOCK, FOOT, -DEEP], [s * BLOCK, FOOT, DEEP], [s * BLOCK, TOP, DEEP], [s * BLOCK, TOP, -DEEP]],
      [s, 0, 0],
      brick,
    );
  toward(out, 'wall', [[-BLOCK, TOP, -DEEP], [BLOCK, TOP, -DEEP], [BLOCK, TOP, DEEP], [-BLOCK, TOP, DEEP]], [0, 1, 0], brickDark);
}

/** Frieze with tall pale stones and pairs of small ones in turn. */
function frieze(out, tier) {
  for (const S of [FRONT, BACK]) {
    const z = S.s * DEEP;
    abox(out, 'wall', [-BLOCK - 0.1, 9.65, Math.min(z - 0.1 * S.s, z + 0.12 * S.s)], [BLOCK + 0.1, TOP + 0.08, Math.max(z - 0.1 * S.s, z + 0.12 * S.s)], brick);
    if (tier === 0) continue;
    for (const s of [-1, 1])
      for (let k = 0; k < 6; k++) {
        const t = s * (3.2 + 1.51 * k),
          q = s * (3.96 + 1.51 * k);
        rect(out, 'trim', S, t - 0.17, t + 0.17, 9.9, 10.87, 0.16, pale);
        if (k === 5) continue;
        rect(out, 'trim', S, q - 0.18, q + 0.18, 9.9, 10.24, 0.16, pale);
        rect(out, 'trim', S, q - 0.18, q + 0.18, 10.53, 10.87, 0.16, pale);
      }
  }
}

function book(out, tier) {
  const n = [2, 5, 10][tier],
    y0 = 8.05,
    y1 = 11.75,
    back = -0.5;
  // Pier and corbel.
  abox(out, 'sand', [-1.8, FOOT, DEEP - 0.1], [1.8, 7.48, DEEP + 0.2], cream);
  const c = [
    [-2.35, 2.35, DEEP + 0.95, 8.05],
    [-2.35, 2.35, DEEP + 0.95, 7.78],
    [-1.95, 1.95, DEEP + 0.45, 7.48],
  ];
  for (let i = 0; i < 2; i++) {
    const [a, b, z, y] = c[i],
      [e, f, w, v] = c[i + 1];
    toward(out, 'trim', [[e, v, w], [f, v, w], [b, y, z], [a, y, z]], [0, 0, 1], cream);
    for (const [p, q, s] of [
      [a, e, -1],
      [b, f, 1],
    ])
      toward(out, 'trim', [[q, v, DEEP - 0.1], [q, v, w], [p, y, z], [p, y, DEEP - 0.1]], [s, 0, 0], cream);
  }
  toward(out, 'trim', [[-1.95, 7.48, DEEP], [1.95, 7.48, DEEP], [1.95, 7.48, DEEP + 0.45], [-1.95, 7.48, DEEP + 0.45]], [0, -1, 0], tint(cream, 0.85));
  toward(out, 'trim', [[-2.35, 8.05, DEEP], [2.35, 8.05, DEEP], [2.35, 8.05, DEEP + 0.95], [-2.35, 8.05, DEEP + 0.95]], [0, 1, 0], cream);
  // Two pages that swell out of the wall.
  const bulge = (t) => DEEP + 0.2 + 0.62 * Math.sin(Math.PI * t) ** 0.8;
  for (const s of [-1, 1]) {
    const p = Array.from({ length: n + 1 }, (_, i) => [s * 2.2 * (i / n), bulge(i / n)]);
    for (let i = 0; i < n; i++) {
      const [a, z] = p[i],
        [b, w] = p[i + 1],
        out1 = [(z - w) * s, 0, Math.abs(b - a)];
      const strip = (h0, h1, d, slot, color) =>
        toward(out, slot, [[a, h0, z + d], [b, h0, w + d], [b, h1, w + d], [a, h1, z + d]], out1, color);
      strip(y0, y1, 0, 'wall', page);
      toward(out, 'wall', [[a, y1, back], [b, y1, back], [b, y1, w], [a, y1, z]], [0, 1, 0], tint(page, 0.95));
      if (tier === 2) {
        if (i > 0 && i < n - 1)
          for (let r = 0; r < 6; r++) {
            const h = y1 - 0.52 - r * 0.5,
              v = (i * 7 + r * 5 + (s > 0 ? 3 : 0)) % 4;
            strip(h, h + 0.09, 0.05, 'iron', night);
            // Rising letters of the raised script.
            const m = (a + b) / 2,
              g = (z + w) / 2 + 0.055;
            if (v < 3) toward(out, 'iron', [[m - 0.04, h + 0.09, g], [m + 0.04, h + 0.09, g], [m + 0.04, h + 0.18 + 0.05 * v, g], [m - 0.04, h + 0.18 + 0.05 * v, g]], [0, 0, 1], night);
          }
        for (const h of [8.2, 8.34, 8.48]) strip(h, h + 0.04, 0.05, 'wall', brickDark);
      } else if (tier === 1 && i > 0 && i < n - 1)
        for (let r = 0; r < 6; r++) strip(y1 - 0.52 - r * 0.5, y1 - 0.37 - r * 0.5, 0.06, 'iron', night);
    }
    toward(out, 'wall', [[s * 2.2, y0, back], [s * 2.2, y0, bulge(1)], [s * 2.2, y1, bulge(1)], [s * 2.2, y1, back]], [s, 0, 0], page);
  }
  toward(out, 'wall', [[-2.2, y0, back], [2.2, y0, back], [2.2, y1, back], [-2.2, y1, back]], [0, 0, -1], page);
  // Round tablets on the book, one to each side.
  const m = [6, 12, 24][tier];
  for (const [z0, z1] of [
    [0.55, 0.85],
    [-0.45, -0.15],
  ]) {
    const ring = Array.from({ length: m }, (_, i) => {
      const a = (2 * Math.PI * (i + 0.5)) / m;
      return [0.92 * Math.cos(a), 12.5 + 0.92 * Math.sin(a)];
    });
    star(out, 'trim', side(1, 0), ring, z1, cream);
    star(out, 'trim', side(-1, 0), ring, -z0, cream);
    for (let i = 0; i < m; i++) {
      const [a, b] = ring[i],
        [e, f] = ring[(i + 1) % m];
      toward(out, 'trim', [[a, b, z0], [a, b, z1], [e, f, z1], [e, f, z0]], [a + e, b + f - 25, 0], cream);
    }
    if (tier > 0 && z0 > 0) {
      const inner = ring.map(([x, y]) => [x * 0.8, 12.5 + (y - 12.5) * 0.8]);
      star(out, 'trim', side(1, 0), inner, z1 + 0.04, white);
      if (tier === 2)
        for (const [x, y, w] of [
          [-0.05, 12.72, 0.4],
          [0.06, 12.48, 0.52],
          [-0.04, 12.24, 0.36],
        ])
          rect(out, 'iron', side(1, 0), x - w, x + w, y, y + 0.05, z1 + 0.08, tint(joint, 0.8));
    }
  }
  if (tier > 0) {
    lathe(out, 'trim', [0, 0.7], [[13.35, 0.1, 0.1], [13.5, 0.16, 0.16], [13.66, 0.05, 0.05], [13.9, 0.01, 0.01]], tier === 2 ? 10 : 6, cream, { capTop: false });
    // Pole and hanging flag.
    lathe(out, 'iron', [0.3, -0.75], [[11.1, 0.07, 0.07], [18.3, 0.04, 0.04]], tier === 2 ? 8 : 5, white);
    for (const [i, color] of [red, white, black].entries())
      abox(out, 'trim', [0.36, 16.6 - i * 0.92, -0.8], [0.66 - i * 0.04, 17.52 - i * 0.92, -0.7], color);
  }
}

const shield = [
  [-0.73, 7.2], [-1.12, 6.72], [-0.9, 6.18], [-0.98, 5.53], [-0.69, 5.02], [-0.11, 4.8],
  [0.53, 5.02], [0.86, 5.53], [0.75, 6.18], [1.03, 6.81], [0.6, 7.23], [-0.04, 7.03],
];
function emblem(out, tier) {
  const S = side(1, DEEP + 0.2),
    n = shield.length;
  star(out, 'iron', S, shield.map(([x, y]) => [x * 1.07, 6 + (y - 6) * 1.06]), 0.05, black);
  // The slanting line runs from the left flank to the right shoulder.
  const cut = [
    [-0.96, 5.55],
    [0.88, 6.5],
  ];
  star(out, 'trim', S, [cut[1], shield[9], shield[10], shield[11], shield[0], shield[1], shield[2], cut[0]], 0.1, yellow);
  star(out, 'trim', S, [cut[0], shield[4], shield[5], shield[6], shield[7], shield[8], cut[1]], 0.1, green);
  if (tier < 2 || n < 12) return;
  const dir = [0.888, 0.459];
  const bar = (u0, u1, v0, v1, color, d = 0.14) =>
    face(
      out,
      'iron',
      S,
      [[u0, v0], [u1, v0], [u1, v1], [u0, v1]].map(([u, v]) => [-0.96 + dir[0] * u - dir[1] * v, 5.55 + dir[1] * u + dir[0] * v]),
      d,
      color,
    );
  bar(0, 2.07, -0.03, 0.03, black);
  // Script over the line: joined strokes and rising letters.
  bar(0.45, 1.95, 0.16, 0.22, black, 0.15);
  for (const u of [0.55, 0.8, 1.12, 1.4, 1.66, 1.88]) bar(u, u + 0.06, 0.22, 0.42 + (u % 0.3), black, 0.15);
  const sun = [-0.55, 6.66];
  star(out, 'trim', S, Array.from({ length: 16 }, (_, i) => {
    const a = (Math.PI * i) / 8,
      r = i % 2 ? 0.2 : 0.36;
    return [sun[0] + r * Math.cos(a), sun[1] + r * Math.sin(a)];
  }), 0.14, sunny);
  star(out, 'trim', S, Array.from({ length: 10 }, (_, i) => [sun[0] + 0.13 * Math.cos((Math.PI * i) / 5), sun[1] + 0.13 * Math.sin((Math.PI * i) / 5)]), 0.18, white);
  for (let i = 0; i < 4; i++) rect(out, 'trim', S, 0.1 + i * 0.15, 0.18 + i * 0.15, 5.5, 5.88, 0.14, white);
  for (const x of [-0.22, -0.06, 0.1, 0.26]) rect(out, 'iron', S, x, x + 0.05, 5.06, 5.24, 0.14, black);
  // Plate and the small arched lattice under it.
  rect(out, 'trim', S, -0.3, 0.3, 4.25, 4.6, 0.05, yellow);
  const w = arcPoints(0, 3.35, 0.6, 0, Math.PI, 10);
  star(out, 'trim', S, [[-0.72, 2.3], [0.72, 2.3], ...w.map(([x, y]) => [x * 1.2, 3.35 + (y - 3.35) * 1.2])], 0.05, edge);
  star(out, 'iron', S, [[-0.6, 2.42], [0.6, 2.42], ...w], 0.09, night);
  for (let i = -2; i <= 2; i++) rect(out, 'trim', S, i * 0.2 - 0.02, i * 0.2 + 0.02, 2.45, 3.35 + Math.sqrt(0.34 - (i * 0.2) ** 2), 0.13, white);
  for (let i = 0; i < 4; i++) rect(out, 'trim', S, -0.56, 0.56, 2.6 + i * 0.28, 2.64 + i * 0.28, 0.13, white);
}

/** Side bay with a door under a lattice window. */
function bay(out, s, tier) {
  const door = doorway([3, 5, 10][tier]),
    o = s > 0 ? door : mirror(door),
    F = side(1, 1.25),
    x0 = s > 0 ? BLOCK : -BAY,
    x1 = s > 0 ? BAY : -BLOCK;
  for (const S of [F, BACK]) {
    pierced(out, 'sand', S, x0, x1, BAYTOP, [o], cream);
    const m = (a, b, c, d, e, slot, color) => rect(out, slot, S, s * a, s * b, c, d, e, color);
    m(11.72, 13.4, 9.5, BAYTOP - 0.02, 0.08, 'wall', brickDark);
    if (tier === 0) {
      m(11.7, 13.4, 4.86, 7.6, 0.05, 'iron', night);
      continue;
    }
    m(11.6, 13.5, 4.76, 7.7, 0.05, 'trim', pale);
    m(11.72, 13.38, 4.88, 7.58, 0.09, 'iron', night);
    for (let i = 0; i < 7; i++) m(11.6 + i * 0.29, 11.76 + i * 0.29, 4, 4.42, 0.07, 'wall', brickDark);
    if (tier === 2) {
      for (let i = 1; i < 8; i++) m(11.72 + i * 0.21, 11.74 + i * 0.21, 9.5, BAYTOP - 0.02, 0.12, 'wall', tint(brickDark, 0.75));
      // Diagonal lattice, cut at the edges of the window.
      const [a, b, c, d] = [11.72, 13.38, 4.88, 7.58],
        w = 0.035;
      for (const q of [-1, 1])
        for (let k = -4; k <= 9; k++) {
          // Bars run along y = c + pitch * k + 1.5 * t for q = 1 and mirrored for q = -1.
          const pitch = 0.45,
            y = (t) => c + pitch * k + 1.5 * t,
            t0 = Math.max(0, (c - (c + pitch * k)) / 1.5),
            t1 = Math.min(b - a, (d - (c + pitch * k)) / 1.5);
          if (t1 - t0 < 0.1) continue;
          const X = (t) => (q > 0 ? a + t : b - t);
          face(out, 'trim', S, [[s * X(t0), y(t0) - w], [s * X(t1), y(t1) - w], [s * X(t1), y(t1) + w], [s * X(t0), y(t0) + w]], q > 0 ? 0.13 : 0.16, white);
        }
      const e = (r) => arcPoints(12.52, 2.32, r, Math.PI, 0, 10);
      const a1 = [[11.72, FOOT], ...e(0.8), [13.32, FOOT]],
        b1 = [[11.56, FOOT], ...e(0.96), [13.48, FOOT]];
      for (let i = 0; i + 1 < a1.length; i++) face(out, 'trim', S, [a1[i], a1[i + 1], b1[i + 1], b1[i]].map(([x, h]) => [s * x, h]), 0.05, pale);
    }
  }
  reveal(out, 'sand', o, -DEEP, 1.25, tint(cream, 0.88));
  toward(out, 'sand', [[x0, BAYTOP, -DEEP], [x1, BAYTOP, -DEEP], [x1, BAYTOP, 1.25], [x0, BAYTOP, 1.25]], [0, 1, 0], tint(cream, 0.9));
  toward(out, 'sand', [[s * BAY, FOOT, -DEEP], [s * BAY, FOOT, 1.25], [s * BAY, BAYTOP, 1.25], [s * BAY, BAYTOP, -DEEP]], [s, 0, 0], cream);
  if (tier > 0) abox(out, 'wall', [Math.min(s * 11.9, s * 13.4), BAYTOP - 0.1, -0.9], [Math.max(s * 11.9, s * 13.4), BAYTOP + 0.42, 0.1], brick);
}

/** Sloping end tower: a pale field with stone joints in a terracotta frame. */
function tower(out, s, tier) {
  const z0 = 0.5,
    z1 = 1.75,
    H = 11.8,
    slope = (18.7 - 16.84) / H,
    outer = (y) => 18.7 - slope * y;
  const shape = [[BAY, FOOT], [outer(FOOT), FOOT], [outer(H), H], [BAY, H]].map(([x, y]) => [s * x, y]);
  const F = side(1, z1),
    B = side(-1, -z0);
  face(out, 'wall', F, shape, 0, brick);
  face(out, 'wall', B, shape, 0, brick);
  toward(out, 'wall', [[s * outer(FOOT), FOOT, z0], [s * outer(FOOT), FOOT, z1], [s * outer(H), H, z1], [s * outer(H), H, z0]], [s, 0.1, 0], brick);
  toward(out, 'wall', [[s * BAY, FOOT, z0], [s * BAY, FOOT, z1], [s * BAY, H, z1], [s * BAY, H, z0]], [-s, 0, 0], brick);
  toward(out, 'wall', [[s * BAY, H, z0], [s * outer(H), H, z0], [s * outer(H), H, z1], [s * BAY, H, z1]], [0, 1, 0], brickDark);
  const field = (y) => 18.2 - ((18.2 - 16.5) * y) / 11.4;
  for (const S of [F, B]) {
    face(out, 'sand', S, [[14.24, FOOT], [field(FOOT), FOOT], [field(11.4), 11.4], [14.24, 11.4]].map(([x, y]) => [s * x, y]), 0.05, cream);
    if (tier === 0) continue;
    const step = tier === 2 ? 0.475 : 0.95;
    for (let y = step; y < 11.3; y += step)
      face(out, 'sand', S, [[14.24, y], [field(y), y], [field(y + 0.05), y + 0.05], [14.24, y + 0.05]].map(([x, h]) => [s * x, h]), 0.085, joint);
  }
}

/** Iron gate leaf between two plan points. */
function leaf(out, a, b, height) {
  const W = wallFace(a, b),
    L = W.length,
    bar = (u0, u1, y0, y1, d = 0.05) => fbox(out, 'iron', W, u0, u1, y0, y1, -d, d, black, { bottom: true });
  bar(0, 0.1, 0.08, height);
  bar(L - 0.1, L, 0.08, height);
  for (const y of [0.1, 0.95, 1.4, 2.35, height - 0.09]) if (y < height) bar(0.1, L - 0.1, y, y + 0.08, 0.035);
  const n = Math.max(3, Math.round(L / 0.42));
  for (let i = 1; i < n; i++) bar((L * i) / n - 0.02, (L * i) / n + 0.02, 0.18, height - 0.09, 0.018);
  if (L > 2)
    for (const d of [0.06, -0.06])
      for (const [u, v, p, q] of [
        [-0.35, 2.2, 0.35, 2.2],
        [-0.35, 2.2, -0.3, 1.6],
        [0.35, 2.2, 0.3, 1.6],
        [-0.3, 1.6, 0, 1.4],
        [0.3, 1.6, 0, 1.4],
      ]) {
        const l = Math.hypot(p - u, q - v),
          t = [((v - q) / l) * 0.035, ((p - u) / l) * 0.035];
        const c = [
          [u - t[0], v - t[1]],
          [p - t[0], q - t[1]],
          [p + t[0], q + t[1]],
          [u + t[0], v + t[1]],
        ].map(([x, y]) => W.P(L / 2 + x, y, d));
        const n1 = W.P(0, 0, d).map((k, i) => k - W.P(0, 0, 0)[i]);
        toward(out, 'trim', c, n1, yellow);
      }
}

function build(out, tier) {
  arches(out, tier);
  frieze(out, tier);
  book(out, tier);
  if (tier > 0) emblem(out, tier);
  else rect(out, 'trim', side(1, DEEP + 0.2), -0.95, 0.95, 5, 7.1, 0.05, yellow);
  for (const s of [-1, 1]) {
    bay(out, s, tier);
    tower(out, s, tier);
  }
  if (tier < 2) return;
  // The left carriageway is shut, the right one stands open, as in the photographs.
  const z = 0.9;
  leaf(out, [-9.2, z], [-6.2, z], 2.85);
  leaf(out, [-6.16, z], [-3.16, z], 2.85);
  leaf(out, [3.2, z], [5, z - 2.4], 2.85);
  leaf(out, [9.15, z - 2.95], [9.15, z], 2.85);
  for (const s of [-1, 1]) leaf(out, [s * 12.52 - 0.76, 0.4], [s * 12.52 + 0.76, 0.4], 2.2);
}
export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildMaster = outward((out) => build(out, 2), { maxTriangles: 24000 });
