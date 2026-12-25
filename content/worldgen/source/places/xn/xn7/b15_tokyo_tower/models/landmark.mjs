import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  lathe,
  outwardRing,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  tokyoTower as model,
  surfaces,
} from '../../../../../structure-catalog/asian-landmark-geometry.mjs';
import { bays } from '../../../../../structure-catalog/pacific-landmark-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };

/** Footings on the four mapped feet. The legs end 3 m above the plaza, and the ground falls away under the east leg. */
const footingColor = rgb('a7a69e');
const footings = site.placementOutlines
  .filter((ring) => ring.length === 12)
  .map((ring) => ring.filter((_, i) => i % 3 === 0));

function tower(sink, detail) {
  model(sink, site, detail);
  const out = withFootprintCaps(sink);
  for (const ring of footings) extrude(out, 'foundation', ring, -2.6, 5.2, footingColor);
}

/*
 * Street and district. The shared recipe gives a far level fewer rows of lattice, so more of the pale
 * FootTown roof showed between them and the tower lost its red. Here both levels keep all 30 rows of
 * the close model and save on the bars instead: open tubes, no half-height bars, and in the district
 * one wider cross over every two rows.
 */
const red = rgb('b44d39'),
  ivory = rgb('dddcd8'),
  white = rgb('e6e3d7'),
  dark = rgb('4f6873'),
  blueBright = rgb('8ca5ab');
const ROWS = 30;
/** Height of a ring of the frame, and its size as a share of the square between the feet. */
const profile = [
  [18.5, 0.738],
  [35, 0.607],
  [51, 0.521],
  [73, 0.405],
  [97, 0.302],
  [124, 0.232],
  [150, 0.185],
  [178, 0.145],
  [208, 0.103],
  [240, 0.077],
  [252, 0.053],
  [275, 0.033],
];
const paint = (y) =>
  y < 143 ? red : y < 174 ? ivory : y < 205 ? red : y < 235 ? ivory : y < 266 ? red : ivory;
const middle = (ring) => [0, 1].map((k) => ring.reduce((sum, p) => sum + p[k], 0) / ring.length);
const blend = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const grown = (ring, t) => ring.map((p) => blend(middle(ring), p, t));
const shareAt = (y) => {
  const k = Math.max(
    1,
    profile.findIndex(([h]) => h >= y),
  );
  const [a, b] = profile[k - 1],
    [c, d] = profile[k];
  return b + ((d - b) * (y - a)) / (c - a);
};
const unit = (v) => v.map((n) => n / Math.hypot(...v));
const cross = (a, b) => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
];

/** A square bar without ends: they lie inside the bars it meets. */
function tube(out, a, b, width, color) {
  const axis = unit(b.map((v, i) => v - a[i]));
  const side = unit(cross(axis, Math.abs(axis[1]) < 0.95 ? [0, 1, 0] : [1, 0, 0]));
  const other = cross(axis, side);
  const ring = (p) =>
    [
      [-1, -1],
      [1, -1],
      [1, 1],
      [-1, 1],
    ].map(([u, v]) => p.map((n, i) => n + ((side[i] * u + other[i] * v) * width) / 2));
  loft(out, 'trim', [ring(a), ring(b)], color, { cap: false });
}

/** One deck: floor band, glass with a pale strip over it, roof band. */
function deck(out, plan, y) {
  extrude(out, 'trim', grown(plan, 1.032), y - 4.8, y - 2.8, white, { bottom: true });
  const ring = outwardRing(plan),
    low = y - 2.8,
    strip = y + 2.06,
    high = y + 3.13;
  for (let k = 0; k < ring.length; k++) {
    const a = ring[k],
      b = ring[(k + 1) % ring.length];
    const wall = (slot, y0, y1, color) =>
      quad4(out, slot, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], color);
    wall('glass', low, strip, k % 7 === 0 ? blueBright : dark);
    wall('trim', strip, high, ivory);
  }
  extrude(out, 'trim', grown(plan, 1.038), high, y + 4.28, ivory, { bottom: true });
}

function farTower(sink, { windows, braceRows, leg, rung, brace, sides }) {
  const out = withFootprintCaps(sink),
    centre = middle(site.feet);
  bays(out, site.outline, -2.6, 19.45, windows, {
    wall: 'concrete',
    ink: ivory,
    width: 5,
    height: 6,
  });
  const at = (row, k) => {
    const y = 18.5 + ((275 - 18.5) * row) / ROWS,
      [x, z] = blend(centre, site.feet[k % 4], shareAt(y));
    return [x, y, z];
  };
  const height = (row) => 18.5 + ((275 - 18.5) * row) / ROWS;
  for (let k = 0; k < 4; k++) {
    for (let row = 1; row <= ROWS; row++) {
      const color = paint(height(row));
      tube(out, at(row - 1, k), at(row, k), leg, color);
      tube(out, at(row - 1, k), at(row - 1, k + 1), rung, color);
    }
    for (let row = braceRows; row <= ROWS; row += braceRows) {
      // A cross never runs over the border between red and ivory.
      const step = paint(height(row)) === paint(height(row - braceRows + 1)) ? braceRows : 1;
      for (let top = row - braceRows + step; top <= row; top += step) {
        const color = paint(height(top));
        tube(out, at(top - step, k), at(top, k + 1), brace, color);
        tube(out, at(top - step, k + 1), at(top, k), brace, color);
      }
    }
    const [x0, z0] = blend(centre, site.feet[k], 1.02),
      [x1, z1] = blend(centre, site.feet[k], 0.75);
    tube(out, [x0, 4, z0], [x1, 20, z1], 2.3, red);
  }
  deck(out, site.mainDeck, 148);
  deck(out, site.topDeck, 249);
  const mast = (layers, color) =>
    lathe(
      out,
      'trim',
      centre,
      layers.map(([y, r]) => [y, r, r]),
      sides,
      color,
    );
  mast(
    [
      [273, 2.85],
      [292, 2.04],
      [300, 1.33],
      [311, 1.02],
    ],
    ivory,
  );
  mast(
    [
      [311, 1.09],
      [332.98, 0.24],
    ],
    red,
  );
  for (const ring of footings) extrude(out, 'foundation', ring, -2.6, 5.2, footingColor);
}

export const buildSkyline = (out) => tower(out, 0);
export const buildDistrict = (out) =>
  farTower(out, { windows: 1, braceRows: 2, leg: 1.15, rung: 0.85, brace: 1.1, sides: 6 });
export const buildStreet = (out) =>
  farTower(out, { windows: 3, braceRows: 1, leg: 1.05, rung: 0.75, brace: 0.56, sides: 10 });
export const buildCloseup = (out) => tower(out, 3);
export const buildMaster = buildCloseup;
