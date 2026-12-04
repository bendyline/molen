import {
  abox,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  slab: { slot: 'foundation', graph: 'stone_granite', roughness: 0.88 },
  shell: { slot: 'wall', graph: 'concrete_plain', roughness: 0.75 },
  core: { slot: 'wall', graph: 'tile_ceramic', roughness: 0.74 },
  roof: { slot: 'roof', graph: 'concrete_panel', roughness: 0.81 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.71 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.23 },
  water: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 0.33 },
};
const white = rgb('dbd9cb');
const underside = rgb('cfcabd');
const base = rgb('b4ada1');
const core = rgb('cbaa49');
const lightCore = rgb('d8b854');
const edge = rgb('686e68');
const lattice = rgb('899290');
const glass = ['47595b', '4f6263', '596b6b', '566866'].map(rgb);
const basin = rgb('829e9c');

function lens(t, channel, face, depth = 0) {
  const bow = 1 - t * t;
  const low = 21.3 - 4.55 * bow;
  const high = 21.72 + 5.92 * bow;
  return [35 * t, low + channel * (high - low), face * (13.4 + 1.6 * bow + depth)];
}
function make(out, detail) {
  const box = (slot, x0, y0, z0, x1, y1, z1, color) =>
    abox(out, slot, [x0, y0, z0], [x1, y1, z1], color);
  box('slab', -34, 0, -19.17, 34, 0.53, 19.65, base);
  box('slab', -31.6, 0.52, -17.7, 31.61, 0.68, 17.71, underside);
  quad4(
    out,
    'water',
    [-31.3, 0.69, -17.43],
    [-31.3, 0.69, 17.25],
    [31.3, 0.69, 17.25],
    [31.3, 0.69, -17.43],
    basin,
  );
  box('slab', -6.02, 0.62, 4.92, 5.92, 0.93, 19.65, base);
  box('core', -10, 0.68, -5, 10, 18.01, 5, core);
  box('core', -9.96, 15.8, -5.07, 9.96, 17.09, 5.06, lightCore);
  box('glass', -2.21, 0.75, 4.93, 2.22, 4.69, 5.12, glass[0]);
  box('trim', -0.075, 0.78, 5.09, 0.075, 4.65, 5.15, edge);
  box('shell', -11.76, 16.75, -6.2, 11.75, 18.05, 6.2, underside);
  const bends = detail === 0 ? 12 : detail === 1 ? 22 : 42;
  for (let i = 0; i < bends; i++) {
    const a = -1 + (2 * i) / bends,
      b = -1 + (2 * (i + 1)) / bends;
    const loA = lens(a, 0, 1),
      loB = lens(b, 0, 1),
      loRearA = lens(a, 0, -1),
      loRearB = lens(b, 0, -1);
    const hiA = lens(a, 1, 1),
      hiB = lens(b, 1, 1),
      hiRearA = lens(a, 1, -1),
      hiRearB = lens(b, 1, -1);
    quad4(out, 'roof', hiRearA, hiA, hiB, hiRearB, white);
    quad4(out, 'shell', loA, loRearA, loRearB, loB, underside);
    for (const face of [-1, 1]) {
      const ordered = (p, q, r, s) => (face > 0 ? [p, q, r, s] : [s, r, q, p]);
      const p = (x, h, offset = 0) => lens(x, h, face, offset);
      quad4(out, 'trim', ...ordered(p(a, 0), p(b, 0), p(b, 0.092), p(a, 0.092)), edge);
      quad4(
        out,
        'glass',
        ...ordered(p(a, 0.092), p(b, 0.092), p(b, 0.908), p(a, 0.908)),
        glass[i % 4],
      );
      quad4(out, 'shell', ...ordered(p(a, 0.908), p(b, 0.908), p(b, 1), p(a, 1)), white);
      if (detail > 0 && Math.max(Math.abs(a), Math.abs(b)) < 0.91) {
        const rows = detail === 1 ? 2 : 4;
        for (let j = 0; j < rows; j++) {
          const bottom = 0.13 + (0.74 * j) / rows,
            top = 0.13 + (0.74 * (j + 1)) / rows;
          const w = (b - a) * 0.035,
            d = 0.016;
          quad4(
            out,
            'trim',
            ...ordered(p(a, bottom, d), p(a + w, bottom, d), p(b, top, d), p(b - w, top, d)),
            lattice,
          );
          quad4(
            out,
            'trim',
            ...ordered(p(b - w, bottom, d), p(b, bottom, d), p(a + w, top, d), p(a, top, d)),
            lattice,
          );
        }
      }
    }
  }
  for (const side of [-1, 1]) {
    const lo = lens(side, 0, 1),
      high = lens(side, 1, 1),
      rearLo = lens(side, 0, -1),
      rearHigh = lens(side, 1, -1);
    quad4(
      out,
      'shell',
      ...(side > 0 ? [lo, rearLo, rearHigh, high] : [rearLo, lo, high, rearHigh]),
      white,
    );
  }
  if (detail > 0)
    for (const y of [3.4, 6.6, 9.8, 13, 15.6]) {
      box('core', -10.05, y, -5.04, 10.05, y + 0.045, 5.045, lightCore);
    }
}
export const buildSkyline = (out) => make(out, 0);
export const buildDistrict = (out) => make(out, 1);
export const buildMaster = (out) => make(out, 2);
