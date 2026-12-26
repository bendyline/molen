/**
 * Pha That Luang, Vientiane: the gilded stupa of Laos inside its square cloister.
 *
 * Metres, +Y up, the court's lawn at Y = 0, the origin under the spire. +Z looks west-south-west to
 * the plaza and the king's statue, where visitors come in. The cloister and the stupa's foot are the
 * mapped ones; heights are measured in photographs against the published 45 m of the spire.
 *
 * From the ground up: a sloping skirt and a yellow wall with a parapet of leaves; the terrace of lotus
 * petals with its own parapet; thirty small stupas on leaning piers round a cushion-shaped dome; and the
 * spire, a square bottle on stepped mouldings. A prayer pavilion stands on each side of the stupa and a
 * three-roofed gate in each side of the cloister.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { around, bar, box, fall, frame, hipped, lathe, patch, pick, post, quad, rgb, side, slab, tri } from './wa.mjs';

export const surfaces = {
  gold: { slot: 'trim', graph: 'metal_painted', roughness: 0.42, metallic: 0.35 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.8 },
  white: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  paint: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.92 },
};

const GOLD = rgb('f0c545'), GOLDPALE = rgb('f6d469'), GOLDDEEP = rgb('dcae3c'), DOME = rgb('e6bb4c'),
  YELLOW = rgb('f0c95c'), YELLOWDEEP = rgb('dcb350'), SKIRT = rgb('e8c76e'),
  WHITE = rgb('fbf8f0'), SHADE = rgb('d9d3c6'),
  TILE = rgb('9e6652'), TILERED = rgb('b36c4d'), RED = rgb('8f2f2b'), GABLE = rgb('a23a34'), DARK = rgb('4a2a26'),
  LAWN = rgb('6b784a'), BRICK = rgb('b0604a'), GREEN = rgb('3d6b3c');

const O = frame(0, 0, 0);
const SIDES = [[0, 1], [1, 0], [0, -1], [-1, 0]];
const turned = (r) => SIDES.map((n) => frame(n[0] * r, n[1] * r, 0, n));

/** A square plan turned upward: rows of [y, half side]. */
const square = (out, slot, x, z, Y, rows, color, opts = {}) =>
  lathe(out, slot, [x, z], rows.map(([y, h]) => [Y + y, h * Math.SQRT2, h * Math.SQRT2]), 4, color, { rotation: Math.PI / 4, ...opts });

/** A ring of points round the middle, front side first, left to right as seen from outside. */
const loft = (out, slot, rings, color) => {
  for (let j = 0; j + 1 < rings.length; j++) {
    const n = rings[j].length;
    for (let i = 0; i < n; i++) {
      const k = (i + 1) % n;
      patch(out, slot, O, rings[j][i], rings[j][k], rings[j + 1][k], rings[j + 1][i], color);
    }
  }
};
/** A square ring whose corners turn up. */
const horned = (h, y, lift, m) =>
  SIDES.flatMap(([nx, nz]) => Array.from({ length: m }, (_, i) => {
    const a = m === 1 ? -1 : [-1, -0.8, 0, 0.8][i];
    return [nx * h + nz * a * h, y + (Math.abs(a) === 1 ? lift : 0), nz * h - nx * a * h];
  }));
/** A ring between a square and a circle. */
const cushion = (h, y, p, n) =>
  Array.from({ length: n }, (_, i) => {
    const a = -Math.PI * 0.75 + (i / n) * Math.PI * 2, s = Math.sin(a), c = Math.cos(a);
    const r = h / Math.pow(Math.pow(Math.abs(s), p) + Math.pow(Math.abs(c), p), 1 / p);
    return [r * s, y, -r * c * -1];
  });

/** A lotus petal on the wall S, its middle at u: round in the belly, its point curling out. */
function petal(out, S, u, w, y, h, d, detail, color) {
  const rows = detail === 3
    ? [[0, 0.4, 0, 0.22], [0.22, 0.5, 0.1, 0.62], [0.55, 0.49, 0.2, 0.86], [0.82, 0.34, 0.42, 0.92], [1, 0, 1, 1]]
    : detail === 2 ? [[0, 0.42, 0, 0.3], [0.45, 0.5, 0.12, 0.85], [1, 0, 1, 1]] : [[0, 0.5, 0, 0.95], [1, 0, 0.1, 0.1]];
  const across = detail === 3 ? [[-1, 0], [-0.62, 0.72], [0, 1], [0.62, 0.72], [1, 0]] : [[-1, 0], [0, 1], [1, 0]], m = across.length - 1;
  const at = ([t, half, edge, spine]) => across.map(([v, k]) => S.f.p(...S.q(u + v * half * w, y + t * h, (edge + (spine - edge) * k) * d)));
  for (let j = 0; j + 1 < rows.length; j++) {
    const a = at(rows[j]), b = at(rows[j + 1]);
    for (let k = 0; k < m; k++) {
      if (rows[j + 1][1] === 0) tri(out, 'gold', a[k], a[k + 1], b[k + 1], color);
      else if (k < m / 2) {
        tri(out, 'gold', a[k], a[k + 1], b[k + 1], color);
        tri(out, 'gold', a[k], b[k + 1], b[k], color);
      } else {
        tri(out, 'gold', a[k], a[k + 1], b[k], color);
        tri(out, 'gold', a[k + 1], b[k + 1], b[k], color);
      }
    }
  }
  // The back of the free point.
  const a = at(rows.at(-2)), tip = at(rows.at(-1))[m / 2];
  if (detail > 1) tri(out, 'gold', a[m], a[0], tip, color);
}
/** A leaf of a parapet: narrow at the foot, broad above, pointed. */
function leaf(out, slot, S, u, w, y, h, d, thick, detail, color) {
  const pts = detail === 3
    ? [[-0.3, 0], [0.3, 0], [0.5, 0.42], [0.36, 0.72], [0, 1], [-0.36, 0.72], [-0.5, 0.42]]
    : detail === 2 ? [[-0.34, 0], [0.34, 0], [0.5, 0.5], [0, 1], [-0.5, 0.5]] : [[-0.5, 0], [0.5, 0], [0, 1]];
  // Farther off a leaf is one sheet.
  const P = ([a, b], t) => S.f.p(...S.q(u + a * w, y + b * h, d + (detail === 3 ? t : 0)));
  for (let i = 1; i + 1 < pts.length; i++) {
    tri(out, slot, P(pts[0], thick / 2), P(pts[i], thick / 2), P(pts[i + 1], thick / 2), color);
    if (detail === 3) tri(out, slot, P(pts[0], -thick / 2), P(pts[i + 1], -thick / 2), P(pts[i], -thick / 2), color);
  }
  if (detail < 3) return;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length];
    const [p, q, r, s] = [P(a, thick / 2), P(a, -thick / 2), P(b, -thick / 2), P(b, thick / 2)];
    tri(out, slot, p, q, r, color);
    tri(out, slot, p, r, s, color);
  }
}
const spread = (n, L, draw) => { for (let i = 0; i < n; i++) draw((L * (i + 0.5)) / n, L / n); };

/** A pinnacle: stepped square courses, a flared crown, a bell and a needle. */
function pinnacle(out, x, z, Y, w, h, detail, color = GOLD) {
  const rows = pick(detail,
    [[0, 0.5], [1, 0]],
    [[0, 0.5], [0.42, 0.36], [0.56, 0.5], [1, 0]],
    [[0, 0.52], [0.06, 0.5], [0.1, 0.4], [0.3, 0.36], [0.38, 0.36], [0.55, 0.52], [0.58, 0.32], [0.66, 0.24], [0.8, 0.14], [1, 0]],
    [[0, 0.52], [0.05, 0.52], [0.06, 0.42], [0.11, 0.42], [0.12, 0.5], [0.15, 0.5], [0.16, 0.38], [0.22, 0.38], [0.23, 0.46], [0.26, 0.46], [0.27, 0.34], [0.34, 0.34], [0.35, 0.42], [0.38, 0.42], [0.4, 0.36], [0.5, 0.46], [0.56, 0.55], [0.565, 0.36], [0.63, 0.25], [0.66, 0.29], [0.72, 0.16], [0.82, 0.11], [0.84, 0.13], [0.9, 0.06], [1, 0]]);
  square(out, 'gold', x, z, Y, rows.map(([y, r]) => [y * h, r * w]), color);
}

// ---------------------------------------------------------------------------------- the stupa

function stupa(out, detail) {
  const fine = detail > 1, close = detail === 3;
  // The skirt, held up along its edge by little balusters, and the first wall.
  if (fine) {
    square(out, 'white', 0, 0, 0, [[-1.2, 28.6], [0.5, 28.6]], YELLOWDEEP, { capTop: false });
    square(out, 'white', 0, 0, 0, [[0.5, 28.6], [0.5, 29.2], [0.72, 29.2], [1.6, 26.1], [1.6, 25.5]], SKIRT, { capTop: false });
    if (close) for (const S of around(O, 28.6, 28.6)) spread(46, S.length, (u) => slab(out, 'white', S, u - 0.13, u + 0.13, 0, 0.5, 0, 0.42, YELLOW, { top: false, bottom: false }));
  } else square(out, 'white', 0, 0, 0, [[-1.2, 29.2], [0.7, 29.2], [1.6, 25.8]], SKIRT, { capTop: false });
  square(out, 'white', 0, 0, 0, detail < 2 ? [[1.5, 25.5], [4.5, 25.5]] : [[1.6, 25.5], [2.0, 25.5], [2.05, 25.3], [3.55, 25.3], [3.6, 25.5], [3.85, 25.5]], YELLOW, { capTop: false });
  if (fine) square(out, 'white', 0, 0, 0, close
    ? [[3.85, 25.5], [3.9, 25.72], [4.1, 25.72], [4.15, 25.6], [4.25, 25.6], [4.3, 25.95], [4.5, 25.95], [4.5, 24.9]]
    : [[3.85, 25.5], [3.9, 25.7], [4.25, 25.7], [4.3, 25.95], [4.5, 25.95], [4.5, 24.9]], YELLOWDEEP, { capTop: false });
  square(out, 'white', 0, 0, 0, [[4.5, fine ? 24.95 : 25.5], [4.5, 19.6]], SKIRT, { capTop: false });
  for (const S of around(O, 25.45, 25.45)) {
    if (detail) spread(34, S.length - 1.6, (u, w) => leaf(out, 'gold', S, u + 0.8, w * 0.9, 4.48, 1.15, 0, 0.3, detail, GOLD));
    if (close) spread(13, S.length, (u) => {
      const c = O.p(...S.q(u, 2.85, 0.02)), r = 0.3, p = [S.q(u - r, 2.85, -0.15), S.q(u, 2.85 - r, -0.15), S.q(u + r, 2.85, -0.15), S.q(u, 2.85 + r, -0.15)].map((q) => O.p(...q));
      p.forEach((q, i) => tri(out, 'paint', q, p[(i + 1) % 4], c, GABLE));
    });
  }
  if (detail) for (const [a, b] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) {
    pinnacle(out, a * 25.35, b * 25.35, 4.4, 1.5, 4.5, detail);
    pinnacle(out, a * 18.75, b * 18.75, 7.4, 1.35, 4.5, detail);
  }

  // The terrace of petals and its parapet.
  square(out, 'gold', 0, 0, 0, fine
    ? [[4.5, 19.6], [5.2, 19.6], [5.3, 19.8], [5.5, 19.8], [5.6, 19.3], [6.1, 19.2], [6.1, 18.75], [7.5, 18.75]]
    : [[4.5, 19.6], [6.1, 19.3], [6.1, 18.75], [7.5, 18.75]], GOLDDEEP, { capTop: false });
  square(out, 'gold', 0, 0, 0, close
    ? [[7.5, 18.75], [7.5, 19.1], [7.7, 19.1], [7.75, 18.85], [8.15, 18.85], [8.2, 19.1], [8.5, 19.1], [8.5, 18.5], [8.3, 18.5], [8.3, 12]]
    : [[7.5, 18.75], [7.55, 19.1], [8.5, 19.1], [8.5, 18.5], [8.3, 18.5], [8.3, 12]], GOLDPALE, { capTop: false });
  if (detail) for (const S of around(O, 18.9, 18.9)) spread(30, S.length, (u, w) => petal(out, S, u, w, 6.1, 1.6, 0.75, detail, GOLD));
  if (close) for (const S of around(O, 18.8, 18.8)) spread(56, S.length - 1.2, (u, w) => leaf(out, 'gold', S, u + 0.6, w * 0.92, 8.48, 0.66, 0, 0.22, 2, GOLDPALE));
  else if (detail) square(out, 'gold', 0, 0, 0, [[8.45, 18.92], [8.8, 18.92], [8.8, 18.68], [8.45, 18.68]], GOLDPALE, { capTop: false });
  if (fine) for (const f of turned(18.8)) {
    // The little gilt arch in the middle of each side.
    box(out, 'gold', f, [-1.05, 8.3, -0.7], [-0.6, 10, 0.7], GOLD);
    box(out, 'gold', f, [0.6, 8.3, -0.7], [1.05, 10, 0.7], GOLD);
    box(out, 'gold', f, [-1.15, 9.9, -0.8], [1.15, 10.3, 0.8], GOLDPALE, { bottom: true });
    const [x, z] = f.xz(0, 0);
    pinnacle(out, x, z, 10.3, 1.5, 2.2, detail);
  }

  // The dome: a rounded square cushion.
  const n = pick(detail, 8, 16, 32, 48);
  const swell = pick(detail,
    [[8.3, 13.9, 5], [14, 12.2, 5], [18.6, 5.2, 4]],
    [[8.3, 13.9, 6], [13.3, 12.6, 5], [16.2, 10.3, 5], [18.1, 7.4, 4], [18.6, 5.2, 4]],
    [[8.3, 13.9, 6], [11, 13.4, 6], [13.3, 12.6, 5], [15, 11.6, 5], [16.5, 10.1, 5], [17.6, 8.4, 5], [18.3, 6.6, 4], [18.6, 5.2, 4]],
    [[8.3, 13.9, 6], [9.8, 13.7, 6], [11.4, 13.3, 6], [12.8, 12.8, 5], [14, 12.2, 5], [15.1, 11.5, 5], [16, 10.6, 5], [16.8, 9.7, 5], [17.5, 8.5, 5], [18.1, 7.2, 5], [18.45, 6.2, 4], [18.6, 5.2, 4]]);
  loft(out, 'gold', swell.map(([y, h, p]) => cushion(h, y, p, n)), DOME);

  // Thirty small stupas on leaning piers.
  const R = 13.6;
  const row = [0, 3.5, 7.1, 10.7, R].flatMap((u) => (u ? [u, -u] : [u]));
  const small = [];
  for (const [k, f] of turned(0).entries()) {
    const list = k % 2 ? [2, -2, 6, -6, 10, -10] : row;
    for (const u of list) {
      const far = Math.abs(u);
      const top = far > 13 ? 12.9 : far > 9 ? 12.4 : far > 6 ? 12 : 11.6;
      small.push([f, u, top, far > 13 ? 18.6 : 17.9]);
    }
  }
  // From afar the piers run together into one leaning band.
  if (!detail) square(out, 'gold', 0, 0, 0, [[8.3, R + 1.5], [12.1, R + 0.7], [12.3, R - 2]], GOLD, { capTop: false });
  for (const [f, u, top, tip] of small) {
    if (!detail) {
      const [x, z] = f.xz(u, R);
      square(out, 'gold', x, z, 12, [[0, 0.8], [tip - 12, 0]], GOLDPALE);
      continue;
    }
    const corner = Math.abs(u) > 13, s = Math.sign(u), w0 = 1.45, w1 = 0.72;
    // The pier leans on the dome: its outer face slopes in, and on a corner the other outer face too.
    const x0 = corner && s < 0 ? u - 1.55 : u - w0, x1 = corner && s > 0 ? u + 1.55 : u + w0;
    const a = [[x0, 8.3, R + 1.5], [x1, 8.3, R + 1.5], [x1, 8.3, R - 2], [x0, 8.3, R - 2]];
    const b = [[u - w1, top, R + w1], [u + w1, top, R + w1], [u + w1, top, R - w1], [u - w1, top, R - w1]];
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      tri(out, 'gold', f.p(...a[i]), f.p(...a[j]), f.p(...b[j]), GOLD);
      tri(out, 'gold', f.p(...a[i]), f.p(...b[j]), f.p(...b[i]), GOLD);
    }
    quad(out, 'gold', f, ...b, GOLD);
    const [x, z] = f.xz(u, R);
    pinnacle(out, x, z, top - 0.02, 1.25, tip - top, detail, GOLDPALE);
  }
  spire(out, detail);
}

function spire(out, detail) {
  const m = detail > 1 ? 4 : 1, L = detail > 1 ? 1 : 0;
  if (detail) square(out, 'gold', 0, 0, 0, [[18.2, 5.45], [19.05, 5.45]], GOLDDEEP);
  square(out, 'gold', 0, 0, 0, detail ? [[19.05, 4.1], [21.4, 4.1]] : [[18.4, 5], [21.4, 5], [22.5, 3.2]], detail ? GOLDDEEP : GOLD, { capTop: false });
  if (detail) for (const S of around(O, 4.35, 4.35)) spread(5, S.length, (u, w) => petal(out, S, u, w, 19.05, 2.4, 0.95, detail, GOLD));
  if (detail) square(out, 'gold', 0, 0, 0, detail > 1
    ? [[21.3, 4.1], [21.45, 4.05], [22.05, 3.6], [22.05, 3.45], [22.5, 3.45], [22.5, 3.2]]
    : [[21.3, 4.1], [22.5, 3.4]], GOLDPALE, { capTop: false });
  // Mouldings with corners that turn up like horns.
  const parts = [
    [[3.2, 22.5, 0], [3.3, 23.05, 0], [3.35, 23.3, 0.45 * L], [2.8, 23.3, 0]],
    [[2.8, 23.3, 0], [2.6, 23.55, 0], [2.6, 23.75, 0], [2.3, 23.9, 0], [2.3, 24.6, 0], [2.7, 25.1, 0], [2.78, 25.3, 0.3 * L], [2, 25.4, 0]],
    detail ? [[2, 25.4, 0], [1.8, 25.65, 0], [1.9, 25.75, 0], [1.9, 26.1, 0], [2.15, 26.45, 0], [2.2, 26.75, 0], [2.3, 26.8, 0]] : [[2, 25.4, 0], [2.3, 26.8, 0]],
    [[2.3, 26.8, 0], [2.62, 29.3, 0], [2.12, 29.32, 0]],
  ];
  for (const [i, rows] of parts.entries()) loft(out, 'gold', (detail > 1 ? rows : rows.filter((_, j) => j === 0 || j > rows.length - 3)).map(([h, y, up]) => horned(h, y, up, m)), i === 3 ? GOLDDEEP : i % 2 ? GOLD : GOLDPALE);
  const bottle = pick(detail,
    [[29.3, 2.1], [32.4, 1.95], [35.4, 1], [39.3, 0.85]],
    [[29.3, 2.1], [31.2, 2.08], [32.6, 1.9], [34.2, 1.35], [35.8, 0.98], [39.3, 0.86]],
    [[29.3, 2.1], [30.9, 2.09], [32, 1.99], [33, 1.79], [34, 1.42], [34.9, 1.14], [36, 0.94], [37.4, 0.82], [39.3, 0.87]],
    [[29.3, 2.1], [30.4, 2.1], [31.3, 2.07], [32.1, 1.98], [32.8, 1.84], [33.4, 1.66], [33.9, 1.46], [34.4, 1.28], [35, 1.12], [35.8, 0.98], [36.6, 0.88], [37.6, 0.82], [38.6, 0.82], [39.3, 0.88]]);
  loft(out, 'gold', bottle.map(([y, h], j) => horned(h, y, j === bottle.length - 1 ? 0.3 * L : 0, m)), GOLDPALE);
  if (detail) loft(out, 'gold', [horned(0.88, 39.3, 0.3 * L, m), horned(0.6, 39.36, 0.14 * L, m)], GOLD);
  const f = pick(detail,
    [[39.2, 0.6], [45, 0]],
    [[39.2, 0.62], [40.1, 0.36], [45, 0]],
    [[39.3, 0.62], [39.75, 0.6], [39.95, 0.36], [41.2, 0.28], [41.9, 0.3], [43.2, 0.16], [45, 0]],
    [[39.3, 0.64], [39.65, 0.63], [39.9, 0.4], [40.1, 0.46], [40.3, 0.34], [40.5, 0.4], [40.7, 0.3], [40.9, 0.36], [41.1, 0.26], [41.6, 0.34], [42, 0.22], [42.3, 0.27], [42.7, 0.15], [43.2, 0.2], [43.6, 0.1], [45, 0]]);
  lathe(out, 'gold', [0, 0], f.map(([y, r]) => [y, r, r]), pick(detail, 4, 5, 6, 10), GOLD);
}

// ---------------------------------------------------------------------------------- pavilions and gates

/** A roof with two hollow slopes; its ridge runs along the frame's z and its gables look along it. */
function gabled(out, f, { hw, hl, yE, yP, sag = 0.55 }, detail) {
  const n = pick(detail, 1, 1, 3, 6), t = 0.22;
  const at = (i) => [(hw * i) / n, yP - (yP - yE) * fall(i / n, sag)];
  for (const s of [1, -1]) for (let i = 0; i < n; i++) {
    const a = at(i), b = at(i + 1), q = (p, z, d) => [s * p[0], p[1] - d, z];
    const put = (slot, w, x, y, z, color) => (s > 0 ? quad(out, slot, f, w, x, y, z, color) : quad(out, slot, f, x, w, z, y, color));
    put('tile', q(b, hl, 0), q(b, -hl, 0), q(a, -hl, 0), q(a, hl, 0), TILE);
    put('paint', q(b, -hl, t), q(b, hl, t), q(a, hl, t), q(a, -hl, t), RED);
    if (i === n - 1) put('paint', q(b, hl, t), q(b, -hl, t), q(b, -hl, 0), q(b, hl, 0), RED);
    for (const e of [1, -1]) {
      // The gable and the gilt barge board over a red one.
      const face = (d, u0, u1, slot, color) => {
        const P = [[s * a[0], u0(a), e * d], [s * b[0], u0(b), e * d], [s * b[0], u1(b), e * d], [s * a[0], u1(a), e * d]];
        if (e * s < 0) P.reverse();
        patch(out, slot, f, ...P, color);
      };
      face(hl - 0.45, () => yE + 0.1, (p) => Math.max(yE + 0.1, p[1] - t), 'paint', GABLE);
      face(hl + 0.03, (p) => p[1] - 0.42, (p) => p[1] - 0.16, 'paint', RED);
      face(hl + 0.06, (p) => p[1] - 0.16, (p) => p[1] + 0.12, 'gold', GOLD);
      const lip = (d0, d1, v, slot, color) => {
        const P = [[s * a[0], a[1] + v, d0], [s * b[0], b[1] + v, d0], [s * b[0], b[1] + v, d1], [s * a[0], a[1] + v, d1]];
        patch(out, slot, f, ...((s > 0) === (d0 > d1) ? P : P.reverse()), color);
      };
      if (detail > 1) lip(e * (hl - 0.18), e * (hl + 0.06), 0.12, 'gold', GOLD);
    }
  }
  bar(out, 'gold', f, [0, yP, hl], [0, yP, -hl], 0.22, 0.24, GOLD);
  if (detail < 2) return;
  const spike = (p, d, h, w) => {
    // A hooked finial: a thin leaf that leans outward.
    const [x, y, z] = p, [dx, dz] = d, q = [dz * w, -dx * w];
    const base = [[x + q[0], y, z + q[1]], [x + dx * w * 2, y, z + dz * w * 2], [x - q[0], y, z - q[1]], [x - dx * w * 2, y, z - dz * w * 2]].map((v) => f.p(...v));
    const tip = f.p(x + dx * h * 0.45, y + h, z + dz * h * 0.45);
    for (let i = 0; i < 4; i++) tri(out, 'gold', base[i], base[(i + 1) % 4], tip, GOLD);
  };
  for (const e of [1, -1]) {
    spike([0, yP + 0.15, e * hl], [0, e], 0.95, 0.12);
    for (const s of [1, -1]) spike([s * hw, yE - 0.1, e * hl], [s, 0], 0.7, 0.12);
  }
  if (detail === 3) {
    const k = Math.round(hl / 0.35);
    for (let i = 1; i < k; i++) spike([0, yP + 0.2, -hl + (2 * hl * i) / k], [0, 0], 0.32, 0.08);
  }
}
/** A hipped storey with gilt hips and hooks at its corners. */
function skirtRoof(out, f, hx, hz, tx, tz, yE, yT, detail, wall, color = TILE) {
  const o = { hx, hz, tx, tz, yE, yT, sag: 0.25, lift: detail > 1 ? 0.18 : 0 };
  hipped(out, 'tile', f, o, detail, { color, edge: RED, under: ['paint', RED], wall, thick: 0.3, cols: pick(detail, 1, 1, 2, 4), rows: pick(detail, 1, 1, 1, 3), hips: detail > 1, hipColor: GOLD, hipSlot: 'gold' });
  if (detail < 2) return;
  for (const a of [1, -1]) for (const b of [1, -1]) {
    const p = [a * hx, yE + 0.1, b * hz], w = 0.16;
    const base = [[p[0] - a * w, p[1], p[2] + b * w], [p[0] + a * w, p[1], p[2] + b * w], [p[0] + a * w, p[1], p[2] - b * w], [p[0] - a * w, p[1], p[2] - b * w]].map((v) => f.p(...v));
    const tip = f.p(p[0] + a * 0.3, p[1] + 1, p[2] + b * 0.3);
    if (a * b < 0) base.reverse();
    for (let i = 0; i < 4; i++) tri(out, 'gold', base[i], base[(i + 1) % 4], tip, GOLD);
  }
}

/** A prayer pavilion on its white base, with the stair up to it from the court. */
function pavilion(out, f, detail) {
  if (!detail) {
    box(out, 'white', f, [-3.6, -1, -3], [3.6, 2.9, 3], WHITE);
    box(out, 'paint', f, [-2.9, 2.9, -2.5], [2.9, 5.9, 2.5], DARK, { top: false });
    const e = [[-4.15, 5.6, 3.75], [4.15, 5.6, 3.75], [4.15, 5.6, -3.75], [-4.15, 5.6, -3.75]], t = [[-1.6, 7.7, 2.1], [1.6, 7.7, 2.1], [1.6, 7.7, -2.1], [-1.6, 7.7, -2.1]];
    for (let i = 0; i < 4; i++) quad(out, 'tile', f, e[i], e[(i + 1) % 4], t[(i + 1) % 4], t[i], TILE);
    const r = [[0, 10.1, 2.1], [0, 10.1, -2.1]];
    tri(out, 'paint', f.p(...t[0]), f.p(...t[1]), f.p(...r[0]), GABLE);
    tri(out, 'paint', f.p(...t[2]), f.p(...t[3]), f.p(...r[1]), GABLE);
    quad(out, 'tile', f, t[1], t[2], r[1], r[0], TILE);
    quad(out, 'tile', f, t[3], t[0], r[0], r[1], TILE);
    return;
  }
  const fine = detail > 1;
  const lathed = (rows) => {
    // The base in courses, stepping in: plan half 3.8 x 3.3.
    for (let j = 0; j + 1 < rows.length; j++) {
      const [y0, a, b] = rows[j], [y1, c, d] = rows[j + 1];
      const p = [[-a, y0, b], [a, y0, b], [a, y0, -b], [-a, y0, -b]], q = [[-c, y1, d], [c, y1, d], [c, y1, -d], [-c, y1, -d]];
      for (let i = 0; i < 4; i++) if (i !== 2) patch(out, 'white', f, p[i], p[(i + 1) % 4], q[(i + 1) % 4], q[i], WHITE);
    }
  };
  lathed(pick(detail, [[-1, 3.7, 3.2], [2.9, 3.4, 2.9]], [[-1, 3.8, 3.3], [2.9, 3.35, 2.95]],
    [[-1, 3.8, 3.3], [1.3, 3.8, 3.3], [1.9, 3.3, 2.85], [2.55, 3.3, 2.85], [2.7, 3.5, 3.05], [2.9, 3.5, 3.05]],
    [[-1, 3.8, 3.3], [1.2, 3.8, 3.3], [1.4, 3.68, 3.2], [1.55, 3.5, 3.05], [1.85, 3.28, 2.85], [2.55, 3.28, 2.85], [2.6, 3.4, 2.95], [2.7, 3.4, 2.95], [2.75, 3.52, 3.08], [2.9, 3.52, 3.08]]));
  const top = pick(detail, [3.4, 2.9], [3.35, 2.95], [3.5, 3.05], [3.52, 3.08]);
  quad(out, 'white', f, [-top[0], 2.9, top[1]], [top[0], 2.9, top[1]], [top[0], 2.9, -top[1]], [-top[0], 2.9, -top[1]], SHADE);
  if (fine) quad(out, 'paint', f, [-1.1, 2.96, top[1]], [1.1, 2.96, top[1]], [1.1, 2.96, -top[1]], [-1.1, 2.96, -top[1]], BRICK);
  // The stair, carpeted green, between two walls.
  if (detail) {
    const steps = pick(detail, 1, 1, 5, 10), z0 = 6.4, z1 = 2.9;
    for (let i = 0; i < steps; i++) {
      const y0 = (2.9 * i) / steps, y1 = (2.9 * (i + 1)) / steps, a = z0 - ((z0 - z1) * i) / steps, b = z0 - ((z0 - z1) * (i + 1)) / steps;
      if (steps === 1) quad(out, 'paint', f, [-1.1, 0, z0], [1.1, 0, z0], [1.1, 2.9, z1], [-1.1, 2.9, z1], GREEN);
      else {
        quad(out, 'paint', f, [-1.1, y0, a], [1.1, y0, a], [1.1, y1, a], [-1.1, y1, a], GREEN);
        quad(out, 'paint', f, [-1.1, y1, a], [1.1, y1, a], [1.1, y1, b], [-1.1, y1, b], GREEN);
      }
    }
    for (const s of [1, -1]) {
      const [l, r] = s > 0 ? [1.1, 1.5] : [-1.5, -1.1];
      const lo = 0.75, hi = 3.55;
      quad(out, 'white', f, [l, lo, z0 + 0.2], [r, lo, z0 + 0.2], [r, hi, z1], [l, hi, z1], SHADE);
      quad(out, 'white', f, [r, -0.6, z0 + 0.2], [r, -0.6, z1], [r, hi, z1], [r, lo, z0 + 0.2], SHADE);
      quad(out, 'white', f, [l, -0.6, z1], [l, -0.6, z0 + 0.2], [l, lo, z0 + 0.2], [l, hi, z1], SHADE);
      quad(out, 'white', f, [l, -0.6, z0 + 0.2], [r, -0.6, z0 + 0.2], [r, lo, z0 + 0.2], [l, lo, z0 + 0.2], SHADE);
      quad(out, 'white', f, [r, 2.6, z1], [l, 2.6, z1], [l, hi, z1], [r, hi, z1], SHADE);
    }
    // White corner piers, slim red posts and the dark ceiling.
    for (const a of [1, -1]) for (const b of [1, -1]) {
      const x = a * 2.95, z = b * 2.45, w = detail > 1 ? 0.24 : 0.32;
      if (fine) {
        box(out, 'white', f, [x - w, 2.9, z - w], [x + w, 5.75, z + w], WHITE, { top: false });
        box(out, 'white', f, [x - a * 0.72 - w * 0.8, 2.9, z - w * 0.8], [x - a * 0.72 + w * 0.8, 5.75, z + w * 0.8], WHITE, { top: false });
        box(out, 'paint', f, [a * 1.2 - 0.12, 2.9, z - 0.12], [a * 1.2 + 0.12, 5.75, z + 0.12], RED, { top: false });
      } else box(out, 'white', f, [x - w, 2.9, z - w], [x + w, 5.7, z + w], WHITE, { top: false });
    }
    if (fine) {
      // The altar and its seated image, seen as shapes in the shade.
      box(out, 'paint', f, [-1.4, 2.9, -2.4], [1.4, 3.9, -1.5], DARK);
      square(out, 'gold', ...f.xz(0, -1.95), 0, [[3.9, 0.5], [4.15, 0.52], [4.2, 0.36], [4.75, 0.26], [4.85, 0.12], [5.2, 0.13], [5.4, 0]], GOLDDEEP);
      quad(out, 'paint', f, [-3.1, 5.75, -2.6], [3.1, 5.75, -2.6], [3.1, 5.75, 2.6], [-3.1, 5.75, 2.6], DARK);
    } else quad(out, 'paint', f, [-3.1, 5.7, -2.6], [3.1, 5.7, -2.6], [3.1, 5.7, 2.6], [-3.1, 5.7, 2.6], DARK);
  }
  skirtRoof(out, f, 4.15, 3.75, 1.35, 1.9, 5.75, 7.55, detail, [3.05, 2.55, 0.25]);
  box(out, 'paint', f, [-1.4, 7.3, -1.95], [1.4, 8, 1.95], GABLE, { top: false });
  gabled(out, f, { hw: 2, hl: 2.5, yE: 7.75, yP: 10.15 }, detail);
}

/** A gate of the cloister: white, with a gilt arch on both faces and three roofs. */
function gate(out, f, detail) {
  const W = 3.15, D = 4.5, H = 5.2;
  if (!detail) {
    box(out, 'white', f, [-W, -1, -D], [W, H, D], WHITE);
    const [x, z] = f.xz(0, 0);
    square(out, 'tile', x, z, 0, [[5.1, 4.4], [6.8, 2.1], [6.8, 2.6], [9, 0.5], [9.1, 0.4], [11.1, 0]].filter((_, i) => i !== 3), TILERED);
    return;
  }
  if (detail < 2) {
    box(out, 'white', f, [-W, -1, -D], [W, H, D], WHITE);
    for (const s of [1, -1]) {
      const S = side(f, [-W * s, D * s], [W * s, D * s]);
      quad(out, 'gold', f, S.q(W - 1.7, 0, 0.12), S.q(W + 1.7, 0, 0.12), S.q(W + 1.7, 4.1, 0.12), S.q(W - 1.7, 4.1, 0.12), GOLD);
      quad(out, 'paint', f, S.q(W - 1.05, 0, 0.24), S.q(W + 1.05, 0, 0.24), S.q(W + 1.05, 3.4, 0.24), S.q(W - 1.05, 3.4, 0.24), DARK);
    }
  } else {
    const n = detail === 3 ? 10 : 6, r = 1.1, y0 = 2.45, big = 1.72;
    const arch = (R) => Array.from({ length: n + 1 }, (_, i) => { const a = Math.PI * (1 - i / n); return [R * Math.cos(a), y0 + R * Math.sin(a)]; });
    const [a, b] = [arch(r), arch(big)];
    for (const s of [1, -1]) {
      const S = side(f, [-W * s, D * s], [W * s, D * s]), Q = ([x, y], d) => S.q(W + x, y, d);
      // The wall round the opening, then the gilt arch standing before it.
      quad(out, 'white', f, Q([-W, -1], 0), Q([-r, -1], 0), Q([-r, y0], 0), Q([-W, y0], 0), WHITE);
      quad(out, 'white', f, Q([r, -1], 0), Q([W, -1], 0), Q([W, y0], 0), Q([r, y0], 0), WHITE);
      const top = Array.from({ length: n + 1 }, (_, i) => (i === 0 ? [-W, y0] : i === n ? [W, y0] : [-W + (2 * W * i) / n, H]));
      for (let i = 0; i < n; i++) patch(out, 'white', f, Q(a[i], 0), Q(a[i + 1], 0), Q(top[i + 1], 0), Q(top[i], 0), WHITE);
      tri(out, 'white', f.p(...Q([-W, y0], 0)), f.p(...Q(top[1], 0)), f.p(...Q([-W, H], 0)), WHITE);
      tri(out, 'white', f.p(...Q([W, y0], 0)), f.p(...Q([W, H], 0)), f.p(...Q(top[n - 1], 0)), WHITE);
      const d = 0.28;
      for (let i = 0; i < n; i++) {
        quad(out, 'gold', f, Q(a[i], d), Q(a[i + 1], d), Q(b[i + 1], d), Q(b[i], d), GOLD);
        quad(out, 'gold', f, Q(b[i], d), Q(b[i + 1], d), Q(b[i + 1], 0), Q(b[i], 0), GOLD);
        quad(out, 'gold', f, Q(a[i + 1], d), Q(a[i], d), Q(a[i], 0), Q(a[i + 1], 0), GOLDDEEP);
      }
      for (const e of [1, -1]) {
        const [l, k] = e > 0 ? [W + r, W + big] : [W - big, W - r];
        slab(out, 'gold', S, l, k, -1, y0, 0, d, GOLD, { bottom: false });
        slab(out, 'gold', S, l - 0.12, k + 0.12, -1, 0.5, 0, d + 0.12, GOLDPALE, { bottom: false });
        slab(out, 'gold', S, l - 0.12, k + 0.12, y0 - 0.25, y0 + 0.05, 0, d + 0.12, GOLDPALE);
        slab(out, 'white', S, W + e * (W - 0.35) - 0.35, W + e * (W - 0.35) + 0.35, 0.9, H, 0, 0.14, WHITE, { bottom: false, top: false });
        slab(out, 'white', S, W + e * (W - 0.35) - 0.5, W + e * (W - 0.35) + 0.5, -1, 0.9, 0, 0.26, WHITE, { bottom: false });
      }
      leaf(out, 'gold', S, W, 0.8, y0 + big - 0.1, 0.95, 0.16, 0.2, 3, GOLDPALE);
    }
    // The two steps before the gate, and the passage.
    box(out, 'paint', f, [-2.4, -1, D], [2.4, -0.1, D + 1.5], BRICK);
    box(out, 'paint', f, [-2.7, -1, D], [2.7, -0.27, D + 1.9], BRICK);
    quad(out, 'white', f, [r, -0.2, -D], [r, -0.2, D], [r, y0, D], [r, y0, -D], SHADE);
    quad(out, 'white', f, [-r, -0.2, D], [-r, -0.2, -D], [-r, y0, -D], [-r, y0, D], SHADE);
    for (let i = 0; i < n; i++) quad(out, 'white', f, [a[i + 1][0], a[i + 1][1], D], [a[i][0], a[i][1], D], [a[i][0], a[i][1], -D], [a[i + 1][0], a[i + 1][1], -D], SHADE);
    quad(out, 'paint', f, [-r, 0.07, D], [r, 0.07, D], [r, 0.07, -D], [-r, 0.07, -D], BRICK);
    quad(out, 'paint', f, [-r, -0.6, D], [r, -0.6, D], [r, 0.07, D], [-r, 0.07, D], BRICK);
    quad(out, 'white', f, [W, -1, D], [W, -1, -D], [W, H, -D], [W, H, D], WHITE);
    quad(out, 'white', f, [-W, -1, -D], [-W, -1, D], [-W, H, D], [-W, H, -D], WHITE);
  }
  const lean = 1.05;
  skirtRoof(out, f, 3.85, 3.85 + lean, 1.95, 1.95 + lean, 5.2, 6.6, detail, [W - 0.1, D - 0.1, 0.2], TILERED);
  box(out, 'paint', f, [-1.75, 6.2, -1.75 - lean * 0.8], [1.75, 7.2, 1.75 + lean * 0.8], DARK, { top: false });
  skirtRoof(out, f, 2.3, 2.3 + lean * 0.7, 1.15, 1.15 + lean * 0.5, 6.95, 7.85, detail, [1.7, 1.7 + lean * 0.7, 0.15], TILERED);
  box(out, 'paint', f, [-1, 7.6, -1.35], [1, 8.3, 1.35], DARK, { top: false });
  skirtRoof(out, f, 1.45, 1.8, 0.4, 0.5, 8.1, 9.1, detail, [0.95, 1.3, 0.12], TILERED);
  const [x, z] = f.xz(0, 0);
  pinnacle(out, x, z, 9, 1.25, 2.2, detail);
}

// ---------------------------------------------------------------------------------- the cloister

const C = [0.2, -0.6];
const rect = (hx, hz, y) => [[C[0] - hx, y, C[1] + hz], [C[0] + hx, y, C[1] + hz], [C[0] + hx, y, C[1] - hz], [C[0] - hx, y, C[1] - hz]];
/** A band round the cloister between two rectangles, seen from outside, or from the court; `gap` leaves out the gates. */
const band = (out, slot, a, b, color, inside = false, gap = 0) => {
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4, k = i % 2 ? 2 : 0;
    const cut = (p, q, v) => { const t = (v - p[k]) / (q[k] - p[k]); return p.map((x, n) => x + (q[n] - x) * t); };
    const put = (p, q, r, s) => (inside ? quad(out, slot, O, q, p, s, r, color) : quad(out, slot, O, p, q, r, s, color));
    if (!gap) put(a[i], a[j], b[j], b[i]);
    else {
      const s = Math.sign(a[j][k] - a[i][k]);
      put(a[i], cut(a[i], a[j], -s * gap), cut(b[i], b[j], -s * gap), b[i]);
      put(cut(a[i], a[j], s * gap), a[j], b[j], cut(b[i], b[j], s * gap));
    }
  }
};
function cloister(out, detail) {
  const X = 49.3, Z = 47.3;
  // The lawn, the brick walk along the foot of the cloister, and the way in.
  band(out, 'paint', rect(41.4, 40.2, 0), rect(27, 27, 0), LAWN);
  if (detail > 1) {
    band(out, 'paint', rect(41.4, 40.2, 0.07), rect(39.6, 38.4, 0.07), BRICK);
    band(out, 'paint', rect(39.6, 38.4, 0.07), rect(39.6, 38.4, -0.1), BRICK, true);
  }
  const gap = detail > 1 ? 3.1 : 0;
  // Outside: a white wall under a long slope of tiles.
  band(out, 'white', rect(X - 1.3, Z - 1.3, -1.2), rect(X - 1.3, Z - 1.3, 2.4), WHITE, false, gap);
  band(out, 'tile', rect(X, Z, 1.9), rect(X - 4, Z - 3.7, 4.4), TILE, false, gap);
  band(out, 'tile', rect(X - 8.3, Z - 7.4, 2.6), rect(X - 4, Z - 3.7, 4.4), TILE, true, gap);
  if (detail) {
    band(out, 'paint', rect(X, Z, 1.68), rect(X, Z, 1.9), RED, false, gap);
    band(out, 'paint', rect(X - 1.3, Z - 1.3, 2.45), rect(X, Z, 1.68), RED, false, gap);
    band(out, 'paint', rect(X - 8.3, Z - 7.4, 2.36), rect(X - 8.3, Z - 7.4, 2.6), RED, true, gap);
    band(out, 'paint', rect(X - 6, Z - 5.4, 3.4), rect(X - 8.3, Z - 7.4, 2.36), DARK, true, gap);
    band(out, 'paint', rect(X - 2.8, Z - 2.8, 3.4), rect(X - 6, Z - 5.4, 3.4), DARK, true, gap);
    // The gilt band along the ridge.
    const w = 0.22;
    band(out, 'gold', rect(X - 4 + w, Z - 3.7 + w, 4.1), rect(X - 4 + w, Z - 3.7 + w, 4.62), GOLD, false, gap);
    band(out, 'gold', rect(X - 4 - w, Z - 3.7 - w, 4.1), rect(X - 4 - w, Z - 3.7 - w, 4.62), GOLD, true, gap);
    band(out, 'gold', rect(X - 4 + w, Z - 3.7 + w, 4.62), rect(X - 4 - w, Z - 3.7 - w, 4.62), GOLD, false, gap);
  }
  // Toward the court: a floor on a moulded white base, a row of columns, and the wall behind.
  const i = [X - 7.6, Z - 6.7];
  band(out, 'white', rect(X - 2.8, Z - 2.8, 0.6), rect(X - 2.8, Z - 2.8, 3.5), SHADE, true, gap);
  band(out, 'white', rect(i[0], i[1], 0.8), rect(X - 2.8, Z - 2.8, 0.8), SHADE, true, gap);
  if (detail < 2) band(out, 'white', rect(i[0], i[1], -0.6), rect(i[0], i[1], 0.8), WHITE, true, gap);
  else {
    const rows = [[0.25, -0.6], [0.25, 0.25], [0, 0.35], [0, 0.6], [0.16, 0.68], [0.16, 0.8], [0, 0.8]];
    for (let j = 0; j + 1 < rows.length; j++) band(out, 'white', rect(i[0] - rows[j][0], i[1] - rows[j][0], rows[j][1]), rect(i[0] - rows[j + 1][0], i[1] - rows[j + 1][0], rows[j + 1][1]), WHITE, true, gap);
  }
  if (detail < 2) return;
  const n = 24;
  for (const [k, S] of around(frame(C[0], C[1], 0), i[0] - 0.05 + 0.35, i[1] - 0.05 + 0.35).entries()) {
    for (let j = 0; j <= n; j++) {
      const u = 0.1 + ((S.length - 0.2) * j) / n;
      const mid = u - S.length / 2 - (k === 0 ? -C[0] : k === 1 ? C[1] : k === 2 ? C[0] : -C[1]);
      if (Math.abs(mid) < 3.3 || j === n) continue;
      const p = S.q(u, 0, 0), f = S.f;
      box(out, 'white', f, [p[0] - 0.2, 0.8, p[2] - 0.2], [p[0] + 0.2, 2.95, p[2] + 0.2], WHITE, { top: false });
      if (detail < 3) continue;
      // The gilt strut from the column out to the eave.
      const q = (du, y, d) => S.q(u + du, y, d);
      quad(out, 'gold', f, q(0.1, 1.25, -0.25), q(-0.1, 1.25, -0.25), q(-0.1, 2.42, -0.85), q(0.1, 2.42, -0.85), GOLD);
      quad(out, 'paint', f, q(-0.1, 1.25, -0.22), q(0.1, 1.25, -0.22), q(0.1, 2.44, -0.8), q(-0.1, 2.44, -0.8), RED);
    }
  }
}

function build(out, detail) {
  cloister(out, detail);
  stupa(out, detail);
  for (const f of turned(29.2)) pavilion(out, f, detail);
  const at = [frame(0, 44.9, 0, [0, 1]), frame(45.1, 0, 0, [1, 0]), frame(0, -44.9 - 0.8, 0, [0, -1]), frame(-45.1, 0, 0, [-1, 0])];
  for (const [i, f] of at.entries()) {
    gate(out, f, detail);
    if (detail < 2) continue;
    // The tiled way from the gate to the pavilion.
    const far = [-4.4, -4.6, -5.4, -4.6][i], near = -9.6;
    quad(out, 'paint', f, [-1.8, 0.1, far], [1.8, 0.1, far], [1.8, 0.1, near], [-1.8, 0.1, near], BRICK);
    quad(out, 'paint', f, [1.8, -0.1, far], [1.8, -0.1, near], [1.8, 0.1, near], [1.8, 0.1, far], BRICK);
    quad(out, 'paint', f, [-1.8, -0.1, near], [-1.8, -0.1, far], [-1.8, 0.1, far], [-1.8, 0.1, near], BRICK);
  }
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['paint', 'white', 'tile', 'gold'] });
export const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
