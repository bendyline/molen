import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  B,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

const concrete = rgb('c7c8c1');
const foundation = rgb('a8aeab');
const metal = rgb('aeb8b5');
const asphalt = rgb('606b6b');
const route = [
  [-618, 9.7, -61],
  [-511, 10.7, -41],
  [-435, 11.7, -22],
  [-345, 13.1, -7],
  [-223, 14.0, 0],
  [-110, 14.5, 0],
  [0, 15.3, 0],
  [110, 14.5, 0],
  [237, 13.6, 0],
  [346, 12.0, 7],
  [451, 9.9, 17],
  [541, 9.5, 36],
  [638, 8.6, 62],
  [728, 8.0, 87],
];
function along(x) {
  const i = route.findIndex((p) => p[0] >= x);
  const index = i < 0 ? route.length - 1 : Math.max(1, i);
  const a = route[index - 1],
    b = route[index],
    t = (x - a[0]) / (b[0] - a[0]);
  return [x, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}
function track(out, detail) {
  beamPath(out, 'concrete', route, 18.0, 2.42, concrete);
  if (detail) {
    beamPath(
      out,
      'deck',
      route.map(([x, y, z]) => [x, y + 1.26, z]),
      14.65,
      0.1,
      asphalt,
    );
    for (const sign of [-1, 1]) {
      beamPath(
        out,
        'trim',
        route.map(([x, y, z]) => [x, y + 1.81, z + sign * 8.73]),
        0.24,
        0.25,
        metal,
      );
    }
  }
}
function approaches(out, detail) {
  const interval = detail ? 55 : 110;
  for (let x = -608; x < 721; x += interval) {
    if (Math.abs(x) < 110) continue;
    const [, y, z] = along(x);
    B(out, 'tower', x, -5.1, z, 3.5, y + 4.33, 5.65, foundation);
    if (detail) B(out, 'concrete', x, y - 2.7, z, 3.86, 1.95, 14.0, concrete);
  }
}
function tower(out, detail) {
  const base = detail ? 4.6 : 5.5;
  for (const side of [-1, 1]) {
    B(out, 'tower', 0, -7.3, side * 10.25, 8.4, 12.9, 6.9, foundation);
    beamPath(
      out,
      'concrete',
      [
        [0, 2.2, side * 10.14],
        [0, 18.3, side * 10.14],
        [0, 34, side * 8.1],
        [0, 56.6, side * 2.06],
        [0, 66.2, side * 1.46],
      ],
      base,
      3.46,
      concrete,
    );
  }
  B(out, 'concrete', 0, 61.2, 0, 4.4, 28.0, 4.1, concrete);
  B(out, 'concrete', 0, 89.1, 0, 4.48, 0.9, 4.2, concrete);
  if (detail) beam(out, 'tower', [-3.5, 27.8, 0], [3.5, 27.8, 0], 16.77, 1.46, foundation);
  const n = detail === 2 ? 12 : detail === 1 ? 8 : 5;
  for (const direction of [-1, 1]) {
    for (const side of [-1, 1]) {
      for (let i = 0; i < n; i++) {
        const f = i / (n - 1);
        const x = direction * (22 + f * 88);
        const [dx, dy, dz] = along(x);
        const high = 52 + f * 33;
        const at = [direction * 1.5, high, side * (high < 64 ? 2.7 : 1.95)];
        const w = detail === 2 ? 0.235 : detail === 1 ? 0.3 : 0.63;
        beam(out, 'stays', at, [dx, dy + 1.2, dz + side * 7.51], w, w, metal);
      }
    }
  }
}
function build(out, detail) {
  track(out, detail);
  approaches(out, detail);
  tower(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
