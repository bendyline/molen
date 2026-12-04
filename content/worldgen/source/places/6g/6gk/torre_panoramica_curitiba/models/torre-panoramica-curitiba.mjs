import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_granite', roughness: 0.89 },
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.85 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.78 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.74 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.23 },
};
const gray = rgb('a6a394');
const base = rgb('a8a79e');
const white = rgb('cecabd');
const darker = rgb('7e8986');
const blue = rgb('6592aa');
const roof = rgb('9ca5a0');
const glass = ['557478', '64807f', '526b73', '628089'].map(rgb);

const pt = (y, r, t) => [Math.cos(t) * r, y, Math.sin(t) * r];
function course(out, slot, n, y0, y1, r0, r1, colors, cap = false) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 2 * Math.PI,
      b = ((i + 1) / n) * 2 * Math.PI;
    quad4(
      out,
      slot,
      pt(y0, r0, a),
      pt(y1, r1, a),
      pt(y1, r1, b),
      pt(y0, r0, b),
      colors[i % colors.length],
    );
    if (cap) tri(out, slot, [0, y1, 0], pt(y1, r1, b), pt(y1, r1, a), colors[0]);
  }
}
function make(out, detail) {
  const n = detail === 0 ? 16 : detail === 1 ? 24 : 42;
  const box = (slot, x0, y0, z0, x1, y1, z1, color) =>
    abox(out, slot, [x0, y0, z0], [x1, y1, z1], color);
  box('base', -12.68, 0, -11.21, 12.85, 0.58, 13.27, base);
  box('wall', -8.32, 0.56, -6.1, 9.31, 4.23, 7.47, white);
  box('roof', -8.76, 4.12, -6.45, 9.78, 4.81, 8, roof);
  box('glass', -6.78, 0.83, 7.22, 6.91, 3.94, 7.52, glass[1]);
  box('trim', -6.95, 3.29, 7.47, 7.14, 3.47, 7.64, darker);
  course(out, 'wall', n, 0.53, 14.8, 3.44, 3.26, [gray]);
  course(out, 'wall', n, 14.8, 89.65, 3.26, 2.8, [gray, gray, white, gray]);
  if (detail > 0)
    for (const [y, r] of [
      [11.2, 3.35],
      [27.4, 3.24],
      [44.73, 3.12],
      [61.7, 3.0],
      [78.87, 2.91],
    ]) {
      course(out, 'trim', n, y, y + 0.11, r, r, [gray]);
    }
  for (const [y, radius] of [
    [72.27, 5.13],
    [81.62, 5.76],
    [88.35, 6.72],
  ]) {
    course(out, 'wall', n, y, y + 0.5, radius - 0.22, radius, [gray], true);
    course(out, 'trim', n, y + 0.5, y + 0.79, radius, radius, [darker]);
  }
  course(out, 'wall', n, 89.55, 93.76, 3.01, 10.84, [white]);
  course(out, 'wall', n, 93.71, 95, 10.75, 11.25, [white]);
  course(out, 'trim', n, 95, 95.84, 11.25, 11.25, [blue]);
  course(out, 'glass', n, 95.84, 101.03, 11.1, 10.69, glass);
  course(out, 'trim', n, 101.03, 102.79, 10.69, 10.95, [blue]);
  course(out, 'roof', n, 102.78, 103.65, 10.96, 10.23, [roof], true);
  course(out, 'wall', n, 103.43, 105.1, 3.13, 2.42, [gray], true);
  box('trim', -0.21, 104.97, -0.21, 0.21, 109.5, 0.21, roof);
  if (detail === 0) return;
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n;
    const f = (y, r) => pt(y, r, a);
    beam(out, 'trim', f(95.83, 11.115), f(101.02, 10.716), 0.095, 0.095, darker);
  }
  for (const [y, r] of [
    [72.75, 4.53],
    [82.09, 5.06],
    [88.83, 6.25],
  ]) {
    for (const j of [0, 1, 3, 5]) {
      const a = (j * Math.PI) / 3,
        p = pt(y, r, a),
        q = pt(y + 2.66, r, a);
      beam(out, 'trim', p, q, 0.17, 0.17, darker);
      const u = pt(y + 1.45, r + 0.24, a),
        v = pt(y + 2.51, r + 0.24, a);
      beam(out, 'trim', u, v, 0.96, 0.34, white);
    }
  }
}
export const buildSkyline = (out) => make(out, 0);
export const buildDistrict = (out) => make(out, 1);
export const buildMaster = (out) => make(out, 2);
