/**
 * Portman's hotel slab: two long window walls that lie straight along the crown and swell out in
 * plan toward the base, between blank precast end walls, over a precast podium. +X east, +Z south.
 */
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { abox, quad4, rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_panel', roughness: 0.88, metallic: 0 },
  stone: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.94, metallic: 0 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.75, metallic: 0.14 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.36, metallic: 0.1 },
};

const cream = rgb('dcd6c6');
const shade = rgb('cbc5b5');
const white = rgb('e4dfd1');
const joint = rgb('b3ad9d');
const clad = rgb('8f8d88');
const cladDark = rgb('6f6a66');
const roofing = rgb('a9a69b');
const dark = rgb('34383a');
const panes = ['4a4b4c', '535353', '434648', '585551'].map(rgb);
const terrace = rgb('4e6166');
const red = rgb('9c2434');

/** Half length and half thickness of the slab at the crown, and the swell at the podium roof. */
const L = 42;
const D = 15.8;
const swell = 20;
const top = 168.9;
const crown = 164;
const pitch = 3.05;
const fins = crown - 32 * pitch; // below this the piers stand free of the glass
const foot = 14;
const below = -3;

/** How far the middle of a long wall stands out at height y. */
const sagitta = (y) => swell * Math.max(0, (152 - y) / (152 - 17)) ** 1.7;
/** The long wall is a circular arc in plan with that sagitta. */
function out0(x, y) {
  const s = sagitta(y);
  if (s < 0.02) return D;
  const r = (L * L + s * s) / (2 * s);
  return D + Math.sqrt(r * r - x * x) - (r - s);
}
/** Depth of the glass behind the pier fronts: slight above, deep where the piers stand free. */
function recess(x, y) {
  if (y >= fins - 0.01) return 0.35;
  const middle = 1 - (x / L) ** 2;
  return 0.45 + 3.3 * middle * (0.3 + (0.7 * (y - foot)) / (fins - foot));
}
const at = (side, x, y, inset = 0) => [x, y, side * (out0(x, y) - inset)];
const face = (out, slot, side, a, b, c, d, color) =>
  side > 0 ? quad4(out, slot, a, b, c, d, color) : quad4(out, slot, b, a, d, c, color);

function windowWall(out, side, { columns, rows, steps, every, piers, soffits }) {
  const X = (i, n) => -L + (2 * L * i) / n;
  const cut = Math.round((rows * (crown - fins)) / (crown - foot));
  const height = (j) =>
    j <= cut
      ? crown - ((crown - fins) * j) / cut
      : fins - ((fins - foot) * (j - cut)) / (rows - cut);
  // Glass: one pane field per bay and row.
  for (let j = 0; j < rows; j++) {
    const y1 = height(j) - (j === cut ? 0.001 : 0);
    const y0 = height(j + 1) + (j + 1 === cut ? 0.001 : 0);
    const low = j >= cut;
    const inset = (x, y) => (low ? recess(x, Math.min(y, fins - 0.02)) : 0.35);
    for (let i = 0; i < columns; i++) {
      const [a, b] = [X(i, columns), X(i + 1, columns)];
      const color = panes[(i * 3 + j * 5 + ((i * j) % 3)) % panes.length];
      const P = (x, y) => at(side, x, y, inset(x, y));
      face(out, 'glass', side, P(a, y0), P(b, y0), P(b, y1), P(a, y1), color);
    }
  }
  // Floor edges between the panes.
  for (let y = crown - every * pitch; y > foot + 1; y -= every * pitch) {
    const low = y < fins - 0.1;
    // The fourth floor below the free piers is the open balcony storey with its taller edge.
    const half = low && Math.abs(y - (fins - 4 * pitch)) < 0.1 ? 0.75 : every > 1 ? 0.32 : 0.21;
    for (let i = 0; i < columns; i++) {
      const [a, b] = [X(i, columns), X(i + 1, columns)];
      const P = (x, q) => at(side, x, q, (low ? recess(x, q) : 0.35) - 0.16);
      face(
        out,
        'concrete',
        side,
        P(a, y - half),
        P(b, y - half),
        P(b, y + half),
        P(a, y + half),
        shade,
      );
    }
  }
  // Piers, a strip that follows the swell with its two flanks.
  for (let i = 0; i <= piers; i++) {
    const c = X(i, piers);
    const w = i === 0 || i === piers ? 0.5 : (0.27 * 20) / piers;
    const [a, b] = [Math.max(-L, c - w), Math.min(L, c + w)];
    for (let k = 0; k < steps; k++) {
      const node = (q) => (q <= 0 ? crown : q < 1 ? crown - (crown - fins) * q : fins);
      const split = Math.ceil(steps * 0.6);
      const y1 = k < split ? node(k / split) : fins - ((fins - foot) * (k - split)) / (steps - split);
      const y0 =
        k + 1 <= split
          ? node((k + 1) / split)
          : fins - ((fins - foot) * (k + 1 - split)) / (steps - split);
      const depth = (x, y) => (k < split ? 0.4 : recess(x, Math.min(y, fins - 0.02)) + 0.05);
      const F = (x, y) => at(side, x, y);
      face(out, 'concrete', side, F(a, y0), F(b, y0), F(b, y1), F(a, y1), cream);
      if (steps < 6) continue;
      const B = (x, y) => at(side, x, y, depth(x, y));
      face(out, 'concrete', side, B(a, y0), F(a, y0), F(a, y1), B(a, y1), shade);
      face(out, 'concrete', side, F(b, y0), B(b, y0), B(b, y1), F(b, y1), shade);
    }
  }
  // The soffit where the glass steps back between the piers.
  if (soffits)
    for (let i = 0; i < columns; i++) {
      const [a, b] = [X(i, columns), X(i + 1, columns)];
      const F = (x) => at(side, x, fins, 0.35);
      const B = (x) => at(side, x, fins, recess(x, fins - 0.02));
      face(out, 'concrete', side, B(a), B(b), F(b), F(a), shade);
    }
  // Blank parapet over the top floor.
  face(
    out,
    'concrete',
    side,
    [-L, crown, side * D],
    [L, crown, side * D],
    [L, top, side * D],
    [-L, top, side * D],
    white,
  );
}

/** A blank end: two precast walls, a projecting strip between them and a slot on either side. */
function endWall(out, end, slots) {
  const x = (d) => end * (L - d);
  const strip = (z0, z1, depth, color, y1 = top) => {
    const a = [x(depth), foot, end * z1];
    const b = [x(depth), foot, end * z0];
    quad4(out, 'concrete', a, b, [b[0], y1, b[2]], [a[0], y1, a[2]], color);
  };
  if (!slots) return strip(-D, D, 0, white);
  strip(-D, -4.6, 0, white);
  strip(4.6, D, 0, white);
  strip(-2.3, 2.3, -0.9, cream);
  strip(-4.6, -2.3, 2.6, joint);
  strip(2.3, 4.6, 2.6, joint);
  const cheek = (z, d0, d1) => {
    const p = [
      [x(d0), foot, end * z],
      [x(d1), foot, end * z],
      [x(d1), top, end * z],
      [x(d0), top, end * z],
    ];
    quad4(out, 'concrete', ...p, shade);
  };
  cheek(-4.6, 0, 2.6);
  cheek(4.6, 2.6, 0);
  cheek(-2.3, 2.6, -0.9);
  cheek(2.3, -0.9, 2.6);
}

function tower(out, o) {
  for (const side of [1, -1]) windowWall(out, side, o);
  for (const end of [1, -1]) endWall(out, end, o.slots);
  // Roof with its plant, a little below the parapet.
  abox(out, 'trim', [-L + 2.7, top - 1.4, -D + 0.05], [L - 2.7, top - 1, D - 0.05], roofing);
  if (!o.slots) return;
  for (const end of [1, -1]) {
    const [a, b] = [end * (L + 0.9), end * (L - 2.7)];
    abox(out, 'trim', [Math.min(a, b), top - 1.2, -2.3], [Math.max(a, b), top - 0.1, 2.3], roofing);
    for (const z of [-1, 1]) {
      const [p, q] = [end * L, end * (L - 2.7)];
      const [r, s] = [z * 4.6, z * (D - 0.05)];
      abox(
        out,
        'trim',
        [Math.min(p, q) + 0.02, top - 1.4, Math.min(r, s)],
        [Math.max(p, q) - 0.02, top - 1, Math.max(r, s)],
        roofing,
      );
    }
  }
  abox(out, 'concrete', [-16, top - 1.05, -7], [16, top - 0.05, 7], cream);
}

/** The red hotel name on both long parapets: a script word and a smaller one, as plain strokes. */
function signs(out) {
  for (const side of [1, -1]) {
    const z0 = side * (D + 0.02);
    const z1 = side * (D + 0.35);
    const letters = (start, w, gap, n, y0, y1) => {
      for (let i = 0; i < n; i++) {
        const u = start + i * (w + gap);
        const [a, b] = side > 0 ? [u, u + w] : [-u - w, -u];
        const h = i % 3 === 1 ? 0.35 : 0;
        abox(
          out,
          'trim',
          [a, y0, Math.min(z0, z1)],
          [b, y1 - h, Math.max(z0, z1)],
          red,
        );
      }
    };
    letters(-13.5, 1.2, 0.5, 8, 164.9, 168);
    letters(1.6, 0.95, 0.75, 7, 165.7, 167.5);
  }
}

/** Ribbed podium toward Courtland Street, the later ballroom floors on the north side, the west lobby wing. */
function podium(out, { bands, posts, far }) {
  const [W, E, N, S] = [-38, 50.5, -60, 60.6];
  abox(out, 'concrete', [W, below, N], [E, 16.6, S], cream);
  abox(out, 'concrete', [-99.5, below, -25.4], [W + 0.4, 21.4, 23.5], cream);
  // Peachtree Center Avenue: glass lobby front under a white slab.
  abox(out, 'glass', [-99.9, 8, -20], [-99.2, 13.4, 18], dark);
  if (!far) abox(out, 'concrete', [-104.5, 13.4, -21.5], [-99, 14.9, 19.5], white);
  // Ballroom block.
  abox(out, 'trim', [W + 1, 16.4, N - 0.4], [E + 0.6, 27, -17.5], clad);
  if (!far) abox(out, 'trim', [W, 27, N - 3.2], [E + 0.8, 28.1, -17], cladDark);
  // Glass prefunction room below the blank east wall.
  abox(out, 'trim', [36, 6.4, -17.6], [E + 2.2, 21.4, 21.5], clad);
  abox(out, 'glass', [E, 8, -15.5], [E + 2.35, 19.6, 20], terrace);
  // Drive-in entrance on Courtland Street.
  abox(out, 'glass', [E - 0.5, below, -30], [E + 0.12, 5.2, 14], dark);
  if (far) return;
  abox(out, 'concrete', [E - 0.3, 5.2, -34], [E + 3.2, 6.6, 17], white);
  for (let i = 0; i < posts; i++) {
    const z = -28 + (i * 40) / Math.max(1, posts - 1);
    abox(out, 'concrete', [E + 1.2, below, z - 0.55], [E + 2.3, 5.25, z + 0.55], cream);
  }
  // Louvre bands on the ballroom's street end and its tall north windows.
  for (const y of [19.2, 24])
    for (let i = 0; i < bands; i++) {
      const w = 40 / bands;
      const z = N + 1.5 + i * w;
      abox(out, 'glass', [E + 0.5, y, z + 0.4], [E + 0.72, y + 1.5, z + w - 0.7], dark);
    }
  for (let i = 0; i < bands * 2; i++) {
    const w = (E - W - 3) / (bands * 2);
    const x = W + 2.5 + i * w;
    abox(out, 'glass', [x + 0.7, 17.4, N - 0.62], [x + w - 0.7, 26.2, N - 0.35], terrace);
  }
  // Joints in the ribbed precast.
  for (const [lo, hi] of [
    [
      [W - 0.1, 8.6, S],
      [E + 0.1, 8.9, S + 0.1],
    ],
    [
      [E, 8.6, 23],
      [E + 0.1, 8.9, S + 0.1],
    ],
    [
      [W - 0.1, 8.6, N - 0.1],
      [E + 0.1, 8.9, N],
    ],
  ])
    abox(out, 'concrete', lo, hi, joint);
  // Roof terrace: a set-back glazed strip under an open concrete trellis.
  abox(out, 'glass', [W + 3, 16.5, 38], [E - 5, 19.6, S - 5], dark);
  abox(out, 'concrete', [W + 2, 19.6, 37], [E - 4, 20.2, S - 4], cream);
  abox(out, 'concrete', [W - 0.5, 19.7, S - 0.6], [E + 0.6, 21, S + 0.5], white);
  abox(out, 'concrete', [E - 0.5, 19.7, 26], [E + 0.6, 21, S - 0.6], white);
  const rafters = bands * 3;
  for (let i = 0; i <= rafters; i++) {
    const x = W + ((E - W - 1) * i) / rafters;
    abox(out, 'concrete', [x, 19.8, S - 4.1], [x + 0.45, 20.7, S - 0.55], cream);
  }
  for (let i = 0; i < bands; i++) {
    const z = 27 + (i * (S - 33)) / bands;
    abox(out, 'concrete', [E - 4.1, 19.8, z], [E - 0.45, 20.7, z + 0.45], cream);
  }
  abox(out, 'concrete', [E - 4.6, 16.5, 26], [E - 4, 20.6, S - 4.5], cream);
}

function build(out, o) {
  podium(out, o);
  tower(out, o);
  if (o.slots) signs(out);
}

const levels = {
  skyline: {
    columns: 8, rows: 6, steps: 5, every: 7, piers: 8, soffits: false, slots: false, far: true,
  },
  district: {
    columns: 10, rows: 10, steps: 6, every: 3, piers: 20, soffits: true, slots: true,
    bands: 4, posts: 4,
  },
  street: {
    columns: 20, rows: 48, steps: 10, every: 1, piers: 20, soffits: true, slots: true,
    bands: 5, posts: 6,
  },
};

const wrap = (o) => layered(outward((out) => build(out, o)), { over: ['concrete', 'trim', 'glass'] });
export const buildSkyline = wrap(levels.skyline);
export const buildDistrict = wrap(levels.district);
export const buildStreet = wrap(levels.street);
export const buildCloseup = wrap(levels.street);
