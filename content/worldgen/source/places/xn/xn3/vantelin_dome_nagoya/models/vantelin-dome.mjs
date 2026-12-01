/** Concentric layered stadium with a faceted spherical roof and circular glazed rooflight. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.89, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.55, metallic: 0.17 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.85, metallic: 0.07 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.32, metallic: 0.16 },
};
const tau = 2 * Math.PI;
const wall = [0.659, 0.675, 0.623];
const pale = [0.781, 0.797, 0.744];
const lines = [0.463, 0.522, 0.51];
const silver = [0.722, 0.755, 0.735];
const glass = [0.405, 0.556, 0.571];
const dark = [0.292, 0.401, 0.413];
const tint = (color, m) => color.map((v) => v * m);
const polar = (r, y, a) => [r * Math.sin(a), y, r * Math.cos(a)];
function face(out, slot, p, color) {
  quad(out, slot, p, normalFor(...p.slice(0, 3)), color);
}

function band(out, n, lo, hi, slot, color) {
  const [r0, y0] = lo,
    [r1, y1] = hi;
  for (let i = 0; i < n; i++) {
    const a = (i * tau) / n,
      b = ((i + 1) * tau) / n;
    face(
      out,
      slot,
      [polar(r0, y0, a), polar(r0, y0, b), polar(r1, y1, b), polar(r1, y1, a)],
      color,
    );
  }
}

function concourses(out, tier) {
  const n = tier === 'skyline' ? 24 : tier === 'district' ? 48 : 72;
  const rings = [
    [103.8, 0, 'base', wall],
    [106.0, 5.08, 'base', wall],
    [115, 5.58, 'base', pale],
    [115, 6.51, 'metal', pale],
    [108, 7.1, 'base', wall],
    [105.7, 15.7, 'glass', dark],
    [111.3, 16.25, 'base', pale],
    [111.3, 17.32, 'metal', pale],
    [106.6, 18.11, 'base', wall],
    [104.6, 25.9, 'glass', glass],
    [107.8, 30.46, 'metal', silver],
    [115, 31.31, 'metal', pale],
    [115, 32.89, 'metal', pale],
    [91.8, roofHeight(91.8), 'roof', silver],
  ];
  for (let j = 1; j < rings.length; j++) {
    const ring = rings[j];
    band(out, n, rings[j - 1], ring, ring[2], ring[3]);
  }
  const gates = tier === 'skyline' ? 8 : tier === 'district' ? 24 : 48;
  for (let i = 0; i < gates; i++) {
    const m = (i * tau) / gates;
    for (const [lo, hi, r] of [
      [7.12, 15.96, 107.9],
      [17.26, 26.96, 107.3],
    ]) {
      const a = m - 0.0032,
        b = m + 0.0032;
      face(
        out,
        'base',
        [polar(r, lo, a), polar(r, lo, b), polar(r - 1.4, hi, b), polar(r - 1.4, hi, a)],
        pale,
      );
    }
  }
  const steps = tier === 'skyline' ? 3 : tier === 'district' ? 7 : 14;
  for (let i = 0; i < steps; i++) {
    const z0 = 115 + (i * 15.7) / steps;
    const z1 = 115 + ((i + 1) * 15.7) / steps;
    const y = 6.02 * (1 - i / steps);
    box(out, 'base', [-15.8, 0, z0], [15.8, y, z1], pale);
  }
  box(out, 'base', [-16.55, 5.31, 108.4], [16.55, 6.02, 115.03], pale);
  if (tier === 'skyline') return;
  for (const x of [-11.7, 11.7]) {
    for (const z of [116.34, 119.44, 122.54]) {
      const y = 6.02 * (1 - (z - 115) / 15.7);
      box(out, 'metal', [x - 0.072, y - 0.25, z - 0.068], [x + 0.072, y + 1.1, z + 0.068], lines);
    }
  }
}

const radius = 144.3;
const roofHeight = (r) => 66.9 - Math.max(0, radius - Math.sqrt(radius * radius - r * r));
const uv = [
  [0, 0],
  [1, 0],
  [0, 1],
];

function facet(out, points, color, slot, detailed) {
  const [a, b, c] = points;
  const normal = normalFor(a, b, c);
  out.addTriangle(
    detailed ? 'metal' : slot,
    'palette:#ffffff',
    points,
    normal,
    uv,
    detailed ? lines : color,
  );
  if (!detailed) return;
  const middle = a.map((v, j) => (v + b[j] + c[j]) / 3);
  const inset = points.map((p) =>
    p.map((v, j) => middle[j] + (v - middle[j]) * 0.966 + (j === 1 ? 0.014 : 0)),
  );
  out.addTriangle(slot, 'palette:#ffffff', inset, normal, uv, color);
}

function dome(out, tier) {
  const levels = tier === 'skyline' ? 4 : tier === 'district' ? 8 : 12;
  const glassRows = Math.round(levels * 0.44);
  const radial = (row) =>
    row <= glassRows
      ? (39.9 * row) / glassRows
      : 39.9 + (51.9 * (row - glassRows)) / (levels - glassRows);
  const point = (sector, row, index) => {
    const r = radial(row);
    const a = ((sector + (row === 0 ? 0 : index / row)) * tau) / 6;
    return polar(r, roofHeight(r), a);
  };
  const detailed = tier !== 'skyline';
  for (let sector = 0; sector < 6; sector++) {
    for (let row = 1; row <= levels; row++) {
      const slot = row <= glassRows ? 'glass' : 'roof';
      const paint = slot === 'glass' ? glass : silver;
      for (let i = 0; i < row; i++) {
        const a = point(sector, row - 1, i),
          b = point(sector, row, i),
          c = point(sector, row, i + 1);
        const color = tint(paint, 0.91 + 0.025 * ((i * 3 + row * 5 + sector) % 7));
        facet(out, [a, b, c], color, slot, detailed);
        if (i === row - 1) continue;
        facet(out, [a, c, point(sector, row - 1, i + 1)], tint(color, 0.974), slot, detailed);
      }
    }
  }
}

function stadium(out, tier) {
  concourses(out, tier);
  dome(out, tier);
}
export const buildMaster = (out) => stadium(out, 'master');
export const buildDistrict = (out) => stadium(out, 'district');
export const buildSkyline = (out) => stadium(out, 'skyline');
