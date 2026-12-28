/**
 * Carew Tower and the Netherland Plaza Hotel, Cincinnati, Ohio (Walter W. Ahlschlager with Delano & Aldrich, 1930-1931):
 * a five-storey limestone base over black granite shops that fills the block front on Fifth Street, the office tower
 * of 49 storeys rising through two pairs of lower wings and stepping back on three sides near its top, and the hotel's slab
 * between two short wings, all in buff brick with upright stripes of brown ribbed brick between the windows.
 *
 * Frame (footprint.json): +X runs along Fifth Street towards the east-north-east (11.2 degrees), +Z towards the south; the
 * origin lies in the office tower. Plan and heights are read from the USGS lidar survey of 2021; Y = 0 is the pavement
 * at the anchor. Levels: 0 skyline … 3 closeup.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import {
  extrude,
  facade,
  fan,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.92 },
  stone: { slot: 'trim', graph: 'stone_limestone', roughness: 0.88 },
  dark: { slot: 'roof', graph: 'metal_painted', roughness: 0.45 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.25 },
};

const BUFF = rgb('d0b78f'),
  SHADED = rgb('c3aa82'),
  BROWN = rgb('957153'),
  FAR = rgb('8a7862'), // a column of windows and spandrels seen from afar
  STONE = rgb('d2cbbc'),
  GROOVE = rgb('bab2a3'),
  ROOF = rgb('8f8a82'),
  CAP = rgb('c3baa8');
const GRANITE = rgb('24272b'),
  BRONZE = rgb('a27c49'),
  GILT = rgb('c79f55'),
  NAVY = rgb('2f3d55'),
  STEEL = rgb('c9ccce'),
  FRAMES = rgb('4b4238'),
  AWNING = rgb('7d2430');
const GLASS = rgb('46545f'),
  SHOP = rgb('55636b'),
  FRAME = rgb('7f97a6');

const flat = (out, slot, F, a, b, y, Y, d, color) =>
  quad4(out, slot, F.P(a, y, d), F.P(b, y, d), F.P(b, Y, d), F.P(a, Y, d), color);

/** The outline filled in: glass, or a door's darkness. */
const pane = (out, slot, F, outline, d, color) =>
  fan(out, slot, outline.slice().reverse().map(([u, y]) => F.P(u, y, d)), color);

/** A bar standing out from a wall: its front and its two long sides. */
function rib(out, slot, F, u0, u1, y0, y1, d0, d1, color) {
  flat(out, slot, F, u0, u1, y0, y1, d1, color);
  quad4(out, slot, F.P(u0, y0, d0), F.P(u0, y0, d1), F.P(u0, y1, d1), F.P(u0, y1, d0), color);
  quad4(out, slot, F.P(u1, y0, d1), F.P(u1, y0, d0), F.P(u1, y1, d0), F.P(u1, y1, d1), color);
}

/** A flat strip from a to b ([u, y]) on a wall. */
function strip(out, slot, F, a, b, d, width, color) {
  const n = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const u = (-(b[1] - a[1]) / n) * (width / 2),
    y = ((b[0] - a[0]) / n) * (width / 2);
  quad4(out, slot, F.P(a[0] - u, a[1] - y, d), F.P(b[0] - u, b[1] - y, d), F.P(b[0] + u, b[1] + y, d), F.P(a[0] + u, a[1] + y, d), color);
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

/** A turned vase h high, r at its widest. */
function vase(out, slot, at, y, h, r, color, detail) {
  const n = [5, 6, 10, 16][detail];
  lathe(out, slot, at, [[y, r * 0.55, r * 0.55], [y + h * 0.08, r * 0.55, r * 0.55], [y + h * 0.16, r * 0.24, r * 0.24], [y + h * 0.3, r * 0.5, r * 0.5], [y + h * 0.5, r * 0.8, r * 0.8], [y + h * 0.88, r * 0.78, r * 0.78], [y + h, r, r]], n, color);
}

const FOOT = -2.5,
  RISE = 3.5; // one storey
/** The wall of a block: 'n', 'e', 's' or 'w', `at` metres along its axis; c on it is the plan coordinate (x or z). */
const SIDES = { n: [[-1, 0], -1], e: [[0, -1], -1], s: [[1, 0], 1], w: [[0, 1], 1] };
function wallOf(side, at) {
  const [along, s] = SIDES[side];
  return { ...facade(side === 'n' || side === 's' ? [0, at] : [at, 0], along), s };
}
const block = (out, [x0, z0, x1, z1], y, Y, { slot = 'brick', color = BUFF, top = ROOF } = {}) => {
  const ringOf = outwardRing([[x0, z0], [x1, z0], [x1, z1], [x0, z1]]);
  extrude(out, slot, ringOf, y, Y, color, { topSlot: 'stone', topColor: top });
};
const spread = (from, to, n) => Array.from({ length: n }, (_, i) => from + ((to - from) * i) / Math.max(1, n - 1));

/**
 * Columns of windows on one wall between y and Y. `cols` are plan coordinates; those also in `dark` stand in
 * upright stripes of ribbed brown brick, with buff piers standing proud between them.
 */
function windows(out, side, at, cols, dark, y, Y, detail, { band = true, from, to } = {}) {
  const F = wallOf(side, at),
    k0 = Math.ceil((y + 0.7 - 25.2) / RISE),
    k1 = Math.floor((Y - 3.1 - 25.2) / RISE);
  const high = 25.2 + k1 * RISE + 1.8;
  if (k1 < k0) return;
  for (const c of cols) {
    const u = F.s * c;
    if (detail < 2) { flat(out, 'brick', F, u - 0.62, u + 0.62, 25.2 + k0 * RISE, high, 0.12, FAR); continue; }
    if (dark.includes(c)) flat(out, 'brick', F, u - 0.66, u + 0.66, Math.max(y, 24.2), Y - 1.3, 0.05, BROWN);
    for (let k = k0; k <= k1; k++) {
      const s = 25.2 + k * RISE;
      if (detail > 2) {
        flat(out, 'glass', F, u - 0.62, u + 0.62, s - 0.07, s + 1.87, 0.1, FRAME);
        flat(out, 'glass', F, u - 0.53, u + 0.53, s + 0.02, s + 0.88, 0.15, GLASS);
        flat(out, 'glass', F, u - 0.53, u + 0.53, s + 0.96, s + 1.79, 0.15, GLASS);
      } else flat(out, 'glass', F, u - 0.58, u + 0.58, s, s + 1.8, 0.14, GLASS);
    }
  }
  if (detail > 1)
    for (let i = 0; i + 1 < cols.length; i++) {
      if (!dark.includes(cols[i]) || !dark.includes(cols[i + 1])) continue;
      const m = (F.s * (cols[i] + cols[i + 1])) / 2,
        w = Math.abs(cols[i + 1] - cols[i]) / 2 - 0.72;
      pier(out, F, m - w, m + w, Math.max(y, 24.2), Y - 1.2, 0.24, detail);
    }
  if (band) crown(out, F, F.s * (from ?? cols[0]), F.s * (to ?? cols.at(-1)), Y, detail);
}
function pier(out, F, a, b, y, Y, d, detail, color = BUFF) {
  rib(out, 'brick', F, a, b, y, Y, 0, d, color);
  if (detail > 2) quad4(out, 'brick', F.P(a, Y, d), F.P(b, Y, d), F.P(b, Y, 0), F.P(a, Y, 0), color);
}
/** The ribbed brown band and the stone coping at the head of a wall. */
function crown(out, F, u, v, Y, detail) {
  const [a, b] = u < v ? [u, v] : [v, u];
  if (detail < 1) return;
  flat(out, 'brick', F, a, b, Y - 1.15, Y - 0.25, detail > 1 ? 0.1 : 0.12, BROWN);
  if (detail < 3) return flat(out, 'stone', F, a, b, Y - 0.25, Y, 0.12, CAP);
  rib(out, 'stone', F, a, b, Y - 0.25, Y + 0.02, 0, 0.16, CAP);
  quad4(out, 'stone', F.P(a, Y + 0.02, 0.16), F.P(b, Y + 0.02, 0.16), F.P(b, Y + 0.02, -0.35), F.P(a, Y + 0.02, -0.35), CAP);
  const n = Math.round((b - a) / 0.8);
  for (let i = 0; i < n; i++) { const c = a + ((b - a) * (i + 0.5)) / n; flat(out, 'brick', F, c - 0.13, c + 0.13, Y - 1.1, Y - 0.3, 0.16, SHADED); }
}

const Z14 = Array.from({ length: 14 }, (_, i) => -18.2 + 3 * i),
  X6 = [-7, -3.9, -0.8, 2.4, 5.5, 8.6],
  X4 = [-3.9, -0.8, 2.4, 5.5];
/** The office tower: two pairs of wings, the shaft, and the setbacks that leave its west side sheer. */
function office(out, detail) {
  for (const s of [-1, 1]) {
    // North wing (s = -1) and south wing, in two heights.
    const near = s < 0 ? -7 : 9.4,
      f1 = s < 0 ? -25.4 : 27.8,
      f2 = s < 0 ? -23 : 25;
    const rect = (x0, x1, far) => [x0, Math.min(near, far), x1, Math.max(near, far)];
    block(out, rect(-14.2, 15.8, f1), 23.2, 57.9);
    block(out, rect(-11.4, 13, f2), 57.9, 76.1);
    const z1 = spread(f1 - s * 1.7, near + s * 1.6, 6).sort((a, b) => a - b),
      z2 = spread(f2 - s * 1.7, near + s * 1.6, 5).sort((a, b) => a - b),
      x1 = spread(-11.6, 13.2, 9),
      x2 = spread(-8.5, 10.1, 7);
    const out1 = s < 0 ? 'n' : 's';
    const [lo1, hi1, lo2, hi2] = [Math.min(near, f1), Math.max(near, f1), Math.min(near, f2), Math.max(near, f2)];
    windows(out, 'e', 15.8, z1, z1.slice(1, 5), 23.2, 57.9, detail, { from: lo1, to: hi1 });
    windows(out, out1, f1, x1, x1.slice(2, 4).concat(x1.slice(5, 7)), 23.2, 57.9, detail, { from: -14.2, to: 15.8 });
    windows(out, 'w', -14.2, z1, z1.slice(1, 5), s < 0 ? 47 : 23.2, 57.9, detail, { from: lo1, to: hi1 });
    windows(out, 'e', 13, z2, z2.slice(1, 4), 57.9, 76.1, detail, { from: lo2, to: hi2 });
    windows(out, out1, f2, x2, x2.slice(2, 5), 57.9, 76.1, detail, { from: -11.4, to: 13 });
    windows(out, 'w', -11.4, z2, z2.slice(1, 4), 57.9, 76.1, detail, { from: lo2, to: hi2 });
    if (detail > 1) {
      // The short walls beside the recessed middle of the shaft.
      const back = s < 0 ? 's' : 'n';
      windows(out, back, near, [13], [], 23.2, 57.9, detail, { from: 10.2, to: 15.8 });
      windows(out, back, near, [-11.4], [], 34, 57.9, detail, { from: -14.2, to: -8.6 });
      windows(out, back, near, [11.6], [], 57.9, 76.1, detail, { from: 10.2, to: 13 });
    }
    // Shoulders of the shaft, then the blocks that step back from the north and south ends.
    const end = s < 0 ? -19.8 : 22.2;
    block(out, rect(-8.6, 10.2, end), 76.1, 141.2);
    windows(out, out1, end, X6, X6.slice(2, 4), 76.1, 141.2, detail, { from: -8.6, to: 10.2 });
    const steps = [
      [-7, 8.6, s < 0 ? -17.8 : 20.2, 141.2, 155.3, X4, 3],
      [-5.8, 7, s < 0 ? -16.2 : 18.2, 155.3, 161.9, X4, 2],
    ];
    for (const [a, b, far, y, Y, xs, n] of steps) {
      block(out, rect(a, b, far), y, Y);
      windows(out, out1, far, xs, xs.slice(1, 3), y - 2, Y, detail, { from: a, to: b });
      const zs = Z14.filter((z) => (s < 0 ? z < near : z > near)).filter((z) => Math.abs(z - far) > 1.4 && (z - far) * s < 0).slice(s < 0 ? -n : 0, s < 0 ? undefined : n);
      windows(out, 'e', b, zs, zs.slice(0, 1), y - 2, Y, detail, { from: Math.min(near, far), to: Math.max(near, far) });
    }
  }
  block(out, [-8.6, -7, 10.2, 9.4], 23.2, 136.6);
  block(out, [-8.6, -7, 8.6, 9.4], 136.6, 141.8);
  const mid = Z14.slice(4, 10);
  windows(out, 'e', 10.2, mid, mid, 76.1, 136.7, detail, { band: false });
  for (const g of [Z14.slice(0, 4), Z14.slice(10)]) windows(out, 'e', 10.2, g, g.slice(1, 3), 76.1, 141.2, detail, { band: false });
  windows(out, 'e', 10.2, mid, mid, 23.2, 77.5, detail, { band: false });
  if (detail) for (const [a, b] of [[-19.8, -7], [9.4, 22.2]]) crown(out, wallOf('e', 10.2), -b, -a, 141.2, detail);
  windows(out, 'w', -8.6, Z14.slice(3, 11), Z14.slice(5, 9), 76.1, 138.5, detail, { band: false });
  for (const g of [Z14.slice(0, 3), Z14.slice(11)]) windows(out, 'w', -8.6, g, [], 76.1, 141.2, detail, { band: false });
  windows(out, 'w', -8.6, mid, [], 26.4, 77.5, detail, { band: false });
  // The top: a slab flush with the west wall, narrower steps before it on the other sides.
  block(out, [-5.8, -14.2, 6.2, 16.6], 161.9, 166.4);
  block(out, [-5.4, -12.6, 6.2, 14.6], 166.4, 168.7);
  block(out, [-8.6, -11.8, 6.2, 14.2], 141.2, 168.9);
  block(out, [-8.6, -11.8, 5.2, 14.2], 168.9, 171.4);
  block(out, [-6.2, -4.2, 0.6, 5], 171.4, 175.4, { color: SHADED });
  windows(out, 'e', 6.2, mid, mid, 143.5, 168.9, detail, { from: -7, to: 9.4 });
  windows(out, 'w', -8.6, Z14.slice(3, 11), Z14.slice(5, 9), 136.4, 171.4, detail, { from: -11.8, to: 14.2 });
  if (detail) for (const [side, at] of [['n', -14.2], ['s', 16.6]]) crown(out, wallOf(side, at), side === 'n' ? -6.2 : -5.8, side === 'n' ? 5.8 : 6.2, 166.4, detail);
  if (detail > 1) {
    // Piers of the middle bays, stepping back as they climb the east side.
    const E = (x) => wallOf('e', x);
    for (const z of [-4.8, -1.8, 1.2, 4.3, 7.3])
      for (const [x, y, Y, d] of [[10.2, 135.4, 138.7, 0.24], [8.6, 138.7, 143.8, 0.4], [6.2, 141.8, 151.4, 1.2], [6.2, 151.4, 155, 0.6]]) { pier(out, E(x), -z - 0.7, -z + 0.7, y, Y, d, 3, BUFF); if (x > 9) quad4(out, 'brick', E(x).P(-z + 0.7, y, 0), E(x).P(-z - 0.7, y, 0), E(x).P(-z - 0.7, Y, 0), E(x).P(-z + 0.7, Y, 0), BUFF); }
    for (const [x, z, h] of [[2.8, -8, 3], [3.6, 9.5, 4], [-7.4, 12, 3.6], [-6.9, -9.6, 3]]) lathe(out, 'dark', [x, z], [[171.4, 0.09, 0.09], [171.4 + h, 0.05, 0.05]], 4, STEEL);
  }
  // The flagpole, 623 ft over the street.
  lathe(out, 'dark', [-2.4, 0.4], [[175.4, 0.28, 0.28], [189.6, 0.08, 0.08]], [3, 4, 6, 8][detail], STEEL);
  if (detail > 2) lathe(out, 'dark', [-2.4, 0.4], [[189.5, 0.05, 0.05], [189.75, 0.24, 0.24], [190, 0.03, 0.03]], 8, GILT);
}

/** The hotel: a slab with a low penthouse between two short wings. */
function hotel(out, detail) {
  for (const [x0, x1, z1, xs] of [[-93, -79, -2, spread(-90.9, -81.1, 4)], [-31.9, -18.2, -7.4, spread(-29.8, -20.3, 4)]]) {
    block(out, [x0, -32.9, x1, z1], 23.2, 50.9);
    block(out, [x0 + 1.4, -31.5, x1 - 1.3, z1 - 0.2], 50.9, 54.4);
    windows(out, 'n', -32.9, xs, xs.slice(1, 3), 23.2, 50.9, detail, { from: x0, to: x1 });
    if (detail) crown(out, wallOf('n', -31.5), -(x1 - 1.3), -(x0 + 1.4), 54.4, detail);
    const west = x0 < -50;
    const zs = west ? spread(-31.2, -3.7, 10) : spread(-31.2, -27.6, 2);
    windows(out, 'w', x0, zs, zs.slice(2, 8), 23.2, 50.9, detail, { from: -32.9, to: west ? z1 : -25.8 });
    const ze = west ? spread(-31.2, -27.6, 2) : spread(-31.2, -21.6, 4);
    windows(out, 'e', x1, ze, west ? [] : ze.slice(1, 3), 23.2, 50.9, detail, { from: -32.9, to: west ? -25.8 : -20 });
  }
  block(out, [-86.6, -25.8, -24.2, -7.4], 23.2, 90.1);
  block(out, [-85.4, -24.6, -25.4, -8.6], 90.1, 100.6);
  block(out, [-81.2, -25.8, -29.9, -7.4], 90.1, 100.6);
  const xs = Array.from({ length: 19 }, (_, i) => -83.9 + 3 * i),
    zs = spread(-24.1, -9.1, 6);
  for (const [side, at] of [['n', -25.8], ['s', -7.4]]) {
    windows(out, side, at, xs, xs.slice(4, 15), side === 'n' ? 19.5 : 24.5, 87.9, detail, { band: false });
    windows(out, side, at, xs.slice(1, 18), xs.slice(4, 15), 85, 101.5, detail, { from: -81.2, to: -29.9 });
    if (detail) crown(out, wallOf(side, at), side === 'n' ? 81.2 : -86.6, side === 'n' ? 86.6 : -81.2, 90.1, detail);
    if (detail) crown(out, wallOf(side, at), side === 'n' ? 24.2 : -29.9, side === 'n' ? 29.9 : -24.2, 90.1, detail);
  }
  windows(out, 'w', -86.6, zs, zs.slice(1, 5), 54.4, 90.1, detail, { from: -25.8, to: -7.4 });
  windows(out, 'e', -24.2, zs, zs.slice(1, 5), 54.4, 90.1, detail, { from: -25.8, to: -7.4 });
  windows(out, 'w', -85.4, zs.slice(1, 5), zs.slice(1, 5), 88, 100.6, detail, { from: -24.6, to: -8.6 });
  windows(out, 'e', -25.4, zs.slice(1, 5), zs.slice(1, 5), 88, 100.6, detail, { from: -24.6, to: -8.6 });
  block(out, [-70.2, -20.2, -40.6, -7.4], 100.6, 107.9, { color: SHADED });
  if (detail) crown(out, wallOf('n', -20.2), 40.6, 70.2, 107.9, detail);
  // Piers that stand up over the parapet along Fifth Street, with urns between them.
  if (detail > 1)
    for (let i = 0; i < 7; i++) {
      const x = -64.4 + 3 * i;
      block(out, [x - 0.8, -26, x + 0.8, -23.6], 100.5, 103.7, { top: CAP });
      if (detail > 2 && i < 6) vase(out, 'stone', [x + 1.5, -24.9], 100.6, 2.1, 0.75, CAP, 2);
    }
  // The bridge of rooms between the hotel and the office tower.
  block(out, [-24, -20, -18.4, -14.9], 54.4, 57.1);
  block(out, [-18.2, -20, -14.2, -7.4], 23.2, 47);
  const link = [-16.2];
  windows(out, 'n', -20, link, [], 23.2, 47, detail, { from: -18.2, to: -14.2 });
}

/** The limestone base on its black granite shop front. */
const BASE = [[-98.9, -32.9], [21, -32.9], [23.2, -30.7], [23.2, 29.4], [-98.9, 29.4]];
function base(out, detail) {
  extrude(out, 'dark', outwardRing(BASE), FOOT, 4.6, GRANITE, { top: false });
  extrude(out, 'stone', outwardRing([[-98.9, -32.9], [-79, -32.9], [-79, -25.8], [-31.9, -25.8], [-31.9, -32.9], ...BASE.slice(1)]), 4.6, 23.2, STONE, { topColor: ROOF });
  block(out, [-79, -32.9, -31.9, -25.8], 4.6, 19.5, { slot: 'stone', color: STONE });
  // Parapets round the roofs.
  const wall = (F, a, b, y, Y, t = 0.5) => (detail > 1 ? fbox(out, 'stone', F, a, b, y, Y, -t, 0, STONE) : detail && (flat(out, 'stone', F, a, b, y, Y, 0, STONE), quad4(out, 'stone', F.P(b, y, -t), F.P(a, y, -t), F.P(a, Y, -t), F.P(b, Y, -t), STONE), quad4(out, 'stone', F.P(a, Y, 0), F.P(b, Y, 0), F.P(b, Y, -t), F.P(a, Y, -t), STONE)));
  const [N, E, W] = [wallOf('n', -32.9), wallOf('e', 23.2), wallOf('w', -98.9)],
    NE = wallFace([23.2, -30.7], [21, -32.9]);
  wall(N, -21, 18.2, 23.2, 24.2);
  wall(NE, 0, NE.length, 23.2, 24.2);
  wall(E, -29.4, 30.7, 23.2, 24.2);
  wall(W, -32.9, 29.4, 23.2, 24.7);
  wall(N, 93, 98.9, 23.2, 24.2);
  wall(N, 31.9, 79, 19.5, 21.5);
  // Lower houses on the roof, plain walls behind the street fronts.
  block(out, [-74, 11.4, -31, 28.2], 23.2, 32.4, { slot: 'stone', color: CAP });
  block(out, [-31, 14.6, -17, 27], 23.2, 29.7, { slot: 'stone', color: CAP });
  block(out, [-14.2, -7, -8.6, -1.8], 23.2, 33.8);
  if (detail) {
    block(out, [-20.9, -5, -8.6, 9.4], 23.2, 26.4, { slot: 'stone', color: CAP });
    block(out, [12.2, -5, 17, 4.6], 23.2, 25.9, { slot: 'stone', color: CAP });
    block(out, [-48, 17, -36, 23], 32.4, 35.2, { slot: 'stone', color: CAP });
    block(out, [-62, 16.4, -57, 23], 32.4, 37.4, { slot: 'stone', color: CAP });
  }
  if (!detail) return;

  const east = spread(-26, 23.6, 9),
    office = [18.3, 12.6, 6.9, 1.2, -4.5, -10.2, -15.9],
    race = spread(-27.8, 24.4, 9);
  for (const z of east) bay(out, E, -z, detail, Math.abs(z - 4.9) < 1, 1.95, z < -5);
  for (const x of office) bay(out, N, -x, detail, x === -4.5, 1.95, x > 10);
  for (const z of race) bay(out, W, z, detail);
  for (const x of [-28.5, -21.9, -89.3, -82.5]) hall(out, N, -x, detail, false);
  bay(out, N, 96, detail, false, 1.2);
  for (let i = 0; i < 8; i++) hall(out, N, 77 - 6 * i, detail, true);
  frieze(out, N, -21, 31.9, 23.5, detail);
  frieze(out, N, 31.9, 79, 21, detail);
  frieze(out, N, 79, 98.9, 23.5, detail);
  frieze(out, E, -29.4, 30.7, 23.5, detail);
  frieze(out, W, -32.9, 29.4, 23.5, detail);
  frieze(out, NE, 0, NE.length, 23.5, detail);
  // Urns over the hotel's front.
  if (detail > 1) for (let i = 0; i < 7; i++) { fbox(out, 'stone', N, 74 - 6 * i - 0.9, 74 - 6 * i + 0.9, 19.5, 22, -0.7, 0.1, STONE); vase(out, 'stone', [-74 + 6 * i, -32.6], 22, 1.1, 0.7, CAP, detail - 1); }
  // Canopies: the hotel's on Fifth Street, the arcade's beside it, one on Race Street and one on Vine.
  for (const [F, a, b, d] of [[N, 73.6, 80.4, 4.2], [N, 1.2, 7.8, 3.8], [W, 21.4, 27.4, 3], [E, 19.6, 24.4, 2.4]]) {
    fbox(out, 'dark', F, a, b, 4.25, 5.1, 0, d, GRANITE, { bottom: true });
    if (detail > 1) { flat(out, 'dark', F, a + 0.1, b - 0.1, 4.3, 4.42, d + 0.05, GILT); flat(out, 'dark', F, a + 0.1, b - 0.1, 4.94, 5.06, d + 0.05, GILT); }
  }
  // The pediment with its eagle over the arcade's door on Vine Street.
  const p = -4.9;
  const arc = Array.from({ length: detail > 1 ? 9 : 4 }, (_, i) => { const t = -1 + (2 * i) / (detail > 1 ? 8 : 3); return [p + 3.4 * t, 24.15 + 1.5 * Math.sqrt(Math.max(0, 1 - t * t * 0.9))]; });
  const poly = [[p - 3.4, 23.9], ...arc, [p + 3.4, 23.9]];
  pane(out, 'stone', E, poly, 0.2, STONE);
  pane(out, 'stone', { P: (u, y, d) => E.P(2 * p - u, y, -d) }, poly, 0.5, STONE);
  for (let i = 0; i + 1 < arc.length; i++) quad4(out, 'stone', E.P(...arc[i], 0.2), E.P(...arc[i + 1], 0.2), E.P(...arc[i + 1], -0.5), E.P(...arc[i], -0.5), CAP);
  if (detail > 2) {
    for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const a = [p + s * 0.3, 23.5 + i * 0.42, 0.34], b = [p + s * (2.3 - i * 0.3), 24.1 + i * 0.36, 0.3], c = [p + s * (2 - i * 0.3), 23.7 + i * 0.36, 0.3]; tri(out, 'stone', ...(s > 0 ? [E.P(...a), E.P(...c), E.P(...b)] : [E.P(...a), E.P(...b), E.P(...c)]), i % 2 ? STONE : CAP); }
    const [x, , z] = E.P(p, 0, 0.3);
    lathe(out, 'stone', [x, z], [[23, 0.2, 0.2], [23.8, 0.4, 0.42], [24.6, 0.36, 0.4], [24.95, 0.18, 0.2], [25.2, 0.2, 0.22], [25.42, 0.05, 0.05]], 8, STONE);
  }
  // The clock on the corner of Fifth and Vine.
  if (detail > 1) {
    const u = NE.length / 2,
      [x, , z] = NE.P(u, 0, 1);
    lathe(out, 'dark', [x, z], [[4.4, 0.1, 0.1], [5.3, 0.42, 0.42], [5.5, 0.72, 0.72], [7, 0.72, 0.72], [7.2, 0.4, 0.4], [7.7, 0.06, 0.06]], 8, GILT, { capBottom: true });
    for (const y of [4.7, 7.3]) fbox(out, 'dark', NE, u - 0.12, u + 0.12, y - 0.12, y + 0.12, 0, 1, GILT, { bottom: true });
    if (detail > 2) for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 2, f = facade([x + 0.74 * Math.sin(a), z + 0.74 * Math.cos(a)], [Math.cos(a), -Math.sin(a)]); const o = Array.from({ length: 12 }, (_, i) => f.P(0.5 * Math.cos((i / 12) * 6.28318), 6.25 + 0.5 * Math.sin((i / 12) * 6.28318), 0.05)); fan(out, 'stone', o, rgb('efece2')); strip(out, 'dark', f, [0, 6.25], [0.05, 6.65], 0.09, 0.06, GRANITE); strip(out, 'dark', f, [0, 6.25], [-0.26, 6.12], 0.09, 0.06, GRANITE); }
  }
}

/** One bay of the shopping floors: shop window, mezzanine window, and three storeys of glass with dark blue spandrels. */
function bay(out, F, u, detail, door = false, half = 1.95, awning = false) {
  flat(out, 'glass', F, u - half, u + half, 10.4, 20.6, 0.05 + (detail < 2 ? 0.07 : 0), GLASS);
  if (detail < 2) { flat(out, 'glass', F, u - half, u + half, 6.2, 8.9, 0.12, GLASS); return flat(out, 'glass', F, u - half - 0.3, u + half + 0.3, 0.7, 3.6, 0.12, SHOP); }
  for (const y of [12.4, 16.5]) flat(out, 'dark', F, u - half, u + half, y, y + 2.1, 0.12, NAVY);
  if (detail > 2) {
    for (const m of [u - half, u, u + half]) rib(out, 'dark', F, m - 0.05, m + 0.05, 10.4, 20.6, 0.05, 0.2, FRAMES);
    for (const y of [10.4, 12.4, 14.5, 16.5, 18.6, 20.6]) flat(out, 'dark', F, u - half, u + half, y - 0.05, y + 0.05, 0.17, FRAMES);
    // Flutes of the piers on either side.
    for (const s of [-1, 1]) for (const g of [0.45, 0.75]) flat(out, 'stone', F, u + s * (half + g) - 0.05, u + s * (half + g) + 0.05, 10.4, 21.4, 0.05, GROOVE);
  } else flat(out, 'dark', F, u - 0.07, u + 0.07, 10.4, 20.6, 0.2, FRAMES);
  if (door) {
    // The arcade's door in its broad frame of bronze.
    const w = 2.9;
    flat(out, 'glass', F, u - 1.9, u + 1.9, 0, 9, 0.12, SHOP);
    fbox(out, 'dark', F, u - w, u - 1.9, 0, 9.9, 0, 0.35, BRONZE);
    fbox(out, 'dark', F, u + 1.9, u + w, 0, 9.9, 0, 0.35, BRONZE);
    fbox(out, 'dark', F, u - 1.9, u + 1.9, 9, 9.9, 0, 0.35, BRONZE, { bottom: true });
    flat(out, 'dark', F, u - 1.9, u + 1.9, 4.2, 5.6, 0.24, BRONZE);
    if (detail < 3) return;
    for (let y = 0.6; y < 9.6; y += 0.95) for (const s of [-1, 1]) ring(out, F, u + s * 2.4, y, 0.24, 0.42, 8, 0.16, GILT, 'dark');
    for (let k = -2; k <= 2; k++) ring(out, F, u + k * 0.8, 9.45, 0.22, 0.42, 8, 0.14, GILT, 'dark');
    for (const m of [-0.65, 0.65]) rib(out, 'dark', F, u + m - 0.06, u + m + 0.06, 5.6, 9, 0.12, 0.26, GILT);
    return;
  }
  flat(out, 'glass', F, u - half, u + half, 6.2, 8.8, 0.12, GLASS);
  flat(out, 'glass', F, u - half - 0.35, u + half + 0.35, 0.7, 3.5, 0.12, SHOP);
  if (awning) {
    const [a, b] = [u - half - 0.5, u + half + 0.5],
      lip = [[3.95, 0], [3.7, 0.7], [3.1, 1.15], [2.8, 1.15]];
    for (let i = 0; i < 3; i++) quad4(out, 'dark', F.P(a, lip[i + 1][0], lip[i + 1][1]), F.P(b, lip[i + 1][0], lip[i + 1][1]), F.P(b, ...lip[i]), F.P(a, ...lip[i]), AWNING);
    for (const [e, s] of [[a, -1], [b, 1]]) for (let i = 0; i < 3; i++) { const t = [F.P(e, 2.8, 0), F.P(e, ...lip[i + 1]), F.P(e, ...lip[i])]; tri(out, 'dark', ...(s > 0 ? t : [t[0], t[2], t[1]]), AWNING); }
  }
  if (detail < 3) return;
  for (const m of [-0.65, 0.65]) flat(out, 'dark', F, u + m - 0.05, u + m + 0.05, 6.2, 8.8, 0.17, GILT);
  rib(out, 'dark', F, u - half - 0.12, u + half + 0.12, 8.8, 8.98, 0, 0.22, GILT);
  tri(out, 'dark', F.P(u - 0.8, 8.98, 0.2), F.P(u + 0.8, 8.98, 0.2), F.P(u, 9.4, 0.2), GILT);
  for (const m of [-0.8, 0.8]) flat(out, 'dark', F, u + m - 0.05, u + m + 0.05, 0.7, 3.5, 0.17, BRONZE);
  rib(out, 'dark', F, u - half - 0.45, u + half + 0.45, 3.5, 3.7, 0, 0.2, BRONZE);
}

/** One bay of the hotel's public rooms: a tall window with a gilt head, an octagon (or a plain window) over it. */
function hall(out, F, u, detail, octagon) {
  const half = octagon ? 1.6 : 2.2;
  flat(out, 'glass', F, u - half, u + half, 6.4, 14, 0.12, GLASS);
  flat(out, 'glass', F, u - half - 0.3, u + half + 0.3, 0.7, 3.5, 0.12, SHOP);
  const r = 1.35,
    y = 17.2,
    o = (k) => Array.from({ length: 8 }, (_, i) => { const a = Math.PI + Math.PI / 8 + ((7 - i) * Math.PI) / 4; return [u + k * Math.cos(a), y + 1.1 * k * Math.sin(a)]; });
  if (octagon) {
    fan(out, 'glass', o(r).slice().reverse().map(([a, b]) => F.P(a, b, 0.12)), GLASS);
    if (detail > 1) { const [p, q] = [o(r), o(r * 1.18)]; band(out, 'stone', F, [...p, p[0]], [...q, q[0]], 0.2, CAP); }
  } else flat(out, 'glass', F, u - half, u + half, 16.4, 19.4, 0.12, GLASS);
  if (detail < 2) return;
  const t = detail > 2 ? 0.05 : 0.07;
  for (const m of detail > 2 ? [-0.5, 0, 0.5] : [0]) flat(out, 'dark', F, u + 2 * m * half * 0.66 - t, u + 2 * m * half * 0.66 + t, 6.4, 14, 0.18, GILT);
  for (let i = 1; i < (detail > 2 ? 6 : 3); i++) { const v = 6.4 + (7.6 * i) / (detail > 2 ? 6 : 3); flat(out, 'dark', F, u - half, u + half, v - t, v + t, 0.19, GILT); }
  if (detail < 3) return;
  for (const s of [-1, 1]) rib(out, 'dark', F, u + s * (half + 0.08) - 0.1, u + s * (half + 0.08) + 0.1, 6.2, 14.1, 0, 0.24, GILT);
  rib(out, 'dark', F, u - half - 0.3, u + half + 0.3, 14, 14.25, 0, 0.3, GILT);
  const h = [[u - half * 0.8, 14.25], [u - half * 0.35, 14.75], [u, 15], [u + half * 0.35, 14.75], [u + half * 0.8, 14.25]];
  pane(out, 'dark', F, h, 0.2, GILT);
}

/** The carved band under the parapet. */
function frieze(out, F, a, b, Y, detail) {
  if (detail < 2) return flat(out, 'stone', F, a, b, Y - 1.7, Y - 0.1, 0.12, CAP);
  for (const y of [Y - 1.95, Y]) (detail > 2 ? rib : flat)(out, 'stone', F, a, b, y, y + 0.2, ...(detail > 2 ? [0, 0.16] : [0.12]), CAP);
  if (detail < 3) return flat(out, 'stone', F, a, b, Y - 1.6, Y - 0.15, 0.1, GROOVE);
  const n = Math.round((b - a) / 1.15);
  for (let i = 0; i < n; i++) ring(out, F, a + ((b - a) * (i + 0.5)) / n, Y - 0.85, 0.42, 0.1, 6, 0.17, GROOVE, 'stone');
}

function build(out, detail) {
  base(out, detail);
  hotel(out, detail);
  office(out, detail);
}
const skyline = (out) => build(out, 0);

const OVER = ['brick', 'stone', 'dark', 'glass'];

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

