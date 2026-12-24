/**
 * Kuwait Towers, Kuwait City (Malene Bjørn and Sune Lindström, VBB, 1971-1976): the main tower with its
 * water-and-restaurant globe on a thin saucer rim and the glazed viewing globe above, the second water
 * tower with one globe, and the bare third tower that carries the floodlights.
 *
 * Frame (footprint.json): the axis of the main tower is the origin, +X is east and +Z south. Y = 0 is the
 * ground at the towers. The globes are clad with enamelled steel discs in eight blues, greens and greys that wind
 * round them in spirals; up close the discs are drawn (fewer and larger than the real ones), farther off
 * the panels they lie on carry the colours. Levels: 0 skyline, 1 district, 2 street, 3 closeup.
 */
import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  facade,
  fan,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

// ------------------------------------------------------------------------------------- vocabulary

const pick = (detail, ...values) => values[detail];
const range = (n) => Array.from({ length: n }, (_, i) => i);
/** A flat patch on a wall. */
const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);
/** The facade touching a circle round [x, z] at `turn` degrees from +Z toward +X; u = 0 is the touching point. */
function tangent([x, z], r, turn) {
  const a = (turn * Math.PI) / 180;
  return facade([x + r * Math.sin(a), z + r * Math.cos(a)], [Math.cos(a), -Math.sin(a)]);
}
export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.85 },
  enamel: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 0.38, metallic: 0.1 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.18 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.4, metallic: 0.35 },
};
const WHITE = rgb('ece7db'),
  PLINTH = rgb('c9bfae'),
  RIM = rgb('dcdcd6'),
  UNDER = rgb('b9bcb8'),
  STEEL = rgb('a9adb0'),
  LATTICE = rgb('c3cbcf'),
  GLASS = rgb('43586a'),
  DARK = rgb('2a3540'),
  GAP = rgb('6f8f9c');
const SHADES = ['99b8bf', '87a9b6', 'afc6c8', '7c9fb0', 'a4bfc2', '92b0bd', 'bacecc', '8cada9'].map((c) => rgb(c));
const TAU = Math.PI * 2;
/** Sides of a round shaft at each level. */
const N = [9, 16, 24, 40];

/** Point of a globe at latitude `a` and longitude `b`. */
const on = ([x, y, z], r, a, b) => [x + r * Math.cos(a) * Math.cos(b), y + r * Math.sin(a), z + r * Math.cos(a) * Math.sin(b)];

/** A zone of a globe between two heights over its centre, its panels coloured in spirals. */
function zone(out, slot, c, r, h0, h1, n, rows, color) {
  const a0 = Math.asin(h0 / r),
    a1 = Math.asin(h1 / r);
  for (let j = 0; j < rows; j++) {
    const a = a0 + ((a1 - a0) * j) / rows,
      b = a0 + ((a1 - a0) * (j + 1)) / rows;
    for (let i = 0; i < n; i++) {
      const s = (i / n) * TAU,
        t = ((i + 1) / n) * TAU;
      quad4(out, slot, on(c, r, a, s), on(c, r, b, s), on(c, r, b, t), on(c, r, a, t), color(i, j));
    }
  }
}
const spiral = (i, j) => SHADES[(((i + 2 * j) % 8) + 8) % 8];
/** The same from farther off: calmer, since each panel stands for many discs. */
const CALM = SHADES.map((c) => c.map((v, k) => v * 0.4 + SHADES[0][k] * 0.6));
const drift = (i, j) => CALM[(((i + 2 * j) % 8) + 8) % 8];

/** The enamelled discs: hexagons on a triangular lattice, just off the shell. */
function discs(out, c, r, h0, h1, size, gap) {
  const a0 = Math.asin(h0 / r),
    a1 = Math.asin(h1 / r);
  const rows = Math.floor(((a1 - a0) * r) / (gap * 0.87));
  for (let j = 0; j < rows; j++) {
    const a = a0 + ((a1 - a0) * (j + 0.5)) / rows;
    const n = Math.max(8, Math.round((TAU * r * Math.cos(a)) / gap));
    for (let i = 0; i < n; i++) {
      const b = ((i + (j % 2) / 2) / n) * TAU;
      const p = on(c, r + 0.1, a, b);
      const e = [-Math.sin(b), 0, Math.cos(b)],
        u = [-Math.sin(a) * Math.cos(b), Math.cos(a), -Math.sin(a) * Math.sin(b)];
      const k = Math.floor((b / TAU) * 24 + j * 0.9);
      fan(
        out,
        'enamel',
        range(6).map((q) => {
          const w = (-q / 6) * TAU,
            x = size * Math.cos(w),
            y = size * Math.sin(w);
          return p.map((v, m) => v + e[m] * x + u[m] * y);
        }),
        SHADES[((k % 8) + 8) % 8],
      );
    }
  }
}

/** A clad zone: panels in colour from afar, a plain shell under discs up close. */
function clad(out, c, r, h0, h1, detail) {
  const n = pick(detail, 9, 16, 40, 48),
    rows = Math.max(1, Math.round(((h1 - h0) / (2 * r)) * pick(detail, 5, 9, 18, 14)));
  zone(out, 'enamel', c, r, h0, h1, n, rows, detail === 3 ? () => GAP : detail === 0 ? () => SHADES[0] : detail === 1 ? drift : spiral);
  if (detail === 3) discs(out, c, r, h0, h1, 0.6, 1.24);
}

const shaft = (out, at, layers, detail, color = WHITE, slot = 'concrete', o = {}) =>
  lathe(out, slot, at, layers.map(([y, r]) => [y, r, r]), N[detail], color, { capTop: false, ...o });

/** Small dark openings round a shaft. */
function holes(out, at, r, y, n, size, turn = 0) {
  for (let i = 0; i < n; i++) flat(out, 'glass', tangent(at, r, turn + (i * 360) / n), -size / 2, size / 2, y, y + size, 0.06, DARK);
}

function main(out, detail) {
  const at = [0, 0],
    low = [0, 72.2, 0],
    high = [0, 124.3, 0],
    R = 17.1,
    Q = 9.7;
  shaft(out, at, detail ? [[-1.2, 9.7], [0.5, 9.5], [2.2, 8.5], [5, 7.7], [12, 7.2], [40, 6.5], [56.6, 6]] : [[-1.2, 9], [5, 7.6], [56.6, 6]], detail);
  // The lower globe: the tank below, a window band, the saucer, sloping windows, the clad cap and its neck.
  clad(out, low, R, -16.25, 4.5, detail);
  const cap0 = 10.4, cap1 = 15.6;
  clad(out, low, R, cap0, cap1, detail);
  shaft(out, at, [[low[1] + cap1 - 0.5, 7.05], [low[1] + cap1, 6.98], [low[1] + 17.4, 5.7], [low[1] + 20, 4.3]], detail, detail === 3 ? SHADES[5] : SHADES[1], 'enamel');
  const c = low[1],
    n = N[detail];
  const rr = (h) => Math.sqrt(R * R - h * h);
  const turned2 = (slot, list, color) => lathe(out, slot, at, list.map(([h, r]) => [c + h, r, r]), n, color, { capTop: false });
  turned2('glass', [[4.2, rr(4.2) - 0.12], [6.6, 15.62]], DARK);
  turned2('concrete', [[6.4, 14.6], [6.41, 15.7], [6.5, 18.6], [6.75, 19.1], [7.05, 19.1], [7.4, 18.4], [7.5, 15.3]], RIM);
  turned2('concrete', [[7.45, 15.35], [8, 15.15]], WHITE);
  turned2('glass', [[7.9, 15.12], [cap0 + 0.2, rr(cap0 + 0.2) - 0.06]], DARK);
  if (detail > 1) {
    const m = pick(detail, 0, 0, 30, 60);
    for (let i = 0; i < m; i++) {
      const F = tangent(at, 0, (i * 360) / m);
      const w = detail === 3 ? 0.13 : 0.22;
      const bar = (h0, r0, h1, r1) => quad4(out, 'steel', F.P(-w, c + h0, r0 + 0.12), F.P(w, c + h0, r0 + 0.12), F.P(w, c + h1, r1 + 0.12), F.P(-w, c + h1, r1 + 0.12), RIM);
      bar(8, 15.12, cap0, rr(cap0));
      if (detail === 3 || i % 2 === 0) bar(4.5, rr(4.5), 6.45, 15.6);
    }
    turned2('concrete', [[cap0 - 0.15, rr(cap0) + 0.16], [cap0 + 0.35, rr(cap0) + 0.05]], WHITE);
  }
  // The neck between the globes, then the viewing globe: glass above, discs below, a ledge between.
  shaft(out, at, [[c + 19, 4.47], [116.6, 3.75]], detail);
  if (detail > 1) shaft(out, at, [[c + 22.6, 4.62], [c + 22.9, 4.62]], detail, UNDER);
  clad(out, high, Q, -9.1, -3.45, detail);
  const g = high[1];
  if (detail < 2) zone(out, 'glass', high, Q, -3.5, 8.9, pick(detail, 9, 16), pick(detail, 3, 5), (i, j) => (detail && (i + j) % 3 === 0 ? rgb('55697a') : GLASS));
  else {
    // Triangles of glass between steel bars.
    const m = pick(detail, 0, 0, 18, 24),
      rows = pick(detail, 0, 0, 6, 8);
    const a0 = Math.asin(-3.5 / Q),
      a1 = Math.asin(8.9 / Q);
    const v = (j, i, k = 0) => on(high, Q + k, a0 + ((a1 - a0) * j) / rows, ((i + (j % 2) / 2) / m) * TAU);
    const TINT = [GLASS, rgb('50677a'), rgb('3a4c5c'), rgb('6d8595')];
    const strip = (p, q) => {
      const o = p.map((x, k) => (x + q[k]) / 2 - high[k]),
        l = Math.hypot(...o),
        d = q.map((x, k) => x - p[k]),
        s = Math.hypot(...d);
      const w = [d[1] * o[2] - d[2] * o[1], d[2] * o[0] - d[0] * o[2], d[0] * o[1] - d[1] * o[0]].map((x) => (x / l / s) * (detail === 3 ? 0.1 : 0.16));
      const f = (x, e, k) => x.map((y, z) => y + w[z] * e + (o[z] / l) * k);
      quad4(out, 'steel', f(p, -1, 0.06), f(p, 1, 0.06), f(q, 1, 0.06), f(q, -1, 0.06), LATTICE);
    };
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < m; i++) {
        const s = j % 2;
        const [a, b] = [v(j, i), v(j, i + 1)],
          [d, e] = s ? [v(j + 1, i + 1), v(j + 1, i + 2)] : [v(j + 1, i), v(j + 1, i + 1)];
        tri(out, 'glass', a, d, b, j < 2 ? DARK : TINT[(i * 3 + j * 5) % 4]);
        tri(out, 'glass', d, e, b, j < 2 ? DARK : TINT[(i * 5 + j * 3 + 1) % 4]);
        strip(a, b);
        strip(a, d);
        strip(b, d);
      }
    shaft(out, at, [[g - 4.3, 9.0], [g - 4.2, 9.55], [g - 3.4, 9.6], [g - 3.3, 9.15]], detail, RIM, 'steel');
    // The cleaning gantry that runs round the globe on its east side.
    const F = tangent(at, 0, 62);
    const arm = (k) => {
      const a = -0.95 + (k * 2.15) / 8;
      return F.P(0, g + (Q + 0.75) * Math.sin(a), (Q + 0.75) * Math.cos(a));
    };
    for (let k = 0; k < 8; k++) beam(out, 'steel', arm(k), arm(k + 1), 0.5, 0.35, STEEL);
    fbox(out, 'steel', F, -1.4, 1.4, g - 9.6, g - 8.5, 5.4, 7.4, STEEL, { bottom: true });
  }
  shaft(out, at, [[g + 8.4, 4.25], [g + 9.7, 4.1], [g + 9.75, 2.5]], detail, STEEL, 'steel');
  // The mast and its steel point.
  shaft(out, at, [[g + 9.2, 2.65], [150, 1.95], [166, 1.35]], detail);
  shaft(out, at, detail ? [[165.9, 1.42], [166.6, 1.36], [178, 0.7], [187, 0.08]] : [[165.9, 1.4], [187, 0]], detail, STEEL, 'steel');
  if (detail < 2) return;
  holes(out, at, 6.15, 49.5, 6, 0.55);
  holes(out, at, 4.55, 95.4, 6, 0.5, 20);
  holes(out, at, 7.02, 21, 4, 0.6, 45);
  for (const turn of [90, 270]) {
    const F = tangent(at, 0, turn);
    fbox(out, 'concrete', F, -2.6, 2.6, -1.2, 3.7, 6, 10.4, RIM);
    flat(out, 'glass', F, -1.8, 1.8, 0.55, 3.1, 10.46, DARK);
    if (detail === 3) for (const u of [-0.9, 0, 0.9]) flat(out, 'steel', F, u - 0.06, u + 0.06, 0.55, 3.1, 10.52, RIM);
  }
}

function second(out, detail) {
  const at = [-45.6, -5],
    c = [at[0], 71.3, at[1]],
    R = 13.3;
  shaft(out, at, detail ? [[-1.2, 7.6], [0.5, 7.4], [2.2, 6.4], [5, 5.6], [12, 5.2], [40, 4.5], [59.4, 4.15]] : [[-1.2, 6.8], [5, 5.5], [59.4, 4.15]], detail);
  clad(out, c, R, -12.8, 11.9, detail);
  shaft(out, at, [[c[1] + 11.4, 5.98], [c[1] + 11.9, 5.92], [c[1] + 13.6, 4.2], [c[1] + 16, 2.8]], detail, detail === 3 ? SHADES[5] : SHADES[1], 'enamel');
  shaft(out, at, [[c[1] + 15, 2.95], [100, 2.3], [121.5, 1.32]], detail);
  shaft(out, at, detail ? [[121.4, 1.4], [122, 1.32], [135, 0.68], [146.5, 0.08]] : [[121.4, 1.35], [146.5, 0]], detail, STEEL, 'steel');
  if (detail < 2) return;
  shaft(out, at, [[c[1] + 18.2, 3.02], [c[1] + 18.5, 3.02]], detail, UNDER);
  holes(out, at, 4.3, 53.5, 6, 0.5);
  for (const y of [7.4, 9.6]) holes(out, at, 5.62, y, 8, 0.55, 10);
}

function third(out, detail) {
  const at = [-31.7, 26];
  shaft(out, at, detail ? [[-1.2, 4.4], [0.5, 4.2], [2, 3.7], [6, 3.3], [30, 2.5], [79, 1.15]] : [[-1.2, 4], [6, 3.3], [79, 1.15]], detail);
  shaft(out, at, detail ? [[78.9, 1.22], [79.5, 1.15], [97, 0.6], [113, 0.07]] : [[78.9, 1.2], [113, 0]], detail, STEEL, 'steel');
  if (detail > 1) for (const y of [7.4, 9.6]) holes(out, at, 3.32, y, 6, 0.5);
}

function build(out, detail) {
  main(out, detail);
  second(out, detail);
  third(out, detail);
  if (detail === 0) return;
  // Round paved plinths, two low steps each.
  for (const [at, r] of [[[0, 0], 12.6], [[-45.6, -5], 9.8], [[-31.7, 26], 6.2]]) {
    lathe(out, 'concrete', at, [[-1.2, r + 0.9, r + 0.9], [0.34, r + 0.9, r + 0.9], [0.34, r, r], [0.6, r, r]], N[detail], PLINTH);
  }
}
const wrap = (draw, maxTriangles) => layered(outward(draw, { maxTriangles }), { over: ['concrete', 'enamel', 'steel', 'glass'] });
const raw = {
  skyline: (out) => build(out, 0),
  district: (out) => build(out, 1),
  street: (out) => build(out, 2),
  closeup: (out) => build(out, 3),
};
export { raw };
export const buildSkyline = wrap(raw.skyline, 1000);
export const buildDistrict = wrap(raw.district, 4000);
export const buildStreet = wrap(raw.street, 16000);
export const buildCloseup = wrap(raw.closeup, 64000);
