/**
 * Ostankino Tower, Moscow (N. V. Nikitin, 1967; 540.1 m): the ten-legged concrete cone with its rings of
 * portholes, the tapering prestressed shaft with its galleries and media screens, the two glazed pods and
 * the stepped steel antenna mast.
 *
 * Frame: metres, +Y up, Y = 0 at the ground, the axis at the origin. +X runs along the middle of one of the
 * ten gaps between the legs, so everything repeats every 36 degrees from there. Heights of the galleries and
 * pods are the mapped ones; radii of the cone and shaft were read from level photographs against them.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { fan, quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.92 },
  screen: { slot: 'wall', localRef: 'palette:#ffffff', roughness: 0.5 },
  panel: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.55 },
  steel: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.6, metallic: 0.2 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.3 },
};

const CONCRETE = rgb('c5c1b5'),
  CONCRETE_B = rgb('bdb9ac'),
  CABLED = rgb('aaa8a0'),
  SHADE = rgb('a19c90'),
  DARK = rgb('4a4a48'),
  PAVING = rgb('97948d');
const PALE = rgb('c9ccd0'),
  GREY = rgb('a0a6ab'),
  GREY_DARK = rgb('82888e'),
  GALLERY = rgb('9da39f'),
  UNDER = rgb('70777a');
const PANE = rgb('4a5865'),
  PANE_BIG = rgb('5f7789'),
  STRIP = rgb('39434d');
const SCREEN = rgb('9ca4b0'),
  SCREEN_B = rgb('949ca9');
const MAST = rgb('c3c5c6'),
  MAST_DARK = rgb('8a8f92'),
  DISH = rgb('d9dbd9');

const TAU = Math.PI * 2;
const STEP = TAU / 10;
const pick = (detail, ...values) => values[detail];

/** Outer radius of the concrete at a height. */
const SHAFT = [
  [-1.2, 29.2], [0, 28.7], [4, 26.8], [8.25, 24.9], [12.4, 23.1], [16.4, 21.4], [22, 19.4], [28.3, 17.3],
  [35.6, 14.5], [41.2, 12.8], [46, 11.4], [51, 10.3], [56, 9.5], [63, 9], [75, 8.65], [87, 8.4], [101, 8.2],
  [123, 7.85], [148, 7.3], [181, 6.7], [217, 6.05], [240, 5.65], [258, 5.5], [325, 5.05], [385, 4.1],
];
const radius = (y) => {
  for (let i = 1; i < SHAFT.length; i++) {
    const [y0, r0] = SHAFT[i - 1];
    const [y1, r1] = SHAFT[i];
    if (y <= y1) return r0 + ((r1 - r0) * (y - y0)) / (y1 - y0);
  }
  return SHAFT[SHAFT.length - 1][1];
};

// ------------------------------------------------------------------------------------- vocabulary

const at = (a, y, r) => [Math.cos(a) * r, y, Math.sin(a) * r];
/** A point of the N-sided shell at angle a: on the flat between its corners. */
const onShell = (a, y, r, n) => {
  const w = TAU / n;
  const k = Math.floor(a / w + 1e-6);
  const f = a / w - k;
  const p = at(k * w, y, r);
  const q = at((k + 1) * w, y, r);
  return [p[0] + (q[0] - p[0]) * f, y, p[2] + (q[2] - p[2]) * f];
};

/**
 * Turn a profile [[y, r, colour?]…] round the axis. Read outward along an underside, up the outside and
 * back in over the top; a colour belongs to the band that ends at its point.
 */
function turn(out, slot, profile, n, color, { from = 0, to = n } = {}) {
  const w = TAU / n;
  for (let j = 1; j < profile.length; j++) {
    const [y0, r0] = profile[j - 1];
    const [y1, r1, tone] = profile[j];
    for (let k = from; k < to; k++) {
      const a = k * w;
      const b = (k + 1) * w;
      const c = tone ?? color;
      if (r1 < 0.01) fan(out, slot, [at(b, y0, r0), at(a, y0, r0), [0, y1, 0]], c);
      else if (r0 < 0.01) fan(out, slot, [[0, y0, 0], at(a, y1, r1), at(b, y1, r1)], c);
      else quad4(out, slot, at(b, y0, r0), at(a, y0, r0), at(a, y1, r1), at(b, y1, r1), c);
    }
  }
}

/** An open gallery on brackets: underside, parapet, floor. */
function gallery(out, y, h, R, inner, n, detail, color = GALLERY) {
  if (detail < 3) {
    turn(out, 'steel', [[y - 0.7, inner, UNDER], [y + 0.1, R, UNDER], [y + h, R, color], [y + h, inner, UNDER]], n, color);
    return;
  }
  turn(out, 'steel', [
    [y - 0.7, inner - 0.05], [y, R - 0.25, UNDER], [y + 0.35, R, color], [y + h, R, color], [y + h, R - 0.25, color],
    [y + 0.4, R - 0.25, UNDER], [y + 0.4, inner - 0.05, UNDER],
  ], n, color);
}

/** A round window: a level tube through the sloping wall, its face upright. */
function porthole(out, a, y, r, n, { mullion = false, pane = PANE } = {}) {
  const e = [Math.cos(a), Math.sin(a)];
  const t = [Math.sin(a), -Math.cos(a)];
  const P = (u, v, d) => [e[0] * d + t[0] * u, v, e[1] * d + t[1] * u];
  const reach = (u, v) => Math.sqrt(Math.max(0, radius(v) ** 2 - u * u));
  const face = reach(0, y - r) + 0.1;
  const ring = Array.from({ length: n }, (_, i) => [Math.cos((i / n) * TAU), Math.sin((i / n) * TAU)]);
  const inner = r * 0.84;
  fan(out, 'glass', ring.map(([c, s]) => P(c * inner, y + s * inner, face - 0.02)), pane);
  for (let i = 0; i < n; i++) {
    const [c0, s0] = ring[i];
    const [c1, s1] = ring[(i + 1) % n];
    quad4(out, 'concrete', P(c0 * r, y + s0 * r, face), P(c1 * r, y + s1 * r, face), P(c1 * inner, y + s1 * inner, face), P(c0 * inner, y + s0 * inner, face), SHADE);
    const b0 = Math.min(face, reach(c0 * r, y + s0 * r)) - 0.45;
    const b1 = Math.min(face, reach(c1 * r, y + s1 * r)) - 0.45;
    quad4(out, 'concrete', P(c0 * r, y + s0 * r, b0), P(c1 * r, y + s1 * r, b1), P(c1 * r, y + s1 * r, face), P(c0 * r, y + s0 * r, face), CONCRETE_B);
  }
  if (!mullion) return;
  const bar = (u0, u1, v0, v1) => {
    const d = face + 0.06;
    quad4(out, 'panel', P(u0, v0, d), P(u1, v0, d), P(u1, v1, d), P(u0, v1, d), PALE);
  };
  bar(-inner * 0.97, inner * 0.97, y - 0.3, y - 0.08);
  bar(-0.11, 0.11, y - inner * 0.98, y - 0.3);
}

// ------------------------------------------------------------------------------------- the tower

const GAP_TOP = 16.4;
/** Half the angle of a gap between two legs. */
const gap = (y) => Math.asin((5.85 + ((1.15 - 5.85) * y) / GAP_TOP) / radius(y));

function legs(out, n, detail) {
  const rows = pick(detail, null, [-1.2, GAP_TOP], [-1.2, 6, 11.5, GAP_TOP], [-1.2, 4, 8.25, 12.4, GAP_TOP]);
  const cuts = pick(detail, 0, 1, 2, 2);
  const thick = 1.1;
  const edge = (i, side, t, y, r) => {
    const g = gap(y);
    const a = (i + 1) * STEP + side * (g + (STEP / 2 - g) * t);
    return y === GAP_TOP ? onShell(a, y, r, n) : at(a, y, r);
  };
  for (let i = 0; i < 10; i++)
    for (const side of [-1, 1])
      for (let j = 1; j < rows.length; j++) {
        const y0 = rows[j - 1];
        const y1 = rows[j];
        const face = (p, q, s, t, slot, color, flip) =>
          flip ? quad4(out, slot, q, p, t, s, color) : quad4(out, slot, p, q, s, t, color);
        for (let c = 0; c < cuts; c++) {
          const t0 = c / cuts;
          const t1 = (c + 1) / cuts;
          const O = (t, y) => edge(i, side, t, y, radius(y));
          const I = (t, y) => edge(i, side, t, y, radius(y) - thick);
          face(O(t0, y0), O(t1, y0), O(t1, y1), O(t0, y1), 'concrete', j % 2 ? CONCRETE : CONCRETE_B, side > 0);
          face(I(t1, y0), I(t0, y0), I(t0, y1), I(t1, y1), 'concrete', SHADE, side > 0);
        }
        const o0 = edge(i, side, 0, y0, radius(y0));
        const o1 = edge(i, side, 0, y1, radius(y1));
        const i0 = edge(i, side, 0, y0, radius(y0) - thick);
        const i1 = edge(i, side, 0, y1, radius(y1) - thick);
        face(i0, o0, o1, i1, 'concrete', SHADE, side > 0);
      }
}

/** The glazed storeys that stand inside the legs. */
function hall(out, n, detail) {
  const floors = [[1.65, 'panel'], [4.35, 'glass'], [5.55, 'panel'], [8.25, 'glass'], [9.45, 'panel'], [12.15, 'glass'], [13.35, 'panel'], [GAP_TOP, 'glass']];
  let y = -0.6;
  if (detail < 2) turn(out, 'glass', [[y, 14], [GAP_TOP, 14]], n, PANE);
  else
    for (const [top, slot] of floors) {
      const r = slot === 'glass' ? 13.8 : 14.05;
      turn(out, slot, slot === 'glass' ? [[y, r], [top, r]] : [[y, 13.7], [y, r], [top, r], [top, 13.7]], n, slot === 'glass' ? PANE : PALE);
      y = top;
    }
  turn(out, 'concrete', [[GAP_TOP, 13.6], [GAP_TOP, radius(GAP_TOP)]], n, DARK);
  turn(out, 'concrete', [[-0.8, 30.4], [0.32, 30.4], [0.32, 13.5]], n, PAVING);
}

function shaft(out, n, detail) {
  const rise = pick(detail, null, 40, 9, 5.4);
  const profile = [[GAP_TOP, radius(GAP_TOP)]];
  let tone = 0;
  const heights = new Set(SHAFT.map(([y]) => y).filter((y) => y > GAP_TOP && y <= (detail > 1 ? 63 : 51)));
  if (detail < 2) for (const y of [22, 35.6, 46]) heights.delete(y);
  for (let y = 63; y < 239; y += rise) heights.add(y);
  heights.add(240);
  heights.add(258);
  heights.add(325);
  for (const y of [...heights].sort((a, b) => a - b)) profile.push([y, radius(y), y > 258 ? CABLED : tone++ % 2 ? CONCRETE : CONCRETE_B]);
  turn(out, 'concrete', profile, n, CONCRETE);
}

function screens(out, n, detail) {
  for (const [y0, y1] of [[88.6, 125.8], [152.2, 192.5]]) {
    const count = detail > 2 ? 8 : 1;
    const h = (y1 - y0) / count;
    const profile = [[y0, radius(y0) - 0.2], [y0, radius(y0) + 0.22, UNDER]];
    for (let i = 0; i < count; i++) profile.push([y0 + h * (i + 1), radius(y0 + h * (i + 1)) + 0.22, i % 2 ? SCREEN_B : SCREEN]);
    profile.push([y1, radius(y1) - 0.2, UNDER]);
    turn(out, 'screen', profile, n, SCREEN);
  }
}

/** Storeys as flat bands: [top, 'pale' | 'dark'] from y at radius R. */
function storeys(out, y, R, bands, n, tone = PALE) {
  for (const [top, kind] of bands) {
    if (kind === 'dark') turn(out, 'glass', [[y, R - 0.2], [top, R - 0.2]], n, STRIP);
    else turn(out, 'panel', [[y, R - 0.25, UNDER], [y, R, UNDER], [top, R], [top, R - 0.25, UNDER]], n, tone);
    y = top;
  }
}

function pods(out, n, detail) {
  // The wide gallery at 45 m: a rounded pale belt.
  turn(out, 'panel', detail > 1
    ? [[43.4, radius(43.4) - 0.1], [44.6, 13.6, UNDER], [45.5, 14.4], [46.6, 14.5], [47.5, 14.2], [47.5, 13.9], [46.4, 13.9, UNDER], [46.4, 11.2, UNDER]]
    : [[43.4, 12], [45.2, 14.4, UNDER], [47.5, 14.4], [47.5, 11, UNDER]], n, GALLERY);
  // 147–150 m: the drum with the big dishes on its roof.
  turn(out, 'panel', [[145.4, radius(145) - 0.1], [147.2, 11.2, UNDER], [147.2, 11.5, UNDER], [148.4, 11.5]], n, PALE);
  turn(out, 'glass', [[148.4, 11.3], [149.5, 11.3]], n, STRIP);
  turn(out, 'panel', [[149.5, 11.3, UNDER], [149.5, 11.5, UNDER], [150.3, 11.5], [150.3, 11.2], [149.8, 11.2, UNDER], [149.8, 7, UNDER]], n, PALE);
  // The lower pod, 239–253 m, on its cup.
  turn(out, 'panel', [[237, radius(237) - 0.1], [240.4, 7], [243.4, 9.3], [243.8, 9.3]], n, UNDER);
  storeys(out, 243.8, 9.45, detail > 1
    ? [[246.5, 'pale'], [247.3, 'dark'], [251.1, 'pale'], [251.9, 'dark'], [253.2, 'pale']]
    : [[246.5, 'pale'], [247.3, 'dark'], [253.2, 'pale']], n);
  turn(out, 'panel', [[252.9, 9.4], [252.9, 5.2]], n, GREY_DARK);
  // The main pod, 325–363 m.
  turn(out, 'panel', [[322.6, 4.9], [324.4, 7.6], [325, 9.2]], n, UNDER);
  storeys(out, 325, 9.45, detail > 1
    ? [[326.5, 'pale'], [327.6, 'dark'], [329, 'pale'], [330.6, 'dark'], [332.1, 'pale'], [333.7, 'dark'], [335.2, 'pale'], [336.8, 'dark'], [337.3, 'pale']]
    : [[327, 'pale'], [329.6, 'dark'], [332, 'pale'], [334.6, 'dark'], [337.3, 'pale']], n);
  turn(out, 'panel', [[337, 9.2], [337.3, 11.4]], n, UNDER);
  storeys(out, 337.3, 11.55, [[338.3, 'pale'], [340.1, 'dark'], [344, 'pale']], n);
  turn(out, 'panel', [[344, 11.5], [344.3, 9.6]], n, GREY_DARK);
  storeys(out, 344.2, 9.75, detail > 1
    ? [[346.8, 'pale'], [347.8, 'dark'], [351.7, 'pale'], [352.7, 'dark'], [355.4, 'pale'], [356.4, 'dark'], [359, 'pale'], [359.9, 'dark'], [360.8, 'pale']]
    : [[347, 'pale'], [348.6, 'dark'], [354, 'pale'], [355.8, 'dark'], [360.8, 'pale']], n, GREY);
  turn(out, 'panel', [[360.7, 9.7], [361, 7.9, GREY_DARK], [363, 7.9], [363.2, 4.4, GREY_DARK]], n, GREY);
}

function galleries(out, n, detail) {
  const near = detail > 1;
  gallery(out, 85.3, 1.7, 9.9, radius(85), n, detail);
  if (near) gallery(out, 82.4, 0.9, 9, radius(82), n, detail);
  for (const [y, R] of [[128.2, 10.4], [132.5, 10.4], [138.2, 10.2]]) gallery(out, y, 1.4, R, radius(y), n, detail);
  gallery(out, 201.8, 1.4, 8.4, radius(202), n, detail);
  gallery(out, 193.7, 1.4, 8.2, radius(194), n, detail);
  if (near) gallery(out, 238.8, 1.3, 8.4, 6, n, detail);
  if (near) for (const y of [257, 261, 265]) gallery(out, y, 1.4, 8, 5.4, n, detail);
  else gallery(out, 260, 4, 7.4, 5.4, n, detail);
  storeys(out, 269, 8.05, [[272.2, 'pale']], n, GREY);
  turn(out, 'panel', [[268, 5.4], [269, 7.9]], n, UNDER);
  turn(out, 'panel', [[272.2, 7.9], [272.2, 5.2]], n, GREY_DARK);
  gallery(out, 288.3, 1.7, 6.9, 5.3, n, detail);
  gallery(out, 305.2, 1.8, 6.9, 5.2, n, detail);
  if (near) {
    for (const y of [347, 351.9, 355.7, 359.3]) gallery(out, y, 1.1, 10.9, 9.6, n, detail, GREY_DARK);
    gallery(out, 365.8, 1.4, 6.6, 4.5, n, detail);
  } else for (const y of [348, 355.4]) gallery(out, y, 1.4, 10.8, 9.6, n, detail, GREY_DARK);
  // The cable-wrapped shaft between the pods and the ribbed drum above them.
  const ribs = pick(detail, 0, 0, 8, 2.2);
  if (ribs)
    for (const [y0, y1, r] of [[274, 287, 5.5], [291, 304, 5.35], [308, 322, 5.2], [368, 384, 4.6]])
      for (let y = y0; y < y1; y += ribs) turn(out, 'steel', [[y, r - 0.4], [y, r + 0.12, UNDER], [y + 0.55, r + 0.12], [y + 0.55, r - 0.4]], n, GREY_DARK);
  turn(out, 'concrete', [[363, 4.65], [385, 4.6]], n, CONCRETE);
  turn(out, 'panel', [[384.2, 4.5], [385, 5.8, UNDER], [388, 5.9], [388, 1.6, GREY_DARK]], n, PALE);
}

/** Stages of the steel mast: [from, to, radius], and the platforms between them. */
const STAGES = [[388, 420.6, 2], [423.6, 454.2, 1.5], [457, 478.6, 1.3], [480.9, 501.2, 0.85], [502.8, 519, 0.75], [521.6, 525.4, 0.6]];
const PLATFORMS = [[420.55, 423.6, 4.1], [454.1, 457.05, 3.7], [478.5, 480.9, 3.2], [501.2, 502.8, 2.4], [519, 521.6, 1.4]];
function mast(out, n, detail) {
  for (const [y0, y1, r] of STAGES) turn(out, 'steel', [[y0, r], [y1, r * 0.97]], n, MAST);
  for (const [y0, y1, r] of PLATFORMS)
    turn(out, 'steel', [[y0, 0.5], [y0 + 0.9, r, MAST_DARK], [y1 - 0.4, r, GALLERY], [y1, r * 0.8, MAST_DARK], [y1, 0.5, MAST_DARK]], n, GALLERY);
  turn(out, 'steel', [[525.4, 0.55], [533, 0.4], [540.1, 0.3], [540.1, 0]], Math.min(n, 6), MAST);
  if (detail < 3) return;
  // Aerial panels strapped to the four sides of the lower stages.
  for (const [y0, y1, r] of STAGES.slice(0, 3))
    for (let k = 0; k < 4; k++) {
      const a = (k * TAU) / 4 + 0.35;
      for (let y = y0 + 2; y + 5 < y1; y += 7) beam(out, 'steel', at(a, y, r + 0.3), at(a, y + 5.4, r + 0.3), 0.7, 0.7, DISH);
    }
}

/** Slewing maintenance booms, dishes and gallery aerials. */
function fittings(out) {
  for (const [y, R, reach] of [[86.8, 9.9, 17], [203, 8.4, 16], [253.4, 9.4, 17], [306.8, 6.9, 15], [387.8, 5.9, 13]])
    for (const a of [0.3, 0.3 + Math.PI]) {
      beam(out, 'steel', at(a, y, R - 0.6), at(a, y + 0.5, reach), 0.32, 0.4, MAST_DARK);
      beam(out, 'steel', at(a, y, R - 0.3), at(a, y + 2.6, R - 0.3), 0.32, 0.32, MAST_DARK);
      beam(out, 'steel', at(a, y + 2.5, R - 0.3), at(a, y + 0.6, reach - 2.6), 0.18, 0.18, MAST_DARK);
    }
  const dish = (a, y, d, r) => {
    const e = [Math.cos(a), Math.sin(a)];
    const t = [Math.sin(a), -Math.cos(a)];
    const P = (u, v, w) => [e[0] * w + t[0] * u, v, e[1] * w + t[1] * u];
    const m = 10;
    const c = (i) => [Math.cos((i / m) * TAU) * r, Math.sin((i / m) * TAU) * r];
    for (let i = 0; i < m; i++) {
      const [u0, v0] = c(i);
      const [u1, v1] = c(i + 1);
      fan(out, 'steel', [P(u0, y + v0, d + 0.55), P(u1, y + v1, d + 0.55), P(0, y, d + 0.1)], DISH);
      fan(out, 'steel', [P(u1, y + v1, d + 0.55), P(u0, y + v0, d + 0.55), P(0, y, d - 0.25)], GREY);
    }
    beam(out, 'steel', P(0, y - r - 0.6, d - 0.1), P(0, y, d - 0.1), 0.3, 0.3, UNDER);
  };
  for (const [a, y, d, r] of [
    [0.5, 136, 9, 1.7], [2.1, 135.8, 9, 1.4], [3.6, 136, 9, 1.8], [5.2, 135.7, 9, 1.3], [1.3, 131, 9.2, 1.3], [4.4, 131, 9.2, 1.5],
    [0.9, 152.3, 9.8, 1.2], [2.9, 152.3, 9.8, 1.2], [0.2, 274, 7.2, 1.1], [1.3, 274, 7.2, 1.1], [2.5, 274, 7.2, 1.1], [3.7, 274, 7.2, 1.1], [4.9, 274, 7.2, 1.1],
    [5.6, 209.5, 7.4, 1.9],
  ])
    dish(a, y, d, r);
  for (const y of [347.2, 352.1, 355.9, 359.5])
    for (let k = 0; k < 10; k++) {
      const a = k * STEP + y;
      beam(out, 'steel', at(a, y + 0.6, 11.1), at(a, y + 3.4, 11.1), 0.35, 0.35, k % 3 ? GREY : DISH);
    }
  for (let k = 0; k < 16; k++) beam(out, 'steel', at((k * TAU) / 16, 47.4, 14), at((k * TAU) / 16, 48.6, 14), 0.3, 0.3, MAST_DARK);
}

function windows(out, detail) {
  const near = detail > 2;
  const rows = [[20.8, 2.1, 0.5], [27, 0.85, 0], [31.3, 0.85, 0.5], [35, 0.85, 0], [37.8, 0.5, 0.5], [51, 0.42, 0], [54.5, 0.42, 0.5]];
  for (const [y, r, shift] of near ? rows : rows.slice(0, 4))
    for (let i = 0; i < 10; i++)
      porthole(out, (i + shift) * STEP, y, r, near ? (r > 1 ? 18 : 10) : r > 1 ? 10 : 6, { mullion: r > 1, pane: r > 1 ? PANE_BIG : PANE });
}

function build(out, detail) {
  const n = pick(detail, 0, 20, 40, 40);
  const ring = pick(detail, 0, 10, 20, 40);
  legs(out, n, detail);
  hall(out, pick(detail, 0, 10, 20, 40), detail);
  shaft(out, n, detail);
  screens(out, pick(detail, 0, 20, 40, 40), detail);
  pods(out, ring, detail);
  galleries(out, ring, detail);
  mast(out, pick(detail, 0, 6, 10, 12), detail);
  if (detail > 1) windows(out, detail);
  else
    for (let i = 0; i < 10; i++) {
      const a = (i + 0.5) * STEP;
      const w = 0.105;
      const P = (s, y) => at(a + s * w, y, radius(y) * Math.cos(w) + 0.25);
      quad4(out, 'glass', P(1, 18.9), P(-1, 18.9), P(-1, 22.8), P(1, 22.8), PANE_BIG);
    }
  if (detail > 2) fittings(out);
}

function skyline(out) {
  const n = 10;
  // The gaps at this distance are dark blades on a closed cone.
  turn(out, 'concrete', [[-1.2, 29.2], [16.4, 21.4], [35.6, 14.5], [51, 10.3], [63, 9], [88, 8.4], [126, 7.8, SCREEN], [152, 7.2], [192, 6.5, SCREEN], [240, 5.65], [325, 5.05, CABLED]], n, CONCRETE);
  const w = Math.cos(Math.PI / n);
  for (let i = 0; i < 10; i++) {
    const a = (i + 0.5) * STEP;
    const P = (s, y) => {
      const c = at(a, y, radius(y) * w + 0.4);
      return [c[0] - Math.sin(a) * s, y, c[2] + Math.cos(a) * s];
    };
    fan(out, 'glass', [P(5.6, -1), P(-5.6, -1), P(0, 17.5)], DARK);
  }
  const belt = (y0, y1, R, inner, color) => turn(out, 'panel', [[y0, inner, UNDER], [y0 + 0.6, R, UNDER], [y1, R, color], [y1, inner, UNDER]], 8, color);
  belt(43.6, 47.5, 14.6, 11, GALLERY);
  belt(85, 87.2, 10, 8, GALLERY);
  belt(128.2, 140, 9.6, 7, GALLERY);
  belt(146.5, 150.3, 11.8, 7, PALE);
  belt(239, 253.2, 9.7, 5, PALE);
  belt(257, 272.2, 7.6, 5, GREY);
  belt(324, 337.3, 9.7, 5, PALE);
  belt(337.3, 344, 11.8, 9, PALE);
  belt(344, 361, 10.4, 4, GREY);
  turn(out, 'concrete', [[361, 4.7], [385, 4.7]], 6, CONCRETE);
  turn(out, 'steel', [[385, 1.6], [385.5, 6, UNDER], [388, 6], [388, 1.6]], 6, PALE);
  turn(out, 'steel', [[388, 2.1], [455, 1.6], [480, 1.3], [520, 0.9], [540.1, 0.4]], 5, MAST);
  for (const [y0, y1, r] of PLATFORMS.slice(0, 3)) turn(out, 'steel', [[y0, 0.6], [y0 + 0.8, r + 0.3], [y1, r], [y1, 0.6]], 5, GALLERY);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['screen', 'panel', 'steel', 'glass'] });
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
