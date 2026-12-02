import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  prism,
  quad,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { graph: 'plaster_lime', slot: 'wall', roughness: 0.88, metallic: 0 },
  base: { graph: 'stone_limestone', slot: 'foundation', roughness: 0.92, metallic: 0 },
  trim: { graph: 'stone_ashlar', slot: 'trim', roughness: 0.88, metallic: 0 },
  roof: { graph: 'tile_flat', slot: 'roof', roughness: 0.89, metallic: 0 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'deep blue-green historic glazing',
    slot: 'window',
    roughness: 0.37,
    metallic: 0.1,
  },
};
const cream = [0.81, 0.78, 0.69],
  border = [0.88, 0.85, 0.76],
  gray = [0.6, 0.58, 0.53],
  door = [0.17, 0.25, 0.236];
const trim = [0.66, 0.65, 0.6],
  terra = [0.47, 0.34, 0.28],
  crimson = [0.5, 0.18, 0.13];
const plan = [
  [-11.8, -12.13],
  [11.76, -12.2],
  [11.76, 9.6],
  [8.63, 12.52],
  [-11.8, 12.52],
];

function panel(out, slot, p, n, c) {
  const n0 = normalFor(...p.slice(0, 3));
  const order = n0.reduce((s, v, i) => s + v * n[i], 0) > 0 ? p : p.toReversed();
  quad(out, slot, order, normalFor(...order.slice(0, 3)), c);
}

function rectangle(out, slot, point, n, x0, x1, y0, y1, offset, color) {
  panel(
    out,
    slot,
    [point(x0, y0, offset), point(x1, y0, offset), point(x1, y1, offset), point(x0, y1, offset)],
    n,
    color,
  );
}

function architecture(out, detail) {
  const grow = (s) => plan.map(([x, z]) => [x * s, z * s]);
  prism(out, 'base', grow(1.028), 0, 0.49, gray);
  prism(out, 'wall', plan, 0.49, 18.52, cream);
  for (const [y, h, s] of [
    [4.69, 0.25, 1.012],
    [9.07, 0.27, 1.018],
    [13.42, 0.29, 1.021],
    [17.7, 0.53, 1.037],
    [18.47, 0.29, 1.04],
  ])
    prism(out, 'trim', grow(s), y, y + h, border);
  prism(out, 'roof', grow(0.95), 18.57, 19.05, terra);
  const stories = [
    [1.04, 4.1],
    [5.56, 8.58],
    [9.91, 12.82],
    [14.03, 16.78],
  ];
  for (let k = 0; k < plan.length; k++) {
    const [x, z] = plan[k],
      [u, v] = plan[(k + 1) % plan.length],
      length = Math.hypot(u - x, v - z),
      dx = (u - x) / length,
      dz = (v - z) / length;
    const n = [dz, 0, -dx],
      point = (s, y, d) => [x + s * dx + d * n[0], y, z + s * dz + d * n[2]];
    const count = length < 8 ? 1 : Math.round(length / (detail ? 4.32 : 5.85));
    for (let bay = 0; bay < count; bay++) {
      const w = Math.min(0.86, (length / count) * 0.27),
        t = (length * (bay + 0.5)) / count;
      for (const [floor, [y0, y1]] of stories.entries()) {
        rectangle(out, 'glass', point, n, t - w, t + w, y0, y1, 0.046, door);
        if (!detail) continue;
        rectangle(
          out,
          'trim',
          point,
          n,
          t - w - 0.17,
          t + w + 0.17,
          y1 - 0.04,
          y1 + 0.11,
          0.101,
          border,
        );
        rectangle(
          out,
          'trim',
          point,
          n,
          t - w - 0.16,
          t + w + 0.16,
          y0 - 0.12,
          y0 + 0.03,
          0.108,
          trim,
        );
        rectangle(out, 'trim', point, n, t - 0.045, t + 0.045, y0, y1, 0.084, cream);
        if (detail > 1) {
          const y = y0 + (y1 - y0) * 0.43;
          rectangle(out, 'trim', point, n, t - w, t + w, y, y + 0.063, 0.088, border);
          if (floor === 0) {
            const span = (y1 - y0) * 0.21,
              steps = 7,
              a = (i) => (Math.PI * i) / steps;
            for (let i = 0; i < steps; i++) {
              const p = [
                point(t, y1, 0.05),
                point(t + w * Math.cos(a(i)), y1 + span * Math.sin(a(i)), 0.05),
                point(t + w * Math.cos(a(i + 1)), y1 + span * Math.sin(a(i + 1)), 0.05),
              ];
              const nn = normalFor(...p);
              const order =
                nn.reduce((sum, val, j) => sum + val * n[j], 0) > 0 ? p : p.toReversed();
              out.addTriangle(
                'glass',
                'palette:#ffffff',
                order,
                n,
                [
                  [0.5, 0],
                  [0, 1],
                  [1, 1],
                ],
                door,
              );
            }
          }
        }
      }
      if (detail) {
        const post = (length * (bay + 0.065)) / count;
        rectangle(out, 'trim', point, n, post - 0.1, post + 0.1, 4.8, 17.62, 0.19, border);
        rectangle(out, 'trim', point, n, t - 0.4, t + 0.4, 18.53, 19.57, 0.223, cream);
      }
    }
  }
  box(out, 'trim', [-4.35, 18.5, 11.82], [4.35, 19.62, 12.82], border);
  box(out, 'wall', [-2.64, 19.58, 12.06], [2.64, 20.18, 12.76], cream);
  box(out, 'trim', [-0.88, 20.17, 12.07], [0.88, 20.49, 12.78], border);
  if (detail) box(out, 'wall', [-2.47, 3.93, 12.54], [2.47, 4.38, 12.6], crimson);
}

export const buildSkyline = (out) => architecture(out, 0);
export const buildDistrict = (out) => architecture(out, 1);
export const buildMaster = (out) => architecture(out, 2);
