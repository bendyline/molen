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
  [
    15.6142,
    9.2053
  ],
  [
    -14.4212,
    9.2053
  ],
  [
    -15.4396,
    -9.8076
  ],
  [
    14.2466,
    -8.6029
  ],
  [
    14.9333,
    -7.9686
  ],
  [
    16.5075,
    8.376
  ]
];
const entry = {"x":0.68,"minX":-0.87,"maxX":2.23,"top":4.1,"sill":0.49};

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


function entrance(out, detail) {
  const { x, minX, maxX, top, sill } = entry;
  const z = 9.2053;
  const point = (along, height, depth) => [along, height, z + depth];
  const face = [0, 0, 1];
  rectangle(out, 'glass', point, face, minX, maxX, sill, top, 0.071, door);
  rectangle(out, 'trim', point, face, minX - 0.17, minX, sill, top + 0.16, 0.126, border);
  rectangle(out, 'trim', point, face, maxX, maxX + 0.17, sill, top + 0.16, 0.126, border);
  rectangle(out, 'trim', point, face, minX - 0.17, maxX + 0.17, top, top + 0.16, 0.126, border);
  if (detail) {
    rectangle(out, 'trim', point, face, x - 0.047, x + 0.047, sill, top, 0.104, trim);
    rectangle(out, 'trim', point, face, minX, maxX, top - 0.76, top - 0.69, 0.104, trim);
  }
  box(out, 'base', [minX - 0.23, -.52, z - 0.04], [maxX + 0.23, sill, z + 1.1], gray);
  const outer = z + 1.1;
  const ramp = [
    [-7.0, 0.470, 0.401],
    [-4.0, 0.533, 0.475],
    [minX - 0.23, sill, sill],
  ];
  ramp.slice(1).forEach(([x1, inner1, outer1], i) => {
    const [x0, inner0, outer0] = ramp[i];
    const surface = [[x0, inner0, z], [x0, outer0, outer], [x1, outer1, outer], [x1, inner1, z]];
    // Triangulate the drawn-grade transition so the sidewalk end can tilt independently.
    for (const points of [[surface[0], surface[1], surface[2]], [surface[0], surface[2], surface[3]]]) {
      const normal = normalFor(...points);
      const upward = normal[1] > 0 ? points : points.toReversed();
      out.addTriangle('base', 'palette:#ffffff', upward, normalFor(...upward), [[0, 0], [0, 1], [1, 1]], gray);
    }
    panel(out, 'base', [[x0, -.65, outer], [x1, -.65, outer], [x1, outer1, outer], [x0, outer0, outer]], face, gray);
  });
  box(out, 'base', [-0.32, -0.42, outer], [1.77, 0.25, outer + 0.34], gray);
  box(out, 'base', [-0.32, -0.42, outer + 0.34], [1.77, 0.09, outer + 0.68], gray);

}

function architecture(out, detail) {
  const partyWallXAt = (z) => -14.4212 + ((z - 9.2053) * (-15.4396 + 14.4212)) / (-9.8076 - 9.2053);
  const grow = (s) => plan.map(([x, z]) => [Math.max(x * s, partyWallXAt(z * s)), z * s]);
  prism(out, 'base', grow(1.002), -1.8, 0.36, gray);
  prism(out, 'wall', plan, 0.36, 18.52, cream);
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
    if (k === 1) continue;
    const [x, z] = plan[k],
      [u, v] = plan[(k + 1) % plan.length],
      length = Math.hypot(u - x, v - z),
      dx = (u - x) / length,
      dz = (v - z) / length;
    const n = [dz, 0, -dx],
      point = (s, y, d) => [x + s * dx + d * n[0], y, z + s * dz + d * n[2]];
    const count = k === 0 ? 7 : length < 8 ? 1 : Math.round(length / (detail ? 4.32 : 5.85));
    for (let bay = 0; bay < count; bay++) {
      const w = Math.min(0.86, (length / count) * 0.27),
        t = (length * (bay + 0.5)) / count;
      for (const [floor, [y0, y1]] of stories.entries()) {
        if (k === 0 && floor === 0 && bay === 3) continue;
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
  box(out, 'trim', [-3.67, 18.5, 8.85], [5.03, 19.62, 9.51], border);
  box(out, 'wall', [-1.96, 19.58, 8.85], [3.32, 20.18, 9.45], cream);
  box(out, 'trim', [-0.2, 20.17, 8.85], [1.56, 20.49, 9.47], border);
  entrance(out, detail);
}

export const buildSkyline = (out) => architecture(out, 0);
export const buildDistrict = (out) => architecture(out, 1);
export const buildMaster = (out) => architecture(out, 2);
