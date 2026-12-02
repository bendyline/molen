import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  brick: { graph: 'brick_longformat', slot: 'wall', roughness: 0.9, metallic: 0 },
  trim: { graph: 'plaster_lime', slot: 'trim', roughness: 0.88, metallic: 0 },
  paving: { graph: 'stone_limestone_weathered', slot: 'foundation', roughness: 0.9, metallic: 0 },
};

const red = [0.69, 0.42, 0.33];
const deepRed = [0.55, 0.34, 0.27];
const lightRed = [0.76, 0.53, 0.4];
const shade = [0.4, 0.28, 0.23];
const lime = [0.86, 0.81, 0.7];
const base = [0.74, 0.71, 0.63];

function face(out, slot, coords, tint) {
  quad(out, slot, coords, normalFor(...coords.slice(0, 3)), tint);
}

function openArch(out, x, detail) {
  const half = 1.61;
  const spring = 4.06,
    rise = 2.24;
  const count = [5, 8, 13][detail];
  const ring = (i, z, expansion = 0) => {
    const angle = Math.PI - (i * Math.PI) / count;
    return [
      x + (half + expansion) * Math.cos(angle),
      spring + (rise + expansion) * Math.sin(angle),
      z,
    ];
  };
  for (let i = 0; i < count; i++) {
    const a = ring(i, 5.9),
      b = ring(i + 1, 5.9);
    face(out, 'brick', [a, b, [b[0], 7.22, 5.9], [a[0], 7.22, 5.9]], red);
    const c = ring(i, -5.9),
      d = ring(i + 1, -5.9);
    face(out, 'brick', [d, c, [c[0], 7.22, -5.9], [d[0], 7.22, -5.9]], red);
    face(out, 'brick', [b, a, c, d], deepRed);
    for (const sign of [-1, 1]) {
      const z = sign * 5.94;
      const ribbon = [ring(i, z), ring(i + 1, z), ring(i + 1, z, 0.21), ring(i, z, 0.21)];
      if (sign < 0) ribbon.reverse();
      face(out, 'trim', ribbon, detail && i % 3 === 1 ? lightRed : lime);
    }
  }
  for (const edge of [-1, 1])
    for (const front of [-1, 1]) {
      const a = x + half * edge,
        b = x + (half + 0.2) * edge;
      const z = front * 5.96;
      box(
        out,
        'trim',
        [Math.min(a, b), 0.62, z - 0.057],
        [Math.max(a, b), spring, z + 0.057],
        lime,
      );
    }
}

function niche(out, x, bottom, spring, width, cap, side, z, detail) {
  const path = (u, y, d) => [x + u, y, side * d];
  const add = (expansion, d, tint, slot) => {
    const radius = width + expansion;
    const extents = [path(-radius, bottom - expansion, d), path(radius, bottom - expansion, d)];
    const segments = detail === 2 ? 9 : 5;
    for (let i = 0; i <= segments; i++) {
      const angle = (i * Math.PI) / segments;
      extents.push(path(Math.cos(angle) * radius, spring + Math.sin(angle) * (cap + expansion), d));
    }
    if (side < 0) extents.reverse();
    out.addConvexPolygon(slot, 'palette:#ffffff', extents, [0, 0, side], (p) => [p[0], p[1]], tint);
  };
  add(0.11, z, lightRed, 'brick');
  add(0, z + 0.026, shade, 'brick');
  if (detail === 2) {
    const a = x - width,
      b = x + width;
    const depth = side * (z + 0.029);
    box(
      out,
      'brick',
      [a, bottom - 0.045, depth - 0.027],
      [b, bottom + 0.095, depth + 0.027],
      deepRed,
    );
  }
}

function baradari(out, detail) {
  box(out, 'paving', [-14.75, 0, -7.35], [14.75, 0.58, 7.35], base);
  box(out, 'paving', [-14.15, 0, 7.26], [14.15, 0.23, 8.14], base);
  box(out, 'paving', [-14.15, 0, -8.14], [14.15, 0.23, -7.26], base);
  box(out, 'brick', [-13.28, 0.52, -5.9], [-6.09, 7.22, 5.9], red);
  box(out, 'brick', [6.09, 0.52, -5.9], [13.28, 7.22, 5.9], red);
  for (const [a, b] of [
    [-2.87, -1.61],
    [1.61, 2.87],
  ]) {
    box(out, 'brick', [a, 0.56, -5.9], [b, 7.22, 5.9], red);
  }
  for (const x of [-4.48, 0, 4.48]) openArch(out, x, detail);
  box(out, 'brick', [-13.34, 7.18, -6.02], [13.34, 7.63, 6.02], red);
  box(out, 'trim', [-13.54, 7.57, -6.17], [13.54, 7.77, 6.17], lightRed);
  box(out, 'brick', [-13.32, 7.72, -6.03], [13.32, 8.13, 6.03], deepRed);
  box(out, 'trim', [-13.57, 8.09, -6.23], [13.57, 8.26, 6.23], lightRed);
  for (const sign of [-1, 1]) {
    for (const x of [-12.95, -6.32, 6.32, 12.95]) {
      const z = sign * 5.91;
      box(out, 'brick', [x - 0.24, 0.59, z - 0.14], [x + 0.24, 7.33, z + 0.14], lightRed);
    }
    const xs = detail === 0 ? [-11, -8.61, 8.61, 11] : [-12.05, -9.94, -7.81, 7.81, 9.94, 12.05];
    for (const x of xs) {
      niche(out, x, 1.13, 2.35, 0.62, 0.8, sign, 5.916, detail);
      niche(out, x, 4.19, 5.36, 0.62, 0.81, sign, 5.916, detail);
    }
    if (detail)
      for (let x = -12.86; x < 13; x += 0.57) {
        const z = sign * 6.01;
        box(out, 'brick', [x, 7.75, z - 0.08], [x + 0.22, 8.1, z + 0.08], lightRed);
      }
  }
  for (const sign of [-1, 1]) {
    if (!detail) continue;
    for (const z of [-3.7, 0, 3.55])
      for (const level of [1.12, 4.1]) {
        const x = sign * 13.3;
        const points = [
          [x, level, z - 1.04],
          [x, level, z + 1.04],
          [x, level + 2.11, z + 0.68],
          [x, level + 2.11, z - 0.68],
        ];
        if (sign > 0) points.reverse();
        face(out, 'brick', points, deepRed);
      }
  }
}

export const buildSkyline = (out) => baradari(out, 0);
export const buildDistrict = (out) => baradari(out, 1);
export const buildMaster = (out) => baradari(out, 2);
