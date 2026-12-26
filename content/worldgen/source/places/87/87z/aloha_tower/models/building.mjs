/**
 * Aloha Tower, Honolulu Harbor, 1926: a square concrete shaft on a broad arched base, a clock and the word
 * ALOHA on each side, four round-topped corner piers and an octagonal roof with a copper gallery and a
 * signal mast.
 *
 * Frame (footprint.json): origin in the middle of the mapped plan, +X along its south-west side; Y = 0 is
 * the plaza. All four sides are alike. Heights follow the published 184 feet to the top of the gallery and a
 * 40-foot mast; those between are scaled from photographs taken across the harbour and along the palm walk.
 * Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, facade, fan, fbox, lathe, quad4, rgb, roundArch, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  stucco: { slot: 'wall', graph: 'stucco', roughness: 0.92 },
  trim: { slot: 'trim', graph: 'concrete_plain', roughness: 0.88 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.7 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
  paint: { slot: 'door', localRef: 'palette:#ffffff', roughness: 0.6 },
  paving: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.95 },
};

const WALL = rgb('e3dcc9'),
  PALE = rgb('ece7d9'),
  SHADE = rgb('cfc7b3'),
  PANEL = rgb('c9bf9f'),
  GLASS = rgb('33444a'),
  DARK = rgb('23292b'),
  GREEN = rgb('4d918a'),
  COPPER = rgb('5fa394'),
  SLATE = rgb('85867c'),
  CLOCK = rgb('4d4d48'),
  WHITE = rgb('efece4'),
  FLOOR = rgb('b5ab9c');

const pick = (detail, ...values) => values[detail];
/** The four sides of a square of half width h; u runs from its middle. */
const sides = (h) => [
  facade([0, h], [1, 0]),
  facade([h, 0], [0, -1]),
  facade([0, -h], [-1, 0]),
  facade([-h, 0], [0, 1]),
];
const block = (out, slot, h, y0, y1, color, options) =>
  abox(out, slot, [-h, y0, -h], [h, y1, h], color, options);
const pane = (out, slot, F, u0, u1, y0, y1, d, color) =>
  quad4(out, slot, F.P(u0, y0, d), F.P(u1, y0, d), F.P(u1, y1, d), F.P(u0, y1, d), color);
/** A filled half circle on a wall. */
const lunette = (out, slot, F, r, y, d, color, steps) =>
  fan(out, slot, roundArch(r, steps).reverse().map(([u, h]) => F.P(u, y + h, d)), color);

/** Strokes of the letters A, L, O, H, A in a cell one wide and one high. */
const LETTERS = {
  A: [[0, 0, 0.5, 1], [0.5, 1, 1, 0], [0.22, 0.36, 0.78, 0.36]],
  L: [[0.12, 1, 0.12, 0], [0.12, 0.08, 0.85, 0.08]],
  O: [[0.1, 0.22, 0.1, 0.78], [0.1, 0.78, 0.5, 0.95], [0.5, 0.95, 0.9, 0.78], [0.9, 0.78, 0.9, 0.22], [0.9, 0.22, 0.5, 0.05], [0.5, 0.05, 0.1, 0.22]],
  H: [[0.1, 0, 0.1, 1], [0.9, 0, 0.9, 1], [0.1, 0.5, 0.9, 0.5]],
};
function aloha(out, F, y, height, width, d, color, detail) {
  if (detail < 2) return pane(out, 'paint', F, -width / 2, width / 2, y + height * 0.2, y + height * 0.8, d, color);
  const pitch = width / 5,
    w = pitch * 0.72,
    t = height * 0.085;
  [...'ALOHA'].forEach((letter, i) => {
    const u0 = -width / 2 + pitch * (i + 0.14);
    for (const [a, b, c, e] of LETTERS[letter]) {
      const p = [u0 + a * w, y + b * height],
        q = [u0 + c * w, y + e * height],
        l = Math.hypot(q[0] - p[0], q[1] - p[1]),
        n = [(-(q[1] - p[1]) / l) * t, ((q[0] - p[0]) / l) * t];
      quad4(out, 'paint', F.P(p[0] - n[0], p[1] - n[1], d), F.P(q[0] - n[0], q[1] - n[1], d), F.P(q[0] + n[0], q[1] + n[1], d), F.P(p[0] + n[0], p[1] + n[1], d), color);
    }
  });
}

const B = 6.25, // half width of the base
  BASE = 11.3,
  S = 4.55, // half width of the shaft
  DOOR = 2.05,
  LINTEL = 3.7;
/** The arched base with a passage through it both ways. */
function base(out, detail) {
  if (detail < 2) {
    block(out, 'stucco', B, -1.2, BASE, WALL);
  } else {
    for (const x of [-1, 1])
      for (const z of [-1, 1])
        abox(out, 'stucco', [Math.min(x * DOOR, x * B), -1.2, Math.min(z * DOOR, z * B)], [Math.max(x * DOOR, x * B), LINTEL, Math.max(z * DOOR, z * B)], WALL, { bottom: false });
    abox(out, 'stucco', [-B, LINTEL, -B], [B, BASE, B], WALL);
    abox(out, 'paving', [-B, -1.2, -B], [B, 0.05, B], FLOOR, { bottom: false });
  }
  const steps = pick(detail, 0, 6, 10, 18);
  for (const F of sides(B)) {
    // The great arch: pilasters, capitals and archivolt before a glazed half circle.
    const r = 2.75,
      R = 4.15,
      spring = 6.35;
    if (detail === 1) pane(out, 'paint', F, -DOOR, DOOR, 0, LINTEL, 0.05, DARK);
    pane(out, 'trim', F, -r, r, LINTEL, spring, 0.06, SHADE);
    lunette(out, 'glass', F, r, spring, 0.06, GLASS, steps);
    pane(out, 'glass', F, -r + 0.35, r - 0.35, LINTEL + 0.15, LINTEL + 0.95, 0.1, GLASS);
    for (const s of [-1, 1]) {
      const a = Math.min(s * r, s * R),
        b = Math.max(s * r, s * R);
      fbox(out, 'stucco', F, a, b, -0.8, spring - 0.55, 0, 0.6, PALE);
      fbox(out, 'trim', F, a - 0.16, b + 0.16, spring - 0.55, spring, 0, 0.78, SHADE, { bottom: true });
      if (detail > 1) fbox(out, 'trim', F, Math.min(s * DOOR, s * r), Math.max(s * DOOR, s * r), 0, LINTEL, 0, 0.12, SHADE);
    }
    const inner = roundArch(r, steps),
      outer = roundArch(R, steps);
    for (let i = 0; i < steps; i++) {
      const [a, b, c, e] = [inner[i], inner[i + 1], outer[i + 1], outer[i]],
        P = ([u, h], d) => F.P(u, spring + h, d);
      quad4(out, 'stucco', P(a, 0.6), P(b, 0.6), P(c, 0.6), P(e, 0.6), PALE);
      quad4(out, 'stucco', P(e, 0.6), P(c, 0.6), P(c, 0), P(e, 0), PALE);
      quad4(out, 'stucco', P(b, 0.6), P(a, 0.6), P(a, 0), P(b, 0), SHADE);
    }
    if (detail > 1) {
      aloha(out, F, LINTEL + 1.25, 0.95, 4.2, 0.12, GREEN, detail);
      // Bronze-green bars of the windows.
      const bar = (u0, u1, y0, y1) => fbox(out, 'paint', F, u0, u1, y0, y1, 0.06, 0.18, GREEN);
      for (const u of [-1.35, 0, 1.35]) bar(u - 0.05, u + 0.05, spring, spring + Math.sqrt(r * r - u * u) - 0.03);
      bar(-2.4, 2.4, spring + 1.2, spring + 1.3);
      bar(-r, r, spring, spring + 0.14);
      for (const u of [-1.5, -0.5, 0.5, 1.5]) bar(u - 0.05, u + 0.05, LINTEL + 0.15, LINTEL + 0.95);
    }
    // Side windows: low ones under a flat gable, slots above.
    for (const s of [-1, 1]) {
      const u = s * 5.15;
      pane(out, 'glass', F, u - 0.55, u + 0.55, 1.3, 3, 0.05, DARK);
      pane(out, 'glass', F, u - 0.25, u + 0.25, 6.6, 9, 0.05, DARK);
      if (detail > 1) fbox(out, 'trim', F, u - 0.8, u + 0.8, 3, 3.6, 0, 0.2, SHADE);
    }
    fbox(out, 'trim', F, -B - 0.35, B + 0.35, BASE - 0.55, BASE, 0, 0.45, SHADE, { bottom: true });
    if (detail === 3) for (let i = 0; i <= 12; i++) fbox(out, 'trim', F, -B + i * 1.03 - 0.12, -B + i * 1.03 + 0.12, BASE - 0.95, BASE - 0.55, 0, 0.35, SHADE);
    // Railing on the roof of the base.
    if (detail > 1) {
      const n = pick(detail, 0, 0, 8, 24);
      fbox(out, 'paint', F, -B, B, BASE + 0.95, BASE + 1.05, -0.12, -0.02, GREEN);
      for (let i = 0; i <= n; i++) fbox(out, 'paint', F, -B + (12.5 * i) / n - 0.04, -B + (12.5 * i) / n + 0.04, BASE, BASE + 0.95, -0.1, -0.03, GREEN);
    }
  }
  block(out, 'stucco', S + 0.75, BASE - 0.1, BASE + 1.5, WALL, { bottom: false });
}

const FOOT = 12.8,
  HEAD = 34.9,
  DECK = 40.7,
  PIER = 1.95; // width of the corner piers
/** The shaft: corner piers, three columns of windows, clocks and the word above them. */
function shaft(out, detail) {
  const inside = S - 0.45;
  block(out, 'stucco', inside, BASE, 44.9, detail === 1 ? WALL : PANEL, { bottom: false });
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      const a = [x * S, z * S],
        b = [x * (S - PIER), z * (S - PIER)];
      abox(out, 'stucco', [Math.min(a[0], b[0]), BASE, Math.min(a[1], b[1])], [Math.max(a[0], b[0]), 46.9, Math.max(a[1], b[1])], WALL, { bottom: false });
    }
  const bay = S - PIER;
  for (const F of sides(inside)) {
    const floors = 8,
      h = (HEAD - FOOT) / floors;
    if (detail === 1) {
      for (const u of [-1.7, 0, 1.7]) pane(out, 'glass', F, u - 0.52, u + 0.52, FOOT + 0.4, HEAD - 0.6, 0.06, rgb('6f7469'));
    } else {
      for (let i = 0; i < floors; i++)
        for (const u of [-1.7, 0, 1.7]) {
          pane(out, 'glass', F, u - 0.55, u + 0.55, FOOT + i * h + 1.05, FOOT + (i + 1) * h - 0.2, 0.05, GLASS);
          if (detail === 3) {
            fbox(out, 'paint', F, u - 0.55, u + 0.55, FOOT + i * h + 1.65, FOOT + i * h + 1.73, 0.05, 0.12, WHITE);
            fbox(out, 'paint', F, u - 0.035, u + 0.035, FOOT + i * h + 1.05, FOOT + (i + 1) * h - 0.2, 0.05, 0.11, WHITE);
          }
        }
      for (const u of [-0.85, 0.85]) fbox(out, 'stucco', F, u - 0.24, u + 0.24, FOOT - 0.5, HEAD, 0, 0.28, WALL);
    }
    fbox(out, 'stucco', F, -bay, bay, HEAD - 0.2, DECK, 0, 0.3, WALL, { bottom: true });
    // Clock.
    const y = 37.9,
      n = pick(detail, 0, 8, 16, 32),
      disc = (r, d, color, slot = 'paint') => fan(out, slot, Array.from({ length: n }, (_, i) => F.P(r * Math.cos((i / n) * 2 * Math.PI), y + r * Math.sin((i / n) * 2 * Math.PI), d)), color);
    disc(1.95, 0.34, PALE, 'trim');
    disc(1.72, 0.38, CLOCK);
    if (detail > 1) {
      disc(0.85, 0.42, rgb('63635c'));
      const hand = (angle, r0, r1, w, d, color) => {
        const c = Math.cos(angle),
          s = Math.sin(angle),
          p = (r, o) => F.P(r * s + o * c, y + r * c - o * s, d);
        quad4(out, 'paint', p(r0, -w), p(r0, w), p(r1, w * 0.6), p(r1, -w * 0.6), color);
      };
      for (let i = 0; i < 12; i++) hand((i * Math.PI) / 6, 1.12, 1.58, 0.06, 0.42, WHITE);
      hand(0.35, -0.2, 1.4, 0.09, 0.47, WHITE);
      hand(1.6, -0.2, 0.95, 0.12, 0.5, WHITE);
    }
    // Balcony with the word, the open lookout behind it.
    fbox(out, 'trim', F, -bay - 0.6, bay + 0.6, DECK - 0.45, DECK + 1.15, 0.2, 1.1, PALE, { bottom: true });
    aloha(out, facade([F.origin[0], F.origin[1]], F.along), DECK - 0.1, 0.95, 4.1, 1.15, rgb('3d6f6c'), detail);
    if (detail > 1) {
      fbox(out, 'paint', F, -bay, bay, DECK + 1.62, DECK + 1.7, 0.85, 0.93, GREEN);
      for (let i = 0; i <= 6; i++) fbox(out, 'paint', F, -bay + (2 * bay * i) / 6 - 0.03, -bay + (2 * bay * i) / 6 + 0.03, DECK + 1.15, DECK + 1.62, 0.86, 0.92, GREEN);
    }
    pane(out, 'glass', F, -1.9, 1.9, DECK + 1.2, 44, 0.05, DARK);
    fbox(out, 'stucco', F, -bay, bay, 44, 45.4, 0, 0.4, PALE, { bottom: true });
    if (detail > 1) for (const u of [-1.05, 1.05]) fbox(out, 'stucco', F, u - 0.16, u + 0.16, DECK + 1.1, 44, 0.02, 0.22, WALL);
    // Slots in the piers and the bands under and over them.
    for (const s of [-1, 1]) {
      const u = s * (S - PIER / 2);
      pane(out, 'glass', F, u - 0.24, u + 0.24, 42, 45.4, 0.49, DARK);
      fbox(out, 'trim', F, Math.min(s * (S + 0.12), s * (S - PIER - 0.1)), Math.max(s * (S + 0.12), s * (S - PIER - 0.1)), 35.7, 36.1, 0.4, 0.6, SHADE, { bottom: true });
    }
  }
  // The rounded heads of the corner piers.
  const n = pick(detail, 0, 6, 12, 20),
    c = S - PIER / 2;
  for (const x of [-1, 1])
    for (const z of [-1, 1]) {
      const rows = pick(detail, [], [0, 0.6, 1], [0, 0.3, 0.6, 0.85, 1], [0, 0.2, 0.4, 0.6, 0.78, 0.92, 1]);
      lathe(out, 'stucco', [x * c, z * c], rows.map((k) => [46.85 + 2.5 * k, 1.12 * Math.sqrt(Math.max(0, 1 - k * k)), 1.12 * Math.sqrt(Math.max(0, 1 - k * k))]), n, PALE, { rotation: Math.PI / n });
      if (detail > 1) abox(out, 'trim', [x * c - 1.05, 46.6, z * c - 1.05], [x * c + 1.05, 46.95, z * c + 1.05], SHADE);
    }
}

/** The octagonal roof with its four dormers, the copper gallery and the signal mast. */
function crown(out, detail) {
  const turn = Math.PI / 8,
    k = 1 / Math.cos(turn),
    profile = pick(detail, [], [[44.8, 3.9], [48.5, 3.2], [53.2, 1.05]], [[44.8, 3.9], [46.8, 3.75], [49, 3], [51.3, 1.85], [53.3, 1.05]], [[44.8, 3.9], [46.2, 3.85], [47.6, 3.5], [49, 3], [50.4, 2.35], [51.8, 1.65], [53.3, 1.05]]);
  lathe(out, 'roof', [0, 0], profile.map(([y, r]) => [y, r * k, r * k]), 8, SLATE, { rotation: turn });
  if (detail > 1)
    for (const F of sides(0)) {
      fbox(out, 'stucco', F, -0.62, 0.62, 45.2, 49.6, 1.6, 3.95, PALE);
      tri(out, 'stucco', F.P(-0.62, 49.6, 3.95), F.P(0.62, 49.6, 3.95), F.P(0, 50.5, 3.95), PALE);
      quad4(out, 'stucco', F.P(0.62, 49.6, 3.95), F.P(0.62, 49.6, 1.6), F.P(0, 50.5, 1.6), F.P(0, 50.5, 3.95), PALE);
      quad4(out, 'stucco', F.P(-0.62, 49.6, 1.6), F.P(-0.62, 49.6, 3.95), F.P(0, 50.5, 3.95), F.P(0, 50.5, 1.6), PALE);
      pane(out, 'glass', F, -0.22, 0.22, 46, 49.2, 4, DARK);
    }
  else for (const F of sides(0)) fbox(out, 'stucco', F, -0.62, 0.62, 45.2, 50, 1.6, 3.95, PALE);
  const n = pick(detail, 0, 6, 10, 20);
  lathe(out, 'roof', [0, 0], [[53.2, 1.15, 1.15], [53.7, 1.55, 1.55], [54, 1.55, 1.55]], n, COPPER);
  lathe(out, 'roof', [0, 0], [[54, 0.95, 0.95], [55.3, 0.85, 0.85], [56.1, 0.25, 0.25]], n, COPPER);
  if (detail === 3) for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2;
    abox(out, 'paint', [1.42 * Math.cos(a) - 0.03, 54, 1.42 * Math.sin(a) - 0.03], [1.42 * Math.cos(a) + 0.03, 54.9, 1.42 * Math.sin(a) + 0.03], COPPER);
  }
  if (detail === 3) lathe(out, 'paint', [0, 0], [[54.85, 1.36, 1.36], [54.85, 1.5, 1.5], [54.95, 1.5, 1.5], [54.95, 1.36, 1.36]], 16, COPPER, { capTop: false });
  const m = pick(detail, 0, 3, 5, 8),
    thick = pick(detail, 0, 0.2, 0.15, 0.12);
  lathe(out, 'paint', [0, 0], [[56, thick, thick], [68.2, thick * 0.55, thick * 0.55]], m, WHITE);
  const yard = pick(detail, 0, 0.16, 0.12, 0.08);
  abox(out, 'paint', [-5.6, 64 - yard, -yard], [5.6, 64 + yard, yard], WHITE);
  if (detail === 3) for (const s of [-1, 1]) {
    quad4(out, 'paint', [s * 0.1, 65.6, 0.04], [s * 5.5, 64.05, 0.04], [s * 5.5, 64.15, 0.04], [s * 0.1, 65.72, 0.04], WHITE);
    for (const x of [1.4, 2.8, 4.2]) abox(out, 'paint', [s * x - 0.03, 64, -0.03], [s * x + 0.03, 65.65 - x * 0.28, 0.03], WHITE);
  }
}

function build(out, detail) {
  base(out, detail);
  shaft(out, detail);
  crown(out, detail);
}

function skyline(out) {
  block(out, 'stucco', B, -1, BASE, WALL);
  block(out, 'stucco', S - 0.1, BASE - 0.1, 46, WALL, { bottom: false });
  for (const F of sides(S - 0.1)) {
    pane(out, 'glass', F, -2.4, 2.4, FOOT, HEAD, 0.05, rgb('a9a48f'));
    pane(out, 'paint', F, -1.5, 1.5, 36.4, 39.4, 0.05, rgb('6b6a62'));
    pane(out, 'glass', F, -2.2, 2.2, 42, 44.4, 0.05, DARK);
  }
  for (const F of sides(B)) lunette(out, 'glass', F, 2.75, 6.35, 0.05, GLASS, 4);
  const c = S - PIER / 2;
  for (const x of [-1, 1]) for (const z of [-1, 1]) lathe(out, 'stucco', [x * c, z * c], [[45.8, 1.1, 1.1], [48.2, 0.8, 0.8], [49.3, 0, 0]], 5, PALE);
  lathe(out, 'roof', [0, 0], [[45.9, 4.1, 4.1], [48.5, 3.4, 3.4], [53.4, 1.1, 1.1]], 8, SLATE, { rotation: Math.PI / 8 });
  lathe(out, 'roof', [0, 0], [[53.3, 1.4, 1.4], [54.5, 1.3, 1.3], [56.1, 0.3, 0.3]], 6, COPPER);
  lathe(out, 'paint', [0, 0], [[56, 0.25, 0.25], [68.2, 0.12, 0.12]], 3, WHITE);
  abox(out, 'paint', [-5.6, 63.8, -0.2], [5.6, 64.2, 0.2], WHITE);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['paving', 'stucco', 'trim', 'glass', 'roof', 'paint'] });
export const buildSkyline = wrap(skyline, 1000);
export const buildDistrict = wrap((out) => build(out, 1), 4000);
export const buildStreet = wrap((out) => build(out, 2), 16000);
export const buildCloseup = wrap((out) => build(out, 3), 64000);
