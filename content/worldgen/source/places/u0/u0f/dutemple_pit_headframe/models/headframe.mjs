import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  face,
  palette,
} from '../../../../../../../../packages/worldgen/scripts/montreal-museum-pavilion-geometry.mjs';
export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.94 },
  trim: { slot: 'trim', graph: 'concrete_plain', roughness: 0.91 },
  iron: { slot: 'door', graph: 'metal_painted', roughness: 0.79, metallic: 0.5 },
};
const colors = palette({
    concrete: 'b0afa5',
    trim: 'bdbbb0',
    dark: '82877f',
    iron: '4c514e',
    edge: '8d9186',
  }),
  tau = Math.PI * 2;
const footingBase = [
  -0.6260108432503287, -0.3604342914753943, -0.29213541570280344, -0.2732834841642756,
  -0.6346526036344585, -0.3854379959542712, -0.3217693572500139, -0.30285323280477316,
];
const block = (o, a, b, slot = 'concrete', color = colors.concrete) => box(o, slot, a, b, color);
const rod = (o, a, b, w = 0.1, d = w, slot = 'concrete', color = colors.concrete) =>
  beam(o, slot, a, b, w, d, color);
function deck(o, y, front, back, width = 3.8, level = 2) {
  block(o, [-width, y - 0.32, front], [width, y, back]);
  if (level > 0) {
    for (const x of [-3.05, 0, 3.05])
      block(o, [x - 0.18, y - 0.8, front], [x + 0.18, y - 0.32, back], 'concrete', colors.concrete);
  }
}
function arch(o, x, z0, z1, top, depth = 0.5, rise = 0.5, n = 5) {
  const width = z1 - z0;
  const curve = Array.from({ length: n + 1 }, (_, i) => {
    const t = i / n;
    return [z0 + t * width, top - rise * (1 - Math.sin(Math.PI * t))];
  });
  for (let i = 0; i < n; i++) {
    const [a, ya] = curve[i],
      [b, yb] = curve[i + 1];
    const pa = [
        [x - depth / 2, ya, a],
        [x - depth / 2, yb, b],
        [x - depth / 2, top + 0.02, b],
        [x - depth / 2, top + 0.02, a],
      ],
      pb = pa.map((p) => [x + depth / 2, p[1], p[2]]);
    face(o, 'trim', pa, [-1, 0, 0], colors.concrete);
    face(o, 'trim', pb, [1, 0, 0], colors.concrete);
    face(
      o,
      'trim',
      [
        [x - depth / 2, ya, a],
        [x + depth / 2, ya, a],
        [x + depth / 2, yb, b],
        [x - depth / 2, yb, b],
      ],
      normalFor([x - depth / 2, ya, a], [x + depth / 2, ya, a], [x + depth / 2, yb, b]),
      colors.concrete,
    );
  }
}
function rail(o, a, b, y, level, ornate = true) {
  const length = Math.hypot(b[0] - a[0], b[1] - a[1]),
    steps = Math.max(1, Math.round(length / (ornate ? 1.8 : 2.4))),
    at = (t) => [a[0] + (b[0] - a[0]) * t, y, a[1] + (b[1] - a[1]) * t];
  if (!ornate) {
    for (const h of [0.5, 1.03])
      rod(
        o,
        at(0).map((v, i) => (i === 1 ? v + h : v)),
        at(1).map((v, i) => (i === 1 ? v + h : v)),
        0.045,
        0.045,
        'iron',
        colors.iron,
      );
    for (let j = 0; j <= steps; j++) {
      const p = at(j / steps);
      rod(o, p, [p[0], y + 1.03, p[2]], 0.05, 0.05, 'iron', colors.iron);
    }
    return;
  }
  rod(
    o,
    at(0).map((v, i) => (i === 1 ? v + 0.12 : v)),
    at(1).map((v, i) => (i === 1 ? v + 0.12 : v)),
    0.25,
    0.28,
    'trim',
    colors.trim,
  );
  rod(
    o,
    at(0).map((v, i) => (i === 1 ? v + 1.1 : v)),
    at(1).map((v, i) => (i === 1 ? v + 1.1 : v)),
    0.19,
    0.24,
    'trim',
    colors.trim,
  );
  for (let j = 0; j <= steps; j++) {
    const p = at(j / steps);
    block(
      o,
      [p[0] - 0.18, y, p[2] - 0.18],
      [p[0] + 0.18, y + 1.23, p[2] + 0.18],
      'trim',
      colors.trim,
    );
    if (level > 2) {
      const ring = (h, r) => [
        [p[0] - r, h, p[2] - r],
        [p[0] - r, h, p[2] + r],
        [p[0] + r, h, p[2] + r],
        [p[0] + r, h, p[2] - r],
      ];
      loft(o, 'trim', [ring(y + 1.23, 0.22), ring(y + 1.38, 0.12)], colors.trim);
    }
  }
  if (level < 2) return;
  for (let j = 0; j < steps; j++)
    for (let k = 1; k <= 5; k++) {
      const p = at((j + k / 6) / steps);
      block(
        o,
        [p[0] - 0.048, y + 0.24, p[2] - 0.048],
        [p[0] + 0.048, y + 1.04, p[2] + 0.048],
        'trim',
        colors.trim,
      );
    }
}
function gallery(o, y, front, level, chamfer = false) {
  if (!chamfer) deck(o, y, front, 9.65, 3.8, level);
  else {
    const ring = (h) =>
      [
        [-3.8, h, 2.3],
        [-2.7, h, front],
        [2.7, h, front],
        [3.8, h, 2.3],
        [3.8, h, 9.65],
        [-3.8, h, 9.65],
      ].reverse();
    loft(o, 'concrete', [ring(y - 0.32), ring(y)], colors.concrete);
  }
  if (level === 0) return;
  const polygon = chamfer
    ? [
        [-3.8, 2.3],
        [-2.7, front],
        [2.7, front],
        [3.8, 2.3],
        [3.8, 9.65],
        [-3.8, 9.65],
      ]
    : [
        [-3.8, front],
        [3.8, front],
        [3.8, 9.65],
        [-3.8, 9.65],
      ];
  for (let i = 0; i < polygon.length; i++)
    rail(o, polygon[i], polygon[(i + 1) % polygon.length], y, level);
  if (front < 1)
    for (const x of [-3.05, 3.05])
      rod(o, [x, y - 1.8, 2.3], [x, y - 0.35, front + 0.7], 0.44, 0.44);
}
function ringWheel(o, y, z, level) {
  const r = 2.5,
    n = [10, 12, 36, 48][level],
    half = 0.18;
  for (let i = 0; i < n; i++) {
    const a = (i / n) * tau,
      b = ((i + 1) / n) * tau;
    const p = (x, r, t) => [x, y + r * Math.cos(t), z + r * Math.sin(t)];
    for (const [ra, rb, x0, x1] of [
      [r, r, -half, half],
      [r - 0.17, r - 0.17, half, -half],
      [r - 0.17, r, half, half],
      [r, r - 0.17, -half, -half],
    ]) {
      const q = [p(x0, ra, a), p(x0, ra, b), p(x1, rb, b), p(x1, rb, a)];
      quad(o, 'iron', q, normalFor(...q), colors.iron);
    }
    if (level > 1)
      for (const x of [-half, half]) {
        const q = [
          p(x - 0.025, r + 0.035, a),
          p(x - 0.025, r + 0.035, b),
          p(x + 0.025, r + 0.035, b),
          p(x + 0.025, r + 0.035, a),
        ];
        quad(o, 'iron', q, normalFor(...q), colors.edge);
      }
  }
  tube(o, 'iron', [-1, y, z], [1, y, z], 0.18, colors.iron, [5, 8, 12, 16][level]);
  for (let j = 0; j < [4, 4, 8, 10][level]; j++) {
    const a = (j / [4, 4, 8, 10][level]) * tau;
    rod(
      o,
      [0, y, z],
      [0, y + Math.cos(a) * (r - 0.1), z + Math.sin(a) * (r - 0.1)],
      level ? 0.1 : 0.18,
      0.12,
      'iron',
      colors.iron,
    );
  }
  for (const x of [-0.85, 0.85])
    for (const dz of [-2, 2])
      rod(o, [x, y - 3.3, z + dz], [x, y - 0.12, z], 0.18, 0.25, 'iron', colors.iron);
  if (level > 0)
    for (const x of [-0.85, 0.85])
      block(o, [x - 0.3, y - 0.45, z - 0.45], [x + 0.3, y + 0.05, z + 0.45], 'iron', colors.iron);
}
function stairs(o, level) {
  if (level === 0) return;
  const levels = [1.8, 8.7, 12.1, 17.1, 20.8, 25.2, 32.7, 39.3];
  for (let j = 1; j < levels.length; j++) {
    const lo = levels[j - 1],
      hi = levels[j],
      mid = (hi + lo) / 2;
    for (let side = 0; side < 2; side++) {
      const x = side ? 1.25 : 2.35,
        start = side ? 8.8 : 3.1,
        end = side ? 3.1 : 8.8,
        y0 = side ? mid : lo,
        y1 = side ? hi : mid;
      for (const dx of [-0.42, 0.42])
        rod(o, [x + dx, y0, start], [x + dx, y1, end], 0.11, 0.2, 'iron', colors.iron);
      if (level > 1) {
        const count = Math.ceil((y1 - y0) / 0.22);
        for (let k = 0; k < count; k++) {
          const t = (k + 0.5) / count,
            z = start + (end - start) * t,
            y = y0 + (y1 - y0) * t;
          block(
            o,
            [x - 0.42, y - 0.055, z - 0.16],
            [x + 0.42, y + 0.055, z + 0.16],
            'iron',
            colors.iron,
          );
        }
      } else rod(o, [x, y0, start], [x, y1, end], 0.8, 0.09, 'iron', colors.iron);
      for (const dx of [-0.46, 0.46]) {
        rod(o, [x + dx, y0 + 1, start], [x + dx, y1 + 1, end], 0.04, 0.04, 'iron', colors.iron);
        if (level > 2)
          for (let k = 0; k < 5; k++) {
            const t = k / 4,
              z = start + (end - start) * t,
              y = y0 + (y1 - y0) * t;
            rod(o, [x + dx, y, z], [x + dx, y + 1, z], 0.04, 0.04, 'iron', colors.iron);
          }
      }
    }
    block(o, [0.77, mid - 0.12, 8.5], [2.85, mid, 9.0], 'iron', colors.iron);
  }
}
function build(o, level) {
  // Exact stock envelope fixes plan scale; concrete member and gallery dimensions are photo-proportioned.
  for (let k = 0; k < 8; k++) {
    const x = k < 4 ? -3.05 : 3.05,
      z = [-12.1, 2.3, 9.2, 12.5][k % 4];
    if (level > 0)
      block(
        o,
        [x - 0.67, footingBase[k], z - 0.7],
        [x + 0.67, footingBase[k] + 0.6, z + 0.7],
        'concrete',
        colors.dark,
      );
  }
  for (const x of [-3.05, 3.05]) {
    const side = x < 0 ? 0 : 4;
    for (const [z, i] of [
      [2.3, 1],
      [9.2, 2],
    ])
      block(o, [x - 0.42, footingBase[side + i], z - 0.44], [x + 0.42, 39.7, z + 0.44]);
    rod(o, [x, footingBase[side], -12.1], [x, 25.1, 2.6], 1.0, 1.45);
    block(o, [x - 0.47, footingBase[side + 3], 12.15], [x + 0.47, 10.1, 12.85]);
    for (const y of [1.8, 8.7, 12.1, 20.8, 39.3])
      block(o, [x - 0.38, y - 0.6, 2.3], [x + 0.38, y, 9.2]);
    // The stair bay and split upper side elevations remain visibly open.
    if (level > 0)
      for (const z of [4.5, 6.9]) block(o, [x - 0.23, 12.1, z - 0.23], [x + 0.23, 39.3, z + 0.23]);
    if (level > 0)
      for (const top of [24.7, 32.2, 39.3])
        for (const [a, b] of [
          [2.75, 4.27],
          [4.73, 6.67],
          [7.13, 8.76],
        ])
          arch(o, x, a, b, top, 0.46, 0.35, level > 1 ? 5 : 2);
    rod(o, [x, 8.7, -7.1], [x, 8.7, 12.65], 0.6, 0.72);
    if (level > 1) {
      block(o, [x - 0.58, 10.05, 12.05], [x + 0.58, 10.23, 12.95], 'trim', colors.trim);
      block(o, [x - 0.52, 9.8, 12.1], [x + 0.52, 10.05, 12.9], 'trim', colors.trim);
    }
  }
  for (const y of [1.8, 8.7, 12.1, 20.8, 39.3])
    for (const z of [2.3, 9.2]) block(o, [-3.05, y - 0.65, z - 0.4], [3.05, y, z + 0.4]);
  rod(o, [-3.05, 8.7, -7.1], [3.05, 8.7, -7.1], 0.65, 0.75);
  gallery(o, 17.1, -3.1, level);
  gallery(o, 25.2, -0.7, level);
  gallery(o, 32.7, 1.05, level, true);
  // Floor rings leave the center open, rather than a solid box or filled shaft.
  if (level > 0)
    for (const y of [1.8, 8.7, 12.1, 20.8]) {
      block(o, [-3.2, y - 0.2, 2.1], [-1.35, y, 9.4]);
      block(o, [1.35, y - 0.2, 2.1], [3.2, y, 9.4]);
      rail(o, [-3.0, 9.5], [3.0, 9.5], y, level, false);
    }
  block(o, [-3.95, 39.7, 1.4], [3.95, 40.0, 10.1], 'trim', colors.trim);
  block(o, [-3.8, 40.0, 1.55], [3.8, 40.2, 9.95], 'concrete', colors.dark);
  if (level > 0) {
    for (const x of [-3.85, 3.85])
      block(o, [x - 0.06, 40.0, 1.45], [x + 0.06, 40.29, 10.05], 'trim', colors.trim);
    for (const z of [1.5, 10.0])
      block(o, [-3.85, 40.0, z - 0.06], [3.85, 40.29, z + 0.06], 'trim', colors.trim);
  }
  ringWheel(o, 28.4, 5.7, level);
  ringWheel(o, 36, 5.7, level);
  stairs(o, level);
  if (level > 2) {
    // Existing shallow panel relief and concrete ledge bands; not invented graffiti text.
    for (const x of [-3.5, 3.5])
      for (const y of [1.8, 8.7, 12.1, 17.1, 20.8, 25.2, 32.7])
        block(o, [x - 0.035, y - 0.5, 2.8], [x + 0.035, y - 0.44, 8.7], 'trim', colors.edge);
  }
}
export const buildSkyline = (o) => build(o, 0);
export const buildDistrict = (o) => build(o, 1);
export const buildStreet = (o) => build(o, 2);
export const buildCloseup = (o) => build(o, 3);
export const buildMaster = buildCloseup;
