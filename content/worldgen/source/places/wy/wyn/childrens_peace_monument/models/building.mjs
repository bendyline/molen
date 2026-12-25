/**
 * Children's Peace Monument, Hiroshima (1958, sculptor Kazuo Kikuchi, architect Kiyoshi Ikebe): a slender
 * concrete shell on three legs, nine metres high with the bronze girl on its top who lifts a crane drawn in
 * rods; a girl and a boy in bronze float at its sides, a gull-shaped opening stands over each of the three
 * arches, and a dark bell hangs inside above a black stone. Round the back of its paved circle stand the nine glass booths in which the
 * paper cranes sent from all over the world are hung, under one curved roof.
 *
 * Frame (footprint.json): the axis of the shell is the origin; +Z looks out between two legs, over the
 * sloping face of the black stone, a little west of south; +X is roughly east. Angles are degrees from +Z
 * towards +X. Y = 0 is the paving. The glass of the booths is left out, so that the cranes show.
 * One recipe draws four levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { lathe, quad4, rgb, tri } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.92 },
  granite: { slot: 'foundation', graph: 'stone_granite', roughness: 0.8 },
  bronze: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.6, metallic: 0.35 },
  steel: { slot: 'roof', graph: 'metal_painted', roughness: 0.55 },
  paint: { slot: 'trim', localRef: 'palette:#ffffff', roughness: 0.75 },
};

const SHELL = rgb('a3a19b'),
  STAIN = rgb('6f6c68'),
  INNER = rgb('8f8c86'),
  CUT = rgb('b0ada7'),
  BRONZE = rgb('5c6c69'),
  WIRE = rgb('57525a'),
  GILT = rgb('a89f80'),
  BELL = rgb('35332f'),
  SHOE = rgb('94897a'),
  ROSE = rgb('a3566c'),
  PALE = rgb('c4c9cc'),
  STONE = rgb('2b2c30'),
  POLISHED = rgb('5e6970'),
  GRAVEL = rgb('a69d90'),
  STRIPE = rgb('c5c0b6'),
  GRANITE = rgb('b4b7b9'),
  STEEL = rgb('d2d7d8'),
  ROOF = rgb('c3c8c9'),
  SHADE = rgb('5c6364'),
  DARK = rgb('3a3b3e');
/** The colours the cranes are folded in, and how they follow one another down a string. */
const PINK = rgb('dd86aa'),
  RED = rgb('c4433c'),
  ORANGE = rgb('d98440'),
  YELLOW = rgb('dfc050'),
  GREEN = rgb('4f9259'),
  TEAL = rgb('4397a2'),
  BLUE = rgb('3f66a8'),
  VIOLET = rgb('75599b'),
  WHITE = rgb('e4e2dc');
const STRINGS = [
  [PINK, RED, YELLOW, GREEN, BLUE],
  [VIOLET, VIOLET, TEAL, TEAL, BLUE],
  [WHITE, YELLOW, WHITE, TEAL, WHITE],
  [ORANGE, YELLOW, PINK, GREEN, TEAL],
  [RED, ORANGE, YELLOW, GREEN, VIOLET],
  [GREEN, WHITE, RED, BLUE, YELLOW],
  [BLUE, TEAL, WHITE, PINK, RED],
];
const RAINBOW = [RED, ORANGE, YELLOW, GREEN, BLUE, VIOLET];
const mix = (a, b, t) => a.map((c, i) => c + (b[i] - c) * t);
const mean = (list) => list.reduce((sum, c) => sum.map((v, i) => v + c[i] / list.length), list[0].map(() => 0));
/** A repeatable number from 0 to 1 for a whole-number key. */
const speckle = (n) => (((n * 7919 + 104729) % 6101) * 37 % 997) / 997;

/** The pictures laid from cranes, as the colour at u (-1 to 1, left to right) and v (0 to 1, upwards). */
const PICTURES = [
  // A rainbow over a green hill.
  (u, v) => {
    const d = Math.hypot(u * 0.9, v);
    if (d > 0.42 && d < 0.96) return RAINBOW[Math.min(5, Math.floor((0.96 - d) / 0.09))];
    return d <= 0.42 ? (v < 0.2 ? GREEN : WHITE) : TEAL;
  },
  // A white dove on blue, over bands of colour.
  (u, v) => {
    if (v < 0.36) return RAINBOW[Math.floor((v / 0.36) * 3) + (u > 0.25 ? 2 : 0)];
    const body = Math.abs(v - 0.62 - u * 0.12) < 0.1 && Math.abs(u) < 0.62,
      wing = Math.abs(u - 0.1 + (v - 0.8) * 0.6) < 0.2 && v > 0.6 && v < 0.94;
    return body || wing ? WHITE : v > 0.72 ? BLUE : TEAL;
  },
  // Rays of colour from a lower corner.
  (u, v) => RAINBOW[Math.min(5, Math.floor((Math.atan2(v + 0.04, (u + 1.1) * 0.6) / (Math.PI / 2)) * 6))],
  // A heart on red.
  (u, v) => {
    const y = (v - 0.5) * 2.1,
      x = Math.abs(u),
      lobe = Math.hypot(x - 0.35, y - 0.25) < 0.37;
    if (lobe || (y <= 0.25 && x < (y + 0.8) * 0.72)) return PINK;
    return v < 0.1 || v > 0.95 ? YELLOW : RED;
  },
];

const pick = (detail, ...values) => values[detail];
const RAD = Math.PI / 180;
/** A point at angle a (degrees from +Z towards +X), distance r and height y. */
const P = (a, r, y) => [Math.sin(a * RAD) * r, y, Math.cos(a * RAD) * r];
const table = (rows, x) => {
  if (x <= rows[0][0]) return rows[0][1];
  for (let i = 0; i + 1 < rows.length; i++) {
    const [x0, y0] = rows[i],
      [x1, y1] = rows[i + 1];
    if (x <= x1) return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0);
  }
  return rows[rows.length - 1][1];
};

/** A block between two angles, two distances and two heights; its top may slope from y1 (near) to y2 (far). */
function cell(out, slot, [a0, r0, y0], [a1, r1, y1], color, { bottom = true, top = true, topColor = color, rise = 0, lift = 0 } = {}) {
  const q = (a, r, up) => P(a, r, up ? y1 + (r === r1 ? rise : 0) : y0 + (r === r1 ? lift : 0));
  quad4(out, slot, q(a0, r1, 0), q(a1, r1, 0), q(a1, r1, 1), q(a0, r1, 1), color);
  quad4(out, slot, q(a1, r0, 0), q(a0, r0, 0), q(a0, r0, 1), q(a1, r0, 1), color);
  quad4(out, slot, q(a1, r1, 0), q(a1, r0, 0), q(a1, r0, 1), q(a1, r1, 1), color);
  quad4(out, slot, q(a0, r0, 0), q(a0, r1, 0), q(a0, r1, 1), q(a0, r0, 1), color);
  if (top) quad4(out, slot, q(a0, r1, 1), q(a1, r1, 1), q(a1, r0, 1), q(a0, r0, 1), topColor);
  if (bottom) quad4(out, slot, q(a0, r0, 0), q(a1, r0, 0), q(a1, r1, 0), q(a0, r1, 0), color);
}

// ---------------------------------------------------------------------------------- tubes

const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (a) => {
  const l = Math.hypot(...a) || 1;
  return [a[0] / l, a[1] / l, a[2] / l];
};
/** Four corners that need not lie in one plane: two triangles, each with its own normal. */
function bent(out, slot, a, b, c, d, color) {
  tri(out, slot, a, b, c, color);
  tri(out, slot, a, c, d, color);
}
/** A limb: a closed tube through points [x, y, z, r], n-sided; `color` may be a list, one for each stretch. */
function tube(out, slot, pts, n, color) {
  const dirs = pts.map((p, i) => unit(sub(pts[Math.min(i + 1, pts.length - 1)], pts[Math.max(i - 1, 0)])));
  let side = unit(cross(dirs[0], Math.abs(dirs[0][1]) > 0.9 ? [0, 0, 1] : [0, 1, 0]));
  const rings = pts.map((p, i) => {
    const d = dirs[i];
    const k = side[0] * d[0] + side[1] * d[1] + side[2] * d[2];
    side = unit([side[0] - d[0] * k, side[1] - d[1] * k, side[2] - d[2] * k]);
    const up = cross(d, side);
    return Array.from({ length: n }, (_, j) => {
      const a = (j / n) * Math.PI * 2,
        c = Math.cos(a) * p[3],
        s = Math.sin(a) * p[3];
      return [p[0] + side[0] * c + up[0] * s, p[1] + side[1] * c + up[1] * s, p[2] + side[2] * c + up[2] * s];
    });
  });
  const tint = (i) => (Array.isArray(color[0]) ? color[Math.min(i, color.length - 1)] : color);
  for (let i = 0; i + 1 < rings.length; i++)
    for (let j = 0; j < n; j++) {
      const k = (j + 1) % n;
      bent(out, slot, rings[i][j], rings[i][k], rings[i + 1][k], rings[i + 1][j], tint(i));
    }
  const last = rings[rings.length - 1];
  for (let j = 1; j + 1 < n; j++) {
    tri(out, slot, rings[0][0], rings[0][j + 1], rings[0][j], tint(0));
    tri(out, slot, last[0], last[j], last[j + 1], tint(rings.length));
  }
}

// ---------------------------------------------------------------------------------- the shell

/** Height and radius of the shell's outside, fitted to its outline in four photographs. */
const PROFILE = [[0, 1.2], [0.85, 1.18], [1.85, 1.13], [2.7, 1.07], [3.35, 1.01], [3.7, 0.965], [4.1, 0.91], [4.55, 0.835], [5.05, 0.73], [5.3, 0.655], [5.55, 0.565], [5.87, 0.45], [6.02, 0.385], [6.14, 0.29], [6.21, 0.17], [6.25, 0]];
/** Half the width of a leg as an angle on the shell; at 60 degrees the legs meet at the head of the arches. */
const LEG = [[0, 5], [0.2, 5.4], [0.48, 6.9], [0.81, 9.3], [1.14, 11.6], [1.47, 14.4], [1.83, 17.8], [2.19, 22], [2.58, 27.5], [2.97, 35.3], [3.18, 41.8], [3.33, 48], [3.45, 54.5], [3.53, 60]];
const HEAD = 3.53;
const TOP = 6.25;
const LEGS = [60, 180, 300];
const BELOW = -0.4;

function shell(out, detail) {
  const rows = pick(
    detail,
    [BELOW, 1.47, 2.58, HEAD, 5.05, 5.87, TOP],
    [BELOW, 0.81, 1.83, 2.58, 3.18, HEAD, 4.55, 5.55, 6.02, TOP],
    [BELOW, 0.2, 0.48, 1.14, 1.83, 2.58, 2.97, 3.33, HEAD, 4.1, 4.55, 5.05, 5.55, 5.87, 6.02, 6.14, 6.21, TOP],
    [BELOW, 0.2, 0.48, 0.81, 1.14, 1.47, 1.83, 2.19, 2.58, 2.78, 2.97, 3.18, 3.33, 3.45, HEAD, 3.8, 4.1, 4.33, 4.55, 4.8, 5.05, 5.3, 5.55, 5.71, 5.87, 5.95, 6.02, 6.08, 6.14, 6.18, 6.21, TOP],
  );
  const cols = pick(detail, 2, 4, 8, 20);
  const thick = (y) => (y > 5.95 ? 0.1 : 0.15);
  const at = (leg, y, s, inner) => P(leg + s * (y >= HEAD ? 60 : table(LEG, y)), Math.max(0, table(PROFILE, y) - (inner ? thick(y) : 0)), inner && y > 5.9 ? y - 0.1 : y);
  // Rain has run down from the top in dark streaks, most of them above the arches.
  const tint = (y, k, leg) => {
    if (detail < 2) return SHELL;
    const gap = 1 - Math.min(1, (Math.min(k, cols - 1 - k) / cols) * 3.4),
      reach = Math.max(0, Math.min(1, (y - 2.9 - 1.6 * speckle(k * 13 + leg)) / 1.4)) * Math.min(1, (6.3 - y) / 0.5),
      streak = speckle(k * 31 + leg * 7 + cols);
    return mix(SHELL, STAIN, Math.min(0.78, (0.12 + 0.9 * gap * gap) * reach * (0.25 + 0.75 * streak) + 0.05 * speckle(k * 5 + leg + Math.round(y * 20))));
  };
  for (const leg of LEGS)
    for (let i = 0; i + 1 < rows.length; i++) {
      const [y0, y1] = [rows[i], rows[i + 1]],
        tip = y1 === TOP;
      for (let k = 0; k < cols; k++) {
        const s0 = -1 + (2 * k) / cols,
          s1 = -1 + (2 * (k + 1)) / cols;
        const c = detail > 1 && y1 === 0.2 ? SHOE : tint((y0 + y1) / 2, k, leg);
        if (tip) tri(out, 'concrete', at(leg, y0, s0), at(leg, y0, s1), [0, TOP, 0], c);
        else quad4(out, 'concrete', at(leg, y0, s0), at(leg, y0, s1), at(leg, y1, s1), at(leg, y1, s0), c);
        if (y1 > 6.1) continue;
        quad4(out, 'concrete', at(leg, y0, s1, true), at(leg, y0, s0, true), at(leg, y1, s0, true), at(leg, y1, s1, true), INNER);
      }
      if (y1 > HEAD) continue;
      const cut = detail > 1 && y1 === 0.2 ? SHOE : CUT;
      quad4(out, 'concrete', at(leg, y0, 1), at(leg, y0, 1, true), at(leg, y1, 1, true), at(leg, y1, 1), cut);
      quad4(out, 'concrete', at(leg, y0, -1, true), at(leg, y0, -1), at(leg, y1, -1), at(leg, y1, -1, true), cut);
    }
  // The ceiling inside, where the shell closes.
  const y = rows.filter((v) => v <= 6.1).pop(),
    n = cols * 3;
  for (let k = 0; k < n; k++) {
    const r = Math.max(0.05, table(PROFILE, y) - thick(y)),
      h = y > 5.9 ? y - 0.1 : y;
    tri(out, 'concrete', [0, h, 0], P((k * 360) / n, r, h), P(((k + 1) * 360) / n, r, h), INNER);
  }
  if (detail < 2) return;
  // The gull-shaped openings above the arches: angle, height of the point, half width, height, colour of the pane.
  for (const [a, y, w, h, color] of [[0, 4.58, 0.23, 0.4, ROSE], [120, 5.22, 0.14, 0.26, DARK], [240, 5.07, 0.18, 0.4, PALE]]) {
    const g = (u, v) => {
      const r = table(PROFILE, y + v * h) + 0.012;
      return P(a + ((u * w) / r) / RAD, r, y + v * h);
    };
    for (const s of [-1, 1]) {
      const [p, q, r, c] = [g(0, 0), g(s, 1), g(s * 0.42, 0.62), g(0, 0.42)],
        m = g(s * 0.5, 0.42);
      for (const [d, e, f] of [[p, m, c], [m, r, c], [m, q, r]]) s > 0 ? tri(out, 'paint', d, e, f, color) : tri(out, 'paint', d, f, e, color);
    }
  }
}

// ---------------------------------------------------------------------------------- the bronzes

/** A child in bronze from the points of its limbs; heads and hands are swellings of the tubes. */
function child(out, { head, neck, chest, waist, hip, hem, legs, arms, flare = 0.17 }, detail) {
  const n = pick(detail, 3, 4, 6, 9);
  const v = (p, r) => [...p, r],
    mid = (a, b, t = 0.5) => a.map((c, i) => c + (b[i] - c) * t);
  if (detail < 2) {
    tube(out, 'bronze', [v(head, 0.1), v(chest, 0.14), v(hip, 0.15)], n, BRONZE);
    for (const [a, b, c] of legs) tube(out, 'bronze', detail ? [v(a, 0.08), v(b, 0.06), v(c, 0.05)] : [v(a, 0.09), v(c, 0.05)], n, BRONZE);
    for (const [a, b, c] of arms) tube(out, 'bronze', detail ? [v(a, 0.05), v(b, 0.04), v(c, 0.04)] : [v(a, 0.05), v(c, 0.04)], n, BRONZE);
    return;
  }
  const up = unit(sub(head, neck));
  const on = (d) => head.map((c, i) => c + up[i] * d);
  tube(out, 'bronze', [v(on(-0.115), 0.04), v(on(-0.08), 0.068), v(on(-0.02), 0.088), v(on(0.045), 0.09), v(on(0.095), 0.062), v(on(0.12), 0.02)], n, BRONZE);
  tube(out, 'bronze', [v(on(-0.06), 0.045), v(neck, 0.05), v(mid(neck, chest, 0.35), 0.092), v(chest, 0.122), v(mid(chest, waist), 0.114), v(waist, 0.1), v(mid(waist, hip), 0.118), v(hip, 0.13)], n, BRONZE);
  tube(out, 'bronze', [v(waist, 0.103), v(mid(waist, hip, 0.8), 0.135), v(hem, flare)], n, BRONZE);
  for (const [a, b, c, d] of legs) tube(out, 'bronze', [v(a, 0.085), v(mid(a, b, 0.6), 0.072), v(b, 0.055), v(mid(b, c, 0.35), 0.058), v(c, 0.034), v(mid(c, d, 0.4), 0.042), v(d, 0.022)], n, BRONZE);
  for (const [a, b, c] of arms) {
    const end = c.map((x, i) => x + unit(sub(c, b))[i] * 0.13);
    tube(out, 'bronze', [v(a, 0.055), v(mid(a, b), 0.045), v(b, 0.036), v(mid(b, c, 0.3), 0.038), v(c, 0.024), v(mid(c, end), 0.036), v(end, 0.014)], n, BRONZE);
  }
}

function bronzes(out, detail) {
  // Sadako on the top, looking out to the front, both arms raised and spread under the crane.
  child(out, {
    head: [-0.03, 7.9, -0.04], neck: [-0.04, 7.78, -0.07], chest: [-0.04, 7.61, -0.06], waist: [-0.04, 7.4, -0.03], hip: [-0.04, 7.17, -0.05], hem: [-0.04, 6.97, -0.07], flare: 0.155,
    legs: [
      [[0.035, 7.08, -0.01], [0.055, 6.72, 0.04], [0.07, 6.33, 0.08], [0.14, 6.22, 0.23]],
      [[-0.11, 7.08, -0.07], [-0.11, 6.75, -0.08], [-0.11, 6.36, -0.13], [-0.14, 6.25, 0.02]],
    ],
    arms: [
      [[0.06, 7.7, -0.07], [0.25, 8.01, -0.13], [0.38, 8.2, -0.19]],
      [[-0.15, 7.7, -0.07], [-0.29, 8.03, -0.03], [-0.47, 8.18, 0.03]],
    ],
  }, detail);
  crane(out, detail);
  // The girl on the east side: a floating slant, one arm out behind her, the other hand at her ear.
  child(out, {
    head: [1.06, 4.97, -0.36], neck: [1.06, 4.85, -0.39], chest: [1.02, 4.69, -0.44], waist: [0.98, 4.51, -0.53], hip: [0.9, 4.32, -0.65], hem: [0.83, 4.14, -0.74], flare: 0.155,
    legs: [
      [[0.82, 4.28, -0.72], [0.57, 4.17, -0.9], [0.29, 4, -1.11], [0.24, 3.94, -1.28]],
      [[0.91, 4.26, -0.65], [0.99, 3.96, -0.68], [0.96, 3.68, -0.78], [0.94, 3.55, -0.86]],
    ],
    arms: [
      [[0.98, 4.77, -0.54], [0.8, 4.99, -0.77], [0.69, 5.13, -0.98]],
      [[1.08, 4.78, -0.31], [1.04, 4.54, -0.16], [1.06, 4.82, -0.22]],
    ],
  }, detail);
  // The boy on the west side: spread out, one arm up, one towards the front, one leg swung out behind.
  child(out, {
    head: [-0.9, 5.02, -0.27], neck: [-0.89, 4.9, -0.31], chest: [-0.88, 4.73, -0.36], waist: [-0.86, 4.55, -0.43], hip: [-0.83, 4.37, -0.52], hem: [-0.82, 4.27, -0.58], flare: 0.14,
    legs: [
      [[-0.81, 4.32, -0.61], [-0.67, 3.99, -0.84], [-0.62, 3.72, -1.05], [-0.49, 3.75, -1.19]],
      [[-0.87, 4.3, -0.51], [-0.82, 3.88, -0.64], [-0.8, 3.55, -0.73], [-0.9, 3.54, -0.62]],
    ],
    arms: [
      [[-0.87, 4.85, -0.45], [-0.89, 5.11, -0.57], [-0.85, 5.38, -0.66]],
      [[-0.91, 4.81, -0.23], [-1.02, 4.98, -0.02], [-1.07, 5.13, 0.18]],
    ],
  }, detail);
  if (detail < 2) return;
  // The short rods that hold the two children to the shell.
  for (const [a, y, p] of [[106, 4.95, [1.02, 4.95, -0.32]], [99, 4.55, [1.03, 4.55, -0.17]], [126, 4.34, [0.86, 4.34, -0.63]], [248, 4.74, [-0.85, 4.74, -0.35]], [238, 4.38, [-0.8, 4.38, -0.5]]])
    tube(out, 'bronze', [[...P(a, table(PROFILE, y) - 0.05, y), 0.014], [...p, 0.014]], pick(detail, 3, 3, 4, 6), DARK);
}

/** The crane she holds up: a folded paper bird drawn in rods, wings level, neck to the front, tail behind. */
function crane(out, detail) {
  const BEAK = [-0.03, 8.41, 0.44],
    CREST = [-0.06, 8.61, 0.2],
    NAPE = [-0.03, 8.5, 0.19],
    BASE = [-0.05, 8.01, 0.01],
    RIDGE = [-0.04, 8.32, -0.04],
    TAIL = [-0.04, 8.92, -0.42];
  // Each wing: its tip, and the bends and roots of its front and back edges.
  const WINGS = [
    [[0.92, 8.42, -0.11], [0.26, 8.24, 0.13], [0.05, 8.13, 0.11], [0.27, 8.24, -0.26], [0.06, 8.16, -0.22]],
    [[-0.95, 8.42, 0.02], [-0.31, 8.24, 0.14], [-0.16, 8.13, 0.1], [-0.32, 8.22, -0.23], [-0.15, 8.13, -0.21]],
  ];
  const rods = [[BEAK, CREST], [BEAK, NAPE], [CREST, BASE], [TAIL, BASE]];
  for (const [tip, front, frontRoot, back, backRoot] of WINGS) {
    rods.push([tip, BASE], [tip, front], [front, frontRoot], [tip, back], [back, backRoot]);
    if (detail > 1) rods.push([frontRoot, BASE], [backRoot, BASE], [frontRoot, RIDGE], [backRoot, RIDGE], [TAIL, backRoot]);
  }
  if (detail > 1) rods.push([CREST, NAPE], [NAPE, BASE], [CREST, WINGS[1][2]], [NAPE, WINGS[0][2]]);
  const r = pick(detail, 0.02, 0.018, 0.013, 0.011);
  for (const [a, b] of rods) tube(out, 'paint', [[...a, r], [...b, r]], pick(detail, 3, 3, 3, 5), WIRE);
}

/** The bell inside with the small crane on its chain, and the black stone with the inscription. */
function heart(out, detail) {
  if (detail) {
    const n = pick(detail, 0, 6, 10, 18);
    lathe(out, 'bronze', [0, 0], [[3.25, 0.12, 0.12], [3.3, 0.118, 0.118], [3.7, 0.1, 0.1], [3.78, 0.05, 0.05]], n, BELL, { capTop: true });
    lathe(out, 'bronze', [0, 0], [[3.78, 0.012, 0.012], [5.94, 0.012, 0.012]], 4, DARK, { capTop: false });
    for (let i = 0; i < n; i++) tri(out, 'bronze', [0, 3.26, 0], P(((i + 1) * 360) / n, 0.125, 3.26), P((i * 360) / n, 0.125, 3.26), BELL);
    if (detail > 1) {
      tube(out, 'paint', [[0, 3.26, 0, 0.008], [0, 2.98, 0, 0.008]], 4, STRIPE);
      tube(out, 'paint', [[0, 2.76, 0, 0.006], [0, 0.92, 0, 0.006]], 4, STRIPE);
      // The small crane of metal on the chain: a folded body and two wings.
      tube(out, 'bronze', [[0, 3, 0, 0.012], [0, 2.9, 0, 0.034], [0, 2.75, 0, 0.03]], 4, GILT);
      for (const s of [-1, 1])
        for (const [d, e] of [[0.05, -0.05], [-0.05, 0.05]]) tri(out, 'bronze', [0, 2.88, d], [s * 0.32, 2.94, 0], [0, 2.88, e], GILT);
    }
  }
  // Seen from the side: a low front, the long slope that carries the words, a short fall behind.
  const line = [[0.27, -0.3], [0.32, 0.28], [-0.38, 0.6], [-0.55, 0.36], [-0.5, -0.3]];
  const q = (x, [z, y]) => [x, y, z];
  for (let i = 0; i + 1 < line.length; i++) quad4(out, 'paint', q(-0.25, line[i]), q(0.25, line[i]), q(0.25, line[i + 1]), q(-0.25, line[i + 1]), STONE);
  for (let i = 1; i + 1 < line.length; i++) {
    tri(out, 'paint', q(0.25, line[0]), q(0.25, line[i + 1]), q(0.25, line[i]), STONE);
    tri(out, 'paint', q(-0.25, line[0]), q(-0.25, line[i]), q(-0.25, line[i + 1]), STONE);
  }
}

// ---------------------------------------------------------------------------------- the circle and the booths

const STEP = 360 / 21; // one booth and one gap, one stripe of the paving
const FIRST = -73.9; // the middle of the westernmost booth
const HALF = 4.3;
const IN = 6.13,
  OUT = 8.48,
  EDGE = 9.73;
const EAVE = 2.12,
  FALL = 0.03;
const roofAt = (r) => EAVE + ((r - IN) / (EDGE - IN)) * FALL;
const SILL = 0.68;

const DISC = 1.45; // the polished disc under the legs

function circle(out, detail) {
  const n = pick(detail, 21, 21, 42, 84);
  const r = IN - 0.03,
    y = 0.03;
  for (let i = 0; i < n; i++) {
    const a = (i * 360) / n,
      b = ((i + 1) * 360) / n;
    quad4(out, 'granite', P(a, r - 0.3, y), P(b, r - 0.3, y), P(b, DISC - 0.02, y), P(a, DISC - 0.02, y), GRAVEL);
    quad4(out, 'granite', P(a, r, y), P(b, r, y), P(b, r - 0.3, y), P(a, r - 0.3, y), STRIPE);
    quad4(out, 'granite', P(a, r, -0.4), P(b, r, -0.4), P(b, r, y), P(a, r, y), STRIPE);
    tri(out, 'paint', [0, y + 0.01, 0], P(a, DISC, y + 0.01), P(b, DISC, y + 0.01), POLISHED);
  }
  for (let k = 0; k < 21; k++) {
    const a = FIRST + STEP * (k + 0.5),
      w = (d) => (0.1 / d) / RAD;
    quad4(out, 'granite', P(a - w(5.8), 5.8, y + 0.006), P(a + w(5.8), 5.8, y + 0.006), P(a + w(DISC), DISC, y + 0.006), P(a - w(DISC), DISC, y + 0.006), STRIPE);
  }
}

/**
 * A bunch of strings of folded cranes hanging at (a, r) from the rail: gathered at the top, spread at the
 * foot, its colours following one another down the strings and a little out of step from string to string.
 */
function bunch(out, a, r, top, length, k, detail) {
  const [x, , z] = P(a, r, 0),
    colors = STRINGS[((k % STRINGS.length) + STRINGS.length) % STRINGS.length];
  const n = detail === 3 ? 6 : 3,
    m = detail === 3 ? 6 : 3,
    w = 0.075 + 0.03 * speckle(k * 3 + 1),
    turn = speckle(k) * 6;
  const ring = (i) =>
    Array.from({ length: n }, (_, j) => {
      const t = i / m,
        b = turn + (j / n) * Math.PI * 2,
        d = i ? w * (0.42 + 0.58 * t) * (0.82 + 0.36 * speckle(k * 11 + j)) : 0.018,
        ragged = i === m ? 0.12 * speckle(k * 17 + j * 5) : 0;
      return [x + Math.sin(b) * d, top - length * (0.02 + 0.98 * t) + ragged, z + Math.cos(b) * d];
    });
  let above = ring(0);
  for (let i = 1; i <= m; i++) {
    const below = ring(i);
    for (let j = 0; j < n; j++) {
      const h = (j + 1) % n;
      const step = Math.floor(((i - 1) / m) * 5 + 0.7 * speckle(k * 7 + j * 3)),
        dim = 0.26 + 0.26 * speckle(k * 19 + i * 7 + j);
      bent(out, 'paint', below[j], below[h], above[h], above[j], mix(colors[Math.min(4, step)], SHADE, dim));
    }
    above = below;
  }
  for (let j = 1; j + 1 < n; j++) tri(out, 'paint', above[0], above[j + 1], above[j], mix(colors[4], DARK, 0.4));
}

function booth(out, k, detail) {
  const a = FIRST - STEP * k,
    first = k === 0,
    last = k === 8;
  const picture = PICTURES[(k * 3 + 2) % 4],
    top = roofAt(IN) - 0.02;
  if (detail < 2) {
    // A closed block in its colours: granite below, cranes above, steel at the corners.
    cell(out, 'granite', [a - HALF, IN, -0.4], [a + HALF, OUT, SILL], GRANITE, { bottom: false, top: false });
    const bands = detail ? 3 : 1;
    for (let i = 0; i < bands; i++) {
      const y0 = SILL + ((top - SILL) * i) / bands,
        y1 = SILL + ((top - SILL) * (i + 1)) / bands;
      cell(out, 'paint', [a - HALF, IN, y0], [a + HALF, OUT, y1], mix(detail ? mix(STRINGS[(k + i) % 7][(i * 2 + k) % 5], mean(STRINGS[(k + i) % 7]), 0.5) : mean(STRINGS[k % 7]), SHADE, 0.3), { bottom: false, top: false, rise: i === bands - 1 ? FALL : 0 });
    }
    if (detail) for (const s of [-1, 1]) cell(out, 'steel', [a + s * HALF - 0.45, IN - 0.02, -0.4], [a + s * HALF + 0.45, IN + 0.08, top], STEEL, { bottom: false, top: false });
    return;
  }
  const deg = (w, r) => (w / r) / RAD;
  // The front to the circle: granite, a steel frame, a picture of cranes and the strings above it.
  const wI = deg(0.07, IN);
  cell(out, 'granite', [a - HALF + wI, IN + 0.02, -0.4], [a + HALF - wI, IN + 0.08, SILL], GRANITE, { bottom: false });
  for (const s of [-1, 1]) {
    const e = a + s * HALF;
    const [l, r] = s < 0 ? [e, e + wI] : [e - wI, e];
    cell(out, 'steel', [l, IN, -0.4], [r, IN + 0.09, top], STEEL, { bottom: false });
    const wO = deg(0.09, 8);
    cell(out, 'steel', [s < 0 ? e : e - wO, 7.96, -0.4], [s < 0 ? e + wO : e, 8.05, roofAt(8) - 0.02], STEEL, { bottom: false });
    const wR = deg(0.05, OUT);
    cell(out, 'steel', [s < 0 ? e : e - wR, OUT - 0.05, -0.4], [s < 0 ? e + wR : e, OUT, roofAt(OUT) - 0.02], STEEL, { bottom: false });
    // The rail under the roof along the side, and what closes the side: a low kerb, or granite at the ends.
    const w = deg(0.05, 7);
    cell(out, 'steel', [s < 0 ? e : e - w, IN + 0.09, roofAt(IN) - 0.14], [s < 0 ? e + w : e, EDGE - 0.1, roofAt(IN) - 0.02], STEEL, { rise: FALL - 0.01, lift: FALL - 0.01 });
    const end = (first && s > 0) || (last && s < 0);
    const i = deg(0.02, 7);
    cell(out, end ? 'granite' : 'steel', [s < 0 ? e + i : e - w, IN + 0.09, -0.4], [s < 0 ? e + w : e - i, OUT - 0.05, end ? SILL : 0.12], end ? GRANITE : ROOF, { bottom: false });
    if (end) cell(out, 'steel', [s < 0 ? e : e - w, IN + 0.09, SILL], [s < 0 ? e + w : e, OUT - 0.05, SILL + 0.03], STEEL);
  }
  for (const [y0, y1] of [[SILL, SILL + 0.03], [top - 0.12, top]]) cell(out, 'steel', [a - HALF + wI, IN + 0.01, y0], [a + HALF - wI, IN + 0.08, y1], STEEL);
  // The back, towards the walk behind the booths.
  cell(out, 'granite', [a - HALF + 0.35, OUT - 0.08, -0.4], [a + HALF - 0.35, OUT - 0.02, SILL], GRANITE, { bottom: false });
  cell(out, 'steel', [a - HALF + 0.35, OUT - 0.07, roofAt(OUT) - 0.14], [a + HALF - 0.35, OUT - 0.01, roofAt(OUT) - 0.02], STEEL);
  // The floor inside.
  cell(out, 'granite', [a - HALF + 0.4, IN + 0.08, -0.2], [a + HALF - 0.4, OUT - 0.08, 0.1], ROOF, { bottom: false });
  // Pictures laid from cranes, low behind the front glass.
  const pTop = [1.5, 1.72, 1.4][k % 3],
    rows = detail === 3 ? 11 : 6,
    cols = detail === 3 ? 10 : 5,
    side = HALF - wI - 0.12;
  for (let i = 0; i < rows; i++)
    for (let j = 0; j < cols; j++) {
      const s0 = side * ((2 * j) / cols - 1),
        s1 = side * ((2 * (j + 1)) / cols - 1);
      const y0 = SILL + 0.04 + ((pTop - SILL - 0.04) * i) / rows,
        y1 = SILL + 0.04 + ((pTop - SILL - 0.04) * (i + 1)) / rows;
      const c = picture(((2 * j + 1) / cols - 1) * -1, (i + 0.5) / rows);
      quad4(out, 'paint', P(a + s1, IN + 0.1, y0), P(a + s0, IN + 0.1, y0), P(a + s0, IN + 0.1, y1), P(a + s1, IN + 0.1, y1), mix(c, SHADE, 0.32 + 0.24 * speckle(i * 13 + j * 29 + k)));
    }
  quad4(out, 'paint', P(a - HALF + 0.6, IN + 0.115, SILL), P(a + HALF - 0.6, IN + 0.115, SILL), P(a + HALF - 0.6, IN + 0.115, pTop), P(a - HALF + 0.6, IN + 0.115, pTop), ROOF);
  // The bunches of strings: along the front above the picture, down both sides and along the back.
  const nf = detail === 3 ? 5 : 4,
    ns = detail === 3 ? 9 : 6;
  for (let i = 0; i < nf; i++) bunch(out, a - HALF + 1.2 + ((2 * HALF - 2.4) * i) / (nf - 1), IN + 0.22, top - 0.08, top - 0.02 - pTop + 0.1 * speckle(k * 5 + i), k * 3 + i * 2, detail);
  for (const s of [-1, 1])
    for (let i = 0; i < ns; i++) {
      const at = k * 23 + i * 5 + (s > 0 ? 11 : 0),
        r = IN + 0.4 + ((OUT - IN - 0.72) * i) / (ns - 1) + 0.08 * speckle(at);
      bunch(out, a + s * (HALF - deg(0.14 + 0.05 * speckle(at + 3), r)), r, roofAt(r) - 0.12, 1.02 + 0.28 * speckle(at + 1), at, detail);
    }
  for (let i = 0; i < nf; i++) bunch(out, a - HALF + 1.1 + ((2 * HALF - 2.2) * i) / (nf - 1), OUT - 0.18, roofAt(OUT) - 0.16, 1.02 + 0.26 * speckle(k * 9 + i), k * 2 + i * 3 + 1, detail);
}

function booths(out, detail) {
  for (let k = 0; k < 9; k++) booth(out, k, detail);
  // One curved, almost level roof over the booths and the walk behind them.
  const a1 = FIRST + HALF + 0.4,
    a0 = FIRST - STEP * 8 - HALF - 0.4,
    n = pick(detail, 6, 9, 18, 34);
  const y0 = roofAt(IN) - 0.02,
    y1 = roofAt(IN) + 0.04;
  for (let i = 0; i < n; i++) {
    const p = a0 + ((a1 - a0) * i) / n,
      q = a0 + ((a1 - a0) * (i + 1)) / n;
    const v = (a, r, up) => P(a, r, (up ? y1 : y0) + (r > 7 ? FALL : 0));
    const [r0, r1] = [IN - 0.05, EDGE];
    quad4(out, 'steel', v(p, r1, 1), v(q, r1, 1), v(q, r0, 1), v(p, r0, 1), ROOF);
    quad4(out, 'steel', v(p, r0, 0), v(q, r0, 0), v(q, r1, 0), v(p, r1, 0), ROOF);
    quad4(out, 'steel', v(p, r1, 0), v(q, r1, 0), v(q, r1, 1), v(p, r1, 1), STEEL);
    quad4(out, 'steel', v(q, r0, 0), v(p, r0, 0), v(p, r0, 1), v(q, r0, 1), STEEL);
    if (i === n - 1) quad4(out, 'steel', v(q, r1, 0), v(q, r0, 0), v(q, r0, 1), v(q, r1, 1), STEEL);
    if (i === 0) quad4(out, 'steel', v(p, r0, 0), v(p, r1, 0), v(p, r1, 1), v(p, r0, 1), STEEL);
  }
  // Round posts that carry the outer edge.
  if (detail)
    for (let k = 0; k < 9; k += pick(detail, 1, 2, 1, 1)) {
      const a = FIRST - STEP * k + (k === 0 ? 3.6 : k === 8 ? -3.6 : 0);
      const [x, , z] = P(a, 9.35, 0);
      tube(out, 'steel', [[x, -0.4, z, 0.055], [x, roofAt(9.35) - 0.03, z, 0.055]], pick(detail, 3, 4, 6, 12), STEEL);
    }
}

function build(out, detail) {
  shell(out, detail);
  bronzes(out, detail);
  heart(out, detail);
  circle(out, detail);
  booths(out, detail);
}

const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['granite', 'concrete', 'steel', 'bronze', 'paint'] });
export const raw = { skyline: (out) => build(out, 0), district: (out) => build(out, 1), street: (out) => build(out, 2), closeup: (out) => build(out, 3) };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
