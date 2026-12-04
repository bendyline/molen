/** White wave bands and inset rooflights of Fliport's 2019 Wutong waterfront venue. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.82 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.72 },
  band: { slot: 'trim', graph: 'metal_painted', roughness: 0.62 },
  glass: {
    slot: 'window',
    localRef: 'palette:#6e8b91',
    name: 'Dark recessed rooflights and entries',
    roughness: 0.44,
  },
};
const white = rgb('deded3'),
  ivory = rgb('e6e4d8'),
  warm = rgb('c8c7bc');
const dark = rgb('566c70'),
  darkRoof = rgb('455f65'),
  glass = rgb('728888');
const base = rgb('aca99c'),
  seam = rgb('b6bdb7');

function rounded(theta, rx, rz, h) {
  const c = Math.cos(theta),
    s = Math.sin(theta);
  return [
    Math.sign(c) * Math.pow(Math.abs(c), 0.65) * rx,
    h,
    Math.sign(s) * Math.pow(Math.abs(s), 0.56) * rz,
  ];
}
function panel(out, slot, points, tint) {
  quad(out, slot, points, normalFor(...points), tint);
}
function shift(a, weight = 1) {
  return (
    weight * (0.52 * Math.sin(2 * a - 0.43) + 0.87 * Math.cos(a + 0.57) + 0.37 * Math.sin(5 * a))
  );
}
function facade(out, detail) {
  const n = [26, 52, 78, 116][detail];
  const floors = [
    [112.5, 70.1, -0.37],
    [112.5, 70.1, 0.9],
    [107, 68.5, 3.44],
    [109.4, 70.6, 4.0],
    [109.8, 70.65, 5.35],
    [107.07, 68.6, 5.77],
    [108.15, 69.15, 8.71],
    [109.54, 70.7, 9.46],
    [108.83, 70.16, 10.37],
    [107.22, 68.91, 10.78],
    [106.42, 67.52, 13.24],
    [108.8, 68.04, 13.93],
    [109.02, 67.32, 14.88],
    [104.4, 65.5, 15.61],
    [103, 64, 17.6],
  ];
  const use = detail
    ? floors
    : [floors[0], floors[2], floors[4], floors[6], floors[8], floors[10], floors[12], floors[14]];
  for (let i = 0; i < n; i++) {
    const a = (i * Math.PI * 2) / n,
      b = ((i + 1) * Math.PI * 2) / n,
      mid = (a + b) / 2;
    const entrance = Math.sin(mid) > 0.76 && Math.abs(Math.cos(mid)) < 0.51;
    const plan = (theta, [x, z, y], j) => {
      const recessed = entrance && y > 1 && y < 9.6;
      const wave = shift(theta, Math.min(y / 11, 1));
      return rounded(
        theta,
        x - (recessed ? 1.72 : 0),
        z - (recessed ? 3.4 : 0),
        y + wave + (j === 0 ? 0 : 0.025),
      );
    };
    for (let k = 1; k < use.length; k++) {
      const p = [
        plan(a, use[k - 1], k - 1),
        plan(a, use[k], k),
        plan(b, use[k], k),
        plan(b, use[k - 1], k - 1),
      ];
      const h = (use[k - 1][2] + use[k][2]) * 0.5;
      const shadow = (h > 1.5 && h < 3.8) || (h > 5.7 && h < 8.55) || (h > 11.09 && h < 13.35);
      const glazing = (entrance && h > 1.05 && h < 8.92) || (shadow && i % 3 !== 0);
      const color = glazing ? (i % 4 === 0 ? dark : glass) : h < 1 ? base : k % 2 ? white : ivory;
      panel(out, glazing ? 'glass' : h < 0.91 ? 'wall' : 'band', p, color);
    }
    if (detail && entrance) {
      const lo = plan(a, use[2], 2),
        hi = plan(a, use[6], 6);
      beam(
        out,
        'band',
        [lo[0], lo[1], lo[2] + 0.14],
        [hi[0], hi[1], hi[2] + 0.14],
        0.24,
        0.35,
        seam,
      );
    }
  }
  const tier = [2, 4, 5, 7][detail];
  for (let i = 0; i < tier; i++) {
    const z = 69.58 + 0.67 * i,
      y = 1.0 - (i * 0.9) / tier;
    box(out, 'wall', [-44, -0.32, z], [44, y, z + 1.0], base);
  }
}
function roof(out, detail) {
  const n = [26, 52, 78, 116][detail];
  const smooth = [
    [103, 64, 17.62, 1],
    [94, 57, 20, 0.95],
    [73, 46, 22.3, 0.64],
    [54, 32, 23.25, 0.36],
    [31, 21, 23.68, 0.12],
    [15, 11, 23.9, 0],
  ];
  const use = detail ? smooth : [smooth[0], smooth[1], smooth[3], smooth[5]];
  function point(a, j) {
    const [x, z, y, w] = use[j];
    return rounded(a, x, z, y + shift(a, w));
  }
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n,
      b = ((i + 1) * 2 * Math.PI) / n,
      m = (a + b) / 2;
    for (let j = 1; j < use.length; j++) {
      const inner = (use[j][0] + use[j - 1][0]) / 2;
      const glassSlice =
        inner > 46 &&
        inner < 89 &&
        ((m > 0.28 && m < 0.82) || (m > 2.9 && m < 3.56) || (m > 4.82 && m < 5.38));
      const p = [point(a, j - 1), point(a, j), point(b, j), point(b, j - 1)];
      panel(
        out,
        glassSlice ? 'glass' : 'roof',
        p,
        glassSlice ? (i % 3 === 0 ? glass : darkRoof) : i % 7 === 0 ? warm : ivory,
      );
      if (glassSlice && detail > 1 && i % 2 === 0) {
        const u = point(a, j - 1),
          v = point(a, j);
        beam(out, 'band', [u[0], u[1] + 0.055, u[2]], [v[0], v[1] + 0.055, v[2]], 0.13, 0.12, seam);
      }
    }
  }
  const cap = Array.from({ length: n }, (_, i) => point((i * 2 * Math.PI) / n, use.length - 1));
  out.addConvexPolygon('roof', 'palette:#ffffff', cap, [0, 1, 0], (p) => [p[0], p[2]], white);
}
function venue(out, detail) {
  const n = [18, 30, 44, 60][detail];
  const footing = Array.from({ length: n }, (_, i) =>
    rounded((i * 2 * Math.PI) / n, 112.5, 70.1, -0.37),
  );
  out.addConvexPolygon('wall', 'palette:#ffffff', footing, [0, -1, 0], (p) => [p[0], p[2]], base);
  facade(out, detail);
  roof(out, detail);
}
export const buildSkyline = (out) => venue(out, 0);
export const buildDistrict = (out) => venue(out, 1);
export const buildStreet = (out) => venue(out, 2);
export const buildCloseup = (out) => venue(out, 3);
