/** Shenyang's faceted glass theatre with steel seams above a low stone base. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  glass: { slot: 'window', localRef: 'palette:#ffffff', metallic: 0.24, roughness: 0.34 },
  trim: { slot: 'trim', graph: 'metal_painted', metallic: 0.23, roughness: 0.56 },
  stone: { slot: 'foundation', graph: 'stone_granite', metallic: 0, roughness: 0.87 },
};

const glass = ['658996', '7299a2', '567886', '7d9fa7', '8ca8ad', '6e8a94', '52727a'].map(rgb);
const edge = rgb('718a91');
const glazedBase = rgb('4b666c');
const stone = rgb('a7a49c');
const pale = rgb('b9b7ac');
const seams = rgb('7a8989');
const uv = [
  [0, 0],
  [1, 0],
  [0.5, 1],
];

function base(out, detail) {
  box(out, 'stone', [-82, 0, -62.4], [84, 0.48, 62.4], stone);
  box(out, 'stone', [-77.4, 0.43, -58.4], [78.6, 1.3, 59.1], pale);
  box(out, 'glass', [-71.9, 1.25, -50], [72.7, 5.65, 51.9], glazedBase);
  box(out, 'stone', [-74.2, 5.42, -51.7], [75.1, 6.5, 53.05], pale);
  if (detail.grid >= 5) {
    for (let x = -68.9; x < 71; x += 6.1) {
      for (const z of [-50.0, 51.9])
        box(out, 'trim', [x, 1.27, z - 0.075], [x + 0.18, 5.79, z + 0.075], seams);
    }
  }
  for (let i = 0; i < detail.steps; i++) {
    const t = i / detail.steps;
    box(
      out,
      'stone',
      [69.1, 0.06, -21.7 + 1.25 * t],
      [90.0 - 11.2 * t, 0.23 + 5.5 * t, 22.0 - 1.4 * t],
      i % 2 ? stone : pale,
    );
  }
}

function ring(h, rx, rz, offset, shift, relief) {
  return Array.from({ length: 16 }, (_, i) => {
    const a = offset - (i * Math.PI) / 8;
    const j = 1 + 0.04 * Math.cos(a * 3 + 0.5) - 0.035 * Math.sin(a * 5);
    return [Math.cos(a) * rx * j + shift, h + relief * Math.sin(a * 3 + 0.7), Math.sin(a) * rz * j];
  });
}

function facet(out, points, index, count) {
  const normal = normalFor(...points);
  const tint = glass[(index * 3 + Math.floor(index / 5)) % glass.length];
  if (count === 1) {
    out.addTriangle('glass', 'palette:#ffffff', points, normal, uv, tint);
    return;
  }
  out.addTriangle('trim', 'palette:#ffffff', points, normal, uv, edge);
  const p = (u, v) =>
    points[0].map(
      (value, i) =>
        value +
        ((points[1][i] - value) * u) / count +
        ((points[2][i] - value) * v) / count +
        0.045 * normal[i],
    );
  const tile = (corners, row, col) => {
    const center = corners[0].map((_, i) => (corners[0][i] + corners[1][i] + corners[2][i]) / 3);
    const inset = corners.map((q) => q.map((value, i) => value * 0.972 + center[i] * 0.028));
    const shade = (row + col * 5 + index) % 13 === 0 ? glass[(index + 1) % glass.length] : tint;
    out.addTriangle('glass', 'palette:#ffffff', inset, normal, uv, shade);
  };
  for (let row = 0; row < count; row++)
    for (let col = 0; col < count - row; col++) {
      tile([p(col, row), p(col + 1, row), p(col, row + 1)], row, col);
      if (col + row < count - 1)
        tile([p(col + 1, row), p(col + 1, row + 1), p(col, row + 1)], row, col + 1);
    }
}

function shell(out, detail) {
  const lower = ring(5.85, 67, 47, 0.18, -2.0, 0.0);
  const shoulder = ring(18.0, 83.3, 60.6, 0.04, 0.1, 1.45);
  const top = ring(37.7, 57, 39, 0.14, 2.8, 0.0);
  for (const [index, a, b] of [
    [0, lower, shoulder],
    [32, shoulder, top],
  ]) {
    for (let i = 0; i < 16; i++) {
      const j = (i + 1) % 16;
      const reverseSlope = i % 2 === 1;
      facet(
        out,
        reverseSlope ? [a[i], a[j], b[i]] : [a[i], a[j], b[j]],
        i * 2 + index,
        detail.grid,
      );
      facet(
        out,
        reverseSlope ? [a[j], b[j], b[i]] : [a[i], b[j], b[i]],
        i * 2 + index + 1,
        detail.grid,
      );
    }
  }
  const apex = [5.2, 42.2, -2.0];
  for (let i = 0; i < 16; i++) facet(out, [apex, top[i], top[(i + 1) % 16]], i + 64, detail.roof);
}

function build(out, detail) {
  base(out, detail);
  shell(out, detail);
}

export const buildSkyline = (out) => build(out, { grid: 1, roof: 1, steps: 2 });
export const buildDistrict = (out) => build(out, { grid: 4, roof: 3, steps: 5 });
export const buildStreet = (out) => build(out, { grid: 7, roof: 4, steps: 9 });
export const buildCloseup = (out) => build(out, { grid: 11, roof: 6, steps: 14 });
