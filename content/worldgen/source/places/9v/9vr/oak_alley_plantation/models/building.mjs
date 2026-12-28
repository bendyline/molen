/**
 * Oak Alley Plantation, Vacherie, Louisiana (1837-39): the Greek Revival big house at the head of the
 * alley of live oaks. A two-storey stuccoed brick block stands inside a square peristyle of twenty-eight
 * Tuscan columns, with a gallery all round at the upper floor, a deep plain entablature, a hipped slate
 * roof with three arched dormers to a side, four brick chimneys and a railed belvedere on top.
 *
 * Frame (footprint.json): the origin is the middle of the house, +Z looks down the alley to the river
 * (north) and +X runs west. Ground is y = 0. The four sides share one drawing, turned. One recipe draws
 * four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  abox,
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stucco: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  trim: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.85 },
  slate: { slot: 'roof', graph: 'slate', roughness: 0.85 },
  brick: { slot: 'foundation', graph: 'brick', roughness: 0.92 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};

const STUCCO = rgb('ecd6c1'),
  COLUMN = rgb('f3e6d8'),
  WHITE = rgb('f1f0e8'),
  SOFT = rgb('dfdacd'),
  LEAF = rgb('e2ddcf'),
  DECKING = rgb('a9a59b');
const SHUTTER = rgb('2b3a33'),
  IRON = rgb('2f4a40'),
  GLASS = rgb('3f4a50');
const SLATE = rgb('928c87'),
  CHEEK = rgb('8d837a'),
  TILE = rgb('a2786a');
const BRICK = rgb('b46f58'),
  PAVING = rgb('b57a68');

const SIDES = [
  [1, 0],
  [0, -1],
  [-1, 0],
  [0, 1],
].map((along) => facade([0, 0], along));
const AXIS = 11,
  STEP = (2 * AXIS) / 7,
  WALL = 7.6;
const FLOOR = 0.25,
  GALLERY = 4.15,
  BEAM = 7.55,
  EAVE = 8.75,
  LIP = 11.9,
  DECK = 13.3,
  TOP = 2.7;
const SLOPE = (DECK - EAVE) / (LIP - TOP);

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
const pane = (out, slot, F, outline, d, color) =>
  fan(
    out,
    slot,
    outline
      .slice()
      .reverse()
      .map(([u, y]) => F.P(u, y, d)),
    color,
  );
/** A round or segmental head: the ellipse through both springings. */
const round = (u, half, low, spring, rise, n) => [
  [u - half, low],
  ...Array.from({ length: n + 1 }, (_, i) => {
    const a = Math.PI * (1 - i / n);
    return [u + half * Math.cos(a), spring + rise * Math.sin(a)];
  }),
  [u + half, low],
];

/** French doors with a transom light between louvred shutters. */
function opening(out, F, u, base, detail) {
  const w = 0.62,
    d = WALL;
  const y = base + 0.05,
    head = base + 2.45,
    top = base + 2.85;
  if (detail < 2) {
    flat(out, 'trim', F, u - w - 0.6, u + w + 0.6, y, head, d + 0.07, SHUTTER);
    flat(out, 'trim', F, u - w, u + w, y, top, d + 0.14, WHITE);
    flat(out, 'glass', F, u - w + 0.12, u + w - 0.12, y + 0.7, head - 0.15, d + 0.21, GLASS);
    return;
  }
  for (const s of [-1, 1]) {
    fbox(out, 'trim', F, u + s * (w + 0.36) - 0.29, u + s * (w + 0.36) + 0.29, y, head + 0.03, d, d + 0.09, SHUTTER, { bottom: true });
    if (detail === 3)
      for (const [a, b] of [
        [0.12, 1.1],
        [1.25, 2.33],
      ])
        flat(out, 'trim', F, u + s * (w + 0.36) - 0.2, u + s * (w + 0.36) + 0.2, y + a, y + b, d + 0.115, rgb('3d5047'));
  }
  fbox(out, 'trim', F, u - w - 0.05, u + w + 0.05, y, top + 0.05, d, d + 0.07, WHITE, { bottom: true });
  for (const s of [-1, 1]) flat(out, 'glass', F, u + s * 0.3 - 0.21, u + s * 0.3 + 0.21, y + 0.85, head - 0.12, d + 0.1, GLASS);
  flat(out, 'glass', F, u - w + 0.08, u + w - 0.08, head + 0.08, top - 0.05, d + 0.1, GLASS);
  if (detail === 3) {
    for (const s of [-1, 1]) {
      flat(out, 'trim', F, u + s * 0.3 - 0.02, u + s * 0.3 + 0.02, y + 0.85, head - 0.12, d + 0.13, WHITE);
      for (let i = 1; i < 4; i++) flat(out, 'trim', F, u + s * 0.3 - 0.21, u + s * 0.3 + 0.21, y + 0.83 + i * 0.37, y + 0.87 + i * 0.37, d + 0.13, WHITE);
      flat(out, 'trim', F, u + s * 0.3 - 0.2, u + s * 0.3 + 0.2, y + 0.12, y + 0.7, d + 0.1, SOFT);
    }
    fbox(out, 'trim', F, u - w - 0.14, u + w + 0.14, top + 0.04, top + 0.14, d, d + 0.14, WHITE, { bottom: true });
  }
}

/** The hall door under its elliptical fanlight, with side lights. */
function entrance(out, F, base, detail) {
  const d = WALL,
    y = base + 0.05,
    spring = base + 2.42;
  const n = detail === 3 ? 10 : detail === 2 ? 6 : 4;
  pane(out, 'trim', F, round(0, 1.2, y, spring, 0.78, n), d + 0.07, WHITE);
  pane(out, 'glass', F, round(0, 0.98, spring + 0.08, spring + 0.09, 0.5, n), d + 0.14, GLASS);
  flat(out, 'trim', F, -0.6, 0.6, y, spring - 0.1, d + 0.14, LEAF);
  for (const s of [-1, 1]) flat(out, 'glass', F, s * 0.86 - 0.13, s * 0.86 + 0.13, y + 0.7, spring - 0.15, d + 0.14, GLASS);
  if (detail === 3) {
    flat(out, 'trim', F, -0.015, 0.015, y, spring - 0.1, d + 0.17, SOFT);
    for (const s of [-1, 1]) {
      for (const [a, b] of [
        [0.2, 0.95],
        [1.1, 2.15],
      ])
        fbox(out, 'trim', F, s * 0.3 - 0.19, s * 0.3 + 0.19, y + a, y + b, d + 0.1, d + 0.19, WHITE, { bottom: true });
      fbox(out, 'trim', F, s * 0.68 - 0.05, s * 0.68 + 0.05, y, spring, d + 0.05, d + 0.24, WHITE);
      fbox(out, 'trim', F, s * 1.08 - 0.07, s * 1.08 + 0.07, y, spring, d + 0.05, d + 0.24, WHITE);
    }
    fbox(out, 'trim', F, -1.22, 1.22, spring - 0.02, spring + 0.1, d + 0.05, d + 0.27, WHITE, { bottom: true });
    for (const a of [0.25, 0.5, 0.75]) {
      const c = Math.cos(Math.PI * a),
        s = Math.sin(Math.PI * a);
      const p = [c * 0.95, spring + 0.1 + s * 0.48];
      const o = [s * 0.025, -c * 0.025];
      quad4(out, 'trim', F.P(o[0], spring + 0.1, d + 0.17), F.P(p[0] + o[0], p[1] + o[1], d + 0.17), F.P(p[0] - o[0], p[1] - o[1], d + 0.17), F.P(-o[0], spring + 0.1, d + 0.17), WHITE);
    }
  }
}

function column(out, x, z, detail) {
  if (detail === 1) {
    lathe(out, 'stucco', [x, z], [[FLOOR, 0.42, 0.42], [BEAM + 0.05, 0.36, 0.36]], 6, COLUMN);
    return;
  }
  const n = detail === 3 ? 16 : 8;
  abox(out, 'stucco', [x - 0.5, FLOOR - 0.05, z - 0.5], [x + 0.5, FLOOR + 0.42, z + 0.5], COLUMN, { bottom: false });
  lathe(
    out,
    'stucco',
    [x, z],
    detail === 3
      ? [
          [FLOOR + 0.4, 0.47, 0.47],
          [FLOOR + 0.52, 0.47, 0.47],
          [FLOOR + 0.58, 0.395, 0.395],
          [2.6, 0.39, 0.39],
          [BEAM - 0.5, 0.325, 0.325],
          [BEAM - 0.46, 0.37, 0.37],
          [BEAM - 0.4, 0.33, 0.33],
          [BEAM - 0.25, 0.34, 0.34],
          [BEAM - 0.13, 0.45, 0.45],
        ]
      : [
          [FLOOR + 0.4, 0.4, 0.4],
          [BEAM - 0.3, 0.325, 0.325],
          [BEAM - 0.13, 0.45, 0.45],
        ],
    n,
    COLUMN,
  );
  abox(out, 'stucco', [x - 0.48, BEAM - 0.14, z - 0.48], [x + 0.48, BEAM + 0.02, z + 0.48], COLUMN, { bottom: true });
}

function railing(out, F, a, b, detail) {
  const d0 = AXIS - 0.05,
    d1 = AXIS + 0.05,
    y0 = GALLERY + 0.1,
    y1 = GALLERY + 1.02;
  if (detail === 1) {
    fbox(out, 'trim', F, a, b, y1 - 0.14, y1, d0, d1, IRON, { bottom: true });
    fbox(out, 'trim', F, a, b, y0, y0 + 0.14, d0, d1, IRON, { bottom: true });
    return;
  }
  fbox(out, 'trim', F, a, b, y1 - 0.09, y1, d0 - 0.02, d1 + 0.02, IRON, { bottom: true });
  fbox(out, 'trim', F, a, b, y0, y0 + 0.07, d0, d1, IRON, { bottom: true });
  const n = detail === 3 ? 6 : 4,
    w = (b - a) / n;
  for (let i = 0; i < n; i++) {
    const u = a + w * (i + 0.5);
    if (detail === 2) {
      fbox(out, 'trim', F, u - 0.05, u + 0.05, y0, y1, d0 + 0.02, d1 - 0.02, IRON);
      continue;
    }
    if (i > 0) fbox(out, 'trim', F, u - w / 2 - 0.025, u - w / 2 + 0.025, y0, y1, d0 + 0.02, d1 - 0.02, IRON);
    // Crossed bars, drawn as thin slats seen from both sides.
    for (const s of [-1, 1]) {
      const p = [u - s * 0.15, y0 + 0.05],
        q = [u + s * 0.15, y1 - 0.06],
        t = 0.024;
      for (const d of [AXIS + 0.02, AXIS - 0.02]) {
        const f = [F.P(p[0] - t, p[1], d), F.P(p[0] + t, p[1], d), F.P(q[0] + t, q[1], d), F.P(q[0] - t, q[1], d)];
        quad4(out, 'trim', ...(d > AXIS ? f : f.reverse()), IRON);
      }
    }
  }
}

/** A dormer with an arched window, slate cheeks and a little pediment. */
function dormer(out, F, u, detail) {
  const face = 10.7,
    foot = EAVE + (LIP - face) * SLOPE,
    eave = 11.1,
    ridge = 11.7,
    half = 0.76;
  const back = (y) => LIP - (y - EAVE) / SLOPE;
  pane(out, 'trim', F, [[u - half, foot - 0.05], [u - half, eave], [u, ridge - 0.05], [u + half, eave], [u + half, foot - 0.05]], face, WHITE);
  for (const s of [-1, 1]) {
    const x = u + s * half;
    const t = [F.P(x, foot, face), F.P(x, eave, back(eave) - 0.02), F.P(x, eave, face)];
    tri(out, 'slate', ...(s > 0 ? t : t.reverse()), CHEEK);
    const e = 0.17,
      drop = (e * (ridge - eave)) / half,
      f = face + 0.16,
      th = detail > 1 ? 0.09 : 0.05;
    const A = F.P(u + s * (half + e), eave - drop, f),
      B = F.P(u, ridge, f),
      C = F.P(u, ridge, back(ridge) - 0.05),
      D = F.P(u + s * (half + e), eave - drop, back(eave - drop) - 0.05);
    const low = (p) => [p[0], p[1] - th, p[2]];
    const put = (slot, color, ...p) => quad4(out, slot, ...(s > 0 ? p : p.reverse()), color);
    const up = 0.02;
    const lift = (p) => [p[0], p[1] + up, p[2]];
    put('slate', SLATE, lift(A), lift(D), lift(C), lift(B));
    put('trim', WHITE, low(A), low(B), low(C), low(D));
    put('trim', WHITE, low(A), lift(A), lift(B), low(B));
    put('trim', WHITE, low(D), lift(D), lift(A), low(A));
  }
  const n = detail === 3 ? 8 : detail === 2 ? 6 : 3;
  const w = 0.36;
  pane(out, 'glass', F, round(u, w, foot + 0.24, 10.75, w, n), face + (detail < 2 ? 0.12 : 0.03), GLASS);
  if (detail > 1)
    for (const s of [-1, 1]) {
      fbox(out, 'trim', F, u + s * 0.62 - 0.12, u + s * 0.62 + 0.12, foot + 0.02, eave - 0.2, face, face + 0.09, WHITE);
      fbox(out, 'trim', F, u + s * 0.6 - 0.18, u + s * 0.6 + 0.18, eave - 0.21, eave - 0.05, face, face + 0.13, WHITE, { bottom: true });
    }
  if (detail === 3) {
    fbox(out, 'trim', F, u - half - 0.06, u + half + 0.06, foot - 0.08, foot + 0.12, face - 0.1, face + 0.14, WHITE);
    for (const v of [-0.12, 0.12]) flat(out, 'trim', F, u + v - 0.017, u + v + 0.017, foot + 0.24, 11.05, face + 0.055, WHITE);
    for (const y of [10, 10.4, 10.75]) flat(out, 'trim', F, u - w, u + w, y - 0.02, y + 0.02, face + 0.055, WHITE);
  }
}

function belvedere(out, detail) {
  const h = TOP - 0.05,
    y = DECK;
  abox(out, 'trim', [-h, y - 0.15, -h], [h, y + 0.12, h], WHITE, { bottom: false });
  for (const F of SIDES) {
    fbox(out, 'trim', F, -h, h, y + 0.95, y + 1.05, h - 0.1, h, WHITE, { bottom: true });
    if (detail > 1) {
      const n = detail === 3 ? 10 : 5,
        w = (2 * h) / n;
      for (let i = 0; i < n; i++) {
        const u = -h + w * (i + 0.5);
        for (const s of [-1, 1]) {
          const p = u - s * w * 0.4,
            q = u + s * w * 0.4,
            t = 0.03;
          for (const d of [h - 0.03, h - 0.07]) {
            const f = [F.P(p - t, y + 0.12, d), F.P(p + t, y + 0.12, d), F.P(q + t, y + 0.96, d), F.P(q - t, y + 0.96, d)];
            quad4(out, 'trim', ...(d > h - 0.05 ? f : f.reverse()), WHITE);
          }
        }
      }
    }
    const c = F.P(h - 0.08, 0, h - 0.08);
    abox(out, 'trim', [c[0] - 0.15, y, c[2] - 0.15], [c[0] + 0.15, y + 1.15, c[2] + 0.15], WHITE, { bottom: false });
    if (detail === 3) lathe(out, 'trim', [c[0], c[2]], [[y + 1.15, 0.06, 0.06], [y + 1.3, 0.13, 0.13], [y + 1.42, 0.1, 0.1], [y + 1.58, 0, 0]], 6, WHITE);
  }
}

function build(out, detail) {
  abox(out, 'brick', [-12, -1.2, -12], [12, FLOOR, 12], PAVING, { bottom: false });
  abox(out, 'stucco', [-WALL, 0, -WALL], [WALL, 8.6, WALL], STUCCO, { bottom: false });
  abox(out, 'trim', [-AXIS - 0.12, GALLERY - 0.27, -AXIS - 0.12], [AXIS + 0.12, GALLERY - 0.05, AXIS + 0.12], WHITE, { bottom: true });
  abox(out, 'trim', [-AXIS - 0.1, GALLERY - 0.06, -AXIS - 0.1], [AXIS + 0.1, GALLERY, AXIS + 0.1], DECKING, { bottom: false });
  abox(out, 'trim', [-AXIS - 0.36, BEAM, -AXIS - 0.36], [AXIS + 0.36, EAVE - 0.18, AXIS + 0.36], WHITE, { bottom: true });
  abox(out, 'trim', [-LIP, EAVE - 0.22, -LIP], [LIP, EAVE, LIP], WHITE, { bottom: true });
  for (const [k, F] of SIDES.entries()) {
    if (detail > 1) {
      fbox(out, 'trim', F, -AXIS - 0.42, AXIS + 0.42, BEAM + 0.36, BEAM + 0.46, AXIS + 0.3, AXIS + 0.45, WHITE, { bottom: true });
      fbox(out, 'trim', F, -LIP + 0.18, LIP - 0.18, EAVE - 0.36, EAVE - 0.21, AXIS + 0.3, LIP - 0.2, WHITE, { bottom: true });
      fbox(out, 'trim', F, -WALL - 0.12, WALL + 0.12, BEAM - 0.28, BEAM + 0.02, WALL, WALL + 0.14, WHITE, { bottom: true });
      fbox(out, 'trim', F, -WALL - 0.12, WALL + 0.12, GALLERY - 0.47, GALLERY - 0.26, WALL, WALL + 0.14, WHITE, { bottom: true });
    }
    // Slate, with a course of red tiles down the hips.
    quad4(out, 'slate', F.P(-LIP, EAVE, LIP), F.P(LIP, EAVE, LIP), F.P(TOP, DECK, TOP), F.P(-TOP, DECK, TOP), SLATE);
    if (detail > 1) {
      const t = 0.1,
        up = 0.08;
      const A = F.P(LIP, EAVE + up, LIP),
        B = F.P(TOP, DECK + up, TOP);
      quad4(out, 'brick', F.P(LIP - t * 2, EAVE + 0.02, LIP), A, B, F.P(TOP - t * 2, DECK + 0.02, TOP), TILE);
      quad4(out, 'brick', A, F.P(LIP, EAVE + 0.02, LIP - t * 2), F.P(TOP, DECK + 0.02, TOP - t * 2), B, TILE);
    }
    for (const base of [FLOOR, GALLERY]) {
      const front = k === 0;
      if (front || k === 2) entrance(out, F, base, detail);
      for (const u of front ? [-6.1, -3.3, 3.3, 6.1] : k === 2 ? [-4.8, 4.8] : [-5, 0, 5]) opening(out, F, u, base, detail);
    }
    for (let i = 0; i < 7; i++) {
      column(out, ...[F.P(-AXIS + i * STEP, 0, AXIS)].map((p) => [p[0], p[2]])[0], detail);
      railing(out, F, -AXIS + i * STEP + 0.34, -AXIS + (i + 1) * STEP - 0.34, detail);
    }
    for (const u of [-3.65, 0, 3.65]) dormer(out, F, u, detail);
  }
  belvedere(out, detail);
  for (const s of [-1, 1])
    for (const x of [-1.95, 1.95]) {
      abox(out, 'brick', [x - 0.35, 11.4, s * 5.2 - 0.35], [x + 0.35, 14.55, s * 5.2 + 0.35], BRICK, { bottom: false });
      if (detail > 1) {
        abox(out, 'brick', [x - 0.42, 14.3, s * 5.2 - 0.42], [x + 0.42, 14.6, s * 5.2 + 0.42], BRICK, { bottom: true });
        abox(out, 'trim', [x - 0.3, 14.55, s * 5.2 - 0.3], [x + 0.3, 14.85, s * 5.2 + 0.3], rgb('5a5a58'), { bottom: false });
      }
    }
}

/** From afar: the pale peristyle round a darker wall, the grey hipped roof, chimneys and belvedere. */
function skyline(out) {
  abox(out, 'brick', [-12, -1.2, -12], [12, FLOOR, 12], PAVING, { bottom: false });
  abox(out, 'stucco', [-WALL, 0, -WALL], [WALL, 8.6, WALL], rgb('d8c2ae'), { bottom: false });
  abox(out, 'trim', [-AXIS - 0.1, GALLERY - 0.27, -AXIS - 0.1], [AXIS + 0.1, GALLERY, AXIS + 0.1], WHITE, { bottom: true });
  abox(out, 'trim', [-LIP + 0.2, BEAM, -LIP + 0.2], [LIP - 0.2, EAVE, LIP - 0.2], WHITE, { bottom: true });
  for (const [k, F] of SIDES.entries()) {
    quad4(out, 'slate', F.P(-LIP + 0.2, EAVE, LIP - 0.2), F.P(LIP - 0.2, EAVE, LIP - 0.2), F.P(TOP, DECK, TOP), F.P(-TOP, DECK, TOP), SLATE);
    for (const base of [FLOOR, GALLERY])
      for (const u of k === 0 ? [-6.1, -3.3, 0, 3.3, 6.1] : [-5, 0, 5]) flat(out, 'glass', F, u - 0.85, u + 0.85, base + 0.05, base + 2.6, WALL + 0.12, rgb('4c5751'));
    for (let i = 0; i < 7; i++) {
      const p = F.P(-AXIS + i * STEP, 0, AXIS);
      abox(out, 'stucco', [p[0] - 0.36, FLOOR, p[2] - 0.36], [p[0] + 0.36, BEAM + 0.05, p[2] + 0.36], COLUMN, { bottom: false });
    }
    for (const u of [-3.65, 0, 3.65]) {
      flat(out, 'trim', F, u - 0.76, u + 0.76, 9.3, 11.1, 10.7, WHITE);
      tri(out, 'trim', F.P(u - 0.76, 11.1, 10.7), F.P(u + 0.76, 11.1, 10.7), F.P(u, 11.7, 10.7), WHITE);
      for (const s of [-1, 1]) {
        const x = u + s * 0.76;
        const c = [F.P(x, 9.3, 10.7), F.P(x, 11.1, 7.1), F.P(x, 11.1, 10.7)];
        tri(out, 'slate', ...(s > 0 ? c : c.reverse()), CHEEK);
        const r = [F.P(x, 11.1, 10.7), F.P(x, 11.1, 7.1), F.P(u, 11.7, 5.9), F.P(u, 11.7, 10.7)];
        quad4(out, 'slate', ...(s > 0 ? r : r.reverse()), SLATE);
      }
    }
  }
  abox(out, 'trim', [-TOP, DECK - 0.1, -TOP], [TOP, DECK + 0.9, TOP], SOFT, { bottom: false });
  for (const s of [-1, 1]) for (const x of [-1.95, 1.95]) abox(out, 'brick', [x - 0.38, 11.4, s * 5.2 - 0.38], [x + 0.38, 14.7, s * 5.2 + 0.38], BRICK, { bottom: false });
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['stucco', 'slate', 'brick', 'trim', 'glass'] });
export const raw = {
  skyline,
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
