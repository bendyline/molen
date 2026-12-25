/**
 * Miaoying Temple in Beijing: the White Pagoda of 1279 on its raised court, and the halls on the axis before it.
 *
 * Frame (footprint.json): origin on the axis of the pagoda, +Z along the temple's axis to the gate in the south;
 * Y = 0 is the level of the lower courts. The pagoda's court stands 2 m higher. The pagoda: a base of two moulded
 * thrones whose sides step back twice toward each corner, a ring of 24 lotus petals, the great white vase, thirteen
 * rings, a bronze canopy 9.7 m across with its fringe of 36 plates, and a gilt finial 50.9 m up. Published figures and
 * photographs disagree by a tenth about the vase (18.4 m, against 19 to 20 m beside the published height); it is drawn
 * 19 m across. The plan of the thrones and the profile above them are measured in two photographs. Halls take their eaves from the mapped outlines (hall.mjs draws them); the
 * last hall stands between two low L-shaped wings.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { fan } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { bayWall, columns, roof, shape } from './hall.mjs';
import { around, bar, box, flat, flight, frame, lathe, patch, pick, quad, quad4, rgb, side, slab } from './wa.mjs';

export const surfaces = {
  plaster: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9 },
  tile: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.75 },
  stone: { slot: 'foundation', graph: 'stone_limestone', roughness: 0.85 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.65 },
  dark: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.7 },
  bronze: { slot: 'door', graph: 'metal_bronze_cast', roughness: 0.5 },
};

const WHITE = rgb('ece8dd'),
  WHITE2 = rgb('ddd8cb'),
  LINE = rgb('b9b4a6'),
  IRON = rgb('3d3a32'),
  CANOPY = rgb('4c4d48'),
  PLATE = rgb('5f625b'),
  GILT = rgb('a5793c'),
  GILT2 = rgb('76592f'),
  RED = rgb('943a2b'),
  WALLRED = rgb('97473a'),
  STONE = rgb('b3ab9b'),
  BRICK = rgb('8c867a'),
  MARBLE = rgb('d9d5ca'),
  PAVE = rgb('9b978d');
const HALL = {
  tile: rgb('868276'),
  rib: rgb('97948a'),
  disc: rgb('a3a096'),
  edge: rgb('6f6b61'),
  ridge: rgb('8c887d'),
  horn: rgb('7c786e'),
  soffit: rgb('3d4a3d'),
  board: rgb('8f3325'),
  rafter: rgb('47705a'),
  tip: rgb('c08a3e'),
  gable: RED,
  barge: rgb('8a2f22'),
  stud: rgb('c29446'),
  wall: WALLRED,
  sill: rgb('a39c8e'),
  wood: RED,
  leaf: rgb('9c4030'),
  frame: rgb('8a3226'),
  lattice: rgb('a9513c'),
  pane: rgb('3c2a22'),
  deep: rgb('17110e'),
  gilt: rgb('c4934a'),
  over: rgb('3f6b62'),
};
const range = (n) => Array.from({ length: n }, (_, i) => i);
const G = frame(0, 0, 0);

// ------------------------------------------------------------------------------------- the pagoda

/**
 * A square whose sides step back twice toward each corner, counterclockwise from outside: the middle of a side stands at
 * w, the next stretches (each `s` long) at w - p and w - 2p. Without the first step (`once`) for a distant level.
 */
function redent(w, [s, p], once = false) {
  const c = w - 2 * p,
    b = c - 2 * s,
    m = w - p;
  const q = !s ? [[w, w]] : once ? [[w, b + s], [c, b + s], [c, c], [b + s, c], [b + s, w]] : [[w, b], [m, b], [m, b + s], [c, b + s], [c, c], [b + s, c], [b + s, m], [b, m], [b, w]];
  const turn = ([x, z], k) => (k === 0 ? [x, z] : k === 1 ? [-z, x] : k === 2 ? [-x, -z] : [z, -x]);
  const ring = [];
  for (let k = 0; k < 4; k++) for (const p of q) ring.push(turn(p, k));
  return ring.reverse();
}
/** Walls and ledges of a throne: a profile of [height, half width] drawn round the recessed square. */
function throne(out, profile, s, color, once = false) {
  for (let j = 0; j + 1 < profile.length; j++) {
    const [y0, w0, c] = profile[j],
      [y1, w1] = profile[j + 1],
      A = redent(w0, s, once),
      B = redent(w1, s, once);
    A.forEach((p, i) => {
      const n = (i + 1) % A.length;
      quad4(out, 'plaster', [p[0], y0, p[1]], [A[n][0], y0, A[n][1]], [B[n][0], y1, B[n][1]], [B[i][0], y1, B[i][1]], c ?? color);
    });
  }
}
/** Small posts on the waist of a throne, at both ends of every stretch of a side. */
function pilasters(out, w, s, y0, y1, detail, scale = 1) {
  if (detail < 2) return;
  const ring = redent(w, s);
  ring.forEach((p, i) => {
    const S = side(G, p, ring[(i + 1) % ring.length]),
      L = S.length,
      r = 0.2 * scale;
    if (L < 1.5 * s[1]) return;
    for (const u of [r, L - r]) {
      if (detail < 3) {
        flat(out, 'plaster', S, u - r, u + r, y0, y1, 0.1, WHITE);
        continue;
      }
      slab(out, 'plaster', S, u - r, u + r, y0, y1, 0, 0.12 * scale, WHITE, { bottom: false, top: false });
      for (const [v0, v1] of [[y0, y0 + 0.22 * scale], [y1 - 0.22 * scale, y1]]) slab(out, 'plaster', S, u - r, u + r * 1.35, v0, v1, 0, 0.18 * scale, WHITE);
    }
  });
}
/** The iron lamps along the edge of the base: at the corners of every step, and between them. */
function lamps(out, w, s, y, detail) {
  if (detail < 2) return;
  const ring = redent(w, s);
  ring.forEach((p, i) => {
    const q = ring[(i + 1) % ring.length],
      L = Math.hypot(q[0] - p[0], q[1] - p[1]);
    if (L < 1.5 * s[1]) return;
    for (const t of L > 1.3 * s[0] ? [0.04, 0.5, 0.96] : detail > 2 ? [0.04, 0.5] : [0.3]) {
      const at = [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t];
      if (detail === 3) {
        lathe(out, 'bronze', at, [[y, 0.2, 0.2], [y + 0.12, 0.13, 0.13], [y + 0.22, 0.2, 0.2], [y + 0.52, 0.17, 0.17]], 4, IRON, { capTop: false, rotation: Math.PI / 4 });
        lathe(out, 'bronze', at, [[y + 0.5, 0.33, 0.33], [y + 0.72, 0.12, 0.12], [y + 0.95, 0.02, 0.02]], 4, IRON, { capTop: false, capBottom: true, rotation: Math.PI / 4 });
      } else lathe(out, 'bronze', at, [[y, 0.24, 0.24], [y + 0.9, 0.06, 0.06]], 4, IRON, { capTop: false });
    }
  });
}

function pagoda(out, detail) {
  const n = pick(detail, 10, 14, 16, 32),
    O = [0, 0],
    s = [3.6, 0.78];
  const L = (list, color, sides = n, slot = 'plaster') => lathe(out, slot, O, list.map(([y, r]) => [y, r, r]), sides, color);
  // Guard wall, then the two thrones; each one a foot, a waist and a head that steps out.
  if (detail < 1) {
    for (const [w, c, y0, y1] of [[14.6, 14, 1.8, 4.2], [13.2, 12.4, 4.2, 9.2], [12, 11.3, 9.2, 14.2]]) throne(out, [[y0, c], [y1, w - 0.6], [y1, 7]], [0, 0], WHITE2);
  } else if (detail < 2) {
    throne(out, [[1.8, 14.9], [4.2, 14.9], [4.2, 12.9], [8.2, 12.6], [9.2, 13.4], [9.2, 11.7], [13.1, 11.3], [14.2, 12.2], [14.2, 8.8]], s, WHITE2, true);
  } else if (detail < 3) {
    throne(out, [[1.8, 14.9], [4.2, 14.9], [4.2, 13.2], [5.5, 13.2], [5.7, 12.5], [8.2, 12.5], [8.7, 13.4], [9.2, 13.4], [9.2, 12.1], [10.6, 12], [10.8, 11.2], [13.1, 11.2], [13.6, 12.2], [14.2, 12.2], [14.2, 8.8]], s, WHITE2);
    pilasters(out, 12.5, s, 5.7, 8.2, detail);
    pilasters(out, 11.2, s, 10.8, 13.1, detail);
    lamps(out, 12, s, 14.16, detail);
  } else {
    throne(out, [[1.8, 14.85], [4.0, 14.85], [4.0, 15], [4.2, 15], [4.2, 13.35]], s, WHITE2);
    throne(out, [[4.2, 13.35], [4.7, 13.35], [4.7, 13.2], [5.1, 13.15], [5.4, 12.9], [5.6, 12.9], [5.6, 12.6], [5.8, 12.45], [7.9, 12.45], [8.05, 12.6], [8.05, 12.8], [8.3, 12.9], [8.55, 13.2], [8.65, 13.2], [8.65, 13.45], [9.15, 13.45], [9.2, 11.8]], s, WHITE2);
    throne(out, [[9.2, 12.15], [9.7, 12.15], [9.7, 12], [10.1, 11.95], [10.4, 11.7], [10.6, 11.7], [10.6, 11.4], [10.8, 11.2], [12.85, 11.2], [13, 11.35], [13, 11.55], [13.2, 11.7], [13.5, 11.95], [13.6, 11.95], [13.6, 12.2, WHITE], [14.15, 12.2, WHITE], [14.2, 8.8]], s, WHITE2);
    pilasters(out, 12.45, s, 5.8, 7.95, detail);
    pilasters(out, 11.2, s, 10.8, 12.9, detail);
    lamps(out, 11.95, s, 14.16, detail);
  }
  // The lotus: a flared drum behind, 24 swelling petals on it.
  if (detail < 1) L([[14.15, 10.6], [16.2, 9.5], [17.8, 8.95], [26, 9.5], [27.8, 8.8], [28.6, 5.8]], WHITE);
  else L([[14.15, 10.5], [15.2, 10.35], [16.2, 9.55]], WHITE2);
  if (detail > 1) {
    const m = detail === 3 ? 5 : 3,
      k = detail === 3 ? 4 : 2;
    for (let p = 0; p < 24; p++) {
      const at = (i, j) => {
        const u = (i / m) * 2 - 1,
          t = j / k,
          a = ((p + 0.5 + u * 0.49 * (1 - 0.3 * Math.pow(t, 3))) * 2 * Math.PI) / 24,
          bulge = 0.62 * Math.sqrt(Math.max(0, 1 - u * u)) * Math.sin(Math.PI * Math.min(1, 0.25 + t * 0.75)),
          r = 10.46 - 0.88 * t + bulge;
        return [r * Math.cos(a), 14.17 + 2.15 * t * (1 - 0.22 * u * u), -r * Math.sin(a)];
      };
      for (let i = 0; i < m; i++) for (let j = 0; j < k; j++) quad4(out, 'plaster', at(i, j), at(i + 1, j), at(i + 1, j + 1), at(i, j + 1), p % 3 ? WHITE : WHITE2);
    }
  }
  // Five rings, then the vase: widest near the shoulder.
  const rings = detail > 1 ? [[16.0, 9.85], [16.35, 9.75], [16.35, 9.63], [16.7, 9.52], [16.7, 9.42], [17.05, 9.31], [17.05, 9.23], [17.4, 9.13], [17.4, 9.06], [17.8, 8.98]] : [[16.0, 9.85], [16.7, 9.4], [17.8, 8.98]];
  if (detail) L(rings, WHITE);
  const vase = detail > 1
    ? [[17.8, 8.96], [19.5, 9.04], [21.4, 9.2], [23.4, 9.36], [24.9, 9.47], [26, 9.5], [26.85, 9.42], [27.45, 9.14], [27.9, 8.68], [28.2, 8.05], [28.42, 7.1], [28.6, 5.8]]
    : [[17.8, 8.96], [21.4, 9.2], [26, 9.5], [27.45, 9.14], [28.2, 8.05], [28.6, 5.8]];
  if (detail) L(vase, WHITE);
  // The small throne on the shoulder.
  const s2 = [1.5, 0.52];
  if (detail < 1) throne(out, [[28.5, 5.3], [31.1, 5.9], [31.1, 3.6]], [0, 0], WHITE2);
  else if (detail < 3) {
    throne(out, detail > 1 ? [[28.45, 5.6], [30.1, 5.6], [30.55, 6.25], [31.1, 6.25], [31.1, 4.5]] : [[28.45, 5.5], [30.2, 5.7], [31.1, 6.25], [31.1, 4.5]], s2, WHITE2, detail < 2);
    pilasters(out, 5.6, s2, 28.6, 30.1, detail, 0.8);
  }
  else {
    throne(out, [[28.45, 5.85], [28.7, 5.85], [28.8, 5.55], [29.95, 5.55], [30.05, 5.7], [30.05, 5.85], [30.3, 6.08], [30.5, 6.12], [30.5, 6.28, WHITE], [31.05, 6.28, WHITE], [31.1, 4.5]], s2, WHITE2);
    pilasters(out, 5.55, s2, 28.8, 30, detail, 0.8);
  }
  // The thirteen rings, each leaning in under the next.
  if (detail) L([[31, 5.76], [31.45, 5.86], [31.9, 5.76]], WHITE2);
  const y0 = 31.9,
    y1 = 42.9,
    R = (t) => 5.72 - 3.57 * t;
  if (detail < 1) L([[31, 5.65], [36.5, 4.15], [44.9, 2.0]], WHITE);
  else
    for (let i = 0; i < 13; i += detail > 1 ? 1 : 2) {
      const a = 1 - Math.pow(1 - i / 13, 1.12),
        b = 1 - Math.pow(1 - Math.min(13, i + (detail > 1 ? 1 : 2)) / 13, 1.12),
        ya = y0 + (y1 - y0) * a,
        yb = y0 + (y1 - y0) * b,
        lip = Math.min(0.14, (yb - ya) * 0.2);
      if (detail < 3) {
        L([[ya, R(a) - 0.02], [yb, R(b) + 0.13]], i % 4 < 2 ? WHITE : WHITE2);
        if (detail === 2) L([[yb, R(b) + 0.13], [yb, R(b) - 0.06]], LINE);
        continue;
      }
      L([[ya, R(a) - 0.02], [yb - lip, R(b) + 0.04]], i % 3 === 1 ? WHITE2 : WHITE);
      L([[yb - lip, R(b) + 0.04], [yb - lip, R(b) + 0.14], [yb, R(b) + 0.1], [yb, R(b) - 0.06]], LINE);
    }
  if (detail) L([[42.8, 2.14], [44.9, 2.02]], WHITE);
  if (detail > 2) for (const y of [43.2, 43.8]) L([[y, 2.14], [y, 2.24], [y + 0.12, 2.22], [y + 0.12, 2.1]], LINE);
  canopy(out, detail);
}

function canopy(out, detail) {
  const n = pick(detail, 9, 10, 18, 36),
    O = [0, 0],
    r = 4.85;
  const L = (list, color, sides = n, o) => lathe(out, 'bronze', O, list.map(([y, q]) => [y, q, q]), sides, color, o);
  // Timber disc with its bronze plates, pale along the rim.
  L([[44.9, 2.0], [45.55, r - 0.12]], IRON, n, { capTop: false });
  if (detail) L([[46.12, r + 0.08], [46.28, r + 0.06]], rgb('a9aaa4'), n, { capTop: false });
  L([[detail ? 46.28 : 46.15, r + 0.06], [46.75, 1.1]], CANOPY, n);
  if (detail < 2) L([[44.35, r], [46.15, r + 0.05]], PLATE, n, { capTop: false });
  else {
    // The fringe: 36 pierced plates with scalloped ends, a bell under each.
    for (let i = 0; i < 36; i++) {
      const at = (u, y, d = 0) => {
        const a = ((i + u) * 2 * Math.PI) / 36,
          q = r + 0.04 + d;
        return [q * Math.cos(a), y, -q * Math.sin(a)];
      };
      const P = (list, d, c) => fan(out, 'bronze', list.map(([u, y]) => at(u, y, d)), c);
      if (detail === 2) {
        P([[0.03, 44.75], [0.5, 44.3], [0.97, 44.75], [0.97, 46.15], [0.03, 46.15]], 0, PLATE);
        continue;
      }
      P([[0.02, 45.15], [0.98, 45.15], [0.98, 46.15], [0.02, 46.15]], 0, PLATE);
      for (const [a, b, y] of [[0.02, 0.22, 44.75], [0.27, 0.47, 44.42], [0.53, 0.73, 44.42], [0.78, 0.98, 44.75]]) P([[a, y + 0.12], [(a + b) / 2, y], [b, y + 0.12], [b, 45.15], [a, 45.15]], 0, PLATE);
      // Raised figures on the plate, seen as lighter and darker metal.
      P([[0.5, 45.3], [0.72, 45.62], [0.5, 45.98], [0.28, 45.62]], 0.03, CANOPY);
      for (const u of [0.13, 0.87]) P([[u - 0.05, 45.2], [u + 0.05, 45.2], [u + 0.05, 46.05], [u - 0.05, 46.05]], 0.02, CANOPY);
      const a = ((i + 0.5) * 2 * Math.PI) / 36;
      lathe(out, 'bronze', [(r + 0.04) * Math.cos(a), -(r + 0.04) * Math.sin(a)], [[43.98, 0.1, 0.1], [44.2, 0.06, 0.06], [44.42, 0.015, 0.015]], 5, IRON, { capTop: false });
    }
    // Iron struts from the rings up to the disc.
    const m = detail === 3 ? 12 : 8;
    for (let i = 0; i < m; i++) {
      const a = ((i + 0.5) * 2 * Math.PI) / m,
        d = [Math.cos(a), Math.sin(a)];
      bar(out, 'bronze', G, [d[0] * 2.45, 42.75, d[1] * 2.45], [d[0] * 4.0, 45.4, d[1] * 4.0], 0.09, 0.05, IRON, 0.05);
    }
  }
  // The gilt stupa on top.
  const k = pick(detail, 6, 6, 10, 18);
  if (detail < 1) L([[46.6, 0.95], [48.0, 0.85], [50.9, 0.06]], GILT2, 4);
  else if (detail < 2) L([[46.6, 0.8], [47.4, 1.0], [48.0, 0.62], [48.3, 0.7], [49.6, 0.4], [50.5, 0.3], [50.9, 0.02]], GILT2, k);
  else {
    L([[46.6, 1.15], [46.85, 1.1], [46.9, 0.78]], CANOPY, k);
    L([[46.9, 0.78], [47.15, 0.95], [47.55, 1.04], [47.95, 0.95], [48.1, 0.62]], GILT, k);
    L([[48.1, 0.5], [48.2, 0.72], [48.35, 0.74], [48.42, 0.5]], GILT2, k);
    L([[48.42, 0.45], [48.6, 0.6], [48.78, 0.62], [48.86, 0.42]], GILT2, k);
    L([[48.86, 0.38], [49.02, 0.5], [49.18, 0.51], [49.26, 0.34]], GILT2, k);
    L([[49.26, 0.3], [49.4, 0.42], [49.55, 0.42], [49.65, 0.26], [49.95, 0.2], [50.05, 0.3], [50.18, 0.12]], GILT2, k);
    L([[50.15, 0.1], [50.3, 0.27], [50.5, 0.32], [50.7, 0.26], [50.9, 0.03]], GILT, k);
  }
  if (detail < 3) return;
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) * Math.PI) / 4;
    bar(out, 'bronze', G, [Math.cos(a) * 0.35, 49.5, Math.sin(a) * 0.35], [Math.cos(a) * 4.7, 46.4, Math.sin(a) * 4.7], 0.045, 0.02, IRON, 0.025);
  }
}

// ------------------------------------------------------------------------------------- the raised court

/**
 * A wall from a to b with a tiled coping. Its section is drawn from the foot outside, over the top, to the foot inside.
 * `mitre` says how each end meets the next wall: 1 round an outer corner, -1 into an inner one, 0 stands free.
 */
function wallRun(out, a, b, y0, y1, detail, { from = -2, base = BRICK, mitre = [0, 0] } = {}) {
  const S = side(G, a, b),
    L = S.length,
    P = (e, y, d) => S.q(e ? L + mitre[1] * d : -mitre[0] * d, y, d),
    strip = (slot, d0, ya, d1, yb, c) => quad(out, slot, G, P(0, ya, d0), P(1, ya, d0), P(1, yb, d1), P(0, yb, d1), c),
    top = y1 + 0.42,
    k = detail < 2 ? 0.1 : 0.12;
  strip('stone', k, from, k, y0, base);
  strip('stone', k, y0, 0.06, y0, base);
  strip('plaster', 0.06, y0, 0.06, y1, WALLRED);
  strip('tile', 0.06, y1, 0.38, y1, HALL.edge);
  strip('tile', 0.38, y1, -0.12, top, HALL.tile);
  strip('tile', -0.12, top, -0.62, y1, HALL.tile);
  if (detail < 2) return;
  strip('tile', -0.62, y1, -0.3, y1, HALL.edge);
  strip('plaster', -0.3, y1, -0.3, y0, WALLRED);
  strip('stone', -0.3, y0, -0.35, y0, base);
  strip('stone', -0.35, y0, -0.35, from, base);
  for (const e of [0, 1]) {
    if (mitre[e]) continue;
    for (const [slot, d0, d1, ya, yb, dt, c] of [['stone', -0.35, k, from, y0, 0, base], ['plaster', -0.3, 0.06, y0, y1, 0, WALLRED], ['tile', -0.62, 0.38, y1, top, 0.5, HALL.edge]]) {
      const q = [P(e, ya, d0), P(e, yb, d0 + dt), P(e, yb, d1 - dt), P(e, ya, d1)];
      if (!e) q.reverse();
      patch(out, slot, G, ...q, c);
    }
  }
  if (detail < 3) return;
  const lap = mitre.map((m) => (m > 0 ? 0.11 : 0)); // the ridge tiles of two walls cross at an outer corner
  bar(out, 'tile', G, S.q(-lap[0] + mitre[0] * 0.12, top, -0.12), S.q(L + lap[1] - mitre[1] * 0.12, top, -0.12), 0.24, 0.16, HALL.ridge);
  const f = (u, y, d) => S.q(u, y, d),
    n = Math.round(L / 0.95);
  for (let i = 0; i < n; i++) {
    const u = ((i + 0.5) / n) * L;
    for (const [d0, d1] of [[0.4, -0.05], [-0.64, -0.19]]) {
      const q = [f(u - 0.07, y1 + 0.04, d0), f(u + 0.07, y1 + 0.04, d0), f(u + 0.07, y1 + 0.46, d1), f(u - 0.07, y1 + 0.46, d1)];
      if (d0 < 0) q.reverse();
      quad(out, 'tile', G, ...q, HALL.rib);
    }
  }
}
function court(out, detail) {
  const y = 2,
    X = 21.2,
    Zn = -20.6,
    Zm = 18.7,
    W = 12.6,
    Zs = 36.2;
  // The floor of the raised court.
  quad4(out, 'stone', [-X, y, Zm], [X, y, Zm], [X, y, Zn], [-X, y, Zn], PAVE);
  quad4(out, 'stone', [-W, y, Zs], [W, y, Zs], [W, y, Zm], [-W, y, Zm], PAVE);
  const g = 1.6,
    ring = [[g, Zs], [W, Zs], [W, Zm], [X, Zm], [X, Zn], [-X, Zn], [-X, Zm], [-W, Zm], [-W, Zs], [-g, Zs]];
  if (detail < 1) {
    for (let i = 0; i + 1 < ring.length; i++) flat(out, 'plaster', side(G, ring[i], ring[i + 1]), 0, Math.hypot(ring[i + 1][0] - ring[i][0], ring[i + 1][1] - ring[i][1]), -1, 4.6, 0, WALLRED);
    flat(out, 'stone', side(G, [-g, Zs], [g, Zs]), 0, 2 * g, -1, y, 0, BRICK);
    return;
  }
  // Which way the wall turns at each corner: 1 round the court, -1 back into it, 0 at the two ends by the steps.
  const bend = ring.map((p, i) => {
    const [a, b] = [ring[i - 1], ring[i + 1]];
    return a && b ? Math.sign((p[0] - a[0]) * (p[1] - b[1]) - (p[1] - a[1]) * (p[0] - b[0])) : 0;
  });
  for (let i = 0; i + 1 < ring.length; i++) wallRun(out, ring[i], ring[i + 1], y, 4.3, detail, { mitre: [bend[i], bend[i + 1]] });
  flight(out, 'stone', G, g, Zs, y, Zs + 4.2, 0, 13, detail, STONE, { side: MARBLE, wall: detail > 1 ? 0.35 : 0 });
  // A small tiled gate over the steps.
  const f = frame(0, Zs - 0.12, y);
  for (const s of [-1, 1]) box(out, 'plaster', f, [s * (g + 0.25) - 0.4, 0, -0.5], [s * (g + 0.25) + 0.4, 3.1, 0.5], WALLRED);
  box(out, 'paint', f, [-g, 2.6, -0.3], [g, 3.1, 0.3], HALL.over, { bottom: true });
  const o = shape({ hx: 2.8, hz: 1.25, yE: 3.2, yR: 4.1, tx: 2.8, gable: 1, gv: 2.8, sag: 0.2, lift: 0 });
  roof(out, f, o, detail, { wall: [2.25, 0.5, 3.1], c: { ...HALL, gable: WALLRED }, thick: 0.16, gap: 0.4, ridge: 0.3, horn: 0.55, rafters: 0, hip: 0.2 });
  for (const [x, z] of [[-17.5, 15.1], [17.5, 15.1], [-17.5, -16.9], [17.5, -16.9]]) pavilion(out, x, z, y, detail);
}
/** The four small pavilions at the corners of the court. */
function pavilion(out, x, z, y, detail) {
  const f = frame(x, z, y),
    h = 2.05,
    o = shape({ hx: 2.95, hz: 2.95, yE: 3.35, yR: 5.6, tx: 0.02, sag: 0.35, lift: 0.3, swing: 0.15 });
  const top = 3.05;
  box(out, 'stone', f, [-2.5, -0.1, -2.5], [2.5, 0.35, 2.5], STONE);
  around(f, h, h).forEach((S, k) => {
    const L = S.length;
    if (detail < 3) {
      flat(out, 'paint', S, 0, L, 0.35, top, 0, RED);
      if (detail > 1) flat(out, 'dark', S, L * 0.28, L * 0.72, 1.2, top - 0.5, 0.03, HALL.pane);
    } else bayWall(out, S, [0, L * 0.25, L * 0.75, L], ['wall', k === (z > 0 ? 2 : 0) ? 'leaf' : 'window', 'wall'], 0.35, top - 0.35, detail, { ...HALL, gilt: null }, { sill: 0.8, leaves: 4 });
    if (detail > 1) flat(out, 'paint', S, -0.03, L + 0.03, top - 0.35, top, 0.03, HALL.over);
  });
  roof(out, f, o, detail === 1 ? 0 : detail, { wall: [h, h, top], c: HALL, thick: 0.2, gap: 0.7, hip: 0.24, beasts: 0, rafters: 0 });
  if (detail) lathe(out, 'tile', [x, z], [[y + 5.4, 0.34, 0.34], [y + 5.7, 0.3, 0.3], [y + 5.85, 0.42, 0.42], [y + 6.2, 0.4, 0.4], [y + 6.6, 0.05, 0.05]], pick(detail, 4, 5, 8, 12), HALL.horn);
}

// ------------------------------------------------------------------------------------- the halls

const GREEN = rgb('3f6e5c'),
  BLUE = rgb('3b5b7c'),
  PALE = rgb('a9b3a4'),
  DEEP = rgb('2f4038'),
  FLAME = rgb('a8432f');

/** Painted beams and the row of small bracket sets between the walls and the eaves. */
function crownWork(out, f, hx, hz, y0, y1, y2, reach, detail, marks) {
  around(f, hx, hz).forEach((S, k) => {
    const L = S.length;
    if (detail < 1) return;
    if (detail < 2) {
      flat(out, 'paint', S, -0.06, L + 0.06, y0, y1, 0.06, GREEN);
      quad(out, 'paint', f, S.q(-0.06, y1, 0.06), S.q(L + 0.06, y1, 0.06), S.q(L + reach, y2, reach), S.q(-reach, y2, reach), DEEP);
      return;
    }
    const m = (y0 + y1) / 2,
      list = marks[k % 2];
    // Two beams, each painted in fields between the columns.
    for (const [v0, v1, d] of detail === 3 ? [[y0, m - 0.06, 0.1], [m, y1, 0.16]] : [[y0, y1, 0.14]]) {
      slab(out, 'paint', S, -d, L + d, v0, v1, 0, d, GREEN, { ends: false });
      for (let i = 0; i + 1 < list.length; i++) {
        const a = list[i] + 0.22,
          b = list[i + 1] - 0.22,
          w = b - a,
          e = 0.07;
        const P = (p, q, c, x = 0.012) => flat(out, 'paint', S, a + w * p, a + w * q, v0 + e, v1 - e, d + x, c);
        if (detail === 3) P(0.02, 0.1, PALE);
        if (detail === 3) P(0.9, 0.98, PALE);
        P(0.13, 0.27, BLUE);
        P(0.73, 0.87, BLUE);
        P(0.32, 0.68, (i + k) % 2 ? BLUE : rgb('9b7b4a'));
        if (detail === 3) P(0.38, 0.62, (i + k) % 2 ? rgb('b59556') : GREEN, 0.024);
      }
    }
    // Backing, down behind the joint of the beams and out to the corner, then the sets: a block, a short arm and a long
    // one, blue and green by turns.
    const e = 0.02;
    flat(out, 'paint', S, -e, L + e, detail === 3 ? m - 0.1 : y1 - 0.05, y2, e, DEEP);
    quad(out, 'paint', f, S.q(-reach, y2, reach), S.q(-e, y2, e), S.q(L + e, y2, e), S.q(L + reach, y2, reach), DEEP);
    const n = Math.round(L / (detail === 3 ? 1.2 : 2.6)),
      h = y2 - y1;
    for (let i = 0; i <= n; i++) {
      const u = (L * i) / n,
        c = i % 2 ? BLUE : GREEN;
      if (detail === 2) {
        quad(out, 'paint', f, S.q(u - 0.25, y1 + 0.05, 0.1), S.q(u + 0.25, y1 + 0.05, 0.1), S.q(u + 0.5, y2, reach * 0.9), S.q(u - 0.5, y2, reach * 0.9), c);
        continue;
      }
      flat(out, 'paint', S, u - 0.15, u + 0.15, y1, y1 + h * 0.36, 0.2, c);
      slab(out, 'paint', S, u - 0.26, u + 0.26, y1 + h * 0.36, y1 + h * 0.62, 0, reach * 0.55, i % 2 ? GREEN : BLUE, { top: false });
      slab(out, 'paint', S, u - 0.38, u + 0.38, y1 + h * 0.62, y2, 0, reach * 0.95, c, { top: false });
      if (i < n) {
        const v = u + L / n / 2;
        quad(out, 'paint', f, S.q(v - 0.24, y1 + 0.04, 0.06), S.q(v + 0.24, y1 + 0.04, 0.06), S.q(v + 0.02, y1 + h * 0.6, 0.08), S.q(v - 0.02, y1 + h * 0.6, 0.08), FLAME);
      }
    }
  });
}

/** One hall: platform, walls in bays, painted beams, brackets, roof. Heights from the hall's own ground. */
function hall(out, { x, z, y = 0, eave: [ex, ez], wall: [wx, wz], step, door, beam, yE, yR, tx, gable = 0, bays, front, back = 'wall', finial, terrace, horn = 1.15, gap = 0.6 }, detail) {
  const f = frame(x, z, y),
    head = step + door,
    plate = beam + (yE - beam) * 0.75;
  const st = 0.75;
  box(out, 'stone', f, [-wx - st, -2, -wz - st], [wx + st, step, wz + st], STONE);
  if (detail > 1) box(out, 'stone', f, [-wx - st - 0.05, step - 0.16, -wz - st - 0.05], [wx + st + 0.05, step + 0.01, wz + st + 0.05], MARBLE);
  const sum = bays.reduce((a, b) => a + b, 0),
    marks = bays.reduce((l, b) => [...l, l.at(-1) + (b / sum) * 2 * wx], [0]),
    ends = [0, 0.27, 0.73, 1].map((t) => t * 2 * wz);
  around(f, wx, wz).forEach((S, k) => {
    const L = S.length;
    if (detail < 1) flat(out, 'paint', S, 0, L, step, plate, 0, k % 2 ? WALLRED : RED);
    else if (k === 0 || (k === 2 && back === 'door')) {
      bayWall(out, S, marks, k ? marks.slice(1).map((_, i) => (i === (marks.length - 2) / 2 ? 'leaf' : 'wall')) : front, step, head, detail, HALL, { sill: 1.05, dado: 1.0 });
      columns(out, S, marks, step, head, 0.24, detail, rgb('8c3527'), { base: MARBLE });
    } else {
      bayWall(out, S, [0, L], ['wall'], step, head, detail, HALL, { dado: 1.0 });
      if (detail > 1) for (const u of [0.25, L - 0.25]) slab(out, 'plaster', S, u - 0.25, u + 0.25, step, head, 0, 0.12, WALLRED, { bottom: false, top: false });
    }
  });
  crownWork(out, f, wx, wz, head, beam, plate, Math.min(0.85, (ex - wx) * 0.5), detail, [marks, ends]);
  const o = shape({ hx: ex, hz: ez, yE, yR, tx, gable, gv: tx, sag: 0.34, lift: 0.45, swing: 0.25 });
  roof(out, f, o, detail, { wall: [wx + Math.min(0.85, (ex - wx) * 0.5) - 0.05, wz + Math.min(0.85, (ex - wx) * 0.5) - 0.05, plate - 0.02], c: { ...HALL, verge: 0.6 }, horn, gap, rafters: 0.56, finial: finial ? (h) => finial(f, h) : null });
  if (terrace) {
    // The moon terrace before the doors, with its three flights of steps.
    const [tw, td, th] = terrace,
      z0 = wz + st;
    box(out, 'stone', f, [-tw, -2, z0 - 0.1], [tw, th, z0 + td], STONE, { topColor: PAVE });
    if (detail > 1) box(out, 'stone', f, [-tw - 0.05, th - 0.14, z0], [tw + 0.05, th + 0.01, z0 + td + 0.05], MARBLE);
    if (detail) {
      flight(out, 'stone', f, 2.3, z0, step, z0 + 0.7, th, 2, detail, MARBLE, { side: STONE, wall: detail > 1 ? 0.4 : 0 });
      flight(out, 'stone', f, 2.3, z0 + td, th, z0 + td + 1.1, 0, 3, detail, MARBLE, { side: STONE, wall: detail > 1 ? 0.4 : 0 });
    }
  } else if (detail) flight(out, 'stone', f, 1.7, wz + st, step, wz + st + step * 1.9, 0, Math.round(step / 0.16), detail, MARBLE, { side: STONE, wall: detail > 1 ? 0.35 : 0 });
}

function halls(out, detail) {
  const five = ['window', 'leaf', 'open', 'leaf', 'window'];
  // Hall of the Six Powers, in the pagoda's court; a small gilt stupa stands on its ridge.
  hall(out, { x: -0.3, z: 26.1, y: 2, eave: [8.2, 5.5], wall: [6.5, 3.8], step: 0.45, door: 2.9, beam: 4.1, yE: 4.75, yR: 7.9, tx: 4.2, bays: [3.6, 4.4, 3.6], front: ['window', 'open', 'window'], back: 'door', horn: 0.95,
    finial: (f, h) => lathe(out, 'bronze', f.xz(0, 0), [[f.y + h + 0.4, 0.42, 0.42], [f.y + h + 0.75, 0.36, 0.36], [f.y + h + 1.05, 0.5, 0.5], [f.y + h + 1.3, 0.24, 0.24], [f.y + h + 1.9, 0.14, 0.14], [f.y + h + 2.1, 0.22, 0.22], [f.y + h + 2.35, 0.02, 0.02]], pick(detail, 4, 5, 8, 12), GILT2) }, detail);
  // Hall of the Seven Buddhas, the largest.
  hall(out, { x: -0.66, z: 54.1, eave: [14.1, 9.45], wall: [12.1, 7.45], step: 1.0, door: 3.4, beam: 6.0, yE: 6.75, yR: 12.7, tx: 7.6, bays: [4.4, 4.9, 5.6, 4.9, 4.4], front: five, back: 'door', horn: 1.4 }, detail);
  // Hall of the Buddhas of the Three Ages.
  hall(out, { x: -0.82, z: 88.6, eave: [11.6, 8.2], wall: [9.7, 6.3], step: 0.95, door: 3.1, beam: 5.5, yE: 6.15, yR: 11.1, tx: 5.9, bays: [3.5, 3.9, 4.6, 3.9, 3.5], front: five, back: 'door', horn: 1.3, terrace: [8.6, 5.6, 0.5] }, detail);
  // Hall of the Heavenly Kings.
  hall(out, { x: 1.21, z: 135.9, eave: [7.0, 5.1], wall: [5.4, 3.5], step: 0.6, door: 2.9, beam: 4.2, yE: 4.8, yR: 8.3, tx: 5.0, gable: 0.6, bays: [3.4, 4, 3.4], front: ['window', 'open', 'window'], back: 'door', horn: 1.0 }, detail);
}

/**
 * The low wings beside the Hall of the Heavenly Kings: each an L of two gabled roofs, one along the court and one out to
 * the hall. e is the side (-1 west), [xi, xa, xo] the hall end, the inner eave of the long arm and its outer eave,
 * [zn, za, zs] the north gable, the inner and the outer eave of the short arm.
 */
function wing(out, e, [xi, xa, xo], [zn, za, zs], detail) {
  const yE = 3.05,
    yR = 4.95,
    t = 0.24,
    rx = (xa + xo) / 2,
    rz = (za + zs) / 2,
    P = (x, y, z) => [e * x, y, z];
  const face = (slot, a, p, q, d, c) => patch(out, slot, G, ...(e > 0 ? [a, p, q, d] : [p, a, d, q]), c);
  // Slopes, each as [eave, eave, ridge, ridge] seen from outside, left to right on the east wing.
  const slopes = [
    [P(xi, yE, zs), P(xo, yE, zs), P(rx, yR, rz), P(xi, yR, rz)],
    [P(xo, yE, zs), P(xo, yE, zn), P(rx, yR, zn), P(rx, yR, rz)],
    [P(xa, yE, zn), P(xa, yE, za), P(rx, yR, rz), P(rx, yR, zn)],
    [P(xa, yE, za), P(xi, yE, za), P(xi, yR, rz), P(rx, yR, rz)],
  ];
  const mix = (a, b2, k) => a.map((v, i) => v + (b2[i] - v) * k),
    drop = (p, dy) => [p[0], p[1] - dy, p[2]];
  for (const [a, p, q, d] of slopes) {
    face('tile', a, p, q, d, HALL.tile);
    face('tile', drop(a, t), drop(p, t), p, a, HALL.edge);
    if (detail < 2) continue;
    const L = Math.hypot(p[0] - a[0], p[2] - a[2]),
      ux = (p[0] - a[0]) / L,
      uz = (p[2] - a[2]) / L,
      n = Math.round(L / (detail > 2 ? 0.62 : 3));
    // Rows of round tiles, running straight up to the ridge or to the hip and valley.
    const s0 = (d[0] - a[0]) * ux + (d[2] - a[2]) * uz,
      s1 = (q[0] - a[0]) * ux + (q[2] - a[2]) * uz;
    for (let i = 0; i < n; i++) {
      const s = ((i + 0.5) / n) * L,
        k = Math.min(1, s0 > 0.1 && s < s0 ? s / s0 : 1, s1 < L - 0.1 && s > s1 ? (L - s) / (L - s1) : 1);
      const base = mix(a, p, s / L),
        up = [d[0] - a[0] - ux * s0, d[1] - a[1], d[2] - a[2] - uz * s0],
        top = base.map((v, j) => v + up[j] * k),
        w = 0.08,
        A = [base[0] - ux * w, base[1], base[2] - uz * w],
        C = [base[0] + ux * w, base[1], base[2] + uz * w],
        D = [top[0], top[1] + 0.09, top[2]],
        M = [base[0], base[1] + 0.09, base[2]],
        T0 = [top[0] - ux * w, top[1], top[2] - uz * w],
        T1 = [top[0] + ux * w, top[1], top[2] + uz * w];
      face('tile', A, M, D, T0, HALL.rib);
      face('tile', M, C, T1, D, HALL.rib);
    }
  }
  // Walls, set back under the eaves, and the north gable.
  const g = 0.75;
  const wall = (a, p, h = yE - t + 0.35) => face('plaster', P(a[0], -1.5, a[1]), P(p[0], -1.5, p[1]), P(p[0], h, p[1]), P(a[0], h, a[1]), WALLRED),
    under = (half) => yE + ((yR - yE) * g) / half - 0.03, // the roof over an end wall's corners
    [hx, hz] = [under((xo - xa) / 2), under((zs - za) / 2)];
  wall([xi, zs - g], [xo - g, zs - g]);
  wall([xo - g, zs - g], [xo - g, zn + 0.3]);
  wall([xo - g, zn + 0.3], [xa + g, zn + 0.3], hx);
  wall([xa + g, zn + 0.3], [xa + g, za + g]);
  wall([xa + g, za + g], [xi, za + g]);
  wall([xi, za + g], [xi, zs - g], hz); // the end by the hall
  const z = zn + 0.3;
  face('plaster', P(xo - g, hx, z), P(xa + g, hx, z), P(rx, yR - 0.03, z), P(rx, yR - 0.03, z), WALLRED);
  face('plaster', P(xi, hz, za + g), P(xi, hz, zs - g), P(xi, yR - 0.03, rz), P(xi, yR - 0.03, rz), WALLRED);
  // Undersides of the eaves.
  if (!detail) return;
  const y = yE - t;
  for (const [a, p, q, d] of [
    [P(xi, y, zs - g), P(xo - g, y, zs - g), P(xo, y, zs), P(xi, y, zs)],
    [P(xo - g, y, zs - g), P(xo - g, y, zn), P(xo, y, zn), P(xo, y, zs)],
    [P(xa + g, y, zn), P(xa + g, y, za + g), P(xa, y, za), P(xa, y, zn)],
    [P(xa + g, y, za + g), P(xi, y, za + g), P(xi, y, za), P(xa, y, za)],
  ]) face('paint', a, p, q, d, HALL.board);
  if (detail < 2) return;
  bar(out, 'tile', G, P(rx, yR, zn - 0.02), P(rx, yR, rz), 0.26, 0.34, HALL.ridge);
  bar(out, 'tile', G, P(rx, yR, rz), P(xi, yR, rz), 0.26, 0.34, HALL.ridge);
  bar(out, 'tile', G, P(rx, yR, rz), P(xo, yE, zs), 0.26, 0.22, HALL.ridge);
  for (const x of [xa, xo]) bar(out, 'tile', G, P(rx, yR, zn + 0.13), P(x, yE, zn + 0.13), 0.26, 0.22, HALL.ridge);
  // Windows and doors to the court.
  const n = 3;
  for (let i = 0; i < n; i++) {
    const c = zn + 0.8 + ((za - zn) * (i + 0.5)) / n,
      x = xa + g - 0.04,
      w = 1.35,
      y0 = i === 1 ? 0.15 : 0.95;
    face('paint', P(x, y0, c - w), P(x, y0, c + w), P(x, 2.6, c + w), P(x, 2.6, c - w), HALL.wood);
    if (detail > 2) for (let j = 0; j < 4; j++) face('dark', P(x - 0.03, 1.15, c - w + 0.1 + j * 0.65), P(x - 0.03, 1.15, c - w + 0.65 + j * 0.65), P(x - 0.03, 2.5, c - w + 0.65 + j * 0.65), P(x - 0.03, 2.5, c - w + 0.1 + j * 0.65), HALL.pane);
  }
}

/** The gate on the street: three marble arches in a red wall under a tiled roof. */
function gate(out, detail) {
  const f = frame(2.57, 178.1, 0),
    [wx, wz] = [5.75, 2.45],
    red = 3.15,
    top = 4.05;
  const c = { ...HALL, gable: BRICK, barge: BRICK, stud: null, board: rgb('5c3327'), rafter: rgb('7a3a2c'), verge: 0.5 };
  const arches = [[-3.75, 0.95, 2.1], [0, 1.1, 2.4], [3.75, 0.95, 2.1]];
  around(f, wx, wz).forEach((S, k) => {
    const L = S.length;
    if (k % 2 || detail < 2) {
      slab(out, 'stone', S, 0, L, -2, 0.85, 0, 0.1, STONE, { bottom: false, ends: false });
      flat(out, 'plaster', S, 0, L, 0.85, red, 0, WALLRED);
      if (detail && k % 2 === 0) for (const [u, w, h] of arches) for (const [e, d, col] of [[0.3, 0.12, MARBLE], [0, 0.2, HALL.leaf]]) fan(out, e ? 'stone' : 'paint', [[-w - e, 0], [w + e, 0], [w + e, h - w], [w * 0.7, h - w * 0.3 + e * 0.7], [0, h + e], [-w * 0.7, h - w * 0.3 + e * 0.7], [-w - e, h - w]].map(([a, b]) => f.p(...S.q(u + a + L / 2, b, d))), col);
    } else {
      // The wall with its three arches cut out.
      const n = pick(detail, 2, 3, 6, 12),
        cut = [0, ...arches.flatMap(([u, w]) => [u - w + L / 2, u + w + L / 2]), L];
      const at = (u, y, d) => S.q(u, y, d);
      for (let i = 0; i < cut.length; i += 2) {
        slab(out, 'stone', S, cut[i], cut[i + 1], -2, 0.85, -0.3, 0.1, STONE, { bottom: false });
        flat(out, 'plaster', S, cut[i], cut[i + 1], 0.85, red, 0, WALLRED);
      }
      for (const [u, w, h] of arches) {
        const m = u + L / 2,
          sp = h - w,
          curve = range(n + 1).map((i) => { const a = Math.PI * (1 - i / n); return [m + w * Math.cos(a), sp + w * Math.sin(a)]; }),
          wide = range(n + 1).map((i) => { const a = Math.PI * (1 - i / n); return [m + (w + 0.32) * Math.cos(a), sp + (w + 0.32) * Math.sin(a)]; });
        for (let i = 0; i < n; i++) {
          const [a, b] = [curve[i], curve[i + 1]],
            [p, q] = [wide[i], wide[i + 1]];
          quad(out, 'plaster', f, at(a[0], a[1], 0), at(b[0], b[1], 0), at(b[0], red, 0), at(a[0], red, 0), WALLRED);
          quad(out, 'stone', f, at(a[0], a[1], 0.12), at(b[0], b[1], 0.12), at(q[0], q[1], 0.12), at(p[0], p[1], 0.12), MARBLE);
          quad(out, 'stone', f, at(p[0], p[1], 0.12), at(q[0], q[1], 0.12), at(q[0], q[1], 0), at(p[0], p[1], 0), MARBLE);
          quad(out, 'plaster', f, at(a[0], a[1], -1.5), at(b[0], b[1], -1.5), at(b[0], b[1], 0.12), at(a[0], a[1], 0.12), rgb('c9ab74'));
        }
        for (const e of [-1, 1]) {
          const o = m + e * (w + 0.32),
            edge = [at(o, 0, 0), at(o, 0, 0.12), at(o, sp, 0.12), at(o, sp, 0)];
          flat(out, 'stone', S, Math.min(m + e * w, o), Math.max(m + e * w, o), 0, sp, 0.12, MARBLE);
          quad(out, 'stone', f, ...(e < 0 ? edge : edge.reverse()), MARBLE);
          const r = [at(m + e * w, 0, 0.12), at(m + e * w, 0, -1.5), at(m + e * w, sp, -1.5), at(m + e * w, sp, 0.12)];
          if (e < 0) r.reverse();
          quad(out, 'plaster', f, ...r, rgb('c9ab74'));
        }
        // Red leaves with gilt studs, half way in.
        fan(out, 'paint', [[m - w, 0], [m + w, 0], ...curve.slice().reverse()].map(([a, b]) => f.p(...at(a, b, -1.45))), HALL.leaf);
        if (detail < 3 || k) continue;
        for (let i = 0; i < 8; i++) for (let j = 0; j < 6; j++) {
          const a = m - w + ((i + 0.5) / 8) * 2 * w,
            b = 0.35 + j * 0.28;
          flat(out, 'paint', S, a - 0.05, a + 0.05, b - 0.05, b + 0.05, -1.42, HALL.gilt);
        }
      }
    }
    // Grey brick frieze and cornice.
    flat(out, 'stone', S, -0.02, L + 0.02, red, top - 0.3, 0.02, rgb('6e6b61'));
    // Far away one lip stands for the cornice; it carries the eaves, which start a third of a metre out from the wall.
    if (detail < 2) slab(out, 'stone', S, -0.36, L + 0.36, top - 0.3, top + 0.05, 0, 0.36, BRICK, { top: false, ends: false });
    if (detail > 1) {
      slab(out, 'stone', S, -0.12, L + 0.12, red, red + 0.12, 0, 0.12, BRICK);
      slab(out, 'stone', S, -0.2, L + 0.2, top - 0.3, top - 0.14, 0, 0.2, BRICK);
      slab(out, 'stone', S, -0.36, L + 0.36, top - 0.14, top + 0.05, 0, 0.36, BRICK);
      if (k === 0) flat(out, 'stone', S, L / 2 - 1.25, L / 2 + 1.25, red + 0.2, red + 0.55, 0.06, rgb('a5a196'));
    }
  });
  const o = shape({ hx: 6.7, hz: 3.4, yE: 4.35, yR: 6.7, tx: 5.6, gable: 0.62, gv: 5.6, sag: 0.3, lift: 0.4, swing: 0.2 });
  roof(out, f, o, detail, { wall: [wx + 0.33, wz + 0.33, top + 0.03], c, thick: 0.24, horn: 0.95, ridge: 0.5, gap: 0.46, rafters: 0.4, hip: 0.3 });
  if (!detail) return;
  // The screen walls on both sides.
  for (const s of [-1, 1]) {
    const a = [2.57 + s * wx, 178.6],
      b = [2.57 + s * (wx + 3.6), 179.6];
    wallRun(out, s > 0 ? a : b, s > 0 ? b : a, 0.8, 2.75, detail, { base: STONE });
  }
}

/** In the main court: the bronze censer and the two banner poles. */
function yard(out, detail) {
  if (detail < 2) return;
  const n = detail === 3 ? 10 : 4,
    at = [0.3, 111.5];
  const L = (p, list, c, slot = 'bronze', k = n) => lathe(out, slot, p, list.map(([y, r]) => [y, r, r]), k, c);
  L(at, [[-0.5, 1.15], [0.2, 1.15], [0.22, 1.0]], MARBLE, 'stone');
  L(at, [[0.75, 0.5], [0.95, 0.8], [1.35, 0.84], [1.5, 0.72], [1.55, 0.6], [1.8, 0.62]], IRON);
  for (let i = 0; i < 3; i++) {
    const a = (i * 2 * Math.PI) / 3 + 0.5;
    L([at[0] + Math.cos(a) * 0.6, at[1] + Math.sin(a) * 0.6], [[0.2, 0.09], [0.6, 0.12], [1.0, 0.16]], IRON, 'bronze', 5);
  }
  if (detail < 3) L(at, [[1.8, 0.9], [4.2, 0.45], [5.1, 0.03]], IRON);
  else [[1.8, 0.62], [2.65, 0.5], [3.4, 0.42]].forEach(([y, r]) => {
    L(at, [[y, r * 0.8], [y + 0.55, r * 0.75]], rgb('2b2924'), 'bronze', 6);
    L(at, [[y + 0.5, r * 1.75], [y + 0.62, r * 1.45], [y + 0.85, r * 0.7]], IRON, 'bronze', 6);
  });
  if (detail > 2) L(at, [[4.2, 0.12], [4.35, 0.24], [4.55, 0.1], [4.7, 0.18], [5.1, 0.03]], IRON);
  const k = detail > 2 ? 8 : 4;
  for (const x of [-6.2, 6.6]) {
    const p = [x, 112.5];
    L(p, [[-0.5, 0.75], ...(detail > 2 ? [[0.25, 0.75], [0.4, 0.55], [0.8, 0.55], [1.0, 0.72]] : []), [1.2, 0.7]], MARBLE, 'stone', k);
    L(p, [[1.2, 0.24], [9.6, 0.17]], rgb('3a2a21'), 'paint', k);
    L(p, [[9.4, 0.34], [9.9, 0.36], [10.0, 0.26]], rgb('2a211d'), 'paint', k);
    [['4f8a83', 0.36], ['d8d4cc', 0.33], ['b04a55', 0.3], ['5b7f9e', 0.27]].forEach(([c, r], i) => L(p, [[10 + i * 0.42, r], [10.42 + i * 0.42, r * 0.8]], rgb(c), 'paint', k));
    L(p, [[11.68, 0.16], [11.85, 0.2], [12.0, 0.02]], GILT, 'bronze', k);
  }
}

function build(out, detail) {
  pagoda(out, detail);
  court(out, detail);
  halls(out, detail);
  wing(out, -1, [5.95, 16.25, 23.15], [118.5, 133.1, 140.25], detail);
  wing(out, 1, [8.35, 18.95, 25.12], [115.7, 132.1, 139.4], detail);
  gate(out, detail);
  yard(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['plaster', 'stone', 'tile', 'paint', 'dark', 'bronze'] });
export const buildSkyline = wrap((out) => build(out, 0), 1000);
export const buildDistrict = wrap((out) => build(out, 1), 4000);
export const buildStreet = wrap((out) => build(out, 2), 16000);
export const buildCloseup = wrap((out) => build(out, 3), 64000);
