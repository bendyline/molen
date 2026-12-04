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
  mirror: {
    localRef: 'palette:#d7dce0',
    name: 'reflective convex mirror panels',
    slot: 'wall',
    roughness: 0.115,
    metallic: 0.98,
    baseColorFactor: [0.84, 0.88, 0.91, 1],
  },
  joint: { graph: 'metal_painted', slot: 'trim', roughness: 0.78, metallic: 0.09 },
  foot: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.9, metallic: 0 },
  roof: { graph: 'concrete_plain', slot: 'roof', roughness: 0.91, metallic: 0 },
  lobby: {
    localRef: 'palette:#ffffff',
    name: 'clear entrance and rooftop glass',
    slot: 'window',
    roughness: 0.33,
    metallic: 0.07,
  },
  foliage: {
    localRef: 'palette:#ffffff',
    name: 'roof birches and grasses',
    slot: 'roof',
    roughness: 0.95,
    metallic: 0,
  },
  bark: { graph: 'wood_vertical', slot: 'trim', roughness: 0.85, metallic: 0 },
};
const neutral = [0.86, 0.87, 0.88],
  band = [0.53, 0.55, 0.55],
  concrete = [0.59, 0.56, 0.52];
const tile = [0.48, 0.49, 0.45],
  shade = [0.2, 0.24, 0.25],
  birch = [0.66, 0.65, 0.54],
  greens = [
    [0.36, 0.45, 0.26],
    [0.42, 0.48, 0.29],
    [0.48, 0.51, 0.32],
  ];
const height = 39.5;
function radius(y) {
  const t = y / height;
  return 20 + 10 * (1 - (1 - t) * (1 - t));
}
function point(t, y, delta = 0) {
  const r = radius(y) + delta;
  return [r * Math.sin(t), y, r * Math.cos(t)];
}
function ring(y, count, delta = 0) {
  return Array.from({ length: count }, (_, i) => point((i * 2 * Math.PI) / count, y, delta));
}
function q(out, slot, points, c) {
  quad(out, slot, points, normalFor(...points.slice(0, 3)), c);
}
function crown(out, x, z, y, w, h, color, detail) {
  const n = detail === 2 ? 7 : 5;
  const ring = (ys, r) =>
    Array.from({ length: n }, (_, i) => {
      const a = (2 * Math.PI * i) / n;
      return [x + r * Math.sin(a), ys, z + r * Math.cos(a)];
    });
  loft(
    out,
    'foliage',
    [ring(y, w * 0.4), ring(y + 0.34 * h, w), ring(y + 0.74 * h, w * 0.72), ring(y + h, w * 0.15)],
    color,
  );
}
function depot(out, detail) {
  const sectors = [24, 48, 80][detail];
  const bands = [6, 12, 20][detail];
  const stage = (2 * Math.PI) / sectors;
  for (let iy = 0; iy < bands; iy++) {
    const y0 = (height * iy) / bands,
      y1 = (height * (iy + 1)) / bands;
    for (let ix = 0; ix < sectors; ix++) {
      const t0 = stage * ix,
        t1 = stage * (ix + 1);
      const angleMiddle = (t0 + t1) / 2;
      const entrance = Math.min(angleMiddle, 2 * Math.PI - angleMiddle) < 0.246 && y0 < 4.0;
      const c = entrance
        ? shade
        : neutral.map((value) => value * (0.955 + 0.011 * ((ix + iy * 3) % 7)));
      const delta = entrance ? -0.95 : 0;
      q(
        out,
        entrance ? 'lobby' : 'mirror',
        [point(t0, y0, delta), point(t1, y0, delta), point(t1, y1, delta), point(t0, y1, delta)],
        c,
      );
      if (detail && !entrance) {
        const seam = detail === 2 ? 0.022 : 0.041;
        q(
          out,
          'joint',
          [
            point(t0, y1 - seam, 0.033),
            point(t1, y1 - seam, 0.033),
            point(t1, y1, 0.033),
            point(t0, y1, 0.033),
          ],
          band,
        );
        if (detail === 2)
          q(
            out,
            'joint',
            [
              point(t0, y0, 0.028),
              point(t0 + 0.0015, y0, 0.028),
              point(t0 + 0.0015, y1, 0.028),
              point(t0, y1, 0.028),
            ],
            band,
          );
      }
    }
  }
  loft(out, 'foot', [ring(0, sectors, -0.08), ring(0.65, sectors, -0.081)], concrete);
  loft(out, 'roof', [ring(38.97, sectors, -0.3), ring(39.16, sectors, -0.3)], tile);
  box(out, 'lobby', [-5.0, 39.15, -6.0], [6.2, 42.41, 6.9], shade);
  box(out, 'joint', [-5.62, 42.28, -6.61], [6.84, 42.51, 7.49], band);
  box(out, 'foot', [-5.2, 0, 19.1], [5.2, 0.24, 24.1], concrete);
  for (const x of [-4.56, 4.56])
    box(out, 'joint', [x - 0.23, 0.11, 19.4], [x + 0.23, 4.8, 21.1], band);
  if (detail)
    for (const x of [-3.35, -1.14, 1.14, 3.35])
      box(out, 'joint', [x - 0.062, 0.25, 19.42], [x + 0.062, 4.31, 19.56], band);
  const n = [6, 15, 26][detail];
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n;
    const r = i % 2 === 0 ? 18.9 : 23.7;
    const x = r * Math.sin(a),
      z = r * Math.cos(a);
    const y = 42.2 + 0.31 * (i % 5);
    tube(out, 'bark', [x, 39.1, z], [x, y + 0.48, z], detail ? 0.092 : 0.14, birch, 5);
    crown(
      out,
      x,
      z,
      y,
      1.48 + 0.13 * (i % 3),
      2.36 + 0.31 * (i % 4),
      greens[i % greens.length],
      detail,
    );
  }
}
export function buildMaster(out) {
  depot(out, 2);
}
export function buildDistrict(out) {
  depot(out, 1);
}
export function buildSkyline(out) {
  depot(out, 0);
}
