import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  fitRuinMasonry,
  ruinSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/epidaurus-ruin-courses.mjs';
import {
  mix,
  palette,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = ruinSurfaces;

const { block, point, sample, drum } = fitRuinMasonry(site.gradeFrame);
const colors = palette({
  pale: 'd4cdbd',
  limestone: 'c9c3b2',
  aged: 'a89e8c',
  worn: 'b1a798',
  cool: 'b6b4ae',
  terrace: 'bcb39d',
  floor: 'cfc4ad',
  mosaicCream: 'd6cdbb',
  dark: '494945',
  red: 'a1786d',
  terracotta: 'ad7d6f',
  slate: '757f80',
  rose: 'b7907e',
  ochre: 'bdad87',
  lyre: 'dfd5bf',
  recessed: '796d60',
});
const { mosaic, dimensions } = site;
const [mx, mz] = mosaic.center;
const halfX = dimensions.width / 2,
  halfZ = dimensions.length / 2;
const tint = (a, b, t) => a.map((v, i) => mix(v, b[i], t));

function noise(seed, lane) {
  const n = Math.imul(seed + 219, 31820183) ^ Math.imul(lane + 41, 183871);
  return (Math.imul(n ^ (n >>> 13), 2321098261) >>> 0) / 4294967295;
}

function painter(out, finish, tint) {
  const color = (base) => tint.map((v, i) => v * (0.87 + 0.21 * base[i]));
  return {
    addConvexPolygon: (_role, ...a) =>
      out.addConvexPolygon(finish, ...a.slice(0, -1), color(a.at(-1))),
    addQuad: (_role, ...a) => out.addQuad(finish, ...a.slice(0, -1), color(a.at(-1))),
    addTriangle: (_role, ...a) => out.addTriangle(finish, ...a.slice(0, -1), color(a.at(-1))),
  };
}

const edges = [
  [[-halfX + 0.28, -12.85, 0.38], [-halfX + 0.27, -4.42, 0.31], 0.51],
  [[-halfX + 0.28, -4.35, 0.31], [-halfX + 0.27, 4.51, 0.34], 0.58],
  [[-halfX + 0.27, 4.68, 0.34], [-halfX + 0.27, 12.79, 0.24], 0.52],
  [[halfX - 0.31, -12.83, 0.4], [halfX - 0.31, -3.36, 0.41], 0.61],
  [[halfX - 0.31, -3.19, 0.41], [halfX - 0.31, 3.94, 0.43], 0.63],
  [[halfX - 0.31, 4.02, 0.43], [halfX - 0.29, 12.81, 0.26], 0.63],
  [[-halfX + 0.32, -halfZ + 0.26, 0.28], [halfX - 0.31, -halfZ + 0.26, 0.39], 0.55],
  [[-halfX + 0.32, halfZ - 0.28, 0.27], [halfX - 0.31, halfZ - 0.28, 0.33], 0.55],
];
const steps = [
  [[-5.38, -12.35, 0.43], [-5.38, -5.58, 0.53], 0.68],
  [[-5.36, -5.42, 0.52], [-5.32, 1.77, 0.55], 0.66],
  [[-5.34, 2.16, 0.48], [-5.33, 9.02, 0.51], 0.63],
  [[-5.34, 9.12, 0.48], [-5.45, 12.26, 0.43], 0.66],
  [[5.31, -12.31, 0.5], [5.28, -3.74, 0.63], 0.69],
  [[5.27, -3.58, 0.63], [5.25, 3.17, 0.66], 0.77],
  [[5.24, 3.31, 0.59], [5.25, 12.3, 0.44], 0.63],
  [[-5.31, -12.28, 0.42], [5.22, -12.27, 0.48], 0.73],
  [[-5.25, 12.31, 0.41], [5.25, 12.31, 0.4], 0.69],
];
const walls = [
  [[-3.92, -9.55, 0.45], [-3.86, -5.78, 0.68], 0.81],
  [[-3.88, -5.59, 0.59], [-3.88, -1.05, 0.66], 0.76],
  [[-3.87, -0.69, 0.66], [-3.91, 2.99, 0.52], 0.74],
  [[-3.82, 3.22, 0.49], [-3.88, 6.57, 0.39], 0.71],
  [[-3.85, 6.85, 0.45], [-3.89, 9.47, 0.44], 0.75],
  [[3.93, -9.39, 0.6], [3.93, -5.14, 0.63], 0.74],
  [[3.94, -4.97, 0.71], [3.88, -1.98, 0.79], 0.8],
  [[3.87, -1.65, 0.7], [3.85, 1.93, 0.74], 0.79],
  [[3.86, 2.25, 0.6], [3.85, 6.14, 0.44], 0.71],
  [[3.92, 6.47, 0.47], [3.87, 9.1, 0.44], 0.72],
  [[-3.87, -9.47, 0.45], [-1.15, -9.43, 0.52], 0.76],
  [[1.22, -9.44, 0.47], [3.92, -9.4, 0.49], 0.76],
  [[-3.86, 9.5, 0.35], [-1.01, 9.45, 0.44], 0.7],
  [[1.03, 9.45, 0.36], [3.87, 9.4, 0.42], 0.71],
  [[-3.4, -3.58, 0.33], [-0.46, -3.55, 0.32], 0.66],
  [[0.46, -3.55, 0.25], [3.29, -3.55, 0.37], 0.66],
  [[-3.44, 3.37, 0.44], [-1.22, 3.37, 0.36], 0.65],
  [[1.24, 3.35, 0.31], [3.24, 3.31, 0.33], 0.63],
];

function courses(out, tier, [a, b, d], finish, seed) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    span = Math.hypot(dx, dz),
    yaw = Math.atan2(dz, dx);
  const center = (t) => ({ x: mix(a[0], b[0], t), z: mix(a[1], b[1], t) });
  const light = finish === 'dressed' ? colors.pale : colors.aged,
    dark = finish === 'dressed' ? colors.limestone : colors.worn;
  const h = (a[2] + b[2]) / 2;
  block(
    painter(out, finish, tint(dark, light, noise(seed, 6))),
    0,
    finish,
    {
      ...center(0.5),
      w: span + 0.025,
      d: d * (tier === 0 ? 1 : 0.76),
      angle: yaw,
      low: -0.29,
      high: tier === 0 ? h : h - 0.08,
    },
    seed,
  );
  if (tier === 0) return;
  const n = Math.ceil(span / [6, 2.42, 1.28, 0.94][tier]);
  const edge = (i) => (i === 0 || i === n ? i : i + (noise(seed + i, 13) - 0.5) * 0.36) / n;
  for (let j = 0; j < n; j++) {
    const a0 = edge(j),
      b0 = edge(j + 1),
      mid = (a0 + b0) / 2,
      s = seed * 37 + j * 31;
    const hi = mix(a[2], b[2], mid) + (noise(s, 19) - 0.51) * 0.12;
    block(
      painter(out, finish, tint(dark, light, 0.24 + 0.64 * noise(s, 73))),
      tier > 1 ? 1 : 0,
      finish,
      {
        ...center(mid),
        w: (b0 - a0) * span - 0.031,
        d: d * (0.91 + 0.14 * noise(s, 39)),
        angle: yaw + (noise(s, 21) - 0.5) * 0.036,
        low: -0.18,
        high: hi,
        tilt: (noise(s, 11) - 0.5) * 0.1,
      },
      s,
    );
  }
}

function stones(out, tier) {
  for (const [i, row] of edges.entries())
    courses(out, tier, row, i < 3 ? 'exposed' : 'dressed', 1 + i * 23);
  for (const [i, row] of steps.entries()) courses(out, tier, row, 'dressed', 219 + i * 29);
  for (const [i, row] of walls.entries())
    courses(out, tier, row, i % 4 === 0 ? 'exposed' : 'dressed', 471 + i * 43);
  for (const [i, [x, z, h, w, d]] of site.fragments.entries()) {
    if (tier === 0 && ![9, 10, 11, 21].includes(i)) continue;
    if (tier === 1 && i % 3 === 0 && i !== 9 && i !== 21) continue;
    const s = 758 + i * 29,
      role = i % 4 === 0 ? 'exposed' : 'dressed';
    const paint = painter(out, role, tint(colors.cool, colors.pale, noise(s, 23) * 0.71));
    block(
      paint,
      tier > 1 ? 1 : 0,
      role,
      {
        x,
        z,
        w,
        d,
        angle: (noise(s, 2) - 0.5) * 0.72,
        low: -0.18,
        high: h,
        tilt: (noise(s, 31) - 0.5) * 0.14,
      },
      s,
    );
    if (tier > 1 && [3, 5, 12, 16, 19, 24].includes(i))
      drum(
        painter(out, 'exposed', tint(colors.cool, colors.aged, noise(s, 1))),
        tier,
        x + w * 0.66,
        z + 0.14,
        d * 0.48,
        h * 0.59,
        s + 101,
        true,
      );
  }
}

const panelY = sample(mx, mz) + mosaic.relief;
const rectangle = (x1, z1, x2, z2) => [
  [x1, z1],
  [x1, z2],
  [x2, z2],
  [x2, z1],
];

function inlay(out, outline, dy, color) {
  const p = outline.map(([x, z]) => point(mx + x, panelY + dy, mz + z));
  const clockwise = outline.reduce((sum, a, i) => {
    const b = outline[(i + 1) % outline.length];
    return sum + a[0] * b[1] - b[0] * a[1];
  }, 0);
  if (clockwise > 0) p.reverse();
  out.addConvexPolygon('dressed', 'palette:#ffffff', p, [0, 1, 0], ([x, , z]) => [x, z], color);
}

function paintLine(out, poly, width, dy, color) {
  for (const [i, b] of poly.slice(1).entries()) {
    const a = poly[i],
      vx = b[0] - a[0],
      vz = b[1] - a[1],
      norm = Math.hypot(vx, vz);
    const x = (-vz * width) / (2 * norm),
      z = (vx * width) / (2 * norm);
    inlay(
      out,
      [
        [a[0] + x, a[1] + z],
        [a[0] - x, a[1] - z],
        [b[0] - x, b[1] - z],
        [b[0] + x, b[1] + z],
      ],
      dy,
      color,
    );
  }
}

function disc(out, x, z, r, n, dy, color) {
  const ring = Array.from({ length: n }, (_, i) => {
    const a = (-i * Math.PI * 2) / n;
    return [x + Math.cos(a) * r, z + Math.sin(a) * r];
  });
  inlay(out, ring, dy, color);
}

function mosaicReplica(out, tier) {
  const outerX = mosaic.length / 2,
    outerZ = mosaic.width / 2;
  const apron = [
    [-2.64, -1.67],
    [-2.95, -1.39],
    [-2.81, 1.53],
    [-2.62, 1.71],
    [2.51, 1.69],
    [2.92, 1.47],
    [2.97, -1.36],
    [2.62, -1.6],
  ];
  const ground = apron.map(([x, z]) => point(mx + x, sample(mx + x, mz + z) - 0.135, mz + z));
  const rubble = apron.map(([x, z]) => point(mx + 0.98 * x, panelY - 0.031, mz + 0.98 * z));
  loft(out, 'exposed', [ground, rubble], tint(colors.floor, colors.cool, 0.51));
  const outline = rectangle(-outerX - 0.1, -outerZ - 0.1, outerX + 0.1, outerZ + 0.1);
  const base = outline.map(([x, z]) => point(mx + x, sample(mx + x, mz + z) - 0.13, mz + z));
  const top = outline.map(([x, z]) => point(mx + x, panelY, mz + z));
  loft(out, 'dressed', [base, top], colors.floor);
  inlay(out, rectangle(-outerX, -outerZ, outerX, outerZ), 0.003, colors.mosaicCream);
  inlay(
    out,
    rectangle(-outerX + 0.09, -outerZ + 0.085, outerX - 0.09, outerZ - 0.085),
    0.006,
    colors.red,
  );
  inlay(
    out,
    rectangle(-outerX + 0.17, -outerZ + 0.158, outerX - 0.17, outerZ - 0.158),
    0.009,
    colors.mosaicCream,
  );
  inlay(out, rectangle(-1.59, -0.73, 1.59, 0.73), 0.012, colors.dark);
  for (const x of [-1.055, 0, 1.055])
    inlay(out, rectangle(x - 0.504, -0.685, x + 0.504, 0.685), 0.015, colors.terracotta);
  if (tier === 0) return;

  for (const z of [-0.624, 0.621]) {
    inlay(out, rectangle(-0.5, z - 0.07, 0.5, z + 0.07), 0.02, colors.lyre);
    for (let i = 0; i < 10; i++) {
      const x = -0.456 + i * 0.101;
      inlay(
        out,
        [
          [x - 0.046, z + 0.057],
          [x + 0.046, z + 0.057],
          [x, z - 0.054],
        ],
        0.023,
        colors.dark,
      );
    }
  }
  disc(out, 0, 0, 0.476, tier > 1 ? 30 : 16, 0.022, colors.slate);
  for (let i = 0; i < 7; i++) {
    const a = (-0.19 + i / 7) * Math.PI * 2;
    const p = (r, turn) => [r * Math.cos(a + turn), r * Math.sin(a + turn)];
    inlay(out, [p(0.079, 0), p(0.268, 0.27), p(0.453, 0.028), p(0.278, -0.24)], 0.026, colors.red);
    if (tier > 1)
      inlay(
        out,
        [p(0.088, 0), p(0.237, 0.214), p(0.281, 0.009), p(0.238, -0.21)],
        0.03,
        colors.ochre,
      );
  }
  disc(out, 0, 0, 0.1, 10, 0.034, colors.ochre);
  disc(out, 0, 0, 0.044, 9, 0.038, colors.slate);

  paintLine(
    out,
    [
      [-1.44, 0.51],
      [-0.71, -0.51],
    ],
    0.12,
    0.022,
    colors.slate,
  );
  paintLine(
    out,
    [
      [-1.44, 0.51],
      [-0.71, -0.51],
    ],
    0.032,
    0.025,
    colors.lyre,
  );
  inlay(
    out,
    [
      [-0.79, -0.49],
      [-0.62, -0.63],
      [-0.64, -0.39],
    ],
    0.028,
    colors.lyre,
  );
  paintLine(
    out,
    [
      [-1.52, -0.56],
      [-1.46, -0.38],
      [-1.29, -0.23],
      [-1.04, -0.055],
      [-0.89, 0.16],
      [-0.79, 0.42],
      [-0.68, 0.57],
    ],
    0.049,
    0.036,
    colors.lyre,
  );

  inlay(
    out,
    [
      [0.76, 0.58],
      [0.86, 0.34],
      [1.08, 0.29],
      [1.25, 0.37],
      [1.37, 0.58],
    ],
    0.02,
    colors.lyre,
  );
  for (const sign of [-1, 1]) {
    const x = (u) => 1.055 + sign * u;
    paintLine(
      out,
      [
        [x(0.15), 0.38],
        [x(0.22), 0.19],
        [x(0.31), 0.05],
        [x(0.3), -0.12],
        [x(0.22), -0.31],
        [x(0.24), -0.54],
      ],
      0.066,
      0.022,
      colors.lyre,
    );
    inlay(out, rectangle(x(0.24) - 0.068, -0.59, x(0.24) + 0.068, -0.54), 0.026, colors.lyre);
  }
  paintLine(
    out,
    [
      [0.7, -0.455],
      [1.41, -0.455],
    ],
    0.04,
    0.027,
    colors.slate,
  );
  paintLine(
    out,
    [
      [0.87, 0.4],
      [1.25, 0.4],
    ],
    0.077,
    0.027,
    colors.recessed,
  );
  for (let i = 0; i < 6; i++) {
    const x = 0.89 + i * 0.067;
    paintLine(
      out,
      [
        [x, -0.445],
        [x, 0.37],
      ],
      tier > 1 ? 0.015 : 0.027,
      0.03,
      colors.lyre,
    );
  }
}

function build(out, tier) {
  stones(out, tier);
  mosaicReplica(out, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
