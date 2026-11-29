import {
  facade,
  fbox,
  quad4,
  rgb,
  roundArch,
  wallFace,
} from '../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { loft } from './surveyed-church-geometry.mjs';

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_sandstone_raw', roughness: 0.96 },
  dressed: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.94 },
  broken: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.99 },
  earth: { slot: 'wall', graph: 'earth_rammed', roughness: 0.98 },
  pavers: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.95 },
};

const sandstone = rgb('c0a37b');
const dressed = rgb('caaf86');
const recess = rgb('8d7456');
const broken = rgb('a99275');
const adobes = rgb('b29c7e');
const cuts = rgb('a18b6c');
const etched = rgb('b59a74');
const ashlar = rgb('b9a389');
const lerp = (a, b, t) => a + (b - a) * t;
const liftFrame = (frame, floor) => ({
  ...frame,
  P: (u, y, v) => frame.P(u, y + floor, v),
});

function groundLoft(out, F, slot, ring, levels, color, cap = false) {
  loft(
    out,
    slot,
    ring,
    levels.map(([y, scale]) => [y + F.floor, scale]),
    color,
    cap,
  );
}

const reliefOutlines = [
  [
    [0.49, 0.89],
    [0.44, 0.95],
    [0.39, 0.9],
    [0.38, 0.79],
    [0.48, 0.76],
    [0.55, 0.81],
    [0.49, 0.89],
  ],
  [
    [0.47, 0.76],
    [0.57, 0.68],
    [0.58, 0.52],
    [0.48, 0.39],
    [0.33, 0.41],
    [0.29, 0.55],
    [0.35, 0.73],
    [0.47, 0.76],
  ],
  [
    [0.32, 0.7],
    [0.17, 0.64],
    [0.09, 0.67],
    [0.04, 0.79],
  ],
  [
    [0.51, 0.71],
    [0.67, 0.66],
    [0.85, 0.74],
    [0.91, 0.85],
  ],
  [
    [0.3, 0.56],
    [0.17, 0.55],
    [0.07, 0.67],
  ],
  [
    [0.46, 0.42],
    [0.55, 0.3],
    [0.68, 0.23],
    [0.7, 0.07],
    [0.83, 0.07],
  ],
  [
    [0.34, 0.41],
    [0.32, 0.25],
    [0.21, 0.15],
    [0.15, 0.08],
    [0.03, 0.08],
  ],
  [
    [0.35, 0.91],
    [0.39, 0.98],
    [0.51, 0.99],
    [0.53, 0.87],
  ],
];

function relief(out, draw, span, height, level) {
  const [left, right] = span;
  const width = right - left;
  const point = (u, y) => draw(lerp(left, right, u), y * height);
  function stroke(a, b, t) {
    const dx = b[0] - a[0],
      dy = b[1] - a[1];
    const d = Math.hypot(dx, dy);
    const nx = (-dy * t) / d / width,
      ny = (dx * t) / d / height;
    quad4(
      out,
      'dressed',
      point(a[0] - nx, a[1] - ny),
      point(b[0] - nx, b[1] - ny),
      point(b[0] + nx, b[1] + ny),
      point(a[0] + nx, a[1] + ny),
      etched,
    );
  }
  for (const path of reliefOutlines)
    for (let i = 1; i < path.length; i++) stroke(path[i - 1], path[i], 0.018);
  if (level !== 3) return;
  for (const y of [0.052, 0.35, 0.63, 0.94]) {
    const leftEdge = y === 0.052 ? 0.035 : 0.72;
    stroke([leftEdge, y], [0.965, y], 0.018);
    for (let i = 0; i < 8; i++) {
      const u = 0.75 + i * 0.025;
      stroke([u, y + 0.02], [u - 0.006, y + 0.062], 0.013);
      stroke([u - 0.006, y + 0.062], [u + 0.009, y + 0.057], 0.013);
    }
  }
}

function pylonTower(out, F, gate, side, level) {
  const range = gate[side];
  const profile = gate[`${side}Profile`];
  const [u0, u1] = gate.u;
  const stations =
    level === 0
      ? profile.filter((_, i) => i === 0 || i === profile.length - 1 || i % 2 === 0)
      : profile;
  const mast = gate.mast && level > 0;
  const channels = mast
    ? side === 'left'
      ? [
          [0.65, 0.708],
          [0.87, 0.926],
        ]
      : [
          [0.087, 0.143],
          [0.304, 0.36],
        ]
    : [];
  const openings = channels.map(([left, right]) => ({
    left,
    right,
    sill: 0.19,
    head: 12.18,
    depth: 0.48,
  }));
  if (mast && side === 'left' && level > 1) {
    openings.push(
      { left: 0.644, right: 0.686, sill: 16.64, head: 17.97, depth: 1.21 },
      { left: 0.853, right: 0.899, sill: 16.72, head: 18.03, depth: 1.24 },
    );
  }
  const split = [
    ...new Set([
      ...stations.map(([t]) => t),
      ...openings.flatMap(({ left, right }) => [left, right]),
    ]),
  ].sort((a, b) => a - b);
  const min = -0.62;
  const at = (t) => {
    const i = profile.findIndex(([u]) => u >= t);
    if (i < 1) return profile[0][1];
    const [a, y] = profile[i - 1],
      [b, h] = profile[i];
    return lerp(y, h, (t - a) / (b - a));
  };
  const lift = (t, y) => lerp(range[0], range[1], 0.5 + (t - 0.5) * (1 - y * 0.0041));
  const ff = (t, y, d = 0) => F.P(u0 + y * 0.068 + d, y, lift(t, y));
  const back = (t, y) => F.P(u1 - y * 0.063, y, lift(t, y));
  const patch = (a, b, low, hiA, hiB, depth, slot, color) => {
    quad4(
      out,
      slot,
      ff(a, low, depth),
      ff(b, low, depth),
      ff(b, hiB, depth),
      ff(a, hiA, depth),
      color,
    );
  };
  for (let i = 1; i < split.length; i++) {
    const a = split[i - 1],
      b = split[i];
    const y = at(a),
      h = at(b);
    let below = min;
    for (const { left, right, sill, head, depth } of openings) {
      if (a < left || b > right) continue;
      patch(a, b, below, sill, sill, 0, 'stone', sandstone);
      patch(a, b, sill, head, head, depth, 'dressed', recess);
      if (a === left)
        quad4(
          out,
          'dressed',
          ff(a, sill),
          ff(a, sill, depth),
          ff(a, head, depth),
          ff(a, head),
          cuts,
        );
      if (b === right)
        quad4(
          out,
          'dressed',
          ff(b, sill, depth),
          ff(b, sill),
          ff(b, head),
          ff(b, head, depth),
          cuts,
        );
      quad4(out, 'dressed', ff(b, head), ff(a, head), ff(a, head, depth), ff(b, head, depth), cuts);
      quad4(
        out,
        'dressed',
        ff(a, sill),
        ff(b, sill),
        ff(b, sill, depth),
        ff(a, sill, depth),
        dressed,
      );
      below = head;
    }
    patch(a, b, below, y, h, 0, 'stone', sandstone);
    quad4(out, 'stone', back(b, min), back(a, min), back(a, y), back(b, h), sandstone);
    quad4(out, 'broken', ff(b, h), back(b, h), back(a, y), ff(a, y), broken);
  }
  quad4(out, 'stone', back(0, min), ff(0, min), ff(0, at(0)), back(0, at(0)), sandstone);
  quad4(out, 'stone', ff(1, min), back(1, min), back(1, at(1)), ff(1, at(1)), sandstone);
  if (gate.mast && level > 1) {
    const seen = side === 'left' ? [0.025, 0.6] : [0.41, 0.95];
    relief(out, (t, y) => ff(t, y + 0.76, -0.028), seen, 11.7, level);
  }
}

function gateway(out, F, gate, level) {
  pylonTower(out, F, gate, 'left', level);
  pylonTower(out, F, gate, 'right', level);
  if (!gate.lid) return;
  const [u0, u1] = gate.u;
  const left = gate.left[1];
  const right = gate.right[0];
  const apex = gate.mantle;
  fbox(out, 'stone', F, u0 + 0.7, u1 - 0.34, gate.lid, apex, left - 1.32, right + 1.32, sandstone, {
    bottom: level > 0,
  });
  fbox(
    out,
    'dressed',
    F,
    u0 + 0.17,
    u0 + 1.06,
    gate.lid - 0.09,
    apex - 0.42,
    left - 1.04,
    left,
    dressed,
  );
  fbox(
    out,
    'dressed',
    F,
    u0 + 0.17,
    u0 + 1.06,
    gate.lid - 0.09,
    apex - 0.42,
    right,
    right + 1.04,
    dressed,
  );
  for (const [a, b] of [
    [left - 1.28, left + 0.003],
    [right - 0.003, right + 1.28],
  ])
    fbox(out, 'dressed', F, u0 + 0.08, u1 - 0.25, -0.37, gate.lid + 0.12, a, b, dressed);
  fbox(
    out,
    'dressed',
    F,
    u0 - 0.21,
    u0 + 1.1,
    apex - 0.41,
    apex - 0.15,
    left - 1.63,
    right + 1.64,
    dressed,
  );
  if (level > 1) {
    const [x, , z] = F.P(u0 - 0.033, 0, 0);
    const reliefFrame = liftFrame(facade([x, z], F.normal), F.floor);
    const center = (left + right) * 0.5;
    fbox(
      out,
      'dressed',
      reliefFrame,
      center - 0.38,
      center + 0.38,
      apex - 1.07,
      apex - 0.61,
      0.03,
      0.09,
      broken,
    );
    for (const sign of [-1, 1]) {
      const a = center + sign * 0.26,
        b = center + sign * (right - left) * 0.49;
      const u = Math.min(a, b),
        v = Math.max(a, b);
      fbox(out, 'dressed', reliefFrame, u, v, apex - 0.89, apex - 0.77, 0.015, 0.08, broken);
    }
  }
}

function wallRun(out, F, wall, level) {
  const a = F.P(wall.a[0], 0, wall.a[1]);
  const b = F.P(wall.b[0], 0, wall.b[1]);
  const line = wallFace([a[0], a[2]], [b[0], b[2]]);
  const segments = level === 0 ? 1 : Math.min(18, Math.ceil(line.length / (level > 1 ? 5.7 : 23)));
  const width = wall.width / 2;
  const tint = wall.kind === 'earth' ? adobes : sandstone;
  const base = (t) => F.floor + lerp(wall.bases[0], wall.bases[1], t);
  const crown = (t) =>
    base(t) + wall.height * (0.91 + 0.088 * Math.sin(t * 8.1 + line.length * 0.22));
  const sample = (t, offset, y) => line.P(t * line.length, y, offset);
  for (let i = 1; i <= segments; i++) {
    const p = (i - 1) / segments,
      q = i / segments;
    for (const sign of [-1, 1]) {
      const a0 = sample(p, sign * width, base(p) - 0.59),
        b0 = sample(q, sign * width, base(q) - 0.59);
      const a1 = sample(p, sign * width * 0.78, crown(p)),
        b1 = sample(q, sign * width * 0.78, crown(q));
      if (sign > 0) quad4(out, wall.kind, a0, b0, b1, a1, tint);
      else quad4(out, wall.kind, b0, a0, a1, b1, tint);
    }
    quad4(
      out,
      wall.kind === 'earth' ? 'earth' : 'broken',
      sample(p, width * 0.78, crown(p)),
      sample(q, width * 0.78, crown(q)),
      sample(q, -width * 0.78, crown(q)),
      sample(p, -width * 0.78, crown(p)),
      wall.kind === 'earth' ? adobes : broken,
    );
  }
  for (const t of [0, 1]) {
    const cap = [
      sample(t, width, base(t) - 0.59),
      sample(t, -width, base(t) - 0.59),
      sample(t, -width * 0.78, crown(t)),
      sample(t, width * 0.78, crown(t)),
    ];
    quad4(out, wall.kind, ...(t === 0 ? cap.reverse() : cap), tint);
  }
}

function ring(x, z, r, count) {
  return Array.from({ length: count }, (_, i) => {
    const t = (i * Math.PI * 2) / count;
    return [x + r * Math.cos(t), z + r * Math.sin(t)];
  });
}

function osiride(out, F, item, level, mode) {
  const { u, v, h, r } = item;
  fbox(out, 'stone', F, u - r, u + r, -0.24, h, v - r, v + r, sandstone);
  const facing = -1;
  const [sx, , sz] = mode === 'habu' ? F.P(u, 0, v + facing * (r + 0.11)) : F.P(u - r - 0.11, 0, v);
  const plane = liftFrame(
    facade([sx, sz], mode === 'habu' ? F.along.map((n) => n * facing) : F.normal),
    F.floor,
  );
  if (level === 0) {
    fbox(
      out,
      'dressed',
      plane,
      -r * 0.38,
      r * 0.38,
      h * 0.18,
      h * 0.94,
      -r * 0.19,
      r * 0.46,
      dressed,
    );
    return;
  }
  const body = ring(sx, sz, r * 0.65, level > 1 ? 10 : 6);
  const width = r * 0.63;
  const torso = [
    [h * 0.09, 0.68],
    [h * 0.47, 0.73],
    [h * 0.65, 1.02],
    [h * 0.77, 0.76],
    [h * 0.8, 0.48],
  ];
  const head = [
    [h * 0.78, 0.43],
    [h * 0.805, 0.56],
    [h * 0.91, 0.63],
    [h * 0.96, 0.49],
    [h * 0.985, 0.35],
  ];
  const bands = (rows) => (level === 1 ? rows.filter((_, i) => i % 2 === 0) : rows);
  groundLoft(out, F, 'dressed', body, bands(torso), dressed);
  groundLoft(out, F, 'dressed', body, bands(head), dressed, true);
  const d = r * 0.57;
  for (const sign of [-1, 1]) {
    const a = -width * sign,
      b = width * 0.48 * sign;
    const lo = Math.min(a, b),
      hi = Math.max(a, b);
    quad4(
      out,
      'dressed',
      plane.P(lo, h * 0.54, d),
      plane.P(hi, h * 0.62, d),
      plane.P(hi, h * 0.667, d),
      plane.P(lo, h * 0.589, d),
      dressed,
    );
  }
  if (level > 1) {
    fbox(
      out,
      'dressed',
      plane,
      -width * 0.16,
      width * 0.16,
      h * 0.847,
      h * 0.887,
      r * 0.295,
      r * 0.465,
      dressed,
    );
    fbox(
      out,
      'dressed',
      plane,
      -width * 0.15,
      width * 0.15,
      h * 0.771,
      h * 0.844,
      r * 0.259,
      r * 0.381,
      cuts,
    );
    fbox(
      out,
      'dressed',
      plane,
      -width * 0.5,
      width * 0.5,
      h * 0.863,
      h * 0.89,
      r * 0.336,
      r * 0.389,
      broken,
    );
  }
}

function column(out, F, item, level, mode) {
  const { u, v, h, r, kind } = item;
  if (level === 0 && h < 2.75) return;
  if (kind === 'osiride') {
    osiride(out, F, item, level, mode);
    return;
  }
  if (kind === 'pillar') {
    fbox(out, 'stone', F, u - r, u + r, -0.21, h, v - r, v + r, sandstone);
    return;
  }
  const [x, , z] = F.P(u, 0, v);
  const perimeter = ring(x, z, r, [4, 6, 14, 20][level]);
  if (kind === 'stump') {
    groundLoft(
      out,
      F,
      'broken',
      perimeter,
      [
        [-0.28, 1.03],
        [h * 0.41, 0.98],
        [h, 0.81],
      ],
      broken,
      true,
    );
    return;
  }
  if (level === 0) {
    groundLoft(
      out,
      F,
      'stone',
      perimeter,
      [
        [-0.2, 0.99],
        [h, 1.18],
      ],
      sandstone,
      true,
    );
    return;
  }
  const shaft =
    level === 1
      ? [
          [-0.24, 1.18],
          [h * 0.1, 0.94],
          [h * 0.74, 0.77],
          [h * 0.94, 1.37],
          [h * 0.961, 1.37],
        ]
      : [
          [-0.24, 1.18],
          [h * 0.045, 1.18],
          [h * 0.11, 0.94],
          [h * 0.71, 0.76],
          [h * 0.78, 0.79],
          [h * 0.84, 1.06],
          [h * 0.935, 1.37],
          [h * 0.961, 1.37],
        ];
  groundLoft(out, F, 'stone', perimeter, shaft, sandstone, true);
  const box = r * 1.09;
  fbox(out, 'dressed', F, u - box, u + box, h * 0.948, h, v - box, v + box, dressed);
  if (level > 1)
    groundLoft(
      out,
      F,
      'dressed',
      perimeter,
      [
        [h * 0.144, 0.976],
        [h * 0.174, 0.983],
      ],
      dressed,
    );
}

function magazine(out, F, s, level) {
  let index = 0;
  for (let u = s.from; u < s.to; u += s.step, index++) {
    if (level === 0 && index % 3 !== 0) continue;
    const fragments = level < 2 ? 1 : 3;
    for (let i = 0; i < fragments; i++) {
      const width = (s.right - s.left) / fragments;
      const v = s.left + i * width;
      const gap = (i + index + s.seed) % 5 === 0 ? 2.45 : 0.12;
      const y = s.height * (0.69 + 0.18 * Math.sin(index * 2.17 + i * 0.83 + s.seed));
      fbox(
        out,
        'earth',
        F,
        u - 0.58,
        u + 0.58,
        s.base - 0.61,
        s.base + y,
        v,
        v + width - gap,
        adobes,
      );
    }
    if (level === 0 || !s.covered?.includes(index)) continue;
    const gap = s.step * 0.5 - 0.4;
    const arch = roundArch(gap, level === 1 ? 5 : level === 2 ? 8 : 14);
    for (let i = 1; i < arch.length; i++) {
      const [x, y] = arch[i - 1],
        [z, w] = arch[i];
      const p = (a, b, c) => F.P(u + gap + a, s.base + 1.23 + b * 0.58, c);
      const front = s.left + 3.74,
        back = s.right - 6.32;
      quad4(out, 'earth', p(x, y, back), p(z, w, back), p(z, w, front), p(x, y, front), adobes);
      quad4(
        out,
        'earth',
        p(z, w - 0.36, back),
        p(x, y - 0.36, back),
        p(x, y - 0.36, front),
        p(z, w - 0.36, front),
        recess,
      );
      for (const v of [front, back]) {
        const patch = [p(x, y - 0.36, v), p(z, w - 0.36, v), p(z, w, v), p(x, y, v)];
        quad4(out, 'earth', ...(v === front ? patch.reverse() : patch), adobes);
      }
    }
  }
}

function debris(out, F, fragment, level) {
  const { u, v, h, length, width, turn } = fragment;
  const [x, , z] = F.P(u, 0, v);
  const angle = Math.atan2(F.along[1], F.along[0]) + turn;
  const sides = [4, 8, 10, 13][level];
  const ring = Array.from({ length: sides }, (_, i) => {
    const t = (i * Math.PI * 2) / sides;
    const dx = length * 0.5 * Math.cos(t),
      dz = width * 0.5 * Math.sin(t),
      rough = 1 + 0.103 * Math.sin(t * 5.1);
    return [
      x + (dx * Math.cos(angle) - dz * Math.sin(angle)) * rough,
      z + (dx * Math.sin(angle) + dz * Math.cos(angle)) * rough,
    ];
  });
  const levels =
    level === 0
      ? [
          [-0.34, 1.03],
          [h, 0.68],
        ]
      : [
          [-0.34, 1.03],
          [h * 0.44, 1],
          [h * 0.85, 0.84],
          [h, 0.48],
        ];
  groundLoft(out, F, 'broken', ring, levels, broken, true);
}

export function buildTemple(out, site, level) {
  const { origin, axis, meters } = site.frame;
  const f = facade(origin, axis);
  const F = {
    ...f,
    floor: site.floor,
    P: (u, y, v) => f.P(u * meters, y + site.floor, v * meters),
  };
  const atGrade = ({ grade }) =>
    grade === undefined ? F : { ...liftFrame(F, grade), floor: F.floor + grade };
  for (const item of site.gates) gateway(out, atGrade(item), item, level);
  for (const item of site.walls) {
    if (level === 0 && item.height < 1.92) continue;
    wallRun(out, F, item, level);
  }
  for (const [i, item] of site.columns.entries()) {
    if (level === 0 && item.h < 4.2 && i % 2 === 1) continue;
    column(out, atGrade(item), item, level, site.mode);
  }
  for (const { u, v, y, h } of site.lintels)
    fbox(out, 'dressed', F, u[0], u[1], y, y + h, v[0], v[1], dressed);
  if (level > 0) {
    for (const { u, v, y, h } of site.slabs) {
      const y0 = y - site.floor;
      fbox(out, 'pavers', F, u[0], u[1], y0, y0 + h, v[0], v[1], ashlar);
    }
  }
  for (const item of site.magazines) magazine(out, F, item, level);
  for (const item of site.fragments) {
    if (level > 0 || item.h >= 2) debris(out, F, item, level);
  }
}
