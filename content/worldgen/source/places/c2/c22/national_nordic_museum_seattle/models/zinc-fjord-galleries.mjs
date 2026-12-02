import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  zinc: { graph: 'metal_standing_seam', slot: 'wall', roughness: 0.66, metallic: 0.32 },
  panel: { graph: 'concrete_panel', slot: 'wall', roughness: 0.88, metallic: 0 },
  roof: { graph: 'metal_painted', slot: 'roof', roughness: 0.73, metallic: 0.24 },
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.91, metallic: 0 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.63, metallic: 0.21 },
  cedar: { graph: 'wood_vertical', slot: 'wall', roughness: 0.84, metallic: 0.02 },
  glazing: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.27, metallic: 0.13 },
};
const zinc = [0.7, 0.72, 0.7];
const pale = [0.85, 0.86, 0.8];
const panel = [0.5, 0.54, 0.52];
const roof = [0.6, 0.65, 0.62];
const base = [0.56, 0.57, 0.5];
const dark = [0.24, 0.27, 0.25];
const cedar = [0.59, 0.36, 0.21];
const glass = [0.15, 0.29, 0.31];

function face(out, slot, p, color) {
  quad(out, slot, p, normalFor(...p.slice(0, 3)), color);
}

function wing(out, points, heights, detail, tint, slot = 'zinc') {
  const low = points.map(([x, z]) => [x, -0.13, z]);
  const high = points.map(([x, z], i) => [x, heights[i], z]);
  for (let i = 0; i < low.length; i++) {
    const next = (i + 1) % low.length;
    face(out, slot, [low[next], low[i], high[i], high[next]], tint);
    if (detail > 0) {
      const a = low[i],
        b = low[next];
      const n = normalFor(low[next], low[i], high[i]);
      const span = Math.hypot(b[0] - a[0], b[2] - a[2]);
      const ribCount = Math.max(1, Math.round(span / (detail === 2 ? 1.42 : 3.6)));
      for (let rib = 0; rib < ribCount; rib++) {
        const t = (rib + 0.52) / ribCount;
        const x = a[0] + (b[0] - a[0]) * t + n[0] * 0.023;
        const z = a[2] + (b[2] - a[2]) * t + n[2] * 0.023;
        const y = heights[i] * (1 - t) + heights[next] * t;
        beam(out, 'trim', [x, 0.18, z], [x, y - 0.15, z], 0.043, 0.041, i % 2 === 0 ? tint : panel);
      }
    }
  }
  const top = [...high].reverse();
  const uv = [
    [0, 0],
    [1, 0],
    [0, 1],
  ];
  for (let j = 1; j < top.length - 1; j++) {
    const tri = [top[0], top[j], top[j + 1]];
    out.addTriangle('roof', 'palette:#ffffff', tri, normalFor(...tri), uv, roof);
  }
}

function windows(out, points, count, detail) {
  const [a, b, c, d] = points;
  face(out, 'glazing', points, glass);
  if (detail === 0) return;
  for (let j = 0; j <= count; j++) {
    const t = j / count;
    const lerp = (v0, v1) => v0.map((v, i) => v * (1 - t) + v1[i] * t);
    const lo = lerp(a, b),
      hi = lerp(d, c);
    beam(out, 'trim', lo, hi, 0.063, 0.082, dark);
  }
}

function marketElevation(out, detail) {
  const baseZ = -29.93;
  if (detail === 0) {
    windows(
      out,
      [
        [-17, 0.68, baseZ],
        [-42.8, 0.68, baseZ],
        [-42.8, 4.7, baseZ],
        [-17, 4.7, baseZ],
      ],
      4,
      detail,
    );
    return;
  }
  for (const [a, b] of [
    [-49.0, -35.0],
    [-28.0, -16.4],
    [6.6, 24.9],
    [28.1, 39.4],
  ]) {
    const z = baseZ - (a + 48) * 0.006;
    windows(
      out,
      [
        [b, 0.59, z],
        [a, 0.59, z],
        [a, 4.84, z],
        [b, 4.84, z],
      ],
      detail === 2 ? 11 : 5,
      detail,
    );
    box(out, 'trim', [a - 0.05, 4.79, z - 0.55], [b + 0.05, 5.05, z + 0.06], dark);
  }
}

function galleryFront(out, detail) {
  const westFace = (x) => 10.01 + ((5.59 - 10.01) * (x + 65.37)) / 27.35 + 0.1;
  const a = [-64.9, 0.92, westFace(-64.9)],
    b = [-44.26, 0.92, westFace(-44.26)];
  windows(out, [a, b, [b[0], 7.78, b[2]], [a[0], 7.78, a[2]]], detail === 2 ? 12 : 6, detail);
  beam(out, 'cedar', [a[0] - 0.36, 8.15, a[2]], [b[0] + 0.36, 8.15, b[2]], 1.05, 0.79, cedar);
  box(out, 'base', [-67.17, 0.0, 4.12], [-41.55, 0.46, 10.1], base);
  box(out, 'trim', [-68.83, 7.36, -4.8], [-64.46, 7.62, 8.34], dark);
  const gardenFace = (x) => 2.52 + ((-8.17 - 2.52) * (x + 14.31)) / 57.11 + 0.08;
  const left = -13.32,
    right = 12.16;
  windows(
    out,
    [
      [left, 0.52, gardenFace(left)],
      [right, 0.52, gardenFace(right)],
      [right, 7.85, gardenFace(right)],
      [left, 7.85, gardenFace(left)],
    ],
    detail === 2 ? 17 : 8,
    detail,
  );
}

function build(out, detail) {
  wing(
    out,
    [
      [-54.9, -29.59],
      [43.6, -30.19],
      [43.8, -11.84],
      [-54.9, -10.71],
    ],
    [10.25, 10.9, 10.26, 11.64],
    detail,
    zinc,
  );
  wing(
    out,
    [
      [-68.93, -11.9],
      [-41.42, -11.29],
      [-38.02, 5.59],
      [-65.37, 10.01],
    ],
    [10.19, 11.26, 9.56, 9.82],
    detail,
    pale,
  );
  wing(
    out,
    [
      [-41.16, -11.52],
      [-21.85, -11.49],
      [-19.71, 3.54],
      [-38.69, 5.33],
    ],
    [9.75, 9.62, 8.96, 9.16],
    detail,
    panel,
    'panel',
  );
  wing(
    out,
    [
      [-17.42, -12.3],
      [43.7, -13.2],
      [42.8, -8.17],
      [-14.31, 2.52],
    ],
    [10.75, 10.14, 8.65, 9.71],
    detail,
    zinc,
  );
  wing(
    out,
    [
      [42.8, -16.33],
      [53.04, -16.91],
      [53.62, -8.87],
      [42.84, -7.94],
    ],
    [8.76, 8.27, 8.31, 9.1],
    detail,
    panel,
    'panel',
  );
  box(out, 'roof', [-46.17, 10.42, -18.97], [31.85, 11.81, -15.41], roof);
  box(out, 'roof', [-48.01, 11.41, -19.18], [-18.4, 12.17, -15.25], pale);
  marketElevation(out, detail);
  galleryFront(out, detail);
}

export const buildMaster = (out) => build(out, 2);
export const buildDistrict = (out) => build(out, 1);
export const buildSkyline = (out) => build(out, 0);
