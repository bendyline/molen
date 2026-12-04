/** Two occupied GAM volumes beneath a spanning canopy and a perforated steel skin. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  ground: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.89, metallic: 0 },
  steel: { graph: 'metal_painted', slot: 'wall', roughness: 0.86, metallic: 0.16 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.83, metallic: 0.07 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.58, metallic: 0.18 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.27, metallic: 0.16 },
};
const corten = [0.526, 0.283, 0.179];
const orange = [0.582, 0.291, 0.17];
const dark = [0.285, 0.267, 0.224];
const stone = [0.601, 0.592, 0.539];
const glass = [0.192, 0.333, 0.356];
const shade = [0.386, 0.437, 0.407];
const ash = [0.546, 0.438, 0.327];
const tint = (color, m) => color.map((v) => v * m);

function face(out, slot, p, color) {
  quad(out, slot, p, normalFor(...p.slice(0, 3)), color);
}

function screen(out, a, b, y0, y1, tier, seed) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const n =
    tier === 'skyline'
      ? 4
      : tier === 'district'
        ? Math.round(length / 5.65)
        : Math.round(length / 3.35);
  const rows = tier === 'skyline' ? 2 : tier === 'district' ? 4 : 6;
  const point = (t, y) => [a[0] + (b[0] - a[0]) * t, y, a[1] + (b[1] - a[1]) * t];
  const pane = (u, v, lo, hi, color) =>
    face(out, 'steel', [point(u, lo), point(v, lo), point(v, hi), point(u, hi)], color);
  for (let i = 0; i < n; i++) {
    const left = i / n,
      right = (i + 1) / n;
    for (let row = 0; row < rows; row++) {
      const bottom = y0 + ((y1 - y0) * row) / rows;
      const top = y0 + ((y1 - y0) * (row + 1)) / rows;
      const pattern = (seed + row * 5 + i * 9) % 13;
      const color = tint(pattern < 7 ? corten : orange, 0.86 + 0.032 * (pattern % 7));
      if (tier === 'skyline' || pattern < 2) {
        pane(left, right, bottom, top, color);
        continue;
      }
      const center = (left + right) / 2;
      const width = (right - left) * (pattern < 5 ? 0.33 : 0.23);
      const height = (top - bottom) * (pattern < 6 ? 0.29 : 0.2);
      const middle = (bottom + top) / 2;
      pane(left, right, bottom, middle - height, color);
      pane(left, right, middle + height, top, color);
      pane(left, center - width, middle - height, middle + height, color);
      pane(center + width, right, middle - height, middle + height, color);
    }
  }
}

function curtain(out, a, b, y0, y1, tier, seed) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const bays =
    tier === 'skyline' ? 3 : Math.max(4, Math.round(length / (tier === 'master' ? 3.1 : 6.7)));
  const point = (t, y, step = 0) => [
    a[0] + (b[0] - a[0]) * t - ((b[1] - a[1]) * step) / length,
    y,
    a[1] + (b[1] - a[1]) * t + ((b[0] - a[0]) * step) / length,
  ];
  for (let i = 0; i < bays; i++) {
    const u = i / bays,
      v = (i + 1) / bays;
    face(
      out,
      'glass',
      [point(u, y0), point(v, y0), point(v, y1), point(u, y1)],
      tint(glass, 0.91 + ((seed + i) % 9) * 0.039),
    );
    if (tier === 'skyline') continue;
    const stop = u + 0.09 / length;
    face(
      out,
      'trim',
      [point(u, y0, 0.06), point(stop, y0, 0.06), point(stop, y1, 0.06), point(u, y1, 0.06)],
      shade,
    );
  }
  if (tier === 'skyline') return;
  for (const y of [y0 + (y1 - y0) * 0.28, y0 + (y1 - y0) * 0.55, y0 + (y1 - y0) * 0.79])
    face(
      out,
      'trim',
      [
        point(0, y - 0.06, 0.05),
        point(1, y - 0.06, 0.05),
        point(1, y + 0.06, 0.05),
        point(0, y + 0.06, 0.05),
      ],
      shade,
    );
}

function wing(out, boxBounds, tier, west) {
  const [x0, z0, x1, z1] = boxBounds;
  const y0 = 0.48,
    y1 = 17.05;
  box(out, 'ground', [x0 - 0.6, 0, z0 - 0.48], [x1 + 0.6, y0, z1 + 0.55], stone);
  const p = [
    [x0, z1],
    [x1, z1],
    [x1, z0],
    [x0, z0],
  ];
  for (let side = 0; side < 4; side++) {
    curtain(out, p[side], p[(side + 1) % 4], y0, y1, tier, side + (west ? 0 : 2));
  }
  box(out, 'ground', [x0, y1 - 0.23, z0], [x1, y1, z1], stone);
  const z = z1 + 3.7;
  const a = west ? x0 - 0.9 : x0 - 1.7;
  const b = west ? x1 + 1.35 : x1 + 2.3;
  const start = west ? 5.28 : 6.37;
  screen(out, [a, z], [b, z], start, 17.13, tier, west ? 3 : 7);
  box(out, 'steel', [a, start - 0.23, z - 0.22], [b, start + 0.12, z + 0.23], corten);
  const side = west ? b : a;
  if (west) screen(out, [side, z], [side, z0 + 1.1], 6.57, 17.06, tier, 2);
  else screen(out, [side, z0 + 1.1], [side, z], 5.29, 17.06, tier, 1);
  for (const x of [a + 2.43, a + 12.9, b - 12.1, b - 1.91])
    box(out, 'ground', [x - 0.49, 0.47, z - 1.03], [x + 0.49, start, z + 0.02], dark);
  if (tier === 'skyline') return;
  const rows = west ? 7 : 10;
  for (let i = 0; i < rows; i++) {
    const x = a + 0.48 + ((b - a - 0.96) * i) / rows;
    face(
      out,
      'trim',
      [
        [x, start, z + 0.04],
        [x + 0.078, start, z + 0.04],
        [x + 0.078, 17.13, z + 0.04],
        [x, 17.13, z + 0.04],
      ],
      tint(corten, 0.78),
    );
  }
}

function plaza(out, tier) {
  box(out, 'ground', [-66, 0, -31.9], [66, 0.24, 33.1], stone);
  box(out, 'roof', [-65.5, 16.91, -31.06], [65.5, 18.22, 30.7], ash);
  box(out, 'steel', [-65.65, 16.76, 30.22], [65.66, 18.24, 30.92], corten);
  box(out, 'steel', [-65.64, 16.8, -31.1], [65.64, 18.21, -30.75], corten);
  for (const x of [-60.3, -18, 12.3, 53.2]) {
    box(out, 'trim', [x - 0.48, 0.24, 27.8], [x + 0.48, 16.94, 28.7], dark);
  }
  for (const z of [-25.48, -16.2, 12.8, 22.7]) {
    box(out, 'trim', [-15.5, 0.23, z - 0.41], [-14.7, 16.93, z + 0.41], dark);
    box(out, 'trim', [11.1, 0.23, z - 0.41], [11.9, 16.93, z + 0.41], dark);
  }
  if (tier === 'skyline') return;
  for (let i = 0; i < 18; i++) {
    const z = -28.6 + 3.24 * i;
    box(out, 'trim', [-64.7, 16.59, z], [64.9, 16.96, z + 0.17], tint(ash, 0.83 + (i % 5) * 0.048));
  }
  for (const [x, z] of [
    [-10.1, 18.2],
    [6.2, 18.2],
    [-10.1, -10.5],
    [6.2, -10.5],
  ]) {
    box(
      out,
      'ground',
      [x - 1.55, 0.24, z - 0.45],
      [x + 1.55, 0.83, z + 0.45],
      [0.73, 0.734, 0.687],
    );
  }
}
function gam(out, tier) {
  plaza(out, tier);
  wing(out, [-59.4, -25.3, -16.6, 20.9], tier, true);
  wing(out, [13.2, -24.1, 61.2, 19.7], tier, false);
}
export const buildMaster = (out) => gam(out, 'master');
export const buildDistrict = (out) => gam(out, 'district');
export const buildSkyline = (out) => gam(out, 'skyline');
