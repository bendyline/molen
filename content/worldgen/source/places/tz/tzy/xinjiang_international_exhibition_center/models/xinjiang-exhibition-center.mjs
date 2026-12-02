import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  lathe,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

export const surfaces = {
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.69, metallic: 0.23 },
  trim: { slot: 'trim', graph: 'metal_painted', roughness: 0.72, metallic: 0.13 },
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.88 },
  wall: { slot: 'wall', graph: 'stone_granite', roughness: 0.84 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.27, metallic: 0.22 },
};
const stone = rgb('a6a6a0');
const light = rgb('c5cbca');
const seam = rgb('a7b2b4');
const cream = rgb('babbad');
const glass = rgb('526b74');
const pane = rgb('627a82');
const roofTints = ['c8cdca', 'c0c7c6', 'cdd2ce', 'c3cac8'].map(rgb);
function solid(out, slot, center, profile, sides, color, top = true) {
  lathe(
    out,
    slot,
    center,
    profile.map(([y, rx, rz]) => [y, rx, rz]),
    sides,
    color,
    { capTop: top },
  );
}
function hall(out, cx, detail) {
  const [countU, countZ] =
    detail === 'master' ? [28, 16] : detail === 'district' ? [16, 8] : [6, 3];
  const yz = [-66, -47, -15, 18, 43, 60, 68];
  const widths = [0.78, 0.95, 1, 1, 0.98, 0.89, 0.69];
  function wing(x, z) {
    const k = Math.min(yz.length - 2, Math.max(0, yz.findIndex((v) => v > z) - 1));
    const alpha = (z - yz[k]) / (yz[k + 1] - yz[k]);
    const scale = z >= 68 ? widths.at(-1) : widths[k] + alpha * (widths[k + 1] - widths[k]);
    const arch = Math.cos((x * Math.PI) / 2);
    return [
      cx + x * 54.25 * scale,
      11.2 + arch * (17.3 + 1.85 * Math.cos((Math.PI * (z - 6)) / 156)),
      z,
    ];
  }
  const reference = (u, v) => wing(-1 + (2 * u) / countU, -66 + (134 * v) / countZ);
  for (let i = 0; i < countZ; i++) {
    for (let u = 0; u < countU; u++) {
      const a = reference(u, i),
        b = reference(u + 1, i),
        c = reference(u + 1, i + 1),
        d = reference(u, i + 1);
      tri(out, 'roof', a, d, c, roofTints[u % 4]);
      tri(out, 'roof', a, c, b, roofTints[u % 4]);
    }
  }
  for (let u = 0; u < countU; u++) {
    for (const v of [0, countZ]) {
      const [a, b] = [reference(u, v), reference(u + 1, v)];
      const points = [[a[0], 1.2, a[2]], [b[0], 1.2, b[2]], b, a];
      if (v === 0) points.reverse();
      quad4(out, v ? 'glass' : 'wall', ...points, v ? (u % 3 === 0 ? pane : glass) : cream);
      if (detail === 'master' && v === countZ)
        beam(out, 'trim', points[0], points[3], 0.18, 0.18, seam);
    }
  }
  for (let v = 0; v < countZ; v++) {
    for (const u of [0, countU]) {
      const [a, b] = [reference(u, v), reference(u, v + 1)];
      const points = [[a[0], 1.2, a[2]], [b[0], 1.2, b[2]], b, a];
      if (u === countU) points.reverse();
      quad4(out, 'wall', ...points, cream);
    }
  }
  if (detail === 'master') {
    for (let u = 0; u <= countU; u += 2)
      for (let v = 0; v < countZ; v++) {
        const offset = ([x, y, z]) => [x, y + 0.14, z];
        beam(out, 'trim', offset(reference(u, v)), offset(reference(u, v + 1)), 0.17, 0.13, light);
      }
    for (let u = 0; u < countU; u += 2) {
      const [a, b] = [reference(u, countZ), reference(u + 2, countZ)];
      const interpolate = (t) => a[0] + (b[0] - a[0]) * t;
      beam(
        out,
        'trim',
        [interpolate(0.1), 4.95, 68.08],
        [interpolate(0.9), 4.95, 68.08],
        0.18,
        0.18,
        light,
      );
    }
  }
}
function center(out, detail) {
  const n = detail === 'master' ? 48 : detail === 'district' ? 24 : 10;
  solid(
    out,
    'wall',
    [0, 0],
    [
      [0.67, 44, 76],
      [2.3, 44, 76],
      [3.12, 41.8, 75],
    ],
    n,
    cream,
  );
  solid(
    out,
    'glass',
    [0, 0],
    [
      [2.98, 41.9, 75],
      [16.2, 41.9, 75],
    ],
    n,
    glass,
    false,
  );
  solid(
    out,
    'roof',
    [0, 0],
    [
      [15.7, 42.4, 75.7],
      [17.1, 44.2, 77.0],
      [18.31, 45.4, 78.4],
      [20.8, 44.4, 78],
      [26.7, 29, 66],
      [31, 17.0, 52],
    ],
    n,
    light,
  );
  solid(
    out,
    'roof',
    [0, -5],
    [
      [30.75, 16.95, 48],
      [32.1, 14, 45],
      [34.7, 9.2, 33],
    ],
    n,
    seam,
  );
  abox(out, 'base', [-35, 0, 78], [35, 0.32, 88], stone);
  abox(out, 'base', [-32, 0.32, 76], [32, 0.56, 85.5], stone);
  abox(out, 'base', [-29, 0.54, 73], [29, 1.0, 82.5], stone);
  if (detail !== 'skyline') {
    for (let i = 0; i < 17; i++) {
      const a = ((i + 1) * Math.PI) / 18;
      const t = (r, y) => [r * 41.9 * Math.cos(a), y, r * 75.0 * Math.sin(a)];
      beam(out, 'trim', t(1.002, 3.0), t(1.002, 16.2), 0.27, 0.3, light);
    }
  }
}
function build(out, detail) {
  abox(out, 'base', [-138, 0, -66], [138, 1.2, 67], stone);
  for (const x of [-81, 81]) hall(out, x, detail);
  center(out, detail);
}
export const buildMaster = (out) => build(out, 'master');
export const buildDistrict = (out) => build(out, 'district');
export const buildSkyline = (out) => build(out, 'skyline');
