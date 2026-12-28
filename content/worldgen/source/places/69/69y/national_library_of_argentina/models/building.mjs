/**
 * The Mariano Moreno National Library of Argentina in Buenos Aires (Clorindo Testa, Francisco Bullrich and Alicia Cazzaniga, designed
 * 1961, built 1971-1992): the reading rooms in a concrete slab 71 m long, held 17 m up in the air by four legs so that the park goes on
 * underneath, with the auditorium, a glazed balcony and yellow pipes hanging between the legs and concrete tanks on the roof.
 *
 * Frame (footprint.json, heading 43.9 degrees): +Z looks across Calle Agüero (south-east), +X is the end with the auditorium, towards
 * Avenida del Libertador (north-east); the origin is the middle of the slab; Y = 0 is the paved terrace. Levels: 0 skyline … 3 closeup.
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
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.95 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.8 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.9 },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.95 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};
const OVER = ['glass'];
const GREY = rgb('b2a897'), PALE = rgb('c4bbab'), DIM = rgb('8f8678'), STAIN = rgb('a0968a'), GLASS = rgb('31485a'), NIGHT = rgb('262b30'), BLIND = rgb('a9bccb'), SASH = rgb('dcdcd6'), YELLOW = rgb('d6a63c'), SAND = rgb('cdb67f'), RED = rgb('8c5d51'),
  DECK = rgb('9b968c'), PAVE = rgb('b1aca1'), TILE = rgb('85827c'), BLUE = rgb('3b8dbd'), RAIL = rgb('5b8fb0'), LEAF = rgb('5d7a48');

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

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

function ring(out, F, u, y, r, d, n, width, color = PALE, slot = 'trim') {
  const at = (i, rad) => {
    const a = (i / n) * 2 * Math.PI;
    return F.P(u + rad * Math.cos(a), y + rad * Math.sin(a), d);
  };
  for (let i = 0; i < n; i++)
    quad4(out, slot, at(i, r - width / 2), at(i, r + width / 2), at(i + 1, r + width / 2), at(i + 1, r - width / 2), color);
}

const range = (n) => Array.from({ length: n }, (_, i) => i);

/** The four faces of a block 2X by 2Z round the origin, looking out. */
const faces = (X, Z) => [wallFace([-X, Z], [X, Z]), wallFace([X, Z], [X, -Z]), wallFace([X, -Z], [-X, -Z]), wallFace([-X, -Z], [-X, Z])];
/** The same block with its corners cut off. */
const cut = (X, Z, c) => [[-X + c, Z], [X - c, Z], [X, Z - c], [X, -Z + c], [X - c, -Z], [-X + c, -Z], [-X, -Z + c], [-X, Z - c]];
const box = (out, slot, x0, x1, y0, y1, z0, z1, color, bottom = true) => abox(out, slot, [x0, y0, z0], [x1, y1, z1], color, { bottom });

/** A pipe from a to b ([x, y, z]), level or upright, closed at its ends. */
function pipe(out, slot, a, b, r, n, color, half = 0) {
  const d = b.map((v, i) => v - a[i]),
    l = Math.hypot(...d),
    up = Math.abs(d[1]) / l > 0.5,
    u = up ? [1, 0, 0] : [0, 1, 0],
    w = up ? [0, 0, d[1] > 0 ? -1 : 1] : [-d[2] / l, 0, d[0] / l];
  const at = (p, i) => { const t = ((i + half) / n) * 2 * Math.PI; return p.map((v, k) => v + r * (u[k] * Math.cos(t) + w[k] * Math.sin(t))); };
  for (let i = 0; i < n; i++) quad4(out, slot, at(a, i), at(a, i + 1), at(b, i + 1), at(b, i), color);
  fan(out, slot, range(n).map((i) => at(b, i)), color);
  fan(out, slot, range(n).map((i) => at(a, n - 1 - i)), color);
}

const [HX, HZ] = [35.4, 20.5]; // the slab
const LEG = { x: [12.4, 26], z: [7, 13.6] };
const EDGE = 17.6; // the underside of the slab
const ROOF = 34.7;

/** The slab: the lower storey with its ribbon window, the wall with the yellow pipes, the glazed reading rooms and the roof. */
function slab(out, detail) {
  extrude(out, 'concrete', cut(HX, HZ, 2.6), EDGE, 22.9, GREY, { bottom: true });
  box(out, 'concrete', -33.4, 33.4, 22.9, 27.2, -18.5, 18.5, detail ? PALE : GREY, false);
  box(out, 'glass', -34.4, 34.4, 27, 32.9, -19.5, 19.5, GLASS);
  box(out, 'concrete', -34.9, 34.9, 32.8, ROOF, -20, 20, STAIN);
  // A shallow roof rising to the kerb round the middle.
  hipRing(out, [34.9, 20], ROOF, [25.5, 11.4], 36.5);
  if (!detail) return;
  const S = faces(HX, HZ),
    W = faces(33.4, 18.5),
    G = faces(34.4, 19.5);
  S.forEach((F, i) => {
    const long = i % 2 === 0,
      l = F.length;
    // The ribbon window under its ledge.
    flat(out, 'glass', F, 3.4, l - 3.4, 20.7, 22.3, detail > 1 ? 0.06 : 0.12, GLASS);
    if (detail > 1) {
      fbox(out, 'trim', F, 2.7, l - 2.7, 22.4, 22.95, -0.3, 0.35, PALE, { bottom: true });
      fbox(out, 'trim', F, 3.1, l - 3.1, 20.4, 20.7, -0.1, 0.22, PALE, { bottom: true });
      const n = Math.round((l - 6.8) / (detail === 3 ? 1.6 : 3.2));
      for (let k = 0; k <= n; k++) { const u = 3.4 + ((l - 6.8) * k) / n; flat(out, 'trim', F, u - 0.06, u + 0.06, 20.7, 22.3, 0.14, SASH); }
      // Rain has left the lower edge dark.
      flat(out, 'trim', F, 2.7, l - 2.7, EDGE, EDGE + 0.45, 0.07, DIM);
      if (detail === 3) for (let k = 0; k < l / 2.3 - 2; k++) flat(out, 'trim', F, 2.9 + k * 2.3, 2.9 + k * 2.3 + 0.7 + (k % 3) * 0.5, EDGE + 0.45, EDGE + 1.1 + ((k * 5) % 4) * 0.45, 0.07, STAIN);
    }
    // The wall over it, with a dark slot and a yellow pipe at either end.
    const w = W[i],
      wl = w.length,
      reach = long ? 23.5 : 12.4;
    for (const [a, b] of long ? [[0.6, reach], [wl - reach + 1.5, wl - 0.6]] : [[0.6, reach - 1.6], [wl - reach - 1.4, wl - 1.6]]) {
      flat(out, 'glass', w, a, b, 24.9, 26, detail > 1 ? 0.06 : 0.12, NIGHT);
      pipe(out, 'trim', w.P(a, 24.1, 1), w.P(b, 24.1, 1), 0.85, [4, 4, 6, 10][detail], [SAND, PALE, PALE, YELLOW][i], 0.5);
      if (detail === 3) for (const u of [a, b]) fbox(out, 'trim', w, u - 0.18, u + 0.18, 22.9, 25.4, 0, 1.95, PALE, { bottom: true });
    }
    // The scalloped brim under the reading rooms.
    if (detail > 1) {
      fbox(out, 'trim', w, -1.3, wl + 1.3, 26.55, 27, 0, 1.35, PALE, { bottom: true });
      const m = long ? 7 : 4,
        q = wl / m;
      if (detail === 3) for (let k = 0; k < m; k++) { const c = q * (k + 0.5); fan(out, 'trim', [w.P(c - 2.1, 26.56, 1.3), w.P(c - 1.2, 25.95, 1.3), w.P(c + 1.2, 25.95, 1.3), w.P(c + 2.1, 26.56, 1.3)], PALE); quad4(out, 'trim', w.P(c - 1.2, 25.95, 0), w.P(c + 1.2, 25.95, 0), w.P(c + 1.2, 25.95, 1.3), w.P(c - 1.2, 25.95, 1.3), DIM); quad4(out, 'trim', w.P(c - 2.1, 26.56, 0), w.P(c - 1.2, 25.95, 0), w.P(c - 1.2, 25.95, 1.3), w.P(c - 2.1, 26.56, 1.3), DIM); quad4(out, 'trim', w.P(c + 1.2, 25.95, 0), w.P(c + 2.1, 26.56, 0), w.P(c + 2.1, 26.56, 1.3), w.P(c + 1.2, 25.95, 1.3), DIM); }
    }
    // The reading rooms: white mullions, three rows of panes, blinds drawn here and there.
    const g = G[i],
      gl = g.length,
      n = long ? 22 : 12,
      b = gl / n;
    const wide = detail > 1 ? 0.09 : 0.2;
    for (let k = 0; k <= n; k += detail > 1 ? 1 : 2) { const u = Math.min(gl - wide, Math.max(wide, b * k)); if (detail === 3) rib(out, 'trim', g, u - wide, u + wide, 27, 32.8, 0, 0.2, SASH); else flat(out, 'trim', g, u - wide, u + wide, 27, 32.8, 0.14, SASH); }
    if (detail > 1) for (const y of [28.5, 30, 31.4]) flat(out, 'trim', g, 0.1, gl - 0.1, y - 0.05, y + 0.05, 0.1, detail === 3 ? DIM : STAIN);
    for (let k = 0; detail > 1 && k < n; k++) {
      const r = (k * 7 + i * 5) % 11;
      const rows = [28.55, 30.05, 31.45];
      for (const j of long ? [r % 3, (r + 1) % 3] : [r % 3]) {
        const s = (r + j) % 2 ? 0 : b / 2;
        if (r % 4 !== 3) flat(out, 'glass', g, b * k + 0.14 + s, b * k + b / 2 - 0.05 + s, rows[j], rows[j] + 1.3, 0.05, i % 2 ? BLUEISH : BLIND);
      }
    }
  });
}
const BLUEISH = rgb('5d7f95');
/** A roof rising from a rectangle to the kerb of a smaller one. */
function hipRing(out, [X, Z], y, [x, z], Y) {
  const lo = [[-X, y, Z], [X, y, Z], [X, y, -Z], [-X, y, -Z]],
    hi = [[-x, Y, z], [x, Y, z], [x, Y, -z], [-x, Y, -z]];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad4(out, 'roof', lo[i], lo[j], hi[j], hi[i], RED);
    quad4(out, 'concrete', [hi[j][0], ROOF - 0.05, hi[j][2]], [hi[i][0], ROOF - 0.05, hi[i][2]], hi[i], hi[j], STAIN);
  }
}

/** The ribs that carry the slab out from the legs, and the beams between the legs. */
function ribs(out, detail) {
  if (!detail) return;
  for (const s of [-1, 1]) {
    box(out, 'concrete', -26, 26, 15.4, EDGE + 0.1, s > 0 ? 12.4 : -13.6, s > 0 ? 13.6 : -12.4, DIM);
    box(out, 'concrete', s > 0 ? 24.8 : -26, s > 0 ? 26 : -24.8, 15.4, EDGE + 0.1, -13, 13, DIM);
  }
  const one = (F, u, from, to) => {
    const t = 0.32,
      p = (a, y, d) => F.P(u + a * t, y, d);
    for (const a of [1, -1]) { const q = [p(a, EDGE + 0.05, from), p(a, 15.5, from), p(a, 17, to), p(a, EDGE + 0.05, to)]; fan(out, 'concrete', a > 0 ? q.reverse() : q, STAIN); }
    quad4(out, 'concrete', p(-1, 15.5, from), p(1, 15.5, from), p(1, 17, to), p(-1, 17, to), DIM);
    quad4(out, 'concrete', p(-1, 17, to), p(1, 17, to), p(1, EDGE + 0.05, to), p(-1, EDGE + 0.05, to), STAIN);
  };
  const F = faces(26, 13.6);
  F.forEach((f, i) => {
    const n = (i % 2 ? 5 : 10) * (detail > 1 ? 1 : 0.5) || 1,
      m = Math.round(n);
    for (let k = 0; k < m; k++) one(f, 0.6 + ((f.length - 1.2) * k) / (m - 1), -0.2, i % 2 ? 8.7 : 6.3);
    // Diagonal ribs under the corners.
  });
  if (detail > 1) for (const [x, z] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) { const n = Math.hypot(8, 5.6); const f = facade([x * 26, z * 13.6], [(z * 5.6) / n, (-x * 8) / n]); one(f, 0, -0.3, 9.4); }
}

/** The four legs: hollow towers with stairs and lifts, blind but for portholes. */
function legs(out, detail) {
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const xs = LEG.x.map((v) => v * sx).sort((a, b) => a - b),
      zs = LEG.z.map((v) => v * sz).sort((a, b) => a - b);
    box(out, 'concrete', xs[0], xs[1], -0.6, EDGE + 0.1, zs[0], zs[1], GREY);
    if (detail < 2) continue;
    const F = sz > 0 ? wallFace([xs[0], zs[1]], [xs[1], zs[1]]) : wallFace([xs[1], zs[0]], [xs[0], zs[0]]),
      l = F.length;
    // Shallow piers, joints of the shuttering, portholes.
    for (const u of [0.9, l - 0.9]) fbox(out, 'concrete', F, u - 0.9, u + 0.9, -0.6, 15.4, -0.1, 0.45, STAIN);
    for (const y of detail === 3 ? [3.9, 7.8, 11.7] : [7.8]) flat(out, 'trim', F, 1.8, l - 1.8, y - 0.05, y + 0.05, 0.06, DIM);
    for (const [u, y] of [[l * 0.6, 14.1], [l * 0.6, 10.4], [l * 0.55, 2]]) porthole(out, F, sx * sz > 0 ? u : l - u, y, 0.55, detail);
    const E = sx > 0 ? wallFace([xs[1], zs[1]], [xs[1], zs[0]]) : wallFace([xs[0], zs[0]], [xs[0], zs[1]]);
    for (const y of detail === 3 ? [3.9, 7.8, 11.7] : []) flat(out, 'trim', E, 0.1, E.length - 0.1, y - 0.05, y + 0.05, 0.06, DIM);
    porthole(out, E, E.length / 2, 6, 0.55, detail);
    // The shoulder on the inner side, under the slab.
    const x = sx * LEG.x[0],
      p = [[x, 9.4], [x - sx * 2.2, 11.6], [x - sx * 2.2, 15.6], [x, 15.6]];
    const face = (z, out1) => fan(out, 'concrete', (out1 ? p : p.slice().reverse()).map(([a, y]) => [a, y, z]), GREY);
    face(zs[1] - 0.4, sx < 0);
    face(zs[0] + 0.4, sx > 0);
    const [A, B] = [p[0], p[1]],
      q = [[A[0], A[1], zs[0] + 0.4], [A[0], A[1], zs[1] - 0.4], [B[0], B[1], zs[1] - 0.4], [B[0], B[1], zs[0] + 0.4]];
    quad4(out, 'concrete', ...(sx > 0 ? q : q.slice().reverse()), DIM);
    const [C, D] = [p[1], p[2]],
      r = [[C[0], C[1], zs[0] + 0.4], [C[0], C[1], zs[1] - 0.4], [D[0], D[1], zs[1] - 0.4], [D[0], D[1], zs[0] + 0.4]];
    quad4(out, 'concrete', ...(sx > 0 ? r : r.slice().reverse()), GREY);
  }
  if (detail < 1) return;
  // The yellow pipes that climb beside the legs.
  for (const [x, z] of [[-10.9, 12.2], [11, -12.4], [-11, -12.4], [27, 5.9], [-27, -5.9]]) pipe(out, 'trim', [x, -0.3, z], [x, EDGE - 0.2, z], 0.85, [4, 4, 6, 12][detail], YELLOW);
}
function porthole(out, F, u, y, r, detail) {
  const n = detail === 3 ? 14 : 8;
  fan(out, 'glass', range(n).map((i) => F.P(u + r * Math.cos((i / n) * 2 * Math.PI), y + r * Math.sin((i / n) * 2 * Math.PI), 0.06)), NIGHT);
  if (detail === 3) ring(out, F, u, y, r + 0.08, 0.1, n, 0.16, RAIL);
}

/** What hangs between the legs: the auditorium, the floors of offices and the glazed balconies. */
function between(out, detail) {
  // The auditorium: a rounded concrete box under the north-east end.
  const [z0, z1] = [-6.6, 7.2],
    side = detail > 1 ? [[14, 6.6], [27.4, 5.6], [29.6, 5.9], [31, 6.9], [31.8, 8.4], [31.6, 14.6], [31, 15.2], [14, 15.2]] : [[14, 6.4], [30, 5.8], [31.8, 8.4], [31.6, 15.2], [14, 15.2]];
  fan(out, 'concrete', side.map(([x, y]) => [x, y, z1]), PALE);
  fan(out, 'concrete', side.map(([x, y]) => [x, y, z0]).reverse(), PALE);
  for (let i = 0; i < side.length; i++) {
    const [a, b] = [side[i], side[(i + 1) % side.length]];
    quad4(out, 'concrete', [a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1], b[1] < 8 ? STAIN : PALE);
  }
  box(out, 'concrete', 15, 27, 15, EDGE + 0.1, -5, 5.6, NIGHT);
  if (!detail) return;
  // Its window box on a wall of its own, and the posts under it.
  box(out, 'concrete', 25, 32.6, 9.6, 13, -11.4, -8, GREY);
  box(out, 'concrete', 25.5, 27.5, -0.6, 9.8, -11.2, -10.6, GREY);
  box(out, 'concrete', 26, 31, 8, 12, -8.2, -6.4, GREY);
  for (const [x, z] of [[17, 5.6], [26, 5.6], [17, -5.2]]) box(out, 'concrete', x - 0.4, x + 0.4, -0.6, 6.8, z - 0.4, z + 0.4, GREY);
  if (detail > 1) {
    const F = wallFace([32.6, -8], [32.6, -11.4]);
    flat(out, 'glass', F, 0.8, 2.6, 10.1, 12.5, 0.06, BLIND);
    band(out, 'trim', F, [[0.8, 10.1], [0.8, 12.5], [2.6, 12.5], [2.6, 10.1]], [[0.6, 9.9], [0.6, 12.7], [2.8, 12.7], [2.8, 9.9]], 0.12, SASH);
  }
  // The floors of offices across the middle, open all round.
  for (const [y, h] of [[9.6, 1.4], [13.2, 1.2]]) box(out, 'concrete', -12.2, 12.2, y, y + h, -6.4, 6, GREY);
  box(out, 'glass', -11.8, 11.8, 10.9, EDGE, -5.6, 5.2, NIGHT);
  // The balcony over the terrace on the side of Calle Agüero, on white hangers.
  box(out, 'trim', -6.8, 11.4, 9.5, 10.3, 5.8, 17.6, STAIN);
  box(out, 'concrete', -6.8, 11.4, 10.2, 11.6, 6, 7, PALE);
  // The windows in the south-west end.
  box(out, 'concrete', -31, -13, 11, 12.2, -8, 8.2, GREY);
  box(out, 'glass', -30.8, -13, 12.2, 15, -7.8, 8, GLASS);
  box(out, 'trim', -31, -13, 14.9, 15.3, -8, 8.2, PALE);
  if (detail < 2) return;
  const white = (x, z, y0) => (detail === 3 ? lathe(out, 'trim', [x, z], [[y0, 0.13, 0.13], [EDGE + 0.05, 0.13, 0.13]], 6, SASH) : box(out, 'trim', x - 0.12, x + 0.12, y0, EDGE + 0.05, z - 0.12, z + 0.12, SASH, false));
  for (const x of [-6, 2.2, 10.6]) for (const z of [8.8, 17.2]) white(x, z, 10.3);
  for (const z of [-7, -2, 3, 7.4]) white(-30, z, 15.3);
  const B = faces(1, 1);
  // Glass and rail round the balcony; mullions in the south-west windows.
  for (const F of [wallFace([-6.7, 17.5], [11.3, 17.5]), wallFace([11.3, 17.5], [11.3, 6.8]), wallFace([-6.7, 6.8], [-6.7, 17.5])]) {
    fbox(out, 'trim', F, 0, F.length, 11.45, 11.55, -0.06, 0.06, SASH, { bottom: true });
    const n = Math.round(F.length / (detail === 3 ? 1.5 : 3));
    for (let k = 0; k <= n; k++) fbox(out, 'trim', F, Math.max(0, (F.length * k) / n - 0.04), Math.min(F.length, (F.length * k) / n + 0.04), 10.3, 11.5, -0.04, 0.04, SASH);
  }
  for (const F of [wallFace([-30.8, -7.8], [-30.8, 8]), wallFace([-30.8, 8], [-13, 8]), wallFace([-13, -7.8], [-30.8, -7.8])]) {
    const n = Math.round(F.length / 1.8);
    for (let k = 0; k <= n; k++) flat(out, 'trim', F, Math.max(0, (F.length * k) / n - 0.05), Math.min(F.length, (F.length * k) / n + 0.05), 12.2, 14.9, 0.1, SASH);
    flat(out, 'trim', F, 0, F.length, 13.5, 13.6, 0.11, SASH);
  }
  for (const F of [wallFace([-11.8, 5.2], [11.8, 5.2]), wallFace([11.8, -5.6], [-11.8, -5.6])]) for (let k = 0; k <= 10; k++) flat(out, 'trim', F, 2.36 * k - (k ? 0.05 : 0), 2.36 * k + (k < 10 ? 0.05 : 0), 11, 13.2, 0.1, DIM);
  return B;
}

/** The roof: tanks over the legs, a machine room between them and the yellow ducts. */
function top(out, detail) {
  box(out, 'concrete', -25.6, 25.6, ROOF - 0.4, ROOF + 0.35, -11.5, 11.5, DECK, false);
  const tank = (x, z, h) => {
    lathe(out, 'concrete', [x, z], [[ROOF + 0.3, 4.9, 4.9], [39.2, 3.6, 3.6], [39.3, 4.1, 4.1], [h, 4.1, 4.1]], 4, GREY, { rotation: Math.PI / 4 });
    if (detail > 1) for (const F of [wallFace([x - 2.9, z + 2.9], [x + 2.9, z + 2.9]), wallFace([x + 2.9, z + 2.9], [x + 2.9, z - 2.9]), wallFace([x + 2.9, z - 2.9], [x - 2.9, z - 2.9]), wallFace([x - 2.9, z - 2.9], [x - 2.9, z + 2.9])]) {
      fbox(out, 'trim', F, 0, 5.8, h + 0.9, h + 1, -0.1, 0, RAIL, { bottom: true });
      for (const u of [0, 2.85]) fbox(out, 'trim', F, u, u + 0.1, h, h + 0.95, -0.1, 0, RAIL);
    }
  };
  tank(17, 8, 43);
  tank(17, -8, 43);
  box(out, 'concrete', -23.6, -17, ROOF, 43, 4.6, 11.4, GREY, false);
  box(out, 'concrete', -21.5, -11.4, ROOF, 40.2, 0.2, 4.7, STAIN, false);
  lathe(out, 'concrete', [-21.5, -7.4], [[ROOF, 1.8, 1.8], [41.6, 1.8, 1.8]], [5, 6, 10, 18][detail], PALE);
  box(out, 'concrete', -20.4, -15.6, ROOF, 41, -9.8, -5.2, GREY, false);
  extrude(out, 'concrete', cut(12.2, 6.6, 2.4), ROOF, 38, GREY, { topColor: DECK });
  const n = [4, 4, 7, 14][detail];
  pipe(out, 'trim', [-15.8, 37.4, -9.9], [14, 37.4, -9.9], 1.45, n, YELLOW, 0.5);
  pipe(out, 'trim', [-25.4, 37.2, -10.6], [-25.4, 37.2, 12.6], 1.35, n, YELLOW, 0.5);
  if (detail < 2) return;
  for (let x = -14; x <= 12; x += 4.3) box(out, 'trim', x - 0.2, x + 0.2, ROOF + 0.2, 36.4, -11.2, -8.6, YELLOW, false);
  for (let z = -8; z <= 11; z += 4.6) box(out, 'trim', -26.4, -24.4, ROOF + 0.2, 36.2, z - 0.2, z + 0.2, YELLOW, false);
  // Railings at the kerb.
  for (const F of faces(25.2, 11.1)) {
    fbox(out, 'trim', F, 0, F.length, 37.4, 37.5, -0.05, 0.05, RAIL, { bottom: true });
    const m = Math.round(F.length / (detail === 3 ? 2.4 : 5));
    for (let k = 0; k <= m; k++) fbox(out, 'trim', F, Math.max(0, (F.length * k) / m - 0.05), Math.min(F.length, (F.length * k) / m + 0.05), ROOF, 37.45, -0.05, 0.05, RAIL);
  }
  for (const [x, z] of [[2, 0], [-6, 2]]) lathe(out, 'trim', [x, z], [[37.9, 1.1, 1.1], [38.5, 1.1, 1.1], [38.9, 0, 0]], detail === 3 ? 12 : 6, SASH);
  lathe(out, 'trim', [-14, 2.6], [[40.1, 0.1, 0.1], [48, 0.03, 0.03]], 4, DIM);
}

/** The paved terrace on its retaining walls, the roof of the underground hall with its blue dome, the ramp and the lower terrace. */
function terrace(out, detail) {
  const deck = [[-38, 27.6], [40, 27.6], [40, -26.9], [-38, -26.9]];
  extrude(out, 'paving', deck, -6, 0, PAVE, { bottom: true });
  // The hall under the plaza at the north-east end: a flat pyramid of dark tiles.
  extrude(out, 'concrete', [[39.8, 24.6], [60, 24.6], [60, -8.2], [39.8, -8.2]], -7, -0.5, GREY, { bottom: true });
  const P = [[39.9, 24.6], [60, 24.6], [60, -8.2], [39.9, -8.2]],
    tip = [[48, 10], [52, 10], [52, 6], [48, 6]];
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; quad4(out, 'paving', [P[i][0], -0.45, P[i][1]], [P[j][0], -0.45, P[j][1]], [tip[j][0], 1.5, tip[j][1]], [tip[i][0], 1.5, tip[i][1]], TILE); }
  quad4(out, 'paving', ...tip.map(([x, z]) => [x, 1.5, z]), TILE);
  lathe(out, 'trim', [50, 8], detail > 1 ? [[1.4, 1.9, 1.9], [1.9, 1.9, 1.9], [2.3, 1.4, 1.4], [2.5, 0, 0]] : [[1.4, 1.9, 1.9], [2.4, 0, 0]], [4, 6, 10, 18][detail], BLUE);
  // The lower terrace over the reading rooms in the garden.
  extrude(out, 'paving', [[-49.4, -27], [-12.2, -27], [-12.2, -57], [-49.4, -57]], -6, -0.7, DECK, { bottom: true });
  if (!detail) return;
  ramp(out, [40, -11.6], [62.5, -11.6], 3.2, 0, -3.4, detail);
  ramp(out, [-2, 29.4], [-46, 29.4], 3, 0, -1.6, detail);
  // A pavilion by the south-west steps and a round shaft in the garden, which the map also has.
  box(out, 'concrete', -52, -43.6, -4, 2.6, -20, -4.5, PALE);
  lathe(out, 'concrete', [22.3, -49.5], [[-6, 2.8, 2.8], [1.6, 2.8, 2.8]], [4, 8, 12, 24][detail], GREY);
  const wall = (a, b, y, h, t = 0.35) => fbox(out, 'concrete', wallFace(a, b), 0, Math.hypot(b[0] - a[0], b[1] - a[1]), y - 0.1, y + h, -t, 0.1, GREY);
  // Parapets.
  wall([1, 27.6], [40, 27.6], 0, 0.95);
  wall([-38, 27.6], [-4.4, 27.6], 0, 0.95);
  wall([40, -13.4], [40, -26.9], 0, 0.95);
  wall([40, -26.9], [-38, -26.9], 0, 0.95);
  wall([-38, -26.9], [-38, 14], 0, 0.95);
  wall([-12.2, -28], [-12.2, -57], -0.7, 0.95);
  wall([-12.2, -57], [-49.4, -57], -0.7, 0.95);
  wall([-49.4, -57], [-49.4, -27], -0.7, 0.95);
  if (detail < 2) return;
  // Portholes in the wall of the hall, long planters, the skylights of the lower terrace.
  const F = wallFace([60, 24.6], [60, -8.2]);
  for (const u of [4, 9, 14, 19, 24, 29]) porthole(out, F, u, -2.1, 0.85, detail);
  fbox(out, 'trim', F, 0, F.length, -0.8, -0.4, -0.2, 0.3, PALE, { bottom: true });
  for (const [x0, x1, z0, z1] of [[43, 44.6, -20, -14.6], [30, 38, -25.6, -23.8], [-36.6, -28, -25.6, -23.8], [-30, -14, 25, 26.6], [16, 34, 25, 26.6]]) {
    const y = x0 > 40 ? -3 : 0;
    box(out, 'concrete', x0, x1, y - 2, y + 0.6, z0, z1, PALE);
    box(out, 'trim', x0 + 0.2, x1 - 0.2, y + 0.5, y + 1.15, z0 + 0.2, z1 - 0.2, LEAF);
  }
  for (const [x, z] of [[-20, -36], [-20, -41], [-26, -50], [-38, -50]]) lathe(out, 'trim', [x, z], [[-0.8, 1.2, 1.2], [0.1, 1.2, 1.2], [0.7, 0.7, 0.7], [0.9, 0, 0]], detail === 3 ? 14 : 8, SASH);
  for (const [x0, x1, z0, z1] of [[-47, -41, -48, -31], [-37, -24, -33, -29.4]]) { box(out, 'concrete', x0, x1, -1.5, -0.2, z0, z1, PALE); box(out, 'trim', x0 + 0.25, x1 - 0.25, -0.3, 0.3, z0 + 0.25, z1 - 0.25, LEAF); }
  // The pavilion's window.
  const K = wallFace([-52, -20], [-52, -4.5]);
  flat(out, 'glass', K, 1, 14.5, 0, 1.9, 0.06, NIGHT);
  // A pipe rail on the parapets.
  if (detail === 3) for (const [a, b] of [[[1, 27.4], [40, 27.4]], [[-38, 27.4], [-4.4, 27.4]], [[40, -26.7], [-38, -26.7]]]) pipe(out, 'trim', [a[0], 1.15, a[1]], [b[0], 1.15, b[1]], 0.07, 4, DIM);
}
/** A ramp w wide between two parapets, falling along x from y0 to y1. */
function ramp(out, [x0, z], [x1], w, y0, y1, detail) {
  const s = Math.sign(x1 - x0),
    q = (x, y, k) => [x, y, z + (k * w) / 2],
    put = (slot, p, color) => quad4(out, slot, ...(s > 0 ? p : p.slice().reverse()), color);
  put('paving', [q(x0, y0, 1), q(x1, y1, 1), q(x1, y1, -1), q(x0, y0, -1)], PAVE);
  const t = detail > 1 ? 0.3 : 0.4;
  for (const k of [-1, 1]) {
    const [a, b] = [z + (k * w) / 2 - (k < 0 ? t : 0), z + (k * w) / 2 + (k < 0 ? 0 : t)],
      h = 1;
    const p = [[x0, -6], [x1, -6], [x1, y1 + h], [x0, y0 + h]];
    put('concrete', p.map(([x, y]) => [x, y, b]), GREY);
    put('concrete', p.map(([x, y]) => [x, y, a]).reverse(), GREY);
    put('concrete', [[x0, y0 + h, b], [x1, y1 + h, b], [x1, y1 + h, a], [x0, y0 + h, a]], PALE);
    put('concrete', [[x1, -6, b], [x1, -6, a], [x1, y1 + h, a], [x1, y1 + h, b]], GREY);
    put('concrete', [[x0, -6, a], [x0, -6, b], [x0, y0 + h, b], [x0, y0 + h, a]], GREY);
  }
}

function build(out, detail) {
  slab(out, detail);
  ribs(out, detail);
  legs(out, detail);
  between(out, detail);
  top(out, detail);
  terrace(out, detail);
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

