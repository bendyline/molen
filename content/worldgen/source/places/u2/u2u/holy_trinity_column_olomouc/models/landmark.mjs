import {
  beam,
  beamPath,
  loft,
  radialRing,
  sphere,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  facade,
  fbox,
  lathe,
  outwardRing,
  quad4,
  rgb,
  extrude as ringWall,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  base: { slot: 'foundation', graph: 'stone_sandstone', roughness: 0.94 },
  ashlar: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.87 },
  dressed: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.88 },
  statuary: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.88 },
  iron: { slot: 'door', graph: 'metal_painted', roughness: 0.69, metallic: 0.45 },
  gilding: { slot: 'trim', graph: 'metal_bronze_cast', roughness: 0.43, metallic: 0.52 },
};

const { outline, parts, lowerStatues, middleStatues, frontAngleDegreesEastToSouth, height } = site;
const tau = 2 * Math.PI;
const front = (frontAngleDegreesEastToSouth / 360) * tau;
const stone = rgb('cbbda0');
const edge = rgb('d3c4a6');
const tread = rgb('a99c86');
const shadow = rgb('a79a80');
const sculpture = rgb('c6b69b');
const iron = rgb('3d392e');
const dark = rgb('252820');
const gold = rgb('e9bb60');
const brightGold = rgb('f1cb78');
const mutedGold = rgb('c49949');
const fade = (color, amount) => color.map((c) => c * amount);
const at = (t, r, y) => [Math.cos(t) * r, y, Math.sin(t) * r];
const scaled = (p, k) => p.map((v) => v * k);
const offset = (ring, p, k) => ring.map((q) => q.map((v, i) => p[i] + (v - p[i]) * k));
const reduced = (ring, count) =>
  ring.filter(
    (_, i) => Math.floor((i * count) / ring.length) !== Math.floor(((i - 1) * count) / ring.length),
  );
const center = (ring) => ring[0].map((_, k) => ring.reduce((s, q) => s + q[k], 0) / ring.length);
const bearing = (p) => Math.atan2(p[1], p[0]);
const wrapped = (a) => Math.atan2(Math.sin(a), Math.cos(a));
const along = (a) => [Math.sin(a), -Math.cos(a)];
const face = (a, r) => facade([Math.cos(a) * r, Math.sin(a) * r], along(a));
const pathRing = (ring, y, scale = 1) =>
  outwardRing(ring).map(([x, z]) => [x * scale, y, z * scale]);

function extrude(out, slot, ring, low, high, color) {
  ringWall(out, slot, ring, low, high, color, { top: false });
  const top = pathRing(ring, high);
  const [x, z] = center(ring);
  for (let i = 0; i < top.length; i++) {
    tri(out, slot, [x, high, z], top[i], top[(i + 1) % top.length], color);
  }
}

function band(out, slot, ring, tiers, tint) {
  // An open molding loft leaves top and bottom to the adjoining stone courses.
  loft(
    out,
    slot,
    tiers.map(([y, k]) => pathRing(ring, y, k)),
    tint,
    { cap: false },
  );
}

function plinth(out, level) {
  const ringSteps = [parts['690'], parts['689']];
  const foot = reduced(outline, [20, 37, 74, 102][level]);
  for (const [i, raw] of ringSteps.entries()) {
    const ring = level === 0 ? reduced(raw, 10) : raw;
    const bottom = i === 0 ? -0.17 : 0.24;
    const top = i === 0 ? 0.24 : 0.49;
    extrude(out, 'base', ring, bottom, top, tread);
    if (level > 1)
      band(
        out,
        'dressed',
        ring,
        [
          [top - 0.045, 1],
          [top - 0.017, 1.006],
          [top + 0.012, 1.001],
        ],
        edge,
      );
  }
  extrude(out, 'base', foot, 0.486, level === 0 ? 1.18 : 0.97, shadow);
  if (level === 0) return;
  extrude(
    out,
    'dressed',
    foot.map((pt) => scaled(pt, 0.972)),
    0.965,
    1.18,
    tread,
  );
  const D = face(front, 0);
  for (let i = 0; i < 6; i++) {
    const far = 6.88 - i * 0.49,
      near = far - (i === 5 ? 1.04 : 0.55);
    fbox(
      out,
      'base',
      D,
      -1.1,
      1.1,
      0.487,
      0.618 + i * 0.185,
      near,
      far,
      fade(tread, 0.97 + i * 0.017),
    );
  }
  if (level >= 2)
    for (let i = 0; i < 12; i++) {
      const k = (i * tau) / 12 + 0.104,
        r = 9.52;
      if (Math.abs(wrapped(k - front)) < 0.17) continue;
      const p = at(k, r, 0.246);
      lathe(
        out,
        'base',
        [p[0], p[2]],
        [
          [0.245, 0.17, 0.17],
          [0.34, 0.158, 0.158],
          [0.62, 0.115, 0.115],
          [0.71, 0.128, 0.128],
          [0.82, 0.075, 0.075],
        ],
        4,
        shadow,
      );
    }
  const ring = pathRing(reduced(outline, [0, 24, 43, 67][level]), 0, 0.965);
  const inSteps = (p) => Math.abs(wrapped(Math.atan2(p[2], p[0]) - front)) < 0.27;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    if (inSteps(a) || inSteps(b)) continue;
    const cap = (p, y) => [p[0], y, p[2]];
    beam(out, 'dressed', cap(a, 1.92), cap(b, 1.92), 0.24, 0.125, edge);
    if (level <= 2 && i % 2 !== 0) continue;
    const baluster = [
      [1.17, 0.09, 0.09],
      [1.31, 0.115, 0.115],
      [1.48, 0.072, 0.072],
      [1.76, 0.084, 0.084],
      [1.9, 0.115, 0.115],
    ];
    lathe(
      out,
      'dressed',
      [a[0], a[2]],
      level <= 2 ? [baluster[0], baluster[2], baluster[4]] : baluster,
      [0, 4, 5, 6][level],
      edge,
    );
  }
  for (const s of [-1, 1]) {
    const rail = [
      [s * 1.18, 0.71, 7.02],
      [s * 1.22, 1.39, 5.77],
      [s * 1.19, 2.16, 4.1],
    ].map(([u, y, z]) => D.P(u, y, z));
    beamPath(out, 'dressed', rail, 0.225, 0.16, edge);
    for (let i = 0; i < 3; i++) {
      const depth = 6.65 - i * 0.91,
        y = 0.57 + i * 0.2;
      fbox(
        out,
        'dressed',
        D,
        s * 1.21 - 0.107,
        s * 1.21 + 0.107,
        y,
        1.0 + i * 0.46,
        depth - 0.095,
        depth + 0.095,
        shadow,
      );
    }
  }
}

const lower = [
  [1.17, 1.07],
  [1.45, 1.055],
  [1.63, 1],
  [5.83, 1],
  [6.02, 1.075],
  [6.3, 1.075],
  [6.6, 0.97],
];
const middle = [
  [6.08, 1.11],
  [6.49, 1.12],
  [6.83, 1.04],
  [7.06, 1.045],
  [10.78, 1],
  [11.08, 1.075],
  [11.31, 1.099],
  [11.57, 0.94],
];
const neck = [
  [10.6, 1.07],
  [11.26, 1.12],
  [11.53, 1.07],
  [12.1, 1.005],
  [13.72, 1.02],
  [14.09, 1.12],
  [14.41, 0.95],
  [14.88, 0.95],
];
const crownStone = [
  [14.19, 1.12],
  [14.63, 1.23],
  [14.99, 1.14],
  [15.39, 1.1],
  [17.07, 1],
  [17.48, 1.18],
  [17.74, 1.2],
  [18.38, 1.03],
  [19.04, 0.86],
  [19.49, 0.8],
];

function masonryTier(out, key, rows, level, tint) {
  const ring = outwardRing(level === 0 ? reduced(parts[key], key === '674' ? 10 : 7) : parts[key]);
  const samples =
    level === 0
      ? [rows[0], rows[Math.floor(rows.length / 2)], rows.at(-1)]
      : level === 1
        ? rows.filter((_, i) => i === 0 || i === rows.length - 1 || i % 2 === 0)
        : rows;
  band(out, 'ashlar', ring, samples, tint);
  const [topY, k] = rows.at(-1);
  extrude(
    out,
    'dressed',
    ring.map((p) => scaled(p, k)),
    topY - 0.04,
    topY,
    edge,
    { top: true },
  );
  if (level < 3) return;
  const bands = level === 2 ? 1 : 3;
  for (let i = 1; i <= bands; i++) {
    const y = samples[0][0] + ((samples.at(-1)[0] - samples[0][0]) * i) / (bands + 1);
    const a = samples.findLast((r) => r[0] <= y),
      b = samples.find((r) => r[0] >= y);
    const t = a[0] === b[0] ? 0 : (y - a[0]) / (b[0] - a[0]);
    const k0 = a[1] + (b[1] - a[1]) * t;
    band(
      out,
      'dressed',
      ring,
      [
        [y - 0.01, k0 * 1.003],
        [y + 0.012, k0 * 1.005],
      ],
      fade(shadow, 0.98),
    );
  }
}

function escutcheon(out, D, y, z, size, level) {
  const points = [
    [-1, 0.41],
    [-1, -0.1],
    [-0.55, -0.6],
    [0, -1],
    [0.55, -0.6],
    [1, -0.1],
    [1, 0.41],
    [0.45, 0.71],
    [0, 0.55],
    [-0.45, 0.71],
  ];
  const c = D.P(0, y, z + 0.145 * size);
  for (let i = 0; i < points.length; i++) {
    const [u, v] = points[i],
      [w, t] = points[(i + 1) % points.length];
    tri(
      out,
      'dressed',
      c,
      D.P(u * size, y + v * size, z),
      D.P(w * size, y + t * size, z),
      i % 2 ? edge : sculpture,
    );
  }
  if (level < 2) return;
  for (const s of [-1, 1]) {
    const F = D.P(s * size * 0.82, y + 0.22 * size, z + 0.12 * size);
    sphere(out, 'statuary', F, [0.15 * size, 0.17 * size, 0.15 * size], edge, 6, 3);
  }
}

function opening(out, D, y, width, rise, depth, level, isDoor) {
  const segments = level < 2 ? 5 : level === 2 ? 7 : 10;
  const arches = Array.from({ length: segments + 1 }, (_, i) => {
    const a = (i * Math.PI) / segments;
    return [Math.cos(a) * width, rise + Math.sin(a) * width];
  });
  const room = [[width, 0], ...arches, [-width, 0]];
  const p = (x, h, d) => D.P(x, y + h, depth + d);
  const midpoint = p(0, 0.62 * rise, 0.018);
  for (let i = 0; i < room.length; i++) {
    const [x, h] = room[i],
      [v, w] = room[(i + 1) % room.length];
    tri(out, 'iron', midpoint, p(v, w, 0.018), p(x, h, 0.018), dark);
    if (i === room.length - 1) continue;
    const h0 = h >= rise ? rise + ((h - rise) * (width + 0.17)) / width : h - 0.022;
    const h1 = w >= rise ? rise + ((w - rise) * (width + 0.17)) / width : w - 0.022;
    quad4(
      out,
      'dressed',
      p(x, h, 0.041),
      p(v, w, 0.041),
      p((v * (width + 0.17)) / width, h1, 0.115),
      p((x * (width + 0.17)) / width, h0, 0.115),
      edge,
    );
  }
  if (level < 2) return;
  const barCount = level === 2 && !isDoor ? 1 : 3;
  for (let i = -barCount; i <= barCount; i++) {
    const u = i * width * 0.213;
    const archTop = rise + Math.sqrt(width * width - u * u) - 0.04;
    beam(out, 'iron', p(u, 0.035, 0.04), p(u, archTop, 0.041), 0.03, 0.037, iron);
  }
  if (isDoor)
    for (const h of [0.3, 0.95, 1.6, 2.02])
      beam(out, 'iron', p(-width, h, 0.037), p(width, h, 0.037), 0.048, 0.037, iron);
}

function architecture(out, level) {
  masonryTier(out, '674', lower, level, stone);
  masonryTier(out, '667', middle, level, stone);
  masonryTier(out, '687', neck, level, stone);
  masonryTier(out, '688', crownStone, level, fade(stone, 0.98));
  if (level === 0) return;
  for (let i = 0; i < 6; i++) {
    const t = front + (i * tau) / 6,
      D = face(t, 3.2),
      M = face(t, 2.58);
    const chapel = i === 0;
    opening(
      out,
      D,
      chapel ? 1.52 : 2.78,
      chapel ? 0.57 : 0.44,
      chapel ? 1.98 : 0.55,
      0.22,
      level,
      chapel,
    );
    escutcheon(out, D, 5.16, 0.34, 0.5, level);
    if (chapel) fbox(out, 'dressed', D, -0.46, 0.46, 4.12, 4.35, 0.25, 0.36, edge);
    opening(out, M, 8.53, 0.36, 0.38, 0.25, level, false);
    if (level < 2) continue;
    escutcheon(out, M, 9.77, 0.34, 0.49, level);
    const T = face(t, 1.72);
    opening(out, T, 12.85, 0.31, 0.25, 0.16, level === 2 ? 1 : level, false);
    if (level === 3) escutcheon(out, T, 14.4, 0.24, 0.28, level);
  }
}

const saintPoses = [
  [0.12, -0.27, 0.1, 0],
  [-0.13, -0.07, 0.42, 1],
  [0.16, 0.18, -0.16, 2],
  [0.12, -0.31, 0.22, 1],
  [-0.14, 0.29, -0.36, 0],
  [0.19, -0.17, 0.3, 2],
];

function figure(out, slot, position, angle, h, pose, level, tint, wings = false) {
  const [x, y, z] = position,
    [lean, armLeft, armRight, headwear] = pose;
  const sp = Math.sin(angle),
    cp = Math.cos(angle);
  const point = (u, v, d) => [x + (sp * u + cp * d) * h, y + v * h, z + (-cp * u + sp * d) * h];
  const widths =
    level === 0
      ? [
          [0, 0.14],
          [0.85, 0.111],
        ]
      : level === 1
        ? [
            [0, 0.184],
            [0.67, 0.188],
            [0.83, 0.117],
          ]
        : [
            [0, 0.176],
            [0.15, 0.184],
            [0.39, 0.137],
            [0.57, 0.131],
            [0.69, 0.175],
            [0.794, 0.152],
            [0.855, 0.095],
          ];
  const sides = [3, 4, 7, 10][level];
  const cloth = widths.map(([v, w], j) =>
    Array.from({ length: sides }, (_, i) => {
      const t = (-i * tau) / sides;
      const fold = 1 + 0.12 * Math.cos(t * 3 + j * 0.86) + 0.075 * Math.sin(t * 2 - j * 0.91);
      return point(
        w * fold * Math.cos(t) + lean * v * v * 0.43,
        v,
        w * 0.62 * fold * Math.sin(t) + 0.05 * Math.sin(j * 0.8),
      );
    }),
  );
  loft(out, slot, cloth, tint, { cap: false });
  const head = point(lean * 0.3, 0.907, 0.055);
  if (level === 0) {
    lathe(
      out,
      slot,
      [head[0], head[2]],
      [
        [y + 0.855 * h, 0.09 * h, 0.09 * h],
        [y + h, 0, 0],
      ],
      4,
      tint,
      { capTop: true },
    );
    return;
  }
  sphere(
    out,
    slot,
    head,
    [h * 0.087, h * 0.094, h * 0.079],
    fade(tint, 1.028),
    level === 1 ? 5 : 7,
    level > 2 ? 5 : 3,
  );
  if (headwear > 0 && level > 1) {
    lathe(
      out,
      slot,
      [head[0], head[2]],
      [
        [head[1] + 0.042 * h, 0.093 * h, 0.092 * h],
        [head[1] + (headwear === 1 ? 0.17 : 0.075) * h, 0.049 * h, 0.042 * h],
      ],
      6,
      fade(tint, 0.97),
    );
  }
  for (const s of [-1, 1]) {
    const rotation = s === -1 ? armLeft : armRight;
    const shoulder = point(0.128 * s + lean * 0.18, 0.735, 0.022),
      elbow = point(
        s * (0.225 + Math.abs(rotation) * 0.11),
        0.535 + 0.32 * Math.abs(rotation),
        0.06,
      ),
      hand = point(s * (0.229 + rotation * 0.1), 0.605 + 0.51 * rotation, 0.147 + rotation * 0.14);
    if (level === 1) {
      beam(out, slot, shoulder, hand, 0.094 * h, 0.097 * h, tint);
      continue;
    }
    beam(out, slot, shoulder, elbow, 0.115 * h, 0.115 * h, tint);
    beam(out, slot, elbow, hand, 0.076 * h, 0.077 * h, fade(tint, 0.99));
    if (level > 1)
      sphere(out, slot, hand, [0.047 * h, 0.049 * h, 0.046 * h], fade(tint, 1.03), 5, 3);
  }
  if (level > 1) {
    for (const s of [-1, 1]) {
      const start = point(0.081 * s, 0.045, 0.045),
        end = point(0.089 * s, 0.029, 0.134);
      beam(out, slot, start, end, 0.105 * h, 0.055 * h, fade(tint, 0.97));
    }
  }
  if (wings)
    for (const s of [-1, 1]) {
      const w0 = point(s * 0.125, 0.58, -0.035),
        w1 = point(s * 0.46, 0.95, -0.075),
        w2 = point(s * 0.61, 0.71, -0.055),
        w3 = point(s * 0.41, 0.32, -0.024),
        w4 = point(s * 0.18, 0.43, -0.044);
      const reverse = s === 1;
      for (const [a, b, c] of [
        [w0, w1, w2],
        [w0, w2, w3],
        [w0, w3, w4],
      ]) {
        tri(out, slot, a, b, c, fade(tint, 0.97));
        tri(out, slot, a, c, b, fade(tint, 0.95));
      }
      if (level > 1)
        for (let i = 0; i < 4; i++) {
          const feather = point(s * (0.46 + 0.032 * i), 0.91 - 0.111 * i, -0.059);
          beam(
            out,
            slot,
            point(s * 0.16, 0.54 - i * 0.032, -0.031),
            feather,
            0.027 * h,
            0.041 * h,
            reverse ? brightGold : tint,
          );
        }
    }
}

function statues(out, level) {
  const upperStatues = middleStatues.map((p) => scaled(p, 0.68));
  for (const [tier, offsets] of [lowerStatues, middleStatues, upperStatues].entries()) {
    const podiumY = [1.12, 6.25, 11.86][tier],
      podiumTop = [4.25, 9.8, 15.36][tier];
    for (const [i, p] of offsets.entries()) {
      const a = bearing(p);
      const r = level > 0 && tier === 0 ? 0.62 : tier === 1 ? 0.57 : 0.51;
      const feet = podiumTop + 0.11;
      const tint = fade(sculpture, [1.01, 0.975, 1.025, 0.99][(i + tier) % 4]);
      const geoKey = (tier === 0 ? [686, 681, 682, 683, 684, 685] : [680, 675, 676, 677, 678, 679])[
        i
      ];
      const sample = parts[String(geoKey)];
      const baseRing =
        tier < 2
          ? offset(sample, center(sample), tier === 0 ? 1 : 0.98)
          : radialRing(0, r, r, 6, p, a).map((q) => [q[0], q[2]]);
      const rim = level === 0 ? reduced(baseRing, 3) : baseRing;
      if (level === 0) ringWall(out, 'ashlar', rim, podiumY, podiumTop, tint, { top: false });
      else extrude(out, 'ashlar', rim, podiumY, podiumTop, tint);
      if (level > 1) {
        const F = face(a, Math.hypot(...p));
        band(
          out,
          'dressed',
          offset(rim, p, 1.1),
          [
            [podiumTop - 0.36, 1],
            [podiumTop - 0.18, 1],
            [feet, 1],
          ],
          edge,
        );
        fbox(
          out,
          'dressed',
          F,
          -0.39,
          0.39,
          podiumY + 0.1,
          podiumY + 0.31,
          r * 0.56,
          r * 1.16,
          edge,
        );
        if (level === 3 || i % 2 === 0) {
          const medal = F.P(0, (podiumTop + podiumY) / 2, r * 0.94);
          sphere(out, 'statuary', medal, [0.2, 0.28, 0.19], edge, 6, 4);
          for (const s of [-1, 1]) {
            const column = F.P(s * 0.37, podiumY, r * 0.86);
            lathe(
              out,
              'dressed',
              [column[0], column[2]],
              [
                [podiumY + 0.18, 0.09, 0.1],
                [podiumY + 0.4, 0.104, 0.1],
                [podiumTop - 0.47, 0.077, 0.073],
                [podiumTop - 0.35, 0.118, 0.11],
              ],
              5,
              edge,
            );
          }
        }
      }
      figure(
        out,
        'statuary',
        [p[0], feet, p[1]],
        a,
        [2.48, 2.32, 2.16][tier],
        saintPoses[(i + tier * 2) % 6],
        level,
        tint,
      );
      if (level > 1 && i % 2 === 0) {
        const D = face(a, Math.hypot(...p)),
          b = D.P(0.25, feet + 0.25, 0.25),
          t = D.P(0.49, feet + 2.33, 0.4);
        beam(out, 'statuary', b, t, 0.062, 0.062, edge);
        if (tier === 0) beam(out, 'statuary', t, D.P(0.13, feet + 2.22, 0.4), 0.065, 0.063, edge);
      }
    }
  }
  if (level < 2) return;
  for (let i = 0; i < 12; i++) {
    const t = front + (i * tau) / 12;
    figure(
      out,
      'statuary',
      at(t, i % 2 ? 4.58 : 2.45, i % 2 ? 1.11 : 9.92),
      t,
      1.24,
      saintPoses[i % 6],
      level === 3 ? 2 : 1,
      fade(sculpture, 0.995),
    );
    const m = at(t, i % 2 ? 2.65 : 1.92, i % 2 ? 8.43 : 13.48);
    sphere(out, 'statuary', m, [0.23, 0.35, 0.23], fade(edge, 0.985), level === 3 ? 8 : 5, 4);
  }
}

function flutedShaft(out, level) {
  const shaftRing = parts['666'];
  const foot = center(shaftRing),
    circum = 0.97;
  const rings = [
    [18.4, 1.24],
    [19.2, 1.25],
    [19.55, 0.91],
    [20.07, 0.82],
    [20.13, 0.78],
    [27.21, 0.66],
    [27.55, 0.78],
    [27.92, 0.98],
    [28.19, 0.99],
  ];
  for (const section of [rings.slice(0, 4), rings.slice(-3)]) {
    lathe(
      out,
      'dressed',
      foot,
      section.map(([y, r]) => [y, r * circum, r * circum]),
      [8, 12, 16, 24][level],
      edge,
      { capTop: true },
    );
  }
  const flutes = level === 0 ? 8 : level === 1 ? 12 : 18;
  const slices = level === 0 ? 1 : level === 1 ? 2 : 4;
  const radius = (t, r) =>
    r * (1 - (slices < 2 ? 0 : 0.102) * Math.sin(((t % slices) * Math.PI) / slices));
  const points = (y, r) =>
    Array.from({ length: flutes * slices }, (_, i) => {
      const q = at((-i * tau) / (flutes * slices), radius(i, r), y);
      return [q[0] + foot[0], q[1], q[2] + foot[1]];
    });
  loft(out, 'dressed', [points(20.05, 0.8), points(27.61, 0.772)], stone, { cap: false });
  if (level < 2) return;
  for (let i = 0; i < 8; i++) {
    const a = (i * tau) / 8;
    const s = at(a, 0.87, 28.02);
    sphere(out, 'statuary', s, [0.19, 0.35, 0.15], edge, level === 3 ? 9 : 6, 4);
  }
}

function gildedGroups(out, level) {
  const D = face(front, 0);
  const points = (u, y, d) => D.P(u, y, d);
  const poses = [
    [0.25, -0.45, 0.6, 0],
    [-0.22, 0.28, 0.62, 0],
    [0.13, 0.55, 0.26, 0],
  ];
  const put = (u, y, z, angle, h, i, wing = false) =>
    figure(
      out,
      'gilding',
      points(u, y, z),
      front + angle,
      h,
      poses[i],
      level,
      wing ? mutedGold : gold,
      wing,
    );
  for (const [u, y, z, angle, h, i, wing] of [
    [-0.66, 22.03, 1.1, -0.34, 1.27, 0, true],
    [0.69, 22.02, 1.12, 0.42, 1.2, 1, true],
    [0, 22.78, 1.12, 0, 1.46, 2, false],
    [-0.64, 28.71, 0.09, -0.5, 1.82, 0, false],
    [0.66, 28.81, 0.03, 0.43, 1.82, 1, false],
    [-0.04, 28.16, 0.95, 0, 1.18, 2, true],
  ])
    put(u, y, z, angle, h, i, wing);
  const small = level > 1 ? 9 : level === 1 ? 5 : 3;
  const rows = level > 1 ? 5 : 3;
  for (const [u, y, z, xs, ys, zs] of [
    [-0.29, 21.95, 1.04, 0.47, 0.31, 0.49],
    [0.39, 21.95, 1.12, 0.43, 0.33, 0.47],
    [-0.58, 28.43, 0.14, 0.48, 0.43, 0.49],
    [0.56, 28.44, 0.18, 0.52, 0.42, 0.47],
    [0, 30.36, 0.13, 0.36, 0.3, 0.27],
    [0.89, 29.9, 0.31, 0.27, 0.27, 0.27],
  ])
    sphere(out, 'gilding', points(u, y, z), [xs, ys, zs], mutedGold, small, rows);
  const crossA = points(-1.58, 28.71, 0.59),
    crossB = points(-2.46, 31.22, 0.42);
  beam(out, 'gilding', crossA, crossB, 0.117, 0.122, brightGold);
  beam(
    out,
    'gilding',
    points(-3.02, 30.29, 0.45),
    points(-1.35, 30.89, 0.54),
    0.116,
    0.133,
    brightGold,
  );
  const bladeA = points(0.47, 29.21, 0.76),
    bladeB = points(1.57, 30.71, 0.87);
  beam(out, 'gilding', bladeA, bladeB, 0.068, 0.043, gold);
  const sun = 31.0,
    r = 0.37,
    rays = level === 0 ? 10 : level === 1 ? 17 : 29;
  sphere(out, 'gilding', points(0, sun, 0.0), [r, r, 0.17], brightGold, small, rows);
  for (let i = 0; i < rays; i++) {
    const a = (i * tau) / rays,
      dx = Math.cos(a),
      dy = Math.sin(a),
      r2 = Math.min(1.1 + (i % 3) * 0.054, (height - sun) / Math.max(dy, 0.01));
    const start = points(r * dx, sun + r * dy, 0.03),
      tip = points(r2 * dx, sun + r2 * dy, 0.08 - 0.11 * Math.sin(i));
    if (level <= 1) {
      const edgeA = points(r * dx + 0.069 * dy, sun + r * dy - 0.069 * dx, 0.04),
        edgeB = points(r * dx - 0.069 * dy, sun + r * dy + 0.069 * dx, 0.04);
      tri(out, 'gilding', edgeA, edgeB, tip, brightGold);
      tri(out, 'gilding', edgeB, edgeA, tip, brightGold);
    } else beam(out, 'gilding', start, tip, 0.048 + 0.013 * (i % 2), 0.062, brightGold);
  }
  const dove = points(0, sun + 0.065, 0.19);
  for (const s of [-1, 1]) {
    const wing = points(s * 0.49, sun + 0.236, 0.21),
      back = points(s * 0.24, sun - 0.047, 0.29);
    tri(out, 'gilding', dove, wing, back, brightGold);
    tri(out, 'gilding', dove, back, wing, brightGold);
  }
}

export function build(out, level) {
  plinth(out, level);
  architecture(out, level);
  statues(out, level);
  flutedShaft(out, level);
  gildedGroups(out, level);
}

export const buildSkyline = outward((out) => build(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => build(out, 1), { maxTriangles: 4000 });
export const buildStreet = outward((out) => build(out, 2), { maxTriangles: 16000 });
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
