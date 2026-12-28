/** Neuer Zollhof’s three independently shaped office houses and the gaps between them. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  brick: { graph: 'brick_flemish', slot: 'wall', roughness: 0.91, metallic: 0 },
  stucco: { graph: 'stucco', slot: 'wall', roughness: 0.84, metallic: 0 },
  steel: { graph: 'metal_painted', slot: 'wall', roughness: 0.28, metallic: 0.46 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.49, metallic: 0.22 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.72, metallic: 0.04 },
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.82, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.21, metallic: 0.19 },
};
const color = {
  brick: [0.435, 0.226, 0.162],
  stucco: [0.852, 0.842, 0.799],
  steel: [0.56, 0.647, 0.678],
  trim: [0.834, 0.85, 0.84],
  shade: [0.26, 0.292, 0.29],
  roof: [0.389, 0.406, 0.392],
  glass: [0.113, 0.201, 0.236],
  paving: [0.608, 0.579, 0.548],
};
const tint = (rgb, m) => rgb.map((x) => x * m);
const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const face = (out, slot, p, shade) => quad(out, slot, p, normalFor(...p.slice(0, 3)), shade);

// Convex wings in metres. Local -Z faces the quay. Mapped parts and three
// grouped steel lobes follow site-reference.json. © OpenStreetMap contributors, ODbL 1.0.
const houses = {
  brick: [
    [
      14,
      [
        [-49.1, 17.4],
        [-45.9, 21.2],
        [-41.9, 24.4],
        [-37.1, 21.1],
        [-31, 13.7],
        [-34.8, 10.8],
        [-41.7, 8.1],
        [-47.6, 9.4],
        [-49.2, 12.1],
      ],
    ],
    [
      38,
      [
        [-48, 12.2],
        [-47.1, 1.9],
        [-55.5, -2.4],
        [-57.9, -2.3],
        [-59.9, 1.8],
        [-60.7, 10.4],
      ],
    ],
    [
      35,
      [
        [-47.1, 1.9],
        [-42.6, 2.3],
        [-39.7, -7.9],
        [-42.9, -14.3],
        [-53.7, -16.1],
        [-55.1, -9.3],
        [-55.5, -2.4],
      ],
    ],
    [
      20,
      [
        [-42.9, -14.3],
        [-42.2, -4.8],
        [-34.3, -6.4],
        [-27.4, -10.7],
        [-29.4, -15.1],
        [-38.2, -21.9],
        [-42.9, -19.1],
      ],
    ],
    [
      26,
      [
        [-68, 21.3],
        [-66.2, 23.4],
        [-56.9, 18.2],
        [-58.5, 10.6],
        [-60.3, 7.8],
        [-63.3, 6.9],
        [-73.5, 8.8],
        [-74.7, 10.2],
      ],
    ],
    [
      11,
      [
        [-42.9, -14.3],
        [-42.6, -29.5],
        [-57.5, -29.7],
        [-57.6, -16.2],
      ],
    ],
    [
      14,
      [
        [-63.9, 1.6],
        [-62.1, 2.2],
        [-59.9, 1.8],
        [-55.5, -2.4],
        [-55.1, -9.3],
        [-61.4, -14.9],
        [-68.4, -9.2],
        [-70, -6.1],
      ],
    ],
    [
      9.5,
      [
        [-82.9, 27.5],
        [-76, 27.5],
        [-69.7, 26.4],
        [-69.4, 18.9],
        [-72.8, 13.5],
        [-81.4, 13.5],
        [-82.9, 18.2],
      ],
    ],
    [
      29,
      [
        [-57.8, 14.5],
        [-48.4, 15.2],
        [-49.2, 12.1],
        [-58.5, 10.6],
      ],
    ],
    [
      26,
      [
        [-44.6, 8.7],
        [-44.2, 2.1],
        [-47.1, 1.9],
        [-47.6, 9.4],
      ],
    ],
  ],
  steel: [
    [
      23.8,
      [
        [-7.3, 14.7],
        [6.8, 17.7],
        [11.8, -5.3],
        [8.8, -9.3],
        [-5.3, -9.3],
        [-10.3, -3.3],
      ],
    ],
    [
      21,
      [
        [-19.3, 26.7],
        [-8.3, 25.7],
        [1.8, 12.7],
        [-3.3, 5.7],
        [-11.3, 6.7],
        [-17.3, 11.7],
        [-20.3, 18.7],
      ],
    ],
    [
      21,
      [
        [13.8, 23.7],
        [24.8, 23.7],
        [22.8, 14.7],
        [16.8, 8.7],
        [7.8, 2.7],
        [2.8, 14.7],
      ],
    ],
  ],
  stucco: [
    [
      23,
      [
        [32.1, 7.5],
        [35.1, 11.6],
        [40, 9.9],
        [43.1, 8.4],
        [47.3, 5.3],
        [50.1, -9.5],
        [39.3, -4.8],
        [33.9, -2.1],
        [32.2, -0.7],
        [31.1, 1],
        [30.9, 3.7],
      ],
    ],
    [
      11,
      [
        [64.5, 24.7],
        [67.2, 28.6],
        [69.8, 29.7],
        [72.4, 29.7],
        [76.6, 19.2],
        [69.6, 16.8],
        [64.9, 18.8],
        [64.2, 23.4],
      ],
    ],
    [
      17,
      [
        [64.9, 18.8],
        [69.6, 16.8],
        [70.9, 15.4],
        [72.2, 11.2],
        [72.1, 8.1],
        [71.3, 4.2],
        [70.6, 4],
        [59.4, 6.1],
        [58.9, 6.9],
        [58.6, 18.2],
      ],
    ],
    [
      5,
      [
        [29.9, -7.2],
        [33.9, -2.1],
        [39.3, -4.8],
        [32, -15.6],
        [27.2, -12.3],
      ],
    ],
    [
      20,
      [
        [39.3, -4.8],
        [50.5, -10.2],
        [50.1, -13.2],
        [48.2, -17],
        [44.9, -19.9],
        [42.7, -20.6],
        [40.1, -20.6],
        [37.7, -19.8],
        [32, -15.6],
      ],
    ],
    [
      47,
      [
        [49.2, 9],
        [55.2, 7.7],
        [59.4, 6.1],
        [59.6, -11.3],
        [54.5, -10.8],
        [50.1, -9.5],
        [47.3, 5.3],
      ],
    ],
    [
      41,
      [
        [72.7, 3.3],
        [75.4, 2.4],
        [78.5, 0.4],
        [77.7, -2.7],
        [74.7, -9],
        [69, -12.2],
        [66.2, -12.3],
        [59.7, -10.4],
        [59.4, 6.1],
      ],
    ],
    [
      23,
      [
        [69, -12.2],
        [74.7, -9],
        [81.6, -8.9],
        [82.2, -10.7],
        [82.9, -15.3],
        [82.5, -18.6],
        [80.9, -20.8],
        [77.6, -22.9],
        [73.2, -23.5],
        [69.6, -22.4],
        [68.4, -17.9],
        [68.3, -15.8],
      ],
    ],
    [
      11,
      [
        [26.1, -16],
        [27.2, -12.3],
        [36.2, -18.7],
        [37.1, -26.6],
        [32.2, -28.5],
        [26.9, -28.7],
        [25.8, -20.9],
      ],
    ],
  ],
};
function perimeter(f, material, tier) {
  if (tier === 'skyline' || material === 'brick') return f.plan;
  // Ease the corners of the plaster towers and fold the central metal skin.
  return f.plan.flatMap((p, i, a) => {
    const prev = a[(i + a.length - 1) % a.length],
      next = a[(i + 1) % a.length];
    if (material === 'steel') {
      const mid = lerp(p, next, 0.5),
        dx = next[0] - p[0],
        dz = next[1] - p[1],
        n = Math.hypot(dx, dz);
      return n < 5 ? [p] : [p, [mid[0] - (0.6 * dz) / n, mid[1] + (0.6 * dx) / n]];
    }
    const t = f.y <= 11 ? 0.09 : 0.23;
    return [lerp(p, prev, t), lerp(p, next, t)];
  });
}

function level(f, p, t, material) {
  const [u, v] = [p[0] - f.x, p[1] - f.z];
  const swing = Math.sin(Math.PI * t);
  const a = f.twist * t;
  const scale = 1 + 0.065 * swing;
  return [
    f.x +
      scale * (u * Math.cos(a) - v * Math.sin(a)) +
      f.dx * t +
      (material === 'steel' ? 1.2 * swing : 0),
    f.y * t + (u / f.w) * f.k * Math.max(0, 3 * t - 2),
    f.z + scale * (u * Math.sin(a) + v * Math.cos(a)) + f.dz * t,
  ];
}

function finger(out, f, material, tier, seed) {
  const plan = perimeter(f, material, tier);
  const rows =
    tier === 'master'
      ? Math.round(f.y / 3.33)
      : tier === 'district'
        ? Math.max(1, Math.round(f.y / 8.2))
        : 1;
  const n = plan.length;
  const rings = Array.from({ length: rows + 1 }, (_, i) =>
    plan.map((p) => level(f, p, i / rows, material)),
  );
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    for (let row = 0; row < rows; row++) {
      const a = rings[row][i],
        b = rings[row][j],
        c = rings[row + 1][j],
        d = rings[row + 1][i];
      const length = Math.hypot(b[0] - a[0], b[2] - a[2]);
      const variation = (i * 13 + row * 7 + seed * 11) % 15;
      const gain =
        material === 'steel'
          ? 0.58 + 0.056 * ((i * 7 + seed + Math.floor(row / 2)) % 15)
          : 0.9 + 0.012 * variation;
      face(out, material, [a, b, c, d], tint(color[material], gain));
      if (tier === 'skyline' || length < 1.8 || (tier === 'district' && length < 3.7)) continue;
      const dir = normalFor(a, b, d);
      const windows =
        length < 3.1 ? 1 : Math.max(1, Math.round(length / (tier === 'master' ? 3.5 : 7.8)));
      const p = (s, t, shift) =>
        lerp(lerp(a, b, s), lerp(d, c, s), t).map((coord, k) => coord + dir[k] * shift);
      for (let index = 0; index < windows; index++) {
        const id = (index * 17 + row * 13 + i * 11 + seed) % 19;
        if (id < 2 || (length < 3.0 && id < 10)) continue;
        const mid = (index + 0.5 + ((id % 4) - 1.5) * 0.052) / windows;
        const half = Math.min(0.77, (length / windows) * 0.28) / length;
        const yCenter = 0.52 + ((id % 5) - 2) * 0.022;
        const height = (tier === 'master' ? 0.43 : 0.23) + (id % 4) * 0.033;
        const pair = (margin, delta) => [
          p(mid - half - margin, yCenter - height * 0.5 - margin, delta),
          p(mid + half + margin, yCenter - height * 0.5 - margin, delta),
          p(mid + half + margin, yCenter + height * 0.5 + margin, delta),
          p(mid - half - margin, yCenter + height * 0.5 + margin, delta),
        ];
        const protrusion = material === 'steel' ? 0.192 : 0.235;
        const casing = pair(0.016, protrusion);
        face(out, 'trim', casing, tint(color.trim, 0.72 + 0.08 * (id % 5)));
        face(
          out,
          'glass',
          pair(-0.016, protrusion + 0.018),
          tint(color.glass, 0.81 + (id % 8) * 0.049),
        );
        if (tier !== 'master' || id % 3 !== 0) continue;
        const heel = pair(0.016, -0.04);
        face(out, 'trim', [heel[0], heel[3], casing[3], casing[0]], color.shade);
        face(out, 'trim', [casing[1], casing[2], heel[2], heel[1]], color.shade);
      }
    }
  }
  const top = rings.at(-1);
  out.addConvexPolygon(
    material === 'brick' ? 'brick' : 'roof',
    'palette:#ffffff',
    top,
    [0, 1, 0],
    (p) => [p[0], p[2]],
    material === 'brick' ? tint(color.brick, 0.83) : color.roof,
  );
}

function site(out, tier) {
  for (const [name, bodies] of Object.entries(houses)) {
    for (const [i, [y, plan]] of bodies.entries()) {
      const xs = plan.map((p) => p[0]),
        zs = plan.map((p) => p[1]);
      const x = (Math.min(...xs) + Math.max(...xs)) / 2,
        z = (Math.min(...zs) + Math.max(...zs)) / 2,
        w = Math.max(...xs) - Math.min(...xs);
      const sign = i % 2 ? 1 : -1;
      const f = {
        y,
        x,
        z,
        w,
        plan,
        dx: 1.7 * sign,
        dz: 1.1 * ((i % 3) - 1),
        k: sign * (name === 'brick' ? 3 : 1.6),
        twist: 0.075 * sign,
      };
      finger(out, f, name, tier, i);
    }
  }
}
export const buildMaster = (out) => site(out, 'master');
export const buildDistrict = (out) => site(out, 'district');
export const buildSkyline = (out) => site(out, 'skyline');
