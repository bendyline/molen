import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  B,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.28, metallic: 0.14 },
  frame: { slot: 'trim', graph: 'metal_stainless', roughness: 0.72, metallic: 0.24 },
  roof: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.85, metallic: 0.22 },
  base: { slot: 'foundation', graph: 'concrete_panel', roughness: 0.96, metallic: 0 },
};
const colors = ['709398', '4e7177', '8c9ea0', '4b626a', '5b7b85', '859b9c'].map(rgb),
  silver = rgb('879b9b'),
  pale = rgb('b5b9b0'),
  dark = rgb('a5a9a4'),
  decking = rgb('9c9e91');
const hall = {
  bottom: [
    [-49, 0, -13],
    [-26, 0, -28],
    [-1, 0, -20],
    [12, 0, -7],
    [5, 0, 19],
    [-30, 0, 23],
    [-47, 0, 12],
  ],
  top: [
    [-41, 17, -17],
    [-29, 21.4, -24],
    [4, 17.6, -24],
    [21, 13.2, -3],
    [8, 15.8, 23],
    [-35, 12.6, 19],
    [-55, 13.3, 9],
  ],
};
const east = {
  bottom: [
    [4, 0, -13],
    [28, 0, -25],
    [50, 0, -15],
    [51, 0, 9],
    [28, 0, 23],
    [7, 0, 13],
  ],
  top: [
    [17, 12.8, -14],
    [29, 17.2, -30],
    [51, 15.7, -17],
    [54, 11.8, 4],
    [34, 13.4, 22],
    [11, 15.2, 10],
  ],
};
function face(out, slot, points, color, hint) {
  let n = normalFor(...points.slice(0, 3));
  if (hint && n.reduce((a, v, i) => a + v * hint[i], 0) < 0) {
    points = [...points].reverse();
    n = normalFor(...points.slice(0, 3));
  }
  const uv = points.map(([x, y, z]) => [x + z, y]);
  if (points.length === 3) out.addTriangle(slot, 'palette:#ffffff', points, n, uv, color);
  else out.addQuad(slot, 'palette:#ffffff', points, n, uv, color);
}
const interpolate = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
function facet(out, a, b, c, d, facade, detail) {
  const outward = normalFor(a, d, b);
  const hit = (x, y) => interpolate(interpolate(a, b, x), interpolate(c, d, x), y);
  const f = (x, y) => hit(x, y).map((v, i) => v + outward[i] * 0.013);
  const length = Math.hypot(a[0] - b[0], a[2] - b[2]);
  const cols = detail === 2 ? Math.round(length / 2.9) : detail === 1 ? Math.round(length / 6) : 1;
  const rows = detail === 2 ? 5 : detail === 1 ? 3 : 1;
  for (let row = 0; row < rows; row++)
    for (let col = 0; col < cols; col++) {
      const x = col / cols,
        u = (col + 1) / cols,
        y = row / rows,
        v = (row + 1) / rows;
      const p = [f(x, y), f(x, v), f(u, v), f(u, y)];
      const index = detail
        ? (facade + (row % 3) + (col % 4 === 0 ? 1 : 0)) % colors.length
        : facade % colors.length;
      face(out, 'glass', p.slice(0, 3), colors[index], outward);
      face(out, 'glass', [p[0], p[2], p[3]], colors[index], outward);
    }
  if (detail) {
    for (let j = 1; j < cols; j++)
      beam(out, 'frame', f(j / cols, 0), f(j / cols, 1), 0.12, 0.095, silver);
    for (let j = 1; j < rows; j++)
      beam(out, 'frame', f(0, j / rows), f(1, j / rows), 0.12, 0.09, silver);
  }
}
function block(out, volume, detail) {
  const { bottom, top } = volume;
  const n = top.length;
  const slopedCenter = top.reduce((a, p) => a.map((v, i) => v + p[i] / n), [0, 0, 0]);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    facet(out, bottom[i], bottom[j], top[i], top[j], i, detail);
    face(out, 'roof', [top[i], top[j], slopedCenter], i % 2 ? pale : dark, [0, 1, 0]);
    if (detail) beam(out, 'frame', top[i], top[j], 0.275, 0.31, silver);
  }
}
function build(out, detail) {
  B(out, 'base', -1, 0, 0, 111, 0.34, 60, decking);
  block(out, hall, detail);
  block(out, east, detail);
  B(out, 'glass', 5, 0.32, 11.0, 16.4, 6.35, 15.8, colors[1]);
  B(out, 'roof', 5, 6.6, 11.0, 17.01, 0.44, 16.35, pale);
  if (detail)
    for (let i = 0; i < 6; i++)
      B(out, 'frame', -1.8 + 2.67 * i, 0.37, 19.04, 0.095, 6.23, 0.14, silver);
  if (detail === 2) {
    B(out, 'base', 4.8, 0.34, 23.58, 12.58, 0.1, 7.0, pale);
    B(out, 'frame', 5, 3.32, 19.21, 14.4, 0.13, 0.19, silver);
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
