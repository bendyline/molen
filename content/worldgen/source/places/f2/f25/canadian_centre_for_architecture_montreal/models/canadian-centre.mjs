/** Canadian Centre for Architecture's low stone E-plan and retained Shaughnessy House. */
import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  limestone: { graph: 'stone_limestone', slot: 'wall', roughness: 0.84, metallic: 0 },
  historic: { graph: 'stone_ashlar', slot: 'wall', roughness: 0.86, metallic: 0 },
  plinth: { graph: 'stone_granite', slot: 'foundation', roughness: 0.9, metallic: 0 },
  trim: { graph: 'stone_limestone', slot: 'trim', roughness: 0.8, metallic: 0 },
  metal: { graph: 'metal_standing_seam', slot: 'roof', roughness: 0.72, metallic: 0.12 },
  slate: { graph: 'slate', slot: 'roof', roughness: 0.84, metallic: 0.02 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'glazed gallery and historic windows',
    slot: 'window',
    roughness: 0.35,
    metallic: 0.035,
  },
};
const pale = [0.73, 0.71, 0.635];
const stone = [0.55, 0.54, 0.48];
const old = [0.58, 0.53, 0.46];
const plinth = [0.39, 0.4, 0.39];
const metal = [0.36, 0.431, 0.41];
const slate = [0.26, 0.29, 0.3];
const glass = [0.22, 0.3, 0.31];
const ref = 'palette:#ffffff';

function block(out, slot, x0, y0, z0, x1, y1, z1, tint) {
  box(out, slot, [x0, y0, z0], [x1, y1, z1], tint);
}
function pane(out, a, b, low, high, tint = glass) {
  const p = [
    [b[0], low, b[1]],
    [a[0], low, a[1]],
    [a[0], high, a[1]],
    [b[0], high, b[1]],
  ];
  quad(out, 'glass', p, normalFor(p[0], p[1], p[2]), tint);
}
function gallery(out, level, [x0, z0, x1, z1], h, westWindows = true) {
  block(out, 'plinth', x0, 0, z0, x1, 1, z1, plinth);
  block(out, 'limestone', x0, 1, z0, x1, h, z1, pale);
  block(out, 'trim', x0 - 0.2, h - 0.64, z0 - 0.19, x1 + 0.2, h + 0.1, z1 + 0.19, stone);
  block(out, 'metal', x0 + 0.2, h + 0.05, z0 + 0.2, x1 - 0.2, h + 0.22, z1 - 0.2, metal);
  const ring = [
    [x0 - 0.035, z0 - 0.035],
    [x1 + 0.035, z0 - 0.035],
    [x1 + 0.035, z1 + 0.035],
    [x0 - 0.035, z1 + 0.035],
  ];
  for (let s = 0; s < ring.length; s++) {
    if (s === 3 && !westWindows) continue;
    const [a, b] = [ring[s], ring[(s + 1) % ring.length]];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const spacing = level === 'master' ? 4 : level === 'district' ? 5.5 : 9;
    const count = Math.max(2, Math.round(length / spacing));
    const at = (t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    for (let i = 1; i < count; i++) {
      pane(out, at((i - 0.24) / count), at((i + 0.24) / count), 2.5, h * 0.61);
      if (level !== 'skyline')
        pane(out, at((i - 0.24) / count), at((i + 0.24) / count), h * 0.7, h - 0.9);
    }
  }
}
const ring = (x, z, y, hx, hz) => [
  [x - hx, y, z - hz],
  [x + hx, y, z - hz],
  [x + hx, y, z + hz],
  [x - hx, y, z + hz],
];
function slopingRoof(out, fill, x, z, y, hx, hz, height, flat) {
  loft(
    out,
    fill,
    [
      ring(x, z, y, hx, hz),
      ring(x, z, y + height * 0.65, hx * 0.79, hz * 0.8),
      ring(x, z, y + height, hx * flat, hz * flat),
    ],
    fill === 'slate' ? slate : metal,
  );
}
function sash(out, x, z, y, width, height, steps) {
  const a = [x - width / 2, y, z],
    b = [x + width / 2, y, z];
  const c = [x + width / 2, y + height - width / 2, z],
    d = [x - width / 2, y + height - width / 2, z];
  quad(out, 'glass', [a, b, c, d], [0, 0, 1], glass);
  const center = [x, c[1], z];
  for (let i = 0; i < steps; i++) {
    const t0 = (Math.PI * i) / steps,
      t1 = (Math.PI * (i + 1)) / steps;
    const rim = (t) => [x + (width * Math.cos(t)) / 2, c[1] + (width * Math.sin(t)) / 2, z];
    out.addTriangle(
      'glass',
      ref,
      [center, rim(t0), rim(t1)],
      [0, 0, 1],
      [
        [0.5, 0.5],
        [1, 0],
        [0, 0],
      ],
      glass,
    );
  }
  block(
    out,
    'trim',
    x - width * 0.63,
    y - 0.16,
    z - 0.09,
    x + width * 0.63,
    y + 0.01,
    z + 0.18,
    pale,
  );
}
function house(out, level) {
  block(out, 'historic', -18, 0.5, 14, 18, 10.55, 35, old);
  block(out, 'plinth', -18.25, 0, 13.8, 18.25, 0.95, 35.3, plinth);
  block(out, 'trim', -18.23, 10.1, 13.7, 18.23, 10.77, 35.25, stone);
  slopingRoof(out, 'slate', 0, 24.55, 10.6, 18.1, 10.7, 4.6, 0.56);
  const arches = level === 'master' ? 7 : level === 'district' ? 5 : 3;
  for (const x of [-10, 10]) {
    block(out, 'historic', x - 5.2, 0.45, 29, x + 5.2, 11.3, 37.8, old);
    block(out, 'trim', x - 5.4, 10.75, 28.8, x + 5.4, 11.48, 38, pale);
    slopingRoof(out, 'slate', x, 33.45, 11.45, 5.4, 4.55, 4.4, 0.45);
    for (const bay of [-2.8, 0, 2.8]) {
      sash(out, x + bay, 37.845, 4.75, 1.28, 3.25, arches);
      sash(out, x + bay, 37.845, 8.6, 1.18, 1.82, arches);
    }
    sash(out, x, 37.81, 1.4, 1.8, 3.2, arches);
    block(out, 'trim', x - 2, 0.25, 36.2, x + 2, 0.63, 40, pale);
    block(out, 'trim', x - 1.7, 0.63, 36.3, x + 1.7, 0.85, 39.3, stone);
    // Dormers stand out of the lower roof slope, which is at z 37.77 at their foot and 37.41 at their top.
    if (level !== 'skyline')
      for (const u of [-2.2, 2.2]) {
        block(out, 'historic', x + u - 0.46, 12.16, 37.2, x + u + 0.46, 13.31, 37.87, old);
        sash(out, x + u, 37.91, 12.29, 0.52, 0.77, 4);
      }
  }
  sash(out, 0, 35.056, 3.08, 1.67, 4.64, arches);
  sash(out, 0, 35.056, 8.58, 1.23, 1.91, arches);
  block(out, 'historic', -14, 11.3, 17.4, -12.6, 16.55, 19.22, old);
  block(out, 'historic', 13, 11.3, 17.4, 14.4, 16.55, 19.22, old);
}
function build(out, level) {
  gallery(out, level, [-37, -19, 38, 15], 12);
  gallery(out, level, [-39, -38, -19, -18], 10.4, false);
  gallery(out, level, [19, -38, 40, -18], 10.4);
  gallery(out, level, [-10, -33, 10, -18], 11.1);
  gallery(out, level, [-39, 11, -19, 27], 9.8);
  gallery(out, level, [20, 11, 40, 27], 9.8);
  block(out, 'glass', -5.8, 1.6, -33.12, 5.8, 6.81, -33.02, glass);
  block(out, 'trim', -8.3, 6.83, -35, 8.3, 7.2, -32.8, pale);
  block(out, 'plinth', -10, 0, -39, 10, 0.48, -33, plinth);
  for (const x of level === 'skyline' ? [-5.9, 0, 5.9] : [-5.9, -3.8, -1.94, 0, 1.94, 3.8, 5.9])
    block(out, 'trim', x - 0.055, 1.48, -33.22, x + 0.055, 6.8, -33.08, stone);
  block(out, 'metal', -11.5, 12, -8.8, 11.5, 12.85, -1.3, metal);
  house(out, level);
}
export const buildMaster = outward((out) => build(out, 'master'));
export const buildDistrict = outward((out) => build(out, 'district'));
export const buildSkyline = outward((out) => build(out, 'skyline'));
