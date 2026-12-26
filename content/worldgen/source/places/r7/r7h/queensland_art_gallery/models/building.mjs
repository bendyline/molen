/**
 * Queensland Art Gallery, Brisbane (Robin Gibson and Partners, 1982; Stanley Place entrance 2006): stepped terraces of
 * plain light concrete beside the river, two storeys of deep shaded bays with planting strips along their feet, two long
 * roof levels with four plant blocks and rows of vaulted skylights, two open courts, the stepped entrance at Melbourne
 * Street and the glass-fronted one with its deep canopy at Stanley Place.
 *
 * Frame (footprint.json): origin inside the mapped outline, +Z to the river (east-north-east), +X to Stanley Place, -X to
 * Melbourne Street; the Queensland Museum stands against the back. Y = 0 is the ground at Stanley Place, the river
 * forecourt lies 1.66 m higher. Lengths come from cameras solved together on five open photographs and the mapped outline.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { DOWN, UP, block, dash, face, faces, flat, lid, looking, mix, mould, offset, pick, range, rect, rod, shift, stud, turn, wall } from './parts.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.92 },
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.92 },
  white: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.7 },
  metal: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.45, metallic: 0.3 },
  green: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 1 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.2 },
  door: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.55 },
};
const WALL = rgb('dacbb0'),
  PALE = rgb('dcd6c8'), // the painted walls of the later wing
  INNER = rgb('bfb5a1'),
  COPE = rgb('e6e2d8'),
  DECK = rgb('d2cdc1'),
  JOINT = rgb('a89f8d'),
  SOFFIT = rgb('bdb4a1'),
  STEP = rgb('b5a48e'),
  PAVE = rgb('c9b294'),
  PLANT = rgb('6f7c44'),
  PLANT2 = rgb('788749'),
  SOIL = rgb('5a5340'),
  GLASS = rgb('2b2f31'),
  DARK = rgb('1d1f20'),
  GREENGLASS = rgb('7f9490'),
  VAULT = rgb('c5cac8'),
  SIGN = rgb('35322e'),
  STEEL = rgb('b9bcbc'),
  GREY = rgb('8d9290'),
  WATER = rgb('4d5650');

const BAY = 6.12,
  X0 = -40.15, // first upright of the upper bays
  XN = X0 + 11 * BAY, // 27.17, the last
  FOOT = -1.4,
  FORE = 1.66, // river forecourt
  F0 = 3.3, // gallery floor and entrance landing
  L0 = [3.06, 4.66], // lowest band
  L1 = [7.22, 8.3], // second band, the wide terrace roof
  U1 = [10.51, 12.04], // third band, the long gallery roof
  U2 = 15.5, // the higher range beside the museum
  Z0 = 46.3,
  Z1 = 43.35,
  Z2 = 41.95,
  BLOCK = 6.62; // the low block that carries the name at the steps
const back = (x) => -26.75 - (x + 59) * 0.0185; // the line shared with the museum

const LETTERS = {
  A: [0.8, [[0, 0], [0.4, 1], [0.8, 0]], [[0.16, 0.36], [0.64, 0.36]]],
  D: [0.72, [[0.05, 0.03], [0.05, 0.97], [0.38, 0.97], [0.66, 0.7], [0.66, 0.3], [0.38, 0.03], [0.05, 0.03]]],
  E: [0.56, [[0.52, 0.96], [0.05, 0.96], [0.05, 0.04], [0.54, 0.04]], [[0.05, 0.52], [0.46, 0.52]]],
  G: [0.8, [[0.74, 0.82], [0.54, 0.98], [0.26, 0.98], [0.04, 0.72], [0.04, 0.28], [0.26, 0.02], [0.54, 0.02], [0.74, 0.18], [0.74, 0.46], [0.46, 0.46]]],
  L: [0.5, [[0.05, 1], [0.05, 0.04], [0.5, 0.04]]],
  M: [0.92, [[0.05, 0], [0.1, 1], [0.46, 0.1], [0.82, 1], [0.87, 0]]],
  N: [0.72, [[0.05, 0], [0.05, 1], [0.67, 0], [0.67, 1]]],
  Q: [0.86, [[0.26, 0.02], [0.04, 0.28], [0.04, 0.72], [0.26, 0.98], [0.6, 0.98], [0.82, 0.72], [0.82, 0.28], [0.6, 0.02], [0.26, 0.02]], [[0.52, 0.26], [0.86, -0.08]]],
  R: [0.62, [[0.05, 0], [0.05, 0.97], [0.4, 0.97], [0.56, 0.84], [0.56, 0.64], [0.4, 0.5], [0.05, 0.5]], [[0.34, 0.5], [0.62, 0]]],
  S: [0.6, [[0.58, 0.84], [0.42, 0.98], [0.18, 0.98], [0.04, 0.78], [0.14, 0.58], [0.46, 0.44], [0.58, 0.22], [0.42, 0.02], [0.16, 0.02], [0.02, 0.18]]],
  T: [0.62, [[0, 0.96], [0.62, 0.96]], [[0.31, 0.96], [0.31, 0]]],
  U: [0.7, [[0.05, 1], [0.05, 0.25], [0.2, 0.03], [0.5, 0.03], [0.65, 0.25], [0.65, 1]]],
  Y: [0.7, [[0, 1], [0.35, 0.46], [0.7, 1]], [[0.35, 0.46], [0.35, 0]]],
};
/** Lettering in strokes from u0 to u1, `h` high. */
function sign(out, F, text, u0, u1, y, h, q, d) {
  const gap = 0.2,
    wide = [...text].reduce((n, c) => n + (c === ' ' ? 0.42 : LETTERS[c][0] + gap), -gap),
    k = (u1 - u0) / wide;
  let u = u0;
  for (const c of text) {
    if (c === ' ') { u += 0.42 * k; continue; }
    const [w, ...lines] = LETTERS[c];
    for (const [j, l] of lines.entries()) for (const i of range(l.length - 1)) dash(out, 'metal', F, [u + l[i][0] * k, y + l[i][1] * h], [u + l[i + 1][0] * k, y + l[i + 1][1] * h], h * (d === 3 ? 0.07 : 0.085), q + j * 0.004 + i * 0.0015, SIGN);
    u += (w + gap) * k;
  }
}

/** A plain concrete wall between two plan coordinates, with the joints of its formwork near by. */
function plain(out, look, at, p, q, y, Y, d, { color = WALL, slot = 'wall', step = BAY, rows = 2.55 } = {}) {
  const F = looking[look](at),
    [a, b] = look === 'back' || look === 'right' ? [-q, -p] : [p, q];
  flat(out, slot, F, a, b, y, Y, 0, color);
  if (d < 3) return;
  const n = Math.round((b - a) / step),
    m = Math.round((Y - Math.max(y, 0)) / rows),
    low = Math.max(y, 0);
  for (const i of range(Math.max(0, n - 1))) { const u = mix(a, b, (i + 1) / n); flat(out, slot, F, u - 0.02, u + 0.02, low, Y - 0.02, 0.006, JOINT); }
  for (const i of range(Math.max(0, m - 1))) { const v = mix(low, Y, (i + 1) / m); flat(out, slot, F, a + 0.01, b - 0.01, v - 0.018, v + 0.018, 0.008, JOINT); }
}
/** The blank wall along the line shared with the museum. */
const rear = (out, a, b, Y) => quad4(out, 'wall', [b, FOOT, back(b)], [a, FOOT, back(a)], [a, Y, back(a)], [b, Y, back(b)], WALL);
/** A flat roof behind a low parapet: light coping, its inner face and the deck. */
function deck(out, ring, Y, d, { color = DECK, holes = [], wide = 0.35, drop = 0.3, slot = 'roof' } = {}) {
  if (d < 2) return lid(out, slot, ring, Y, color, holes);
  mould(out, 'white', ring, [[0, Y], [-wide, Y], [-wide, Y - drop]], COPE);
  lid(out, slot, offset(ring, -wide), Y - drop, color, holes);
}
/** Walls round a ring from y to Y. */
function shell(out, ring, y, Y, d, color, skip = []) {
  for (const [i, F] of faces(ring).entries()) {
    if (skip.includes(i)) continue;
    flat(out, 'wall', F, 0, F.length, y, Y, 0, color);
    if (d === 3) {
      const n = Math.round(F.length / BAY);
      for (const j of range(Math.max(0, n - 1))) { const u = ((j + 1) / n) * F.length; flat(out, 'wall', F, u - 0.02, u + 0.02, Math.max(y, 0), Y - 0.02, 0.006, JOINT); }
    }
  }
}
/**
 * Long grass or shrubs along a strip: near by, uneven rows of rounded clumps with blades standing out of them. With `lip`,
 * [front of the wall, its top], the front row hangs over the concrete as the long grass does along the terraces.
 */
function plants(out, x0, z0, x1, z1, y, high, d, color = PLANT, lip = null) {
  if (d < 2) return block(out, 'green', x0, z0, x1, z1, y, y + high * 0.7, color);
  const tones = [color, PLANT2, rgb('6b7842'), rgb('7a864b')],
    rows = Math.max(1, Math.round((z1 - z0) / 2.4)),
    n = Math.max(2, Math.round((x1 - x0) / (d === 3 ? 0.7 : 1.5))),
    at = (i) => mix(x0, x1, i / n);
  for (const r of range(rows)) {
    const [a, b] = [mix(z0, z1, r / rows), mix(z0, z1, (r + 1) / rows)],
      hang = lip && r === rows - 1,
      line = range(n + 1).map((i) => {
        const h = high * (0.8 + 0.16 * Math.sin(i * 2.4 + r * 1.9 + z0)),
          k = 0.07 * Math.sin(i * 1.7 + r);
        return [[y, a], [y + h * 0.7, a + 0.12], [y + h, mix(a, b, 0.45) + k], [y + h * 0.72, b - 0.1 + k], ...(hang ? [[lip[1] + 0.12, lip[0] + 0.16 + k], [lip[1] - 0.24 - k, lip[0] + 0.12], [lip[1] - 0.04, lip[0] - 0.02]] : [[y, b]])];
      });
    for (const i of range(n)) {
      const [p, q] = [line[i], line[i + 1]];
      for (const j of range(p.length - 1)) {
        const dz = p[j + 1][1] - p[j][1],
          dy = p[j + 1][0] - p[j][0];
        face(out, 'green', [[at(i), ...p[j]], [at(i + 1), ...q[j]], [at(i + 1), ...q[j + 1]], [at(i), ...p[j + 1]]], [0, dz || 0.01, -dy], tones[(i * 7 + j * 5 + r * 3) % 4]);
      }
    }
    for (const [x, l, s] of [[x0, line[0], -1], [x1, line[n], 1]]) face(out, 'green', l.slice(0, 4).concat([[y, b]]).map((v) => [x, ...v]), [s, 0, 0], color);
    // Blades out of the crest and, over a lip, out of the hanging front.
    const m = Math.round((x1 - x0) / (d === 3 ? 0.15 : 0.6)),
      wide = d === 3 ? 0.045 : 0.11;
    for (const i of range(m)) for (const j of range(hang ? 3 : 2)) {
      const x = mix(x0, x1, (i + 0.5 + 0.34 * Math.sin(i * 5.1 + j * 2)) / m),
        lean = 0.3 * Math.sin(i * 2.4 + j * 1.3),
        [z, foot, tip, out1] = [
          [mix(a, b, 0.4), high * 0.7, high * (1.12 + 0.12 * Math.sin(i * 3.1)), 0.1 * Math.sin(i)],
          [mix(a, b, 0.8), high * 0.5, high * (1 + 0.12 * Math.sin(i * 1.9)), 0.22],
          [lip ? lip[0] + 0.1 : b, lip ? lip[1] + 0.16 - y : 0, lip ? lip[1] - 0.34 - 0.12 * Math.sin(i * 2.7) - y : 0, 0.1],
        ][j],
        w = wide * (j === 2 ? 1.3 : 1);
      face(out, 'green', [[x - w, y + foot, z], [x + w, y + foot, z], [x + lean, y + tip, z + out1]], [0, 0.3, 1], j === 0 && i % 3 ? rgb('97a262') : tones[(i + j) % 4]);
    }
  }
}
/** A concrete trough with a bed in it. */
function trough(out, x0, z0, x1, z1, Y, d, { y = FOOT, high = 0.6, color = PLANT, rim = 0.3 } = {}) {
  const ring = rect(x0, z0, x1, z1);
  mould(out, 'base', ring, [[0, y], [0, Y]], WALL);
  if (d < 2) return lid(out, 'green', ring, Y, color);
  mould(out, 'base', ring, [[0, Y], [-rim, Y], [-rim, Y - 0.18]], WALL);
  lid(out, 'green', offset(ring, -rim), Y - 0.18, SOIL);
  plants(out, x0 + rim, z0 + rim, x1 - rim, z1 - rim, Y - 0.18, high, d, color);
}

/** A row of shaded bays: glass set back, uprights on the bay lines, a soffit. */
function bays(out, xs, y, Y, z, deep, d, ends = [1, 1]) {
  const F = looking.front(z),
    [a, b] = [xs[0], xs.at(-1)];
  flat(out, 'glass', F, a, b, y, Y, -deep, GLASS);
  if (d === 0) return;
  quad4(out, 'wall', [a, Y, z - deep], [b, Y, z - deep], [b, Y, z], [a, Y, z], SOFFIT);
  for (const [i, x] of xs.entries()) {
    if ((i === 0 && !ends[0]) || (i === xs.length - 1 && !ends[1])) continue;
    stud(out, 'wall', F, x - 0.15, x + 0.15, y, Y, -deep, 0, WALL, { top: false });
  }
  if (d < 3) return;
  for (const i of range(xs.length - 1)) {
    const [p, q] = [xs[i] + 0.15, xs[i + 1] - 0.15];
    for (const t of [1, 2, 3]) { const u = mix(p, q, t / 4); flat(out, 'metal', F, u - 0.03, u + 0.03, y, Y, 0.02 - deep, rgb('4a4b49')); }
    flat(out, 'metal', F, p, q, y + 0.5, y + 0.55, 0.025 - deep, rgb('4a4b49'));
  }
}

/** The river front: three bands, two rows of bays, the planters at their feet. */
function river(out, d) {
  const grid = range(12).map((k) => X0 + k * BAY),
    low = [-39.35, ...grid.slice(1), 33.29],
    F = (z) => looking.front(z);
  bays(out, grid, L1[1] - 0.3, U1[0], Z2, 1.9, d, [0, 0]);
  bays(out, low, L0[1] - 0.2, L1[0], Z1, 1.9, d, [1, 1]);
  // Bands.
  flat(out, 'wall', F(Z2), X0, XN, U1[0], U1[1], 0, WALL);
  flat(out, 'wall', F(Z1), -58.3, 45.2, L1[0], L1[1], 0, WALL);
  if (d > 1) for (const [z, y, Y, list] of [[Z2, U1[0], U1[1], range(10).map((k) => X0 + (k + 1) * BAY)], [Z1, L1[0], L1[1], range(16).map((k) => X0 + (k - 2) * BAY)]]) for (const x of list) if (x > -58) flat(out, 'wall', F(z), x + 1.4, x + 1.44, y, Y - 0.02, 0.006, JOINT);
  // Lowest band: a trough hung over low windows.
  const T = rect(-39.5, Z1 - 1.9, 33.25, Z0);
  flat(out, 'wall', F(Z0), -39.5, 33.25, d > 0 ? L0[0] : FOOT, L0[1], 0, WALL);
  flat(out, 'wall', looking.right(33.25), -Z0, -(Z1 - 1.9), F0, L0[1], 0, WALL);
  if (d < 2) lid(out, 'green', T, L0[1], PLANT);
  else {
    mould(out, 'wall', T, [[0, L0[1]], [-0.3, L0[1]], [-0.3, L0[1] - 0.2]], WALL);
    lid(out, 'green', offset(T, -0.3), L0[1] - 0.2, SOIL);
  }
  plants(out, -39.1, Z1 + 0.35, 32.9, Z0 - 0.35, L0[1] - 0.2, 1.2, d, PLANT, [Z0, L0[1]]);
  plants(out, X0 + 0.3, Z2 + 0.2, XN + 0.3, Z1 - 0.38, L1[1] - 0.3, 1.35, d, PLANT, [Z1, L1[1]]);
  if (d > 0) {
    flat(out, 'wall', F(Z0), -39.5, -5.5, FOOT, L0[0], 0, WALL);
    flat(out, 'glass', F(Z0), -5.5, 33.25, 1.2, L0[0], -0.7, DARK);
    quad4(out, 'wall', [-5.5, L0[0], Z0 - 0.7], [33.25, L0[0], Z0 - 0.7], [33.25, L0[0], Z0], [-5.5, L0[0], Z0], SOFFIT);
    flat(out, 'wall', looking.right(-5.5), -Z0, -(Z0 - 0.7), FOOT, L0[0], 0, WALL);
    for (const k of range(5)) { const x = X0 + (k + 7) * BAY; if (x < 33) stud(out, 'wall', F(Z0), x - 0.15, x + 0.15, 1.2, L0[0], -0.7, -0.02, WALL, { top: false }); }
  }
  if (d === 3) for (const x of range(11).map((k) => X0 + (k + 0.62) * BAY)) for (const [z, y] of [[Z0, 4.2], [Z1, 7.95]]) stud(out, 'metal', F(z), x - 0.03, x + 0.03, y, y + 0.07, 0, 0.28, GREY, { bottom: true });
  // Planters in front.
  trough(out, -33, Z0, 33.2, 49.8, 2.37, d, { high: 0.5 });
  trough(out, -33, Z0 + 0.02, -5.5, 48.3, 2.96, d, { y: 2, high: 0.75, color: PLANT2 });
  trough(out, -55.6, 47, -33.02, 50.8, 3.1, d, { high: 0.9 });
  if (d === 3) sign(out, F(Z1), 'QUEENSLAND ART GALLERY', -36.7, -28.2, 7.62, 0.31, 0.03, d);
}

/** The wide lower roof with its two open courts, and its outside walls. */
function terrace(out, d) {
  const A = [-52.5, 14.9, X0, 26.6],
    B = [XN, 13.7, 39, 25.2],
    ring = [[-58.3, back(-58.3)], [-58.3, Z1], [45.2, Z1], [45.2, -11.2], [37.3, -11.2], [37.3, back(37.3)]],
    holes = d === 0 ? [] : [A, B].map((r) => rect(...r));
  deck(out, ring, L1[1], d, { holes });
  plain(out, 'left', -58.3, back(-58.3), Z1, FOOT, L1[1], d);
  // Side towards Stanley Place, with a row of shaded openings.
  const F = looking.right(45.2),
    list = d === 0 ? [] : range(5).map((i) => ({ u: -(4.4 + i * BAY), half: 2.86, low: 4.9, spring: 7.1, kind: 'flat' }));
  wall(out, 'wall', F, -Z1, 11.2, FOOT, L1[1], list, WALL);
  for (const h of list) {
    const [a, b] = [h.u - h.half, h.u + h.half];
    flat(out, 'glass', F, a, b, h.low, h.spring, d === 1 ? 0.01 : -1, GLASS);
    if (d < 2) continue;
    quad4(out, 'wall', F.P(a, h.spring, -1), F.P(b, h.spring, -1), F.P(b, h.spring, 0), F.P(a, h.spring, 0), SOFFIT);
    quad4(out, 'wall', F.P(a, h.low, 0), F.P(b, h.low, 0), F.P(b, h.low, -1), F.P(a, h.low, -1), WALL);
    for (const [u, k] of [[a, 1], [b, -1]]) face(out, 'wall', [F.P(u, h.low, 0), F.P(u, h.low, -1), F.P(u, h.spring, -1), F.P(u, h.spring, 0)], [F.along[0] * k, 0, F.along[1] * k], WALL);
  }
  if (d === 0) return;
  // Courts: their outer walls, floors, the pool with its dandelion fountains.
  plain(out, 'right', A[0], A[1], A[3], F0, L1[1] - 0.3, d, { color: INNER });
  plain(out, 'back', A[3], A[0], A[2], F0, L1[1] - 0.3, d, { color: INNER });
  plain(out, 'left', B[2], B[1], B[3], F0 - 0.4, L1[1] - 0.3, d, { color: INNER });
  plain(out, 'back', B[3], B[0], B[2], F0 - 0.4, L1[1] - 0.3, d, { color: INNER });
  lid(out, 'base', rect(...A), F0, PAVE);
  lid(out, 'glass', rect(...B), F0 - 0.3, WATER);
  if (d < 2) return;
  flat(out, 'glass', looking.left(A[2]), A[1] + 1, A[3] - 0.4, F0, 5.9, 0.02, DARK);
  flat(out, 'glass', looking.right(B[0]), -(B[3] - 0.4), -(B[1] + 1), F0 - 0.3, 5.9, 0.02, DARK);
  if (d < 3) return;
  for (const i of range(4)) for (const j of range(2)) {
    const x = B[0] + 2.2 + j * 3.4 + (i % 2) * 1.4,
      z = B[1] + 1.8 + i * 2.6,
      y = F0 + 1.75;
    rod(out, 'metal', [x, F0 - 0.3, z], [x, y, z], 0.05, 0.05, rgb('9a8a62'));
    for (const n of range(18)) {
      const v = 1 - (2 * (n + 0.5)) / 18,
        r = Math.sqrt(1 - v * v),
        a = n * 2.39996,
        t = 0.78;
      rod(out, 'metal', [x, y, z], [x + t * r * Math.cos(a), y + t * v, z + t * r * Math.sin(a)], 0.018, 0.03, rgb('c9d0cf'));
    }
  }
}

/** The two long upper roofs, the plant blocks standing on them and the vaulted skylights. */
function upper(out, d) {
  const R = [[-52.5, -3], [-52.5, 14.9], [X0, 14.9], [X0, Z2], [XN, Z2], [XN, 13.7], [37.3, 13.7], [37.3, -3]];
  const base = L1[1] - 0.3,
    court = d === 0 ? base : F0 - 0.4;
  deck(out, R, U1[1], d);
  plain(out, 'left', -52.5, -3, 14.9, base, U1[1], d);
  plain(out, 'front', 14.9, -52.5, X0, court, U1[1], d);
  plain(out, 'left', X0, 14.9, 26.6, court, U1[1], d);
  plain(out, 'left', X0, 26.6, Z2, base, U1[1], d);
  plain(out, 'right', XN, 25.2, Z2, base, U1[1], d);
  plain(out, 'right', XN, 13.7, 25.2, court, U1[1], d);
  plain(out, 'front', 13.7, XN, 37.3, court, U1[1], d);
  plain(out, 'right', 37.3, -3, 13.7, base, U1[1], d);
  if (d > 1) sign(out, looking.left(X0), 'ART GALLERY', 35.1, 40.95, 10.2, 0.92, 0.04, d);
  // Higher range.
  const H = [[-52.8, back(-52.8)], [-52.8, -2.5], [-49.6, -2.5], [-49.6, 0.94], [37.3, 0.94], [37.3, back(37.3)]],
    foot = U1[1] - 0.3;
  deck(out, H, U2, d);
  plain(out, 'left', -52.8, back(-52.8), -2.5, base, U2, d);
  plain(out, 'front', -2.5, -52.8, -49.6, foot, U2, d);
  plain(out, 'left', -49.6, -2.5, 0.94, foot, U2, d);
  plain(out, 'front', 0.94, -49.6, 37.3, foot, U2, d);
  plain(out, 'right', 37.3, -3, 0.94, U1[1], U2, d);
  plain(out, 'right', 37.3, back(37.3), -3, L1[1] - 0.6, U2, d);
  // Plant blocks on a shadow gap.
  for (const [x, z, w, y, Y] of [[-27.9, 30.1, 6.1, U1[1], 16.95], [XN - 6.12, 30.1, 6.1, U1[1], 16.95], [-27.9, -6.6, 5.4, U2, 20.48], [16.9, -6.6, 5.4, U2, 20.48]]) {
    const r = rect(x, z, x + 6.12, z + w),
      g = d < 2 ? 0 : 0.75;
    if (g) { mould(out, 'wall', offset(r, -0.4), [[0, y - 0.3], [0, y + g]], rgb('5e574b')); lid(out, 'wall', r, y + g - 0.01, SOFFIT); }
    shell(out, r, g ? y + g : y - 0.3, Y, 0, WALL);
    if (d < 2) lid(out, 'roof', r, Y, DECK);
    else deck(out, r, Y, d, { drop: 0.15, wide: 0.25 });
  }
  if (d > 1) for (const [a, b] of [[4.5, 8.8], [11.6, 13.2]]) flat(out, 'white', looking.front(0.94), a, b, foot + 0.35, foot + 1.6, 0.03, rgb('c2bcae'));
  skylights(out, -15.67, XN - BAY, 15.5, 35.5, foot, d);
  skylights(out, -33, 14, -20, -9, U2 - 0.3, d);
}
/** Vaults side by side over a gallery, each a quarter of a bay wide. */
function skylights(out, x0, x1, z0, z1, y, d) {
  const curb = 0.32,
    r = 0.5;
  block(out, 'white', x0, z0, x1, z1, y, y + curb, COPE, { topColor: d < 1 ? VAULT : COPE });
  if (d === 0) return;
  const n = Math.round((x1 - x0) / (d === 1 ? 6.12 : 1.53)),
    w = (x1 - x0) / n,
    arc = pick(d, 0, 2, 2, 5);
  for (const i of range(n)) {
    const c = x0 + (i + 0.5) * w,
      line = range(arc + 1).map((k) => { const a = Math.PI * (1 - k / arc); return [c + w * 0.44 * Math.cos(a), y + curb + r * Math.sin(a)]; });
    for (const k of range(arc)) {
      const [p, q] = [line[k], line[k + 1]];
      face(out, 'glass', [[p[0], p[1], z1 - 0.3], [q[0], q[1], z1 - 0.3], [q[0], q[1], z0 + 0.3], [p[0], p[1], z0 + 0.3]], UP, k < arc / 2 ? VAULT : rgb('a9b1b1'));
    }
    for (const [z, s] of [[z1 - 0.3, 1], [z0 + 0.3, -1]]) face(out, 'white', line.map(([x, v]) => [x, v, z]), [0, 0, s], COPE);
  }
}

/** Melbourne Street: the steps, the porch under the terrace roof, the block with the name, the terrace over Whale Mall. */
function entrance(out, d) {
  const [bx, bX, bz] = [-52.1, -39.5, 46.2];
  // Block.
  plain(out, 'front', bz, bx, bX, FOOT, BLOCK, d);
  plain(out, 'left', bx, Z1, bz, FOOT, BLOCK, 0);
  plain(out, 'left', bx, 33, Z1, F0, L1[0], d, { color: INNER, step: 5 });
  plain(out, 'right', bX, Z1, bz, L0[1] - 0.2, BLOCK, 0);
  lid(out, 'white', rect(bx, Z1 - 0.2, bX, bz), BLOCK, COPE);
  flat(out, 'glass', looking.front(Z1), bx, bX, BLOCK, L1[0], -0.18, rgb('6f7472'));
  if (d > 1) {
    stud(out, 'white', looking.front(Z1), bx, bx + 0.14, BLOCK, L1[0], -0.18, 0, COPE, { top: false });
    sign(out, looking.left(bx), 'ART GALLERY', 43.3, 45.85, 6.02, 0.36, 0.03, d);
  }
  // Porch.
  const F = looking.front(33);
  if (d === 0) flat(out, 'glass', looking.front(Z1), -57.9, bx, F0, L1[0], -0.6, DARK);
  else {
    plain(out, 'right', -57.9, 33, Z1, F0, L1[0], d, { color: INNER, step: 5 });
    flat(out, 'glass', F, -57.9, bx, F0, L1[0], 0, GLASS);
    quad4(out, 'wall', [-57.9, L1[0], 33], [bx, L1[0], 33], [bx, L1[0], Z1], [-57.9, L1[0], Z1], SOFFIT);
    lid(out, 'base', rect(-57.9, 33, bx, Z1), F0 - 0.002, PAVE);
    if (d > 1) {
      for (const u of [-55.6, -54.4, -53.2]) stud(out, 'door', F, u - 0.05, u + 0.05, F0, 5.8, 0, 0.08, GREY, { top: false });
      stud(out, 'door', F, -57.9, bx, 5.8, 5.95, 0, 0.09, GREY, { bottom: true });
    }
  }
  flat(out, 'wall', looking.front(Z1), -58.3, -57.9, FOOT, L1[0], 0, COPE);
  // Steps on two sides of the landing, carried on below the paving.
  const n = 15,
    rise = 0.15,
    going = 0.36,
    m = d < 2 ? pick(d, 2, 5) : n;
  for (const i of range(m)) {
    const k = i * (n / m),
      o = (k + (n / m - 1)) * going * (d < 2 ? 0.5 : 1) + (d < 2 ? k * going * 0.5 : 0),
      e = d < 2 ? k * going : o,
      Y = F0 - k * rise,
      y = i === m - 1 ? FOOT + 1 : F0 - (k + n / m) * rise - 0.01,
      [x, z] = [-60.4 - e, 46.9 + e];
    flat(out, 'base', looking.left(x), Z1, z, y, Y, 0, STEP);
    flat(out, 'base', looking.front(z), x, -55.6, y, Y, 0, STEP);
    const inner = i === 0 ? null : [-60.4 - (d < 2 ? (i - 1) * (n / m) * going : (i - 1) * going), 46.9 + (d < 2 ? (i - 1) * (n / m) * going : (i - 1) * going)];
    if (!inner) lid(out, 'base', rect(x, Z1, bx, z), Y, STEP);
    else {
      quad4(out, 'base', [x, Y, inner[1]], [inner[0], Y, inner[1]], [inner[0], Y, Z1], [x, Y, Z1], STEP);
      quad4(out, 'base', [x, Y, z], [-55.6, Y, z], [-55.6, Y, inner[1]], [x, Y, inner[1]], STEP);
    }
  }
  if (d > 0) lid(out, 'base', rect(bx, bz, -33.1, 47.02), F0 - 0.25, STEP);
  if (d > 1) {
    const rail = (p, q) => {
      for (const s of [-0.14, 0.14]) { const v = p[0] === q[0] ? [s, 0, 0] : [0, 0, s]; rod(out, 'metal', p.map((t, i) => t + v[i] + (i === 1 ? 0.95 : 0)), q.map((t, i) => t + v[i] + (i === 1 ? 0.95 : 0)), 0.03, 0.03, STEEL); }
      for (const e of [p, q]) rod(out, 'metal', e, [e[0], e[1] + 0.95, e[2]], 0.025, 0.025, STEEL);
    };
    const run = 11 * going, drop = 11 * rise;
    for (const z of [43.8, 46.2]) rail([-60.4 - run, F0 - drop, z], [-60.4, F0, z]);
    for (const x of [-59.6, -56.1]) rail([x, F0 - drop, 46.9 + run], [x, F0, 46.9]);
  }
  trough(out, -72.3, 35, -58.7, Z1, 3.95, d, { high: 1.15, rim: 0.35 });
  // Terrace over the passage beside the building.
  const T = [[-69.9, -26], [-69.9, 13.8], [-58.3, 13.8], [-58.3, -26]];
  shell(out, T, FOOT, 5.4, d, WALL, []);
  deck(out, T, 5.4, d, { color: PAVE, drop: 0.12, slot: 'base' });
}

/** The river side beyond the terraces: an open porch on columns under the wide roof, with steps from the forecourt. */
function porch(out, d) {
  const [a, b, z] = [33.25, 45.2, 37.5],
    F = looking.front(Z1);
  if (d === 0) { flat(out, 'glass', F, a, b, F0, L1[0], -0.5, DARK); }
  else {
    flat(out, 'glass', looking.front(z), a, b, F0, L1[0], 0, DARK);
    quad4(out, 'wall', [a, L1[0], z], [b, L1[0], z], [b, L1[0], Z1], [a, L1[0], Z1], SOFFIT);
    flat(out, 'wall', looking.right(a), -Z1, -z, F0, L1[0], 0, INNER);
    flat(out, 'wall', looking.left(b - 0.4), z, Z1, F0, L1[0], 0, INNER);
    for (const x of [X0 + 13 * BAY]) block(out, 'wall', x - 0.18, Z1 - 0.7, x + 0.18, Z1 - 0.05, F0, L1[0], WALL, { top: false });
  }
  flat(out, 'wall', F, b - 0.4, b, FOOT, L1[0], 0, WALL);
  // Landing and steps.
  lid(out, 'base', rect(a, z, b, Z0), F0, PAVE);
  flat(out, 'base', looking.right(b), -Z0, -Z1, FOOT, F0, 0, WALL);
  const n = pick(d, 2, 4, 13, 13),
    going = 0.36 * (13 / n),
    rise = 1.95 / n;
  for (const i of range(n)) {
    const Y = F0 - (i + 1) * rise,
      q = Z0 + i * going;
    flat(out, 'base', looking.front(q), a + 0.05, b - 0.3, Y, Y + rise, 0, STEP);
    quad4(out, 'base', [a + 0.05, Y, q + going], [b - 0.3, Y, q + going], [b - 0.3, Y, q], [a + 0.05, Y, q], STEP);
  }
  flat(out, 'base', looking.front(Z0 + n * going), a + 0.05, b - 0.3, FOOT, F0 - 1.95, 0, STEP);
  block(out, 'base', b - 0.3, Z0, b, Z0 + n * going, FOOT, F0 - 0.4, WALL);
  if (d > 1) for (const x of [36.5, 41]) { rod(out, 'metal', [x, F0 - 1.65 + 0.95, Z0 + 11 * 0.36], [x, F0 + 0.95, Z0], 0.03, 0.03, STEEL); for (const t of [0, 1]) rod(out, 'metal', [x, F0 - 1.65 * t, Z0 + 11 * 0.36 * t], [x, F0 - 1.65 * t + 0.95, Z0 + 11 * 0.36 * t], 0.025, 0.025, STEEL); }
}

/** Stanley Place: the low glazed foyer with its curved front, the deep canopy, the lift tower and the wings behind. */
function stanley(out, d) {
  // Wings behind.
  const W2 = [[45.2, -11.2], [45.2, -4.5], [68.5, -4.5], [68.5, back(68.5)], [54.6, back(54.6)], [54.6, -11.2]];
  deck(out, W2, 7.8, d, { color: COPE });
  plain(out, 'front', -4.5, 45.2, 68.5, 3, 7.8, d);
  plain(out, 'right', 68.5, -8.9, -4.5, 3, 7.8, 0);
  const W1 = rect(37.3, back(46), 54.6, -11.2);
  deck(out, W1, U1[1], d, { color: COPE });
  const F = looking.front(-11.2);
  wall(out, 'wall', F, 37.3, 54.6, 7.4, U1[1], d ? [{ u: 48.3, half: 4.1, low: 9.03, spring: 10.71, kind: 'flat' }] : [], PALE);
  if (d) {
    flat(out, 'glass', F, 44.2, 52.4, 9.03, 10.71, d > 1 ? -0.7 : 0.01, GREY);
    if (d > 1) { quad4(out, 'wall', F.P(44.2, 10.71, -0.7), F.P(52.4, 10.71, -0.7), F.P(52.4, 10.71, 0), F.P(44.2, 10.71, 0), PALE); quad4(out, 'wall', F.P(44.2, 9.03, 0), F.P(52.4, 9.03, 0), F.P(52.4, 9.03, -0.7), F.P(44.2, 9.03, -0.7), PALE); for (const [u, k] of [[44.2, 1], [52.4, -1]]) face(out, 'wall', [F.P(u, 9.03, 0), F.P(u, 9.03, -0.7), F.P(u, 10.71, -0.7), F.P(u, 10.71, 0)], [k, 0, 0], PALE); }
  }
  plain(out, 'right', 54.6, back(46), -11.2, 7.4, U1[1], d, { color: PALE });
  plain(out, 'back', back(46), 37.3, 54.6, FOOT, U1[1], 0, { color: PALE });
  const W3 = rect(68.5, -21, 77.35, -8.9);
  shell(out, W3, FOOT, 8.65, d, WALL);
  deck(out, W3, 8.65, d);
  if (d) flat(out, 'glass', looking.front(-8.9), 68.9, 70.6, 6.2, 8.3, 0.02, DARK);
  rear(out, 54.6, 68.5, 7.8);
  // Terrace beside the street and the tower.
  const T = [[77.35, -9.9], [83.2, -9.9], [83.2, -31.2], [70.9, -31.2], [70.9, back(70.9)], [68.5, back(68.5)], [68.5, -21], [77.35, -21]];
  shell(out, T, FOOT, 4.58, d, WALL);
  deck(out, T, 4.58, d, { color: PAVE, drop: 0.1 });
  if (d === 3) sign(out, looking.right(77.35), 'MUSEUM', 19.6, 20.85, 7.62, 0.3, 0.03, d);
  if (d > 1) {
    const S = looking.right(83.2);
    flat(out, 'glass', S, 9.95, 31.1, 4.62, 5.6, -0.12, GREENGLASS);
    stud(out, 'metal', S, 9.95, 31.1, 5.6, 5.68, -0.16, -0.06, GLASS, { bottom: true });
    for (const i of range(d === 3 ? 12 : 6)) { const u = mix(10, 31.05, i / (d === 3 ? 11 : 5)); stud(out, 'metal', S, u - 0.04, u + 0.04, 4.58, 5.6, -0.2, -0.13, GLASS, { top: false }); }
    if (d === 3) for (const [u, w] of [[18.6, 1.3], [21.9, 0.6]]) flat(out, 'door', S, u - w, u + w, 0, 2.3, 0.02, rgb('a59c8b'));
  }
  shell(out, rect(77.35, -9.9, 83.4, -7.35), FOOT, 8.99, 0, WALL);
  deck(out, rect(77.35, -9.9, 83.4, -7.35), 8.99, d, { wide: 0.25, drop: 0.1 });
  // Foyer behind the curved glass.
  const curve = [[45.2, 1.6], [46.8, 0.2], [50.7, -0.6], [55.5, -1.4], [59.8, -1.75], [64.1, -1.9], [68.8, -1.35], [73.4, -0.5], [77.1, 1.1]],
    roof = [...curve, [77.1, -8.9], [68.5, -8.9], [68.5, -4.5], [45.2, -4.5]];
  lid(out, 'white', roof, 3.6, COPE);
  mould(out, 'metal', curve, [[0.12, 3.36], [0.12, 3.6]], STEEL, { closed: false });
  mould(out, 'glass', curve, [[0, 0.35], [0, 3.4]], GREENGLASS, { closed: false });
  mould(out, 'base', curve, [[0.1, FOOT], [0.1, 0.35], [0, 0.35]], COPE, { closed: false });
  if (d > 1) for (const [i, p] of curve.slice(1).entries()) {
    const a = curve[i],
      l = Math.hypot(p[0] - a[0], p[1] - a[1]),
      m = Math.max(1, Math.round(l / (d === 3 ? 0.95 : 2.4))),
      t = [-(p[1] - a[1]) / l, (p[0] - a[0]) / l];
    for (const j of range(m)) { const x = mix(a[0], p[0], j / m), z = mix(a[1], p[1], j / m); face(out, 'glass', [[x, 0.35, z], [x + t[0] * 0.3, 0.35, z + t[1] * 0.3], [x + t[0] * 0.3, 3.36, z + t[1] * 0.3], [x, 3.36, z]], [-t[1], 0, t[0]], rgb('a9bcb8')); }
  }
  // Canopy and entrance.
  const C = [[77, -7.35], [77, 1.2], [83.4, 4], [83.4, -7.35]];
  mould(out, 'wall', C, [[0, 3.74], [0, 4.63]], WALL);
  lid(out, 'roof', C, 4.63, COPE);
  if (d > 0) face(out, 'white', C.map(([x, z]) => [x, 3.74, z]), DOWN, rgb('c9c3b6'));
  const S = looking.right(83.4),
    G = looking.right(78.4);
  flat(out, 'glass', G, -1.7, 7.35, 0, 3.74, 0, d > 1 ? rgb('5d6d66') : GLASS);
  if (d === 0) return;
  block(out, 'wall', 83, 1.8, 83.35, 2.2, FOOT, 3.74, WALL, { top: false });
  face(out, 'wall', [[77, FOOT, 1.55], [80.4, FOOT, 3], [80.4, 3.74, 3], [77, 3.74, 1.55]], [-0.4, 0, 0.9], WALL);
  face(out, 'wall', [[80.4, FOOT, 3], [80.7, FOOT, 2.2], [80.7, 3.74, 2.2], [80.4, 3.74, 3]], [1, 0, 0.4], WALL);
  face(out, 'wall', [[80.7, FOOT, 2.2], [78.4, FOOT, 1.2], [78.4, 3.74, 1.2], [80.7, 3.74, 2.2]], [0.4, 0, -0.9], INNER);
  lid(out, 'base', [[77, -7.35], [77, 1.2], [83.4, 4], [83.4, -7.35]], 0.04, STEP);
  if (d < 2) return;
  stud(out, 'wall', G, 3.6, 4.15, 0, 3.74, 0, 0.7, WALL, { top: false });
  for (const [a, b] of [[-1.7, 3.6], [4.15, 7.3]]) {
    stud(out, 'door', G, a, b, 2.3, 2.5, 0, 0.12, rgb('55584f'), { bottom: true });
    for (const i of range(5)) { const u = mix(a + 0.04, b - 0.04, i / 4); stud(out, 'door', G, u - 0.04, u + 0.04, 0, 2.3, 0, 0.09, rgb('55584f'), { top: false }); }
  }
  flat(out, 'white', G, -1.6, 3.5, 2.55, 3.7, 0.03, rgb('59512f'));
  flat(out, 'door', looking.front(-7.35), 78.9, 81.1, 0.04, 2.35, 0.02, rgb('6d675b'));
  flat(out, 'door', looking.front(-7.35), 81.4, 82.4, 0.04, 2.35, 0.02, DARK);
  sign(out, S, 'ART GALLERY', 2.5, 5.27, 3.9, 0.4, 0.03, d);
  const disc = range(d === 3 ? 16 : 8).map((i) => { const a = (i / (d === 3 ? 16 : 8)) * Math.PI * 2; return S.P(1.12 + 0.18 * Math.cos(a), 4.2 + 0.18 * Math.sin(a), 0.03); });
  face(out, 'metal', disc, [1, 0, 0], SIGN);
  if (d === 3) for (const j of [-0.06, 0.01, 0.08]) dash(out, 'metal', S, [1.12 + j - 0.05, 4.32], [1.12 + j + 0.03, 4.08], 0.014, 0.036, rgb('c9a24a'));
}

function build(out, d) {
  river(out, d);
  terrace(out, d);
  upper(out, d);
  entrance(out, d);
  porch(out, d);
  stanley(out, d);
  rear(out, -58.3, -52.8, L1[1]);
  rear(out, -52.8, 37.3, U2);
}

const wrap = (d, maxTriangles) => layered(outward((out) => build(out, d), { maxTriangles }), { over: ['base', 'wall', 'roof', 'white', 'green', 'glass', 'metal', 'door'] });
export const buildSkyline = wrap(0, 1000);
export const buildDistrict = wrap(1, 4000);
export const buildStreet = wrap(2, 16000);
export const buildCloseup = wrap(3, 64000);
