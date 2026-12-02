import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  rose: { graph: 'plaster_lime', slot: 'wall', roughness: 0.86, metallic: 0 },
  cream: { graph: 'stone_limestone', slot: 'trim', roughness: 0.81, metallic: 0 },
  base: { graph: 'brick_longformat', slot: 'foundation', roughness: 0.92, metallic: 0 },
  green: { graph: 'metal_painted', slot: 'trim', roughness: 0.66, metallic: 0.1 },
  blue: {
    localRef: 'palette:#ffffff',
    name: 'blue clock dial',
    slot: 'window',
    roughness: 0.48,
    metallic: 0.09,
  },
};
const rose = [0.7, 0.41, 0.37],
  amber = [0.68, 0.5, 0.27],
  cream = [0.85, 0.77, 0.6],
  green = [0.24, 0.39, 0.35],
  cyan = [0.32, 0.66, 0.7];
const dark = [0.18, 0.23, 0.22],
  shadow = [0.56, 0.4, 0.28];
function spin([x, y, z], face) {
  return [
    [x, y, z],
    [z, y, -x],
    [-x, y, -z],
    [-z, y, x],
  ][face];
}
function panel(out, slot, vertices, side, color) {
  const p = vertices.map((v) => spin(v, side));
  const n = normalFor(...p.slice(0, 3));
  if (p.length === 3)
    out.addTriangle(
      slot,
      'palette:#ffffff',
      p,
      n,
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      color,
    );
  else quad(out, slot, p, n, color);
}
function square(y, r) {
  return [
    [-r, y, r],
    [r, y, r],
    [r, y, -r],
    [-r, y, -r],
  ];
}
function clock(out, side, detail) {
  const y = 17.88,
    z = 1.365;
  const segments = detail === 2 ? 20 : 12;
  const pt = (t, r, d) => [r * Math.cos(t), y + r * Math.sin(t), z + d];
  for (let i = 0; i < segments; i++) {
    const a = (2 * Math.PI * i) / segments,
      b = (2 * Math.PI * (i + 1)) / segments;
    panel(out, 'green', [[0, y, z], pt(a, 0.72, 0), pt(b, 0.72, 0)], side, green);
    panel(out, 'blue', [[0, y, z + 0.025], pt(a, 0.625, 0.025), pt(b, 0.625, 0.025)], side, cyan);
  }
  if (detail) {
    tube(
      out,
      'green',
      spin([0, y, z + 0.064], side),
      spin([-0.22, y + 0.2, z + 0.064], side),
      0.032,
      dark,
      5,
    );
    tube(
      out,
      'green',
      spin([0, y, z + 0.064], side),
      spin([0.13, y + 0.38, z + 0.064], side),
      0.029,
      dark,
      5,
    );
  }
  if (detail === 2)
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      tube(
        out,
        'green',
        spin(pt(a, 0.49, 0.061), side),
        spin(pt(a, 0.55, 0.061), side),
        0.018,
        dark,
        4,
      );
    }
}
function arcade(out, side, detail) {
  const spring = 2.44,
    r = 1.48,
    h = 4.6,
    z = 2.18;
  const n = detail === 2 ? 10 : 5;
  for (let i = 0; i < n; i++) {
    const t = (Math.PI * i) / n,
      s = (Math.PI * (i + 1)) / n;
    const rt = [r * Math.cos(t), spring + r * Math.sin(t), z],
      lf = [r * Math.cos(s), spring + r * Math.sin(s), z];
    panel(out, 'base', [lf, rt, [rt[0], h, z], [lf[0], h, z]], side, amber);
    if (detail) {
      const a = [(r + 0.16) * Math.cos(t), spring + (r + 0.16) * Math.sin(t), z + 0.033];
      const b = [(r + 0.16) * Math.cos(s), spring + (r + 0.16) * Math.sin(s), z + 0.033];
      panel(out, 'cream', [[lf[0], lf[1], z + 0.04], [rt[0], rt[1], z + 0.04], a, b], side, cream);
    }
  }
}
function tower(out, detail) {
  for (const side of [-1, 1]) {
    const x = side * 2.4;
    box(out, 'base', [x - 1.03, 0, -2.18], [x + 1.03, 4.61, 2.18], amber);
    box(out, 'base', [x - 1.09, 0, -2.26], [x + 1.09, 0.37, 2.26], shadow);
  }
  arcade(out, 0, detail);
  arcade(out, 2, detail);
  box(out, 'rose', [-2.8, 4.6, -2.31], [2.8, 7.65, 2.31], rose);
  box(out, 'cream', [-2.91, 4.59, -2.45], [2.91, 4.94, 2.45], cream);
  box(out, 'cream', [-2.88, 7.4, -2.42], [2.88, 7.71, 2.42], cream);
  box(out, 'rose', [-1.47, 7.65, -1.47], [1.47, 16.62, 1.47], rose);
  box(out, 'cream', [-1.76, 9.73, -1.77], [1.76, 10.03, 1.77], cream);
  box(out, 'cream', [-1.61, 14.0, -1.61], [1.61, 14.32, 1.61], cream);
  box(out, 'cream', [-1.89, 16.41, -1.89], [1.89, 16.75, 1.89], cream);
  box(out, 'rose', [-1.33, 16.72, -1.33], [1.33, 19.83, 1.33], rose);
  box(out, 'cream', [-1.72, 19.63, -1.72], [1.72, 19.96, 1.72], cream);
  loft(out, 'cream', [square(19.92, 1.49), square(21.31, 0.85), square(21.45, 0.43)], cream);
  tube(out, 'green', [0, 21.42, 0], [0, 21.89, 0], 0.072, green, 5);
  if (detail) {
    for (let side = 0; side < 4; side++) {
      clock(out, side, detail);
      const points = [
        [-0.26, 11.47, 1.49],
        [0.26, 11.47, 1.49],
        [0.26, 13.64, 1.49],
        [-0.26, 13.64, 1.49],
      ];
      panel(out, 'green', points, side, green);
      const low = [
        [-0.4, 5.34, 2.34],
        [0.4, 5.34, 2.34],
        [0.4, 6.86, 2.34],
        [-0.4, 6.86, 2.34],
      ];
      panel(out, 'green', low, side, dark);
    }
    if (detail === 2)
      for (const x of [-1.35, 1.35])
        for (const z of [-1.35, 1.35]) {
          box(out, 'cream', [x - 0.08, 10.08, z - 0.09], [x + 0.08, 13.94, z + 0.09], cream);
        }
  }
}
export function buildMaster(out) {
  tower(out, 2);
}
export function buildDistrict(out) {
  tower(out, 1);
}
export function buildSkyline(out) {
  tower(out, 0);
}
