/**
 * Fort Point, the brick fort of 1853-1861 at the narrowest point of the Golden Gate, San Francisco: three tiers of vaulted casemates and an
 * open gun terrace round a court, two bastions, iron galleries before the officers' quarters on the land side, and the little nine-sided
 * iron lighthouse of 1864 on a stair tower. It stands under the steel arch of the Golden Gate Bridge, which is another model.
 *
 * Frame (footprint.json): +Z is the land side with the only door (south-west), +X the east bastion toward the bay, -Z the strait.
 * Y = 0 is 5 m above sea level, the pavement round the fort. Heights are written as `A(metres above sea level)`, read from the public lidar
 * survey of 2023; the part under the bridge, which the survey cannot see, repeats the part beside it.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const range = (n) => Array.from({ length: n }, (_, i) => i);
const UP = [0, 1, 0];
const DOWN = [0, -1, 0];
const mix = (a, b, f) => a.map((v, i) => v + (b[i] - v) * f);
/** A planar convex polygon turned to look the way `dir` points. */
function face(out, slot, points, dir, color) {
  const [a, b, c] = points;
  const u = b.map((v, i) => v - a[i]),
    w = c.map((v, i) => v - a[i]);
  const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
  const p = n[0] * dir[0] + n[1] * dir[1] + n[2] * dir[2] < 0 ? points.slice().reverse() : points;
  if (p.length === 3) tri(out, slot, ...p, color);
  else if (p.length === 4) quad4(out, slot, ...p, color);
  else fan(out, slot, p, color);
}
/** An open-ended bar of `n` sides from a to b. */
function bar(out, slot, a, b, w, color, n = 4) {
  const v = b.map((x, i) => x - a[i]),
    l = Math.hypot(...v);
  if (l < 1e-6) return;
  const t = v.map((x) => x / l),
    r = Math.abs(t[1]) < 0.95 ? [t[2], 0, -t[0]] : [1, 0, 0],
    k = Math.hypot(...r),
    s = r.map((x) => x / k),
    q = [t[1] * s[2] - t[2] * s[1], t[2] * s[0] - t[0] * s[2], t[0] * s[1] - t[1] * s[0]];
  const h = w / 2 / Math.cos(Math.PI / n);
  const R = (c, i) => {
    const e = ((i + 0.5) / n) * 2 * Math.PI;
    return c.map((x, j) => x + (s[j] * Math.cos(e) + q[j] * Math.sin(e)) * h);
  };
  for (const i of range(n)) quad4(out, slot, R(a, i), R(a, i + 1), R(b, i + 1), R(b, i), color);
}
/** An upright prism over a ring, from y to Y. */
const mass = (out, slot, ring, y, Y, color, { roof = color, roofSlot = slot, top = true, bottom = false } = {}) => extrude(out, slot, ring, y, Y, color, { topSlot: roofSlot, topColor: roof, top, bottom });
/** An arched opening's outline on a wall, [u, y], from its left foot over the head to its right foot; `rise` 0 is flat. */
function head(u, half, low, spring, rise, n) {
  const p = [[u - half, low], [u - half, spring]];
  if (rise > 0) for (let i = 1; i < n; i++) { const a = Math.PI * (1 - i / n); p.push([u + half * Math.cos(a), spring + rise * Math.sin(a)]); }
  p.push([u + half, spring], [u + half, low]);
  return p;
}
const GLYPH = {
  A: '0026 2640 1232', B: '0006 0636 3645 4544 4433 3303 3342 4241 4130 3000', C: '4536 3616 1605 0501 0110 1030 3041', D: '0006 0626 2644 4442 4220 2000',
  E: '4000 0006 0646 0333', F: '0006 0646 0333', G: '4536 3616 1605 0501 0110 1030 3041 4143 4323', H: '0006 4046 0343', I: '2026', J: '4641 4130 3010 1001', K: '0006 0246 1340',
  L: '0600 0040', M: '0006 0623 2346 4640', N: '0006 0640 4046', O: '1030 3041 4145 4536 3616 1605 0501 0110', P: '0006 0636 3645 4544 4433 3303', Q: '1030 3041 4145 4536 3616 1605 0501 0110 2240',
  R: '0006 0636 3645 4544 4433 3303 2340', S: '4536 3616 1605 0504 0413 1333 3342 4241 4130 3010 1001', T: '2026 0646', U: '0601 0110 1030 3041 4146', V: '0620 2046', W: '0610 1023 2330 3046', X: '0046 0640', Y: '0623 2346 2320', Z: '0646 4600 0040',
  '1': '2026 2615', '8': '1030 3041 4142 4233 3313 1304 0405 0516 1636 3645 4544 4433 1302 0201 0110', '.': '2021', '-': '1333', "'": '2624',
};

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** The outline filled in: glass, or a door's darkness. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);

/** A bar standing out from a wall: its front and its two long sides. */
function rib(out, slot, F, u0, u1, y0, y1, d0, d1, color) {
  flat(out, slot, F, u0, u1, y0, y1, d1, color);
  quad4(out, slot, F.P(u0, y0, d0), F.P(u0, y0, d1), F.P(u0, y1, d1), F.P(u0, y1, d0), color);
  quad4(out, slot, F.P(u1, y0, d1), F.P(u1, y0, d0), F.P(u1, y1, d0), F.P(u1, y1, d1), color);
}

/** The band between two outlines of one arch, in a plane d out from the wall. */
function band(out, slot, F, inner, outer, d, color) {
  for (let i = 0; i + 1 < inner.length; i++)
    quad4(out, slot, F.P(...outer[i], d), F.P(...inner[i], d), F.P(...inner[i + 1], d), F.P(...outer[i + 1], d), color);
}

/** The faces joining two outlines of one arch at depths dA and dB. */
function reveal(out, slot, F, a, b, dA, dB, color) {
  for (let i = 0; i + 1 < a.length; i++)
    quad4(out, slot, F.P(...a[i], dA), F.P(...b[i], dB), F.P(...b[i + 1], dB), F.P(...a[i + 1], dA), color);
}

function ring(out, F, u, y, r, d, n, width, color = PALE, slot = 'trim') {
  const at = (i, rad) => {
    const a = (i / n) * 2 * Math.PI;
    return F.P(u + rad * Math.cos(a), y + rad * Math.sin(a), d);
  };
  for (let i = 0; i < n; i++)
    quad4(out, slot, at(i, r - width / 2), at(i, r + width / 2), at(i + 1, r + width / 2), at(i + 1, r - width / 2), color);
}

/** A mouldings run along a wall: a box standing out from it, open where it meets the wall. */
const course = (out, F, a, b, y, Y, d, color = PALE, slot = 'trim') => fbox(out, slot, F, a, b, y, Y, -0.05, d, color, { bottom: true });

/** An ellipsoid: heads, haunches, balls. */
function ball(out, slot, [x, y, z], [rx, ry, rz], n, m, color) {
  const layers = Array.from({ length: m }, (_, i) => {
    const t = -Math.PI / 2 + (Math.PI * i) / (m - 1);
    return [y + ry * Math.sin(t), Math.max(0, rx * Math.cos(t)), Math.max(0, rz * Math.cos(t))];
  });
  layers[0][1] = layers[0][2] = layers[m - 1][1] = layers[m - 1][2] = 0;
  lathe(out, slot, [x, z], layers, n, color, { capTop: false });
}

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.95 },
  stone: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.92 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.75 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.6 },
};
const BRICK = rgb('8f6654'),
  BRICK2 = rgb('825e4e'),
  DEEP = rgb('5f4238'),
  STONE = rgb('b5ad9c'),
  PALE = STONE,
  FLOOR = rgb('a8a295'),
  TERRACE = rgb('b4afa3'),
  SEAWALL = rgb('8d877b'),
  ROCK = rgb('5f5c56'),
  WHITE = rgb('d9d6cb'),
  BLACK = rgb('2b2d30'),
  HOLE = rgb('24211f'),
  GLASS = rgb('8fa2a6'),
  SASH = BLACK,
  WOOD = rgb('6f695f'),
  SHEET = rgb('9b9d98'),
  RED = rgb('9f3a3a'),
  BLUE = rgb('34426b');
const OVER = ['dark', 'iron', 'stone', 'brick'];
const A = (y) => y - 5;
const FOOT = A(0.5);

/** The outer walls from the south-west corner along the land front and round by the east bastion, the strait and the west bastion. */
const RING = [
  [-41.5, 13.2], [30.4, 13.2], [41.1, -5.4], [51.6, -5.4], [54.6, -8.5], [54.6, -16.2], [51.7, -19.4], [41.1, -19.4], [34.9, -30.8], [30.6, -32.9],
  [-10.6, -32.9], [-15.6, -42.5], [-20.1, -43.9], [-27, -40], [-27.9, -35.8], [-22.7, -26.2], [-43.5, 9.5],
];
/** For each wall: 'land' (tall windows), 'side' (two windows, then embrasures) or the number of embrasures in a row. */
const WALLS = ['land', 'side', 2, 0, 1, 0, 2, 2, 0, 7, 2, 0, 1, 0, 2, 7, 0];
/** The parapet of the land front and its neighbour stands a metre higher than the rest. */
const high = (i) => i === 0 || i === 1 || i === 16;
/** The court: along the strait, down the east side, back along the galleries, up the west side and across to the lighthouse tower. */
const COURT = [[-0.4, -23.7], [28, -23.7], [28, 3], [-24.2, 3], [-26.3, -1.4], [-19.6, -13.1]];
const TIERS = [A(5.2), A(9.3), A(13.4)];
const TOP = A(18.6);

const edges = (ring) => ring.map((a, i) => { const b = ring[(i + 1) % ring.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]), d = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return { a, b, l, d, n: [-d[1], d[0]], F: facade(a, d) }; });
/** The corner i of the ring moved d outward. */
const corner = (E, i, d) => { const N = E.length, p = E[(i + N - 1) % N].n, q = E[i % N].n, v = E[i % N].a, k = d / (1 + p[0] * q[0] + p[1] * q[1]); return [v[0] + (p[0] + q[0]) * k, v[1] + (p[1] + q[1]) * k]; };
/** Runs a profile of [how far out, height] round the ring with mitred corners; the profile may differ from wall to wall. */
function sweep(out, slot, E, profile, color, only = () => true) {
  E.forEach((e, i) => {
    if (!only(i)) return;
    const P = profile(i);
    for (let k = 0; k + 1 < P.length; k++) {
      const [d, y] = P[k], [D, Y] = P[k + 1], p = corner(E, i, d), q = corner(E, i + 1, d), r = corner(E, i + 1, D), s = corner(E, i, D);
      face(out, slot, [[p[0], y, p[1]], [q[0], y, q[1]], [r[0], Y, r[1]], [s[0], Y, s[1]]], [e.n[0] * (Y - y), d - D, e.n[1] * (Y - y)], color);
    }
  });
}
/** A level floor over an outline with a hole in it, cut into triangles from its corners. */
function floor(out, slot, outer, hole, y, color) {
  const area = (r) => r.reduce((s, p, i) => { const q = r[(i + 1) % r.length]; return s + p[0] * q[1] - q[0] * p[1]; }, 0);
  const cw = (r, up) => (area(r) > 0 === up ? r.slice() : r.slice().reverse());
  const o = cw(outer, true), h = cw(hole, false);
  let best = [Infinity];
  o.forEach((p, i) => h.forEach((q, j) => { const d = Math.hypot(p[0] - q[0], p[1] - q[1]); if (d < best[0]) best = [d, i, j]; }));
  const [, i, j] = best, P = [...o.slice(0, i + 1), ...h.slice(j), ...h.slice(0, j + 1), ...o.slice(i)];
  const side = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  for (let guard = 0; P.length > 3 && guard < 500; guard++)
    for (let k = 0; k < P.length; k++) {
      const a = P[(k + P.length - 1) % P.length], b = P[k], c = P[(k + 1) % P.length];
      if (side(a, b, c) <= 1e-6) continue;
      if (P.some((p) => p !== a && p !== b && p !== c && side(a, b, p) > 1e-7 && side(b, c, p) > 1e-7 && side(c, a, p) > 1e-7)) continue;
      face(out, slot, [a, b, c].map((p) => [p[0], y, p[1]]), UP, color);
      P.splice(k, 1);
      break;
    }
  if (P.length === 3 && side(...P) > 1e-6) face(out, slot, P.map((p) => [p[0], y, p[1]]), UP, color);
}
const rod = (out, a, b, w, color, slot = 'iron') => bar(out, slot, a, b, w, color, 4);
const eight = ([x, z], r) => range(8).map((i) => [x + r * Math.cos(((i + 0.5) * Math.PI) / 4), z + r * Math.sin(((i + 0.5) * Math.PI) / 4)]);

/** The stones of a corner, long and short in turn. */
function corners(out, F, u, dir, y, Y, detail) {
  const n = Math.round((Y - y) / 0.72), h = (Y - y) / n;
  for (const i of range(n)) { const w = i % 2 ? 0.55 : 0.95, [a, b] = dir > 0 ? [u, u + w] : [u - w, u]; (detail > 2 ? rib(out, 'stone', F, a, b, y + h * i + 0.04, y + h * (i + 1) - 0.04, 0, 0.07, STONE) : flat(out, 'stone', F, a, b, y + h * i + 0.05, y + h * (i + 1) - 0.05, 0.07, STONE)); }
}

/** The outer walls: brick on a stone foot, a string course under the parapet, stone corners, embrasures and the windows of the land side. */
function walls(out, detail) {
  const near = detail > 1, E = edges(RING);
  sweep(out, 'brick', E, () => [[0, FOOT], [0, A(18.1)]], BRICK);
  if (detail) sweep(out, 'stone', E, () => (near ? [[0, A(18.05)], [0.28, A(18.1)], [0.28, A(18.42)], [0, A(18.5)]] : [[0, A(18.05)], [0.28, A(18.25)], [0, A(18.5)]]), STONE);
  const t = (i) => (high(i) ? 3.4 : 2.6), Y = (i) => (high(i) ? A(21) : A(20.15));
  sweep(out, 'brick', E, (i) => [[0, A(detail ? 18.45 : 18.1)], [0, Y(i) - (near ? 0.35 : 0)]], BRICK);
  if (near) sweep(out, 'stone', E, (i) => [[0, Y(i) - 0.38], [0.12, Y(i) - 0.35], [0.12, Y(i)], [-0.8, Y(i) + 0.1]], STONE);
  sweep(out, 'brick', E, (i) => [[near ? -0.8 : 0, Y(i) + (near ? 0.1 : 0)], [-t(i), Y(i) + 0.45]], BRICK2);
  sweep(out, 'brick', E, (i) => [[-t(i), Y(i) + 0.45], [-t(i), TOP - 0.05]], BRICK);
  // Where the high parapet meets the low one it ends in a wall.
  for (const [i, n] of [[2, E[1].d], [16, E[16].d.map((v) => -v)]]) {
    const p = corner(E, i, 0), q = corner(E, i, -3.4);
    face(out, 'brick', [[p[0], A(18.5), p[1]], [q[0], A(18.5), q[1]], [q[0], A(21.45), q[1]], [p[0], A(21), p[1]]], [n[0], 0, n[1]], BRICK);
  }
  E.forEach(({ F, l }, i) => {
    const kind = WALLS[i];
    if (near && l > 7) for (const [u, s] of [[0, 1], [l, -1]]) corners(out, F, u, s, A(3.4), A(18.05), detail);
    if (near && l > 7) for (const [u, s] of [[0, 1], [l, -1]]) corners(out, F, u, s, A(18.5), high(i) ? A(20.6) : A(19.75), detail);
    const slit = (u, y, Y, h) => {
      flat(out, 'dark', F, u - h, u + h, y, Y, 0.04, HOLE);
      if (near) fbox(out, 'stone', F, u - h - 0.18, u + h + 0.18, y - 0.22, y, -0.02, 0.12, STONE, { bottom: true });
      if (detail > 2) flat(out, 'brick', F, u - h - 0.12, u + h + 0.12, Y, Y + 0.3, 0.05, BRICK2);
    };
    if (kind === 'land') {
      // Two rows of tall barred windows and a row of musket slits, the door among them.
      for (const k of range(21)) {
        const u = 45.5 + (k - 12.5) * 3.3, w = detail ? 0.36 : 0.5;
        slit(u, A(13.6), A(15.9), w);
        slit(u, A(9.6), A(12.1), w);
        if (near && Math.abs(u - 45.5) > 3) slit(u, A(6.7), A(7.6), 0.14);
      }
    } else if (kind === 'side') {
      for (const u of [2.6, 5.4]) { slit(u, A(10), A(12.6), 0.24); if (near) slit(u, A(6.7), A(7.6), 0.14); }
      for (const u of [10.2, 14.2, 18.6]) for (const y of [6.3, 10.6, 14.9]) embrasure(out, detail, F, u, A(y));
    } else for (const k of range(kind)) for (const y of [6.3, 10.6, 14.9]) embrasure(out, detail, F, kind === 7 ? l / 2 + (k - 3) * 5.7 : (l * (k + 0.5)) / kind, A(y));
  });
  if (detail) door(out, detail, facade([4, 13.2], [1, 0]));
}
/** A gun embrasure: an iron-shuttered opening in a frame of stone blocks. */
function embrasure(out, detail, F, u, y) {
  if (!detail) return;
  if (detail > 1) for (const [a, b, p, q] of [[-0.85, 0.85, 0.5, 0.82], [-0.85, 0.85, -0.82, -0.5], [-0.85, -0.52, -0.5, 0.5], [0.52, 0.85, -0.5, 0.5]]) flat(out, 'stone', F, u + a, u + b, y + p, y + q, 0.06, STONE);
  flat(out, 'dark', F, u - 0.52, u + 0.52, y - 0.5, y + 0.5, 0.04, HOLE);
}
/** The door in its brick surround with a stone cornice, and the low walls of the ramp. */
function door(out, detail, F) {
  const near = detail > 1, y = A(5.2), o = head(0, 1.45, y, A(7.7), 0.5, near ? 8 : 4);
  pane(out, 'dark', F, o, near ? -0.02 + 0.06 : 0.05, HOLE);
  if (!near) return;
  for (const s of [-1, 1]) {
    fbox(out, 'brick', F, s * 2.05 - 0.36, s * 2.05 + 0.36, y - 0.5, A(8.4), 0, 0.42, BRICK2);
    fbox(out, 'stone', F, s * 2.05 - 0.5, s * 2.05 + 0.5, y - 0.5, y + 0.35, 0, 0.55, STONE);
    fbox(out, 'stone', F, s * 2.05 - 0.48, s * 2.05 + 0.48, A(8.3), A(8.55), 0, 0.54, STONE, { bottom: true });
    fbox(out, 'stone', F, s * 3.3 - 0.2, s * 3.3 + 0.2, y - 0.8, y + 0.55, 0.3, 4.6, STONE);
  }
  band(out, 'stone', F, o, head(0, 1.72, y, A(7.7), 0.78, 8), 0.12, STONE);
  fbox(out, 'stone', F, -2.55, 2.55, A(8.55), A(8.95), 0, 0.46, STONE, { bottom: true });
  fbox(out, 'stone', F, -2.95, 2.95, A(8.95), A(9.3), 0, 0.8, STONE, { bottom: true });
  fbox(out, 'stone', F, -3.1, 3.1, y - 0.9, y - 0.02, 0, 4.4, FLOOR);
  if (detail > 2) for (const [u, w] of [[0, 0.06], [-0.72, 0.04], [0.72, 0.04]]) flat(out, 'iron', F, u - w, u + w, y, A(8), 0.07, WOOD);
}

/** The gun terrace on top with its round gun platforms, and the raised step behind the high parapet. */
function terrace(out, detail) {
  const E = edges(RING), inner = RING.map((_, i) => corner(E, i, -2.6)), near = detail > 1;
  floor(out, 'stone', inner, COURT, TOP, TERRACE);
  abox(out, 'stone', [-33, TOP - 0.1, 5.2], [31.4, A(19.8), 10.2], FLOOR);
  if (!detail) return;
  const n = near ? 14 : 8, pad = (x, z, y = TOP) => lathe(out, 'stone', [x, z], [[y - 0.05, 2.05, 2.05], [y + 0.55, 2.05, 2.05], ...(near ? [[y + 0.56, 1.3, 1.3], [y + 0.72, 1.25, 1.25]] : [])], n, FLOOR);
  for (const k of range(7)) pad(-5.7 + k * 5.7, -28);
  for (const [x, z] of [[34.6, -21.8], [37.6, -16.7], [44, -12.4], [50.6, -11.6], [37.6, -4.6], [-18.9, -37.4], [-19.4, -29.4]]) pad(x, z);
  for (const k of range(6)) pad(-22.8 - 3.2 * k, -21.4 + 5.1 * k);
  if (near) for (const k of range(11)) pad(-28 + k * 5.7, 7.6, A(19.75));
  // Chimneys of the quarters.
  if (near) for (const k of range(9)) { const x = -34 + k * 7.6; abox(out, 'brick', [x - 0.9, A(21), 10.2], [x + 0.9, A(21.9), 11], BRICK2); if (detail > 2) for (const e of [-0.55, 0, 0.55]) lathe(out, 'brick', [x + e, 10.6], [[A(21.9), 0.17, 0.17], [A(22.6), 0.14, 0.14]], 6, rgb('a5694a')); }
  // The iron fence along the edge of the court.
  if (near) for (const { a, b, l } of edges(COURT)) {
    const at = (t, y) => [a[0] + (b[0] - a[0]) * t, y, a[1] + (b[1] - a[1]) * t], m = Math.max(2, Math.round(l / (detail > 2 ? 2 : 4)));
    for (const y of detail > 2 ? [0.55, 1, 1.45] : [1.45]) rod(out, at(0, A(18.75) + y - 0.35), at(1, A(18.75) + y - 0.35), 0.06, BLACK);
    for (const k of range(m)) rod(out, at(k / m, A(18.7)), at(k / m, A(19.85)), 0.07, BLACK);
  }
}

/** One tier of an arcade: the wall with its openings, their vaults and the dark casemates behind them. */
function tier(out, detail, F, l, y, Y, openings, slot, color) {
  let at = 0;
  const n = [2, 4, 6, 10][detail], deep = detail > 2 ? 3.2 : 1.4;
  for (const { u, half, spring, rise } of openings) {
    flat(out, slot, F, at, u - half, y, Y, 0, color);
    const p = head(u, half, y, y + spring, rise, n);
    for (let i = 0; i + 1 < p.length; i++) if (p[i + 1][0] - p[i][0] > 1e-6) quad4(out, slot, F.P(...p[i], 0), F.P(...p[i + 1], 0), F.P(p[i + 1][0], Y, 0), F.P(p[i][0], Y, 0), color);
    if (detail > 1) {
      reveal(out, slot, F, p, p, 0, -deep, slot === 'stone' ? STONE : BRICK2);
      pane(out, 'dark', F, p, -deep, HOLE);
      face(out, 'stone', [F.P(u - half, y, 0), F.P(u + half, y, 0), F.P(u + half, y, -deep), F.P(u - half, y, -deep)], UP, FLOOR);
      if (detail > 2 && half > 1) { flat(out, 'brick', F, u - half + 0.5, u + half - 0.5, y, y + 1.2, -deep + 0.05, DEEP); if (y > A(9)) { for (const h of [0.35, 0.72, 1.08]) rod(out, F.P(u - half, y + h, -0.25), F.P(u + half, y + h, -0.25), 0.05, BLACK); for (const k of range(5)) rod(out, F.P(u - half + (half * 2 * (k + 0.5)) / 5, y, -0.25), F.P(u - half + (half * 2 * (k + 0.5)) / 5, y + 1.08, -0.25), 0.05, BLACK); } }
    } else pane(out, 'dark', F, p, -0.02, HOLE);
    at = u + half;
  }
  flat(out, slot, F, at, l, y, Y, 0, color);
}

/** The court: arcades on three sides, the two stair towers, and the galleries before the quarters. */
function court(out, detail) {
  const near = detail > 1, E = edges(COURT);
  face(out, 'stone', [[-24.4, A(5.2), 5], [28.2, A(5.2), 5], [28.2, A(5.2), -23.9], [-0.4, A(5.2), -23.9], [-19.8, A(5.2), -13.2], [-26.4, A(5.2), -1.4]], UP, FLOOR);
  const wide = (u) => ({ u, half: 2.15, big: true }), slim = (u) => ({ u, half: 0.72 });
  const SIDES = [[0, range(5).map((k) => wide(2.8 + k * 5.7))], [1, [wide(3.2), slim(7.2), slim(15.4), wide(19.4)]], [4, [wide(4.2), wide(9.9)]], [5, [wide(3.1), slim(6.6), slim(14.3), wide(18.4)]]];
  for (const [i, holes] of SIDES) {
    const { F, l } = E[i], L = i === 1 ? 26.7 : l;
    if (!detail) { flat(out, 'brick', F, 0, L, A(5.2), TOP, 0, BRICK); for (const h of holes) if (h.big) flat(out, 'dark', F, h.u - 1.9, h.u + 1.9, A(5.4), A(17), 0.05, mix(HOLE, BRICK, 0.4)); continue; }
    TIERS.forEach((y, k) => {
      const Y = k < 2 ? TIERS[k + 1] : TOP, o = holes.map((h) => ({ ...h, spring: h.big ? [1.9, 1.95, 1.9][k] : [1.8, 1.9, 2.1][k], rise: h.big ? [0.85, 0.95, 2.05][k] : 0.6 }));
      tier(out, detail, F, L, y, Y, o, k ? 'brick' : 'stone', k ? BRICK : STONE);
      if (detail) course(out, F, 0, L, Y - (k < 2 ? 0.3 : 0.35), Y + (k < 2 ? 0 : 0.15), k < 2 ? 0.14 : 0.3, STONE, 'stone');
    });
  }
  // The stair towers: eight sides, stone below, brick above, a stone cap.
  for (const c of [[28.3, -12.4], [-10.3, -18.4]]) {
    const r = 2.7;
    mass(out, 'stone', eight(c, r), A(5), A(9.1), STONE, { top: false });
    mass(out, 'brick', eight(c, r - 0.05), A(9.1), A(18.4), BRICK, { top: false });
    if (detail) for (const [y, Y, e] of [[A(9), A(9.32), 0.12], [A(13.1), A(13.42), 0.12]]) lathe(out, 'stone', c, [[y, r, r], [y + 0.08, r + e, r + e], [Y, r + e, r + e], [Y + 0.05, r - 0.05, r - 0.05]], 8, STONE, { rotation: Math.PI / 8 });
    lathe(out, 'stone', c, [[A(18.35), r - 0.05, r - 0.05], [A(18.45), r + 0.35, r + 0.35], [A(18.95), r + 0.35, r + 0.35]], 8, STONE, { rotation: Math.PI / 8 });
    if (near && c[0] > 0) face(out, 'dark', [[c[0] - 2.55, A(5.2), c[1] - 0.45], [c[0] - 2.55, A(5.2), c[1] + 0.45], [c[0] - 2.55, A(7.3), c[1] + 0.45], [c[0] - 2.55, A(7.3), c[1] - 0.45]], [-1, 0, 0], HOLE);
  }
  galleries(out, detail);
}
/** Three storeys of iron galleries before the brick front of the quarters. */
function galleries(out, detail) {
  const near = detail > 1, x0 = -24.2, x1 = 28, F = facade([x1, 4.7], [-1, 0]), L = x1 - x0, front = 3.4; // the front of the gallery is z = 1.3
  flat(out, 'brick', F, -0.4, L + 1, A(5.2), A(18.4), 0, BRICK);
  // The sheet roof sloping to the court.
  face(out, 'iron', [[x0 - 1, A(18.62), 3.2], [x1 + 0.2, A(18.62), 3.2], [x1 + 0.2, A(17.5), 0.9], [x0 - 1.2, A(17.5), 0.9]], [0, 1, -0.4], SHEET);
  face(out, 'iron', [[x0 - 1, A(18.5), 4.7], [x1 + 0.2, A(18.5), 4.7], [x1 + 0.2, A(17.35), 0.9], [x0 - 1.2, A(17.35), 0.9]], [0, -1, 0.3], WHITE);
  fbox(out, 'iron', F, -0.2, L + 1.2, A(17.25), A(17.52), 3.7, 3.9, WHITE, { bottom: true });
  for (const y of [A(9.3), A(13.4)]) fbox(out, 'iron', F, -0.2, L + 1.1, y - 0.32, y, 0, front + 0.05, WHITE, { bottom: true });
  const n = [0, 9, 17, 17][detail];
  for (const k of range(n + (n ? 1 : 0))) {
    const u = 0.3 + ((L + 0.2) * k) / n, p = F.P(u, 0, front - 0.12);
    if (detail < 3) rod(out, [p[0], A(5.2), p[2]], [p[0], A(17.3), p[2]], detail > 1 ? 0.2 : 0.3, WHITE);
    else for (const [y, Y] of [[A(5.2), A(9)], [A(9.3), A(13.1)], [A(13.4), A(17.3)]]) lathe(out, 'iron', [p[0], p[2]], [[y, 0.17, 0.17], [y + 0.25, 0.17, 0.17], [y + 0.3, 0.1, 0.1], [Y - 0.45, 0.09, 0.09], [Y - 0.35, 0.17, 0.17], [Y, 0.3, 0.2]], 8, WHITE, { capTop: false });
  }
  if (near) for (const y of [A(9.3), A(13.4)]) {
    for (const h of detail > 2 ? [0.12, 0.55, 1] : [1]) rod(out, F.P(0, y + h, front - 0.12), F.P(L + 0.5, y + h, front - 0.12), h === 1 ? 0.08 : 0.05, BLACK);
    if (detail > 2) for (const k of range(68)) rod(out, F.P(0.4 + (k * (L - 0.2)) / 67, y, front - 0.12), F.P(0.4 + (k * (L - 0.2)) / 67, y + 1, front - 0.12), 0.045, BLACK);
  }
  // Doors and windows of the quarters, in turn.
  if (detail) for (const y of TIERS) for (const k of range(near ? 17 : 8)) {
    const N = near ? 17 : 8, u = ((k + 0.5) * L) / N, dr = k % 3 === 1;
    flat(out, 'dark', F, u - 0.55, u + 0.55, dr ? y : y + 0.8, y + 2.7, 0.04, HOLE);
    if (detail > 2) { fbox(out, 'stone', F, u - 0.75, u + 0.75, y + 2.7, y + 3, 0, 0.08, STONE, { bottom: true }); if (!dr) fbox(out, 'stone', F, u - 0.7, u + 0.7, y + 0.62, y + 0.8, 0, 0.1, STONE, { bottom: true }); flat(out, 'iron', F, u - 0.03, u + 0.03, dr ? y : y + 0.8, y + 2.7, 0.07, WHITE); }
  }
}

/** The lighthouse of 1864: nine iron legs round a winding stair, a tapering white body, the dark gallery and the lantern. */
function lighthouse(out, detail) {
  const c = [-10.3, -18.4], near = detail > 1, n = near ? 9 : 6, y = A(18.95), at = (r, i, Y) => { const a = (i / n) * 2 * Math.PI; return [c[0] + r * Math.cos(a), Y, c[1] + r * Math.sin(a)]; };
  if (detail) for (const i of range(n)) {
    rod(out, at(1.7, i, y), at(1.38, i, y + 3.25), 0.12, WHITE);
    if (near) { rod(out, at(1.7, i, y + 0.05), at(1.54, i + 1, y + 1.6), 0.06, WHITE); rod(out, at(1.54, i, y + 1.6), at(1.54, i + 1, y + 1.6), 0.07, WHITE); rod(out, at(1.54, i + 1, y + 1.6), at(1.38, i, y + 3.2), 0.06, WHITE); }
  } else lathe(out, 'iron', c, [[y, 0.9, 0.9], [y + 3.25, 0.9, 0.9]], 5, WHITE);
  if (near) rod(out, [c[0], y, c[1]], [c[0], y + 3.3, c[1]], 0.22, BLACK);
  if (detail > 2) for (const k of range(14)) { const a = k * 0.62, Y = y + 0.2 + k * 0.23, p = (r, b) => [c[0] + r * Math.cos(b), Y, c[1] + r * Math.sin(b)]; for (const s of [UP, DOWN]) face(out, 'iron', [[c[0], Y, c[1]], p(0.75, a), p(0.75, a + 0.55)], s, BLACK); }
  lathe(out, 'iron', c, [[y + 3.25, 0, 0], [y + 3.26, 1.42, 1.42], [y + 5.75, 0.98, 0.98]], n, WHITE);
  lathe(out, 'iron', c, [[y + 5.7, 0.98, 0.98], [y + 5.75, 1.8, 1.8], [y + 5.92, 1.8, 1.8], [y + 5.93, 0.98, 0.98], [y + 6.8, 0.98, 0.98]], near ? 9 : 6, BLACK);
  lathe(out, 'dark', c, [[y + 6.8, 0.86, 0.86], [y + 7.6, 0.86, 0.86]], near ? 9 : 6, GLASS);
  lathe(out, 'iron', c, [[y + 7.58, 0.86, 0.86], [y + 7.62, 1, 1], [y + 8.05, 0.25, 0.25], [y + 8.1, 0.2, 0.2], [y + 8.35, 0.18, 0.18], [y + 8.45, 0, 0]], near ? 9 : 6, BLACK);
  if (!near) return;
  for (const i of range(9)) {
    rod(out, at(1.74, i, y + 5.9), at(1.8, i, y + 6.85), 0.06, BLACK);
    for (const h of detail > 2 ? [6.4, 6.85] : [6.85]) rod(out, at(1.78, i, y + h), at(1.78, i + 1, y + h), 0.05, BLACK);
    rod(out, at(0.88, i, y + 6.8), at(0.88, i, y + 7.6), 0.07, BLACK);
    if (detail > 2) rod(out, at(1.1, i, y + 5), at(1.7, i, y + 5.75), 0.05, BLACK);
  }
}

/** The wooden head of the eastern stair, the flagpole, and the guns in the court. */
function tops(out, detail) {
  const c = [28.3, -12.4], near = detail > 1;
  lathe(out, 'iron', c, [[A(18.9), 1.75, 1.75], [A(21.7), 1.7, 1.7]], 8, WOOD, { rotation: Math.PI / 8 });
  lathe(out, 'iron', c, [[A(21.6), 1.75, 1.75], [A(21.7), 2.05, 2.05], [A(22.3), 0, 0]], 8, SHEET, { rotation: Math.PI / 8 });
  if (near) for (const i of range(4)) { const a = (i * Math.PI) / 2; for (const s of [1, -1]) face(out, 'dark', [[-0.45, 20.2], [0.45, 20.2], [0.45, 21.2], [-0.45, 21.2]].map(([u, y]) => [c[0] + 1.66 * Math.cos(a) - u * Math.sin(a) * s, A(y), c[1] + 1.66 * Math.sin(a) + u * Math.cos(a) * s]), [Math.cos(a), 0, Math.sin(a)], HOLE);}
  if (detail) {
    const p = [28.9, -22.3], y = A(34.4);
    lathe(out, 'iron', p, [[TOP, 0.13, 0.13], [y, 0.07, 0.07]], near ? 6 : 4, WHITE);
    const w = (u, v) => [p[0] + 0.1 + u, y - 0.25 - v, p[1] + 0.12 * Math.sin(u * 2.2)];
    for (const s of [1, -1]) {
      const m = near ? 7 : 1;
      for (const k of range(m)) for (const j of range(near ? 2 : 1)) { const q = near ? 1.5 : 3; face(out, 'iron', [w(j * q, (k * 1.7) / m), w((j + 1) * q, (k * 1.7) / m), w((j + 1) * q, ((k + 1) * 1.7) / m), w(j * q, ((k + 1) * 1.7) / m)], [0, 0, s], k % 2 ? WHITE : RED); }
      if (near) face(out, 'iron', [w(0, 0), w(1.2, 0), w(1.2, 0.95), w(0, 0.95)].map((v) => [v[0], v[1], v[2] + s * 0.04]), [0, 0, s], BLUE);
    }
  }
  if (near) for (const [x, z] of [[-6, -6.5], [12, -9]]) {
    const y = A(5.2);
    abox(out, 'iron', [x - 1.6, y, z - 0.55], [x + 1.5, y + 0.55, z + 0.55], BLACK);
    for (const s of [-1, 1]) abox(out, 'iron', [x - 0.7, y + 0.5, z + s * 0.42 - 0.12], [x + 0.6, y + 1.35, z + s * 0.42 + 0.12], BLACK);
    bar(out, 'iron', [x - 1.2, y + 1.25, z], [x + 0.6, y + 1.42, z], 0.72, BLACK, 8);
    bar(out, 'iron', [x + 0.6, y + 1.42, z], [x + 2.4, y + 1.58, z], 0.46, BLACK, 8);
    for (const s of [[x - 1.2, y + 1.25, z, -1], [x + 2.4, y + 1.58, z, 1]]) lathe(out, 'iron', [s[0], s[2]], [[s[1] - 0.3, 0.02, 0.2], [s[1], 0.05, 0.3], [s[1] + 0.3, 0.02, 0.2]], 6, BLACK);
  }
}

/** The paved shelf between the fort and the stone seawall, with boulders at its foot. */
function shelf(out, detail) {
  const y = A(5.2), foot = A(-3), Q = [[14, -31], [17.5, -62], [32, -52], [41, -43.6], [47, -34.6], [57.4, -18.6], [63, -13.8], [64.9, -8], [64.8, 0], [62.6, 5], [51, 5], [40, -6], [50, -14], [38, -21], [31, -31]];
  const E = Q.slice(1, 9).map((p, i) => [p, Q[i + 2]]);
  floor(out, 'stone', Q, [[33, -36], [34, -36], [34, -37]], y, FLOOR);
  for (const [a, b] of E) {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / l, 0, -(b[0] - a[0]) / l];
    face(out, 'stone', [[a[0], foot, a[1]], [b[0], foot, b[1]], [b[0], y, b[1]], [a[0], y, a[1]]], n, SEAWALL);
    if (detail > 1) { for (const s of [1, -1]) face(out, 'stone', [[a[0] - n[0] * 0.3 * (1 - s), y + 0.35, a[1] - n[2] * 0.3 * (1 - s)], [b[0] - n[0] * 0.3 * (1 - s), y + 0.35, b[1] - n[2] * 0.3 * (1 - s)], [b[0] - n[0] * 0.3 * (1 - s), y - 0.1, b[1] - n[2] * 0.3 * (1 - s)], [a[0] - n[0] * 0.3 * (1 - s), y - 0.1, a[1] - n[2] * 0.3 * (1 - s)]], [n[0] * s, 0, n[2] * s], SEAWALL); face(out, 'stone', [[a[0], y + 0.35, a[1]], [b[0], y + 0.35, b[1]], [b[0] - n[0] * 0.6, y + 0.35, b[1] - n[2] * 0.6], [a[0] - n[0] * 0.6, y + 0.35, a[1] - n[2] * 0.6]], UP, STONE); }
  }
  for (const [a, b, n] of [[Q[0], Q[1], [-1, 0, 0]], [Q[10], Q[11], [-1, 0, 1]]]) face(out, 'stone', [[a[0], y - 1.5, a[1]], [b[0], y - 1.5, b[1]], [b[0], y, b[1]], [a[0], y, a[1]]], n, SEAWALL);
  // Toward the car park the shelf ends in a bank.
  face(out, 'stone', [[51, y, 5], [62.6, y, 5], [58, A(0), 16], [47, A(3.6), 13]], [0, 1, 1], SEAWALL);
  if (detail > 1) E.forEach(([a, b], j) => {
    const l = Math.hypot(b[0] - a[0], b[1] - a[1]), n = [(b[1] - a[1]) / l, -(b[0] - a[0]) / l], m = Math.round(l / (detail > 2 ? 2.4 : 4.6));
    for (const k of range(m)) { const t = (k + 0.5) / m, w = 1.3 + 0.7 * Math.abs(Math.sin(k * 7.3 + j * 2.1)), o = 1.3 + 1.1 * Math.abs(Math.sin(k * 3.7 + j)); ball(out, 'stone', [a[0] + (b[0] - a[0]) * t + n[0] * o, A(0.2) + 0.7 * Math.sin(k * 2.9), a[1] + (b[1] - a[1]) * t + n[1] * o], [w, 1.2, w * 0.8], 5, 3, ROCK); }
  });
}

function build(out, detail) {
  walls(out, detail);
  terrace(out, detail);
  court(out, detail);
  lighthouse(out, detail);
  tops(out, detail);
  shelf(out, detail);
}
const skyline = (out) => build(out, 0);

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: OVER });
const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);

