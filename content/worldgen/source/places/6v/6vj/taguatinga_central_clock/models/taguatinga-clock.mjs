/**
 * Relógio Central de Taguatinga. A stout six-sided shaft of board-marked concrete with a recessed
 * strip of dark blue panes, a square open frame around white dials, and the shaft's end above it.
 * +Z is the face with the blue strip.
 */
import {
  facade,
  fan,
  fbox,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.95 },
  plaster: { slot: 'trim', graph: 'concrete_plain', roughness: 0.9 },
  acrylic: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.55 },
  face: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.96 },
  hands: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.96 },
};
const raw = rgb('b6b2a5');
const crown = rgb('9b988e');
const weathered = ['9f9c92', '8f8c83', 'a6a39a', '95928a', '9b988e'].map(rgb);
// The shaft is painted: cream above, gray green up to PAINT.
const PAINT = 5.5;
const cream = rgb('dedccf');
const creams = ['dedccf', 'd8d6c9', 'e1dfd3', 'dad8cb', 'dddacd'].map(rgb);
const gray = rgb('aeb3aa');
const grays = ['aeb3aa', 'a8ada4', 'b1b6ad', 'abb0a6', 'adb1a8'].map(rgb);
const seam = rgb('8d8c82');
const white = rgb('cfc8b4');
const blue = rgb('232b60');
const door = rgb('5590b8');
const panel = rgb('b9c8d6');
const line = rgb('dcdcd8');
const farDoor = rgb('86b0cc');
const grille = rgb('5a6067');
const slat = rgb('7b8188');
const opening = rgb('38332f');
const dial = rgb('f4f4f1');
const ink = rgb('26272a');
const bronze = rgb('57493d');

// Half width of the strip faces, of the whole shaft, and half its depth.
const FACE = 0.55;
const TIP = 1.06;
const DEPTH = 0.94;
// The opening for the blue strip, and how far it lies back.
const SLOT = 0.27;
const BACK = -0.08;
const GRILLE = [2.02, 2.32];
const BOX = [12.8, 15.55];
const HALF = 1.38;
const LAMP = 1;
const TOP = 17;

const HEX = [
  [-FACE, DEPTH],
  [FACE, DEPTH],
  [TIP, 0],
  [FACE, -DEPTH],
  [-FACE, -DEPTH],
  [-TIP, 0],
];

/** A strip face: jambs, reveals and the slot between the `gap` heights. */
function wideFace(out, F, y0, y1, gap, color) {
  const wall = (u0, u1, a, b) =>
    quad4(out, 'concrete', F.P(u0, a), F.P(u1, a), F.P(u1, b), F.P(u0, b), color);
  const [g0, g1] = gap;
  const l = FACE - SLOT;
  const r = FACE + SLOT;
  wall(0, l, y0, y1);
  wall(r, 2 * FACE, y0, y1);
  if (g0 > y0) wall(l, r, y0, g0);
  if (g1 < y1) wall(l, r, g1, y1);
  const reveal = (...p) => quad4(out, 'concrete', ...p.map((q) => F.P(...q)), color);
  reveal([l, g0, 0], [l, g0, BACK], [l, g1, BACK], [l, g1, 0]);
  reveal([r, g1, 0], [r, g1, BACK], [r, g0, BACK], [r, g0, 0]);
  if (g1 < y1) reveal([l, g1, BACK], [r, g1, BACK], [r, g1, 0], [l, g1, 0]);
  if (g0 > y0) reveal([l, g0, 0], [r, g0, 0], [r, g0, BACK], [l, g0, BACK]);
}
function pane(out, F, y0, y1, color) {
  const [l, r] = [FACE - SLOT, FACE + SLOT];
  quad4(
    out,
    'acrylic',
    F.P(l, y0, BACK),
    F.P(r, y0, BACK),
    F.P(r, y1, BACK),
    F.P(l, y1, BACK),
    color,
  );
}

/** One length of the shaft in one color, with upright boards on the four folded faces. */
function shaft(out, y0, y1, tier, color, tones, window) {
  for (let i = 0; i < 6; i++) {
    const F = wallFace(HEX[i], HEX[(i + 1) % 6]);
    if (i % 3 === 0) {
      wideFace(out, F, y0, y1, window ?? [y0, y1], color);
      if (window) pane(out, F, ...window, i ? opening : blue);
      continue;
    }
    // Upright boards, with thin joints between them close up. They share one plane.
    const n = [1, 3, 6][tier];
    const joint = tier === 2 ? 0.014 : 0;
    const strip = (a, b, tint) =>
      quad4(out, 'concrete', F.P(a, y0), F.P(b, y0), F.P(b, y1), F.P(a, y1), tint);
    for (let k = 0; k < n; k++) {
      const [a, b] = [(F.length * k) / n, (F.length * (k + 1)) / n];
      const last = k === n - 1;
      strip(a, last ? b : b - joint, tier ? tones[(i + k * 2) % tones.length] : color);
      if (joint && !last) strip(b - joint, b, seam);
    }
  }
}

/** Short dark joints where the boards end, on every second board. */
function boardEnds(out) {
  for (const i of [1, 2, 4, 5]) {
    const F = wallFace(HEX[i], HEX[(i + 1) % 6]);
    const w = F.length / 6;
    for (let row = 0; row < 9; row++)
      for (let k = row % 2; k < 6; k += 2) {
        const y = 0.4 + row * 1.28 + (k % 4 ? 0.03 : 0);
        const p = [F.P(k * w, y, 0.004), F.P(k * w + w - 0.014, y, 0.004)];
        const q = [F.P(k * w + w - 0.014, y + 0.018, 0.004), F.P(k * w, y + 0.018, 0.004)];
        quad4(out, 'concrete', ...p, ...q, seam);
      }
  }
}

/** Two dark plaques on the folded side in the west. */
function plaques(out) {
  for (const i of [4, 5]) {
    const F = wallFace(HEX[i], HEX[(i + 1) % 6]);
    const [a, b] = [F.length / 2 - 0.32, F.length / 2 + 0.32];
    const p = (u, y) => F.P(u, y, 0.02);
    quad4(out, 'plaster', p(a, 1), p(b, 1), p(b, 1.52), p(a, 1.52), bronze);
  }
}

/**
 * The strip: nine dark blue panes with thin pale joints above a pale panel and a blue door. On the
 * far side a dark grille with slats lies between the panel and a paler door.
 */
function strip(out, F, tier, far) {
  pane(out, F, 0, far ? GRILLE[0] : 1.65, far ? farDoor : door);
  if (far) {
    const slats = tier === 2 ? 9 : 1;
    const h = (GRILLE[1] - GRILLE[0]) / slats;
    for (let k = 0; k < slats; k++)
      pane(out, F, GRILLE[0] + k * h, GRILLE[0] + (k + 1) * h, k % 2 ? slat : grille);
  }
  pane(out, F, far ? GRILLE[1] : 1.65, 2.66, panel);
  pane(out, F, 2.66, BOX[0], blue);
  if (!tier) return;
  for (let k = 0; k < 9; k++) {
    const y = 2.66 + k * 1.13;
    fbox(out, 'acrylic', F, FACE - SLOT, FACE + SLOT, y - 0.02, y + 0.02, BACK, BACK + 0.03, line, {
      bottom: true,
    });
  }
  if (tier < 2) return;
  for (const u of [FACE - SLOT, FACE + SLOT - 0.03])
    fbox(out, 'acrylic', F, u, u + 0.03, 2.66, BOX[0], BACK, BACK + 0.03, line);
}

/** One dial: marks, triangles at the quarters, a thin ring, and hands at the given angles. */
function clockFace(out, F, tier, [hour, minute]) {
  const y0 = (BOX[0] + BOX[1]) / 2;
  const P = (angle, r, d) => F.P(LAMP + r * Math.sin(angle), y0 + r * Math.cos(angle), d);
  const spoke = (angle, r0, r1, w0, w1, d) => {
    const side = (r, w) => [
      F.P(
        LAMP + r * Math.sin(angle) - w * Math.cos(angle),
        y0 + r * Math.cos(angle) + w * Math.sin(angle),
        d,
      ),
      F.P(
        LAMP + r * Math.sin(angle) + w * Math.cos(angle),
        y0 + r * Math.cos(angle) - w * Math.sin(angle),
        d,
      ),
    ];
    const [a, b] = side(r0, w0);
    const [d1, c] = side(r1, w1);
    quad4(out, 'hands', a, b, c, d1, ink);
  };
  if (tier) {
    for (let i = 0; i < 12; i++) {
      const t = (i * Math.PI) / 6;
      if (i % 3) spoke(t, 0.62, 0.95, 0.012, 0.02, 0.03);
      else {
        const w = 0.1;
        const tip = P(t, 0.64, 0.03);
        const l = P(t - w, 0.84, 0.03);
        const r = P(t + w, 0.84, 0.03);
        tri(out, 'hands', tip, r, l, ink);
      }
    }
  }
  if (tier === 2) {
    for (let i = 0; i < 24; i++) {
      const [a, b] = [(i * Math.PI) / 12, ((i + 1) * Math.PI) / 12];
      quad4(
        out,
        'hands',
        P(a, 0.75, 0.03),
        P(b, 0.75, 0.03),
        P(b, 0.77, 0.03),
        P(a, 0.77, 0.03),
        ink,
      );
    }
  }
  spoke((hour * Math.PI) / 180, -0.18, 0.55, 0.05, 0.025, 0.06);
  spoke((minute * Math.PI) / 180, -0.2, 0.9, 0.04, 0.015, 0.09);
}

// Hour and minute hand of each dial, clockwise from twelve: south, east, north and west as in
// February 2024, when the south dial went wrong and the others showed about ten past one.
const HANDS = [
  [187, 84],
  [35, 62],
  [35.5, 66],
  [34.5, 56],
];

/** The open concrete frame around the four dials. */
function clockBox(out, tier) {
  const [y0, y1] = BOX;
  const [s0, s1] = [y0 + 0.36, y1 - 0.34];
  const sq = (h, y) => [
    [-h, y, h],
    [h, y, h],
    [h, y, -h],
    [-h, y, -h],
  ];
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    const ring = sq(HALF, 0);
    const F = wallFace([ring[i][0], ring[i][2]], [ring[j][0], ring[j][2]]);
    const w = 2 * HALF;
    quad4(out, 'concrete', F.P(0, y0), F.P(w, y0), F.P(w, s0), F.P(0, s0), raw);
    quad4(out, 'concrete', F.P(0, s1), F.P(w, s1), F.P(w, y1), F.P(0, y1), raw);
    // The dial, set back behind the frame.
    const lamp = sq(LAMP, 0);
    const G = wallFace([lamp[i][0], lamp[i][2]], [lamp[j][0], lamp[j][2]]);
    const g = 2 * LAMP;
    quad4(out, 'face', G.P(0, s0), G.P(g, s0), G.P(g, s1), G.P(0, s1), dial);
    clockFace(out, G, tier, HANDS[i]);
    // A slim fin runs from each corner of the frame to the corner of the dials.
    const c = ring[i];
    const D = facade([c[0], c[2]], [-c[0], -c[2]]);
    const length = (HALF - LAMP) * Math.SQRT2;
    fbox(out, 'concrete', D, 0.05, length + 0.05, s0, s1, -0.055, 0.055, raw);
  }
  fan(out, 'plaster', sq(HALF, y0).reverse(), white);
  fan(out, 'concrete', sq(HALF, s0), raw);
  fan(out, 'plaster', sq(HALF, s1).reverse(), white);
  fan(out, 'concrete', sq(HALF, y1), raw);
}

function build(out, tier) {
  shaft(out, 0, PAINT, tier, gray, grays);
  shaft(out, PAINT, BOX[0], tier, cream, creams);
  strip(out, wallFace(HEX[0], HEX[1]), tier, false);
  strip(out, wallFace(HEX[3], HEX[4]), tier, true);
  if (tier === 2) boardEnds(out);
  if (tier) plaques(out);
  clockBox(out, tier);
  shaft(out, BOX[1], TOP, tier, crown, weathered, [16.03, 16.82]);
  const top = HEX.map(([x, z]) => [x, TOP, z]);
  fan(out, 'concrete', top, crown);
  // Footing under the grass.
  for (let i = 0; i < 6; i++) {
    const F = wallFace(HEX[i], HEX[(i + 1) % 6]);
    const w = F.length;
    quad4(out, 'concrete', F.P(0, -0.6), F.P(w, -0.6), F.P(w, 0), F.P(0, 0), gray);
  }
}
export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
