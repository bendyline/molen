import {
  extrude,
  facade,
  fan,
  fbox,
  gableRoof,
  lathe,
  outwardRing,
  quad4,
  rgb,
  roundArch,
  spire,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import fit from './claver-fit.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.96 },
  trim: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.93 },
  stucco: { slot: 'wall', graph: 'plaster_lime', roughness: 0.92 },
  roofing: { slot: 'roof', graph: 'clay_fired', roughness: 0.92 },
  door: { slot: 'trim', graph: 'wood_vertical', roughness: 0.89 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.83 },
};
const stone = rgb('b6a17e'),
  cream = rgb('ddd0ab'),
  carved = rgb('c0ac8a');
const gold = rgb('e0c381'),
  oldTile = rgb('797772');
const oxblood = rgb('734737'),
  glass = rgb('625644'),
  iron = rgb('54534b');
const { east, south, outline, plan, floor } = fit;
const X = (x, z) => [x * east[0] + z * south[0], x * east[1] + z * south[1]];
const P = (x, y, z) => {
  const [a, b] = X(x, z);
  return [a, y, b];
};
const edgeEast = plan[4][0];
const naveWest = plan[0][0];
const front = facade(
  X(edgeEast, 0),
  south.map((v) => -v),
);
const tiers = [
  { arc: 3, sides: 8, level: 0, stone: 4 },
  { arc: 5, sides: 12, level: 1, stone: 6 },
  { arc: 9, sides: 20, level: 2, stone: 8 },
  { arc: 14, sides: 32, level: 3, stone: 12 },
];
const rect = (cx, cz, rx, rz) => [
  X(cx - rx, cz - rz),
  X(cx + rx, cz - rz),
  X(cx + rx, cz + rz),
  X(cx - rx, cz + rz),
];
function slab(out, cx, cz, rx, rz, y0, y1, tint) {
  const ring = rect(cx, cz, rx, rz);
  extrude(out, 'trim', ring, y0, y1, tint, { top: false });
  fan(
    out,
    'trim',
    ring
      .slice()
      .reverse()
      .map(([x, z]) => [x, y1, z]),
    tint,
  );
}

function barrier(out, F, left, right, low, high, holes, p) {
  const fill = (x0, x1, y0, y1) => {
    if (x1 - x0 > 0.001 && y1 - y0 > 0.001)
      quad4(out, 'stone', F.P(x0, y0), F.P(x1, y0), F.P(x1, y1), F.P(x0, y1), stone);
  };
  let start = left;
  for (const { u, y, w, h, r, solid = false } of holes) {
    const a = u - w * 0.5,
      b = u + w * 0.5,
      s = y + h - r;
    fill(start, a, low, high);
    fill(a, b, low, y);
    const arch = roundArch(w * 0.5, p.arc).map(([x, v]) => [u + x, s + (2 * v * r) / w]);
    for (let i = 1; i < arch.length; i++) {
      const [x, ya] = arch[i - 1],
        [q, yb] = arch[i];
      quad4(out, 'stone', F.P(x, ya), F.P(q, yb), F.P(q, high), F.P(x, high), stone);
      quad4(out, 'trim', F.P(q, yb), F.P(x, ya), F.P(x, ya, -0.53), F.P(q, yb, -0.53), carved);
    }
    quad4(out, 'trim', F.P(a, y), F.P(a, y, -0.53), F.P(a, s, -0.53), F.P(a, s), carved);
    quad4(out, 'trim', F.P(b, y, -0.53), F.P(b, y), F.P(b, s), F.P(b, s, -0.53), carved);
    if (solid) {
      fan(
        out,
        'door',
        [[a, y], [b, y], ...arch.slice().reverse()].map(([x, y]) => F.P(x, y, -0.53)),
        oxblood,
      );
    }
    if (p.level) {
      const outer = ([x, v], push) =>
        F.P(u + (x - u) * (1 + push / w), v + ((v - s) * push) / Math.max(r, 0.1), 0.21);
      for (let i = 1; i < arch.length; i++) {
        const a = arch[i - 1],
          b = arch[i];
        quad4(out, 'trim', outer(a, 0), outer(b, 0), outer(b, 0.25), outer(a, 0.25), carved);
      }
      for (const side of [-1, 1]) {
        const x = u + side * (w * 0.5 + 0.09);
        fbox(out, 'trim', F, x - 0.09, x + 0.09, y, s, 0, 0.21, carved);
      }
    }
    start = b;
  }
  fill(start, right, low, high);
}

function disk(
  out,
  F,
  u,
  y,
  outer,
  inner,
  p,
  { d = 0.2, tint = cream, fill = glass, panel = 'door' } = {},
) {
  const count = p.sides;
  const ring = (r, z) =>
    Array.from({ length: count }, (_, i) => {
      const a = (2 * Math.PI * i) / count;
      return F.P(u + r * Math.cos(a), y + r * Math.sin(a), z);
    });
  const a = ring(outer, d + 0.025),
    b = ring(inner, d + 0.025);
  fan(out, panel, ring(inner, d - 0.009), fill);
  for (let i = 0; i < count; i++) {
    const j = (i + 1) % count;
    quad4(out, 'trim', b[i], a[i], a[j], b[j], tint);
  }
}

function shaft(out, F, u, a, b, w, p) {
  fbox(out, 'trim', F, u - w * 0.38, u + w * 0.38, a + 0.3, b - 0.22, 0, 0.28, carved);
  if (p.level > 1) {
    fbox(out, 'trim', F, u - w * 0.53, u + w * 0.53, a, a + 0.3, 0, 0.4, stone);
    fbox(out, 'trim', F, u - w * 0.56, u + w * 0.56, b - 0.23, b, 0, 0.42, carved);
  }
}

function clockFront(out, p) {
  const left = -6.52,
    right = 6.4;
  barrier(
    out,
    front,
    left,
    right,
    -0.34,
    19.0,
    [{ u: 0, y: floor, w: 3.39, h: 5.5, r: 1.62, solid: true }],
    p,
  );
  fbox(out, 'trim', front, -2.25, 2.25, -0.24, 0.08, -0.06, 0.82, carved);
  fbox(out, 'trim', front, -2.09, 2.09, 0.08, floor, -0.06, 0.64, cream);
  fbox(out, 'trim', front, left, right, 18.7, 19.47, 0, 0.36, carved);
  disk(out, front, 0, 12.16, 1.77, 1.49, p);
  if (p.level) {
    for (const u of [-5.42, -3.96, 3.96, 5.42]) {
      shaft(out, front, u, 0.28, 8.4, 0.84, p);
      shaft(out, front, u, 8.83, 18.76, 0.88, p);
    }
    fbox(out, 'trim', front, left, right, 8.36, 8.88, 0, 0.42, carved);
    fbox(out, 'trim', front, -3.01, 3.01, 6.54, 6.95, 0.01, 0.44, carved);
    fbox(out, 'trim', front, -2.46, 2.46, 6.96, 7.18, 0.02, 0.35, cream);
    for (const u of [-2.12, 2.12]) {
      shaft(out, front, u, 0.31, 6.59, 0.5, p);
      lathe(
        out,
        'trim',
        [front.P(u, 0, 0.31)[0], front.P(u, 0, 0.31)[2]],
        [
          [7.12, 0.21, 0.21],
          [7.34, 0.24, 0.23],
          [7.51, 0.14, 0.14],
          [7.71, 0, 0],
        ],
        p.stone,
        carved,
      );
    }
    if (p.level > 1) {
      for (let i = 0; i < 12; i++) {
        const a = (i * Math.PI) / 6,
          da = 0.046;
        const pos = (r, b) => front.P(r * Math.cos(b), 12.16 + r * Math.sin(b), 0.251);
        quad4(
          out,
          'trim',
          pos(0.22, a - da),
          pos(1.45, a - da),
          pos(1.45, a + da),
          pos(0.22, a + da),
          cream,
        );
      }
    }
  }
  const d = 0.19;
  const wallShape = [
    [-5.2, 19.21],
    [5.2, 19.21],
    [4.14, 20.06],
    [2.84, 20.32],
    [2.03, 21.08],
    [1.65, 22.08],
    [0.95, 22.64],
    [0, 22.85],
    [-0.95, 22.64],
    [-1.65, 22.08],
    [-2.03, 21.08],
    [-2.84, 20.32],
    [-4.14, 20.06],
  ];
  for (let i = 2; i < wallShape.length; i++) {
    const [a, b, c] = [wallShape[0], wallShape[i - 1], wallShape[i]];
    tri(out, 'stucco', front.P(...a, d), front.P(...b, d), front.P(...c, d), gold);
    tri(out, 'stone', front.P(...c, -0.24), front.P(...b, -0.24), front.P(...a, -0.24), stone);
  }
  for (let i = 1; i < wallShape.length; i++) {
    const a = wallShape[i - 1],
      b = wallShape[i];
    quad4(
      out,
      'trim',
      front.P(...a, d + 0.102),
      front.P(...b, d + 0.102),
      front.P(...b, -0.24),
      front.P(...a, -0.24),
      cream,
    );
  }
  disk(out, front, 0, 20.9, 1.02, 0.72, p, { d: 0.327, fill: cream, panel: 'trim' });
  if (p.level) {
    const radial = (angle, r, d = 0.358) =>
      front.P(r * Math.cos(angle), 20.9 + r * Math.sin(angle), d);
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      quad4(
        out,
        'metal',
        radial(a - 0.04, 0.575),
        radial(a - 0.04, 0.666),
        radial(a + 0.04, 0.666),
        radial(a + 0.04, 0.575),
        iron,
      );
    }
    for (const [angle, length] of [
      [2.23, 0.48],
      [0.51, 0.61],
    ]) {
      quad4(
        out,
        'metal',
        radial(angle - 0.1, 0.035),
        radial(angle - 0.05, length),
        radial(angle + 0.05, length),
        radial(angle + 0.1, 0.035),
        iron,
      );
    }
  }
  if (p.level) {
    fbox(out, 'trim', front, -0.054, 0.054, 22.85, 24.12, 0.172, 0.37, cream);
    fbox(out, 'trim', front, -0.42, 0.42, 23.6, 23.76, 0.17, 0.37, cream);
  }
}

function turret(out, profile, p) {
  const {
    center: [cx, z],
    half: [rx, rz],
  } = profile;
  const y = 18.08;
  const ring = outwardRing(rect(cx, z, rx, rz));
  extrude(out, 'stone', ring, -0.3, y, stone, { top: false });
  for (let i = 0; i < ring.length; i++) {
    const F = wallFace(ring[i], ring[(i + 1) % ring.length]);
    const u = F.length * 0.5;
    const twin = F.normal[0] * east[0] + F.normal[1] * east[1] > 0.3;
    const centers = twin ? [u - 1.43, u + 1.43] : p.level ? [u] : [];
    barrier(
      out,
      F,
      0,
      F.length,
      y,
      23.72,
      centers.map((u) => ({ u, y: 18.56, w: twin ? 1.73 : 2.13, h: 3.15, r: 0.79 })),
      p,
    );
    if (p.level > 1 || (twin && p.level)) {
      for (const x of [0.52, F.length - 0.52]) shaft(out, F, x, 18.26, 23.04, 0.52, p);
      for (const h of [3.78, 10.96]) disk(out, F, u, h, 1.0, 0.67, p, { d: 0.067, tint: carved });
      fbox(out, 'trim', F, 0, F.length, 8.36, 8.88, 0, 0.29, carved);
      fbox(out, 'trim', F, 0, F.length, 16.56, 16.86, 0, 0.16, stone);
      fbox(out, 'metal', F, u - 0.51, u + 0.51, 14.04, 15.94, 0.04, 0.067, iron);
      for (const center of centers) {
        fbox(out, 'trim', F, center - 0.83, center + 0.83, 18.59, 18.75, 0.02, 0.243, carved);
        if (p.level > 1)
          for (let j = 0; j < 5; j++) {
            const u = center - 0.66 + j * 0.33;
            fbox(out, 'trim', F, u - 0.045, u + 0.045, 18.7, 19.13, 0.11, 0.245, cream);
          }
      }
    }
  }
  slab(out, cx, z, rx + 0.19, rz + 0.19, 17.91, 18.29, carved);
  slab(out, cx, z, rx + 0.19, rz + 0.19, 23.35, 23.94, carved);
  const c = X(cx, z);
  lathe(
    out,
    'roofing',
    c,
    [
      [23.92, 3.34, 3.19],
      [24.58, 3.27, 3.12],
      [25.52, 2.73, 2.63],
      [26.53, 0.63, 0.63],
    ],
    p.sides,
    oldTile,
    { capTop: true },
  );
  lathe(
    out,
    'trim',
    c,
    [
      [26.37, 0.66, 0.66],
      [27.72, 0.59, 0.59],
      [27.84, 0.77, 0.77],
    ],
    p.stone,
    carved,
  );
  if (p.level)
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI * 0.5;
      const F = facade(
        X(cx + 0.49 * Math.cos(a), z + 0.49 * Math.sin(a)),
        X(Math.sin(a), -Math.cos(a)),
      );
      disk(out, F, 0, 27.16, 0.16, 0.097, p, { d: 0.095, tint: cream });
    }
  spire(out, 'roofing', c, 0.75, p.stone, 27.84, 1.4, oldTile);
}

function structure(out, p) {
  const ring = outwardRing(outline);
  extrude(out, 'stone', ring, -3.19, -0.31, stone, { top: false });
  for (let i = 0; i < ring.length; i++) {
    const F = wallFace(ring[i], ring[(i + 1) % ring.length]);
    if (F.normal[0] * east[0] + F.normal[1] * east[1] > 0.72) continue;
    fbox(out, 'stone', F, 0, F.length, -0.31, 12.86, -0.195, 0, stone);
    fbox(out, 'trim', F, 0, F.length, 12.47, 12.88, -0.12, 0.23, carved);
    if (p.level && F.length > 30)
      for (const a of [0.16, 0.28, 0.4, 0.53, 0.65, 0.78, 0.91]) {
        const u = F.length * a;
        fbox(out, 'door', F, u - 0.48, u + 0.48, 7.2, 9.38, 0.022, 0.063, oxblood);
        fbox(out, 'trim', F, u - 0.54, u + 0.54, 7.09, 7.21, 0.012, 0.137, cream);
      }
  }
  const west = naveWest + 0.12,
    frontX = edgeEast - 0.36;
  extrude(
    out,
    'stone',
    rect((frontX + west) * 0.5, 0, (frontX - west) * 0.5, 7.2),
    12.58,
    16.14,
    stone,
    { top: false },
  );
  for (const side of [-1, 1]) {
    const E = side > 0 ? 12.95 : -14.14,
      D = side * 7.18;
    const a = P(west, 12.7, E),
      b = P(frontX, 12.7, E),
      c = P(frontX, 15.08, D),
      d = P(west, 15.08, D);
    if (side > 0) quad4(out, 'roofing', a, b, c, d, oldTile);
    else quad4(out, 'roofing', b, a, d, c, oldTile);
    tri(
      out,
      'stone',
      ...(side > 0 ? [b, P(frontX, 12.69, D), c] : [c, P(frontX, 12.69, D), b]),
      stone,
    );
    tri(out, 'stone', ...(side > 0 ? [d, P(west, 12.69, D), a] : [a, P(west, 12.69, D), d]), stone);
  }
  gableRoof(out, 'roofing', X(west, 0), X(frontX, 0), 14.4, 16.14, 20.65, oldTile, {
    overhang: 0.19,
    endSlot: 'stone',
    endColor: stone,
  });
  clockFront(out, p);
  for (const tower of fit.belfries) turret(out, tower, p);
}

function crossing(out, p) {
  const [cx, cz] = fit.dome.center,
    c = X(cx, cz),
    base = 21.17;
  const scale = ((fit.dome.half[0] + fit.dome.half[1]) * 0.5) / 6.46;
  const at = (y) => base + (y - base) * 0.89;
  const loft = (slot, sections, sides, tint) =>
    lathe(
      out,
      slot,
      c,
      sections.map(([y, x, z]) => [at(y), x * scale, z * scale]),
      sides,
      tint,
    );
  loft(
    'stucco',
    [
      [16.91, 6.21, 6.21],
      [20.6, 6.24, 6.24],
      [21.15, 6.48, 6.48],
    ],
    p.sides,
    gold,
  );
  for (const [y, r, d] of [
    [17.24, 6.26, 0.13],
    [20.54, 6.48, 0.2],
    [21.06, 6.66, 0.24],
  ]) {
    loft(
      'trim',
      [
        [y, r, r],
        [y + d, r, r],
      ],
      p.sides,
      cream,
    );
  }
  const dome = [
    [base, 6.42, 6.42],
    [base + 0.88, 6.46, 6.46],
    [base + 2.44, 6.06, 6.06],
    [base + 4.05, 5.24, 5.24],
    [base + 5.77, 4.12, 4.12],
    [base + 7.19, 2.68, 2.68],
    [base + 7.93, 1.46, 1.46],
  ];
  loft('stucco', dome, p.sides, gold);
  for (let i = 0; i < 8; i++) {
    const theta = (i * Math.PI) / 4,
      dx = Math.cos(theta),
      dz = Math.sin(theta);
    if (p.level < 1 && i % 2) continue;
    for (let j = 1; j < dome.length; j++) {
      const ridge = ([y, r], a) =>
        P(
          cx + (r + 0.058) * scale * Math.cos(theta + a),
          at(y),
          cz + (r + 0.058) * scale * Math.sin(theta + a),
        );
      const a = dome[j - 1],
        b = dome[j],
        w = 0.028;
      tri(out, 'trim', ridge(a, -w), ridge(b, -w), ridge(b, w), cream);
      tri(out, 'trim', ridge(a, -w), ridge(b, w), ridge(a, w), cream);
    }
    if (p.level) {
      const F = facade(X(cx + 5.3 * scale * dx, cz + 5.3 * scale * dz), X(dz, -dx));
      disk(out, F, 0, at(base + 4.18), 0.51 * scale, 0.275 * scale, p, { d: 0.17, tint: cream });
      const drum = facade(X(cx + 6.12 * scale * dx, cz + 6.12 * scale * dz), X(dz, -dx));
      shaft(out, drum, -0.94, at(17.75), at(20.57), 0.4, p);
      shaft(out, drum, 0.94, at(17.75), at(20.57), 0.4, p);
      fbox(out, 'door', drum, -0.59, 0.59, at(18.07), at(20.06), 0.17, 0.2, oxblood);
    }
  }
  loft(
    'trim',
    [
      [28.91, 1.43, 1.43],
      [29.26, 1.47, 1.47],
      [29.43, 1.13, 1.13],
    ],
    p.sides,
    cream,
  );
  loft(
    'stucco',
    [
      [29.31, 1.12, 1.12],
      [31.93, 1.04, 1.04],
    ],
    p.sides,
    gold,
  );
  if (p.level)
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI * 0.25;
      const F = facade(
        X(cx + 1.003 * scale * Math.cos(a), cz + 1.003 * scale * Math.sin(a)),
        X(Math.sin(a), -Math.cos(a)),
      );
      fbox(out, 'door', F, -0.28, 0.28, at(29.58), at(31.62), 0.047, 0.067, glass);
      shaft(out, F, -0.35, at(29.46), at(31.84), 0.17, p);
    }
  loft(
    'trim',
    [
      [31.83, 1.18, 1.18],
      [31.99, 1.2, 1.2],
    ],
    p.sides,
    cream,
  );
  spire(out, 'stucco', c, 1.05 * scale, p.sides, at(31.96), 3.04 * 0.89, gold);
  const F = facade(
    c,
    south.map((v) => -v),
  );
  fbox(out, 'trim', F, -0.038, 0.038, at(34.98), at(35.74), -0.035, 0.04, cream);
  fbox(out, 'trim', F, -0.26, 0.26, at(35.42), at(35.54), -0.035, 0.042, cream);
}

function build(out, level) {
  const p = tiers[level];
  structure(out, p);
  crossing(out, p);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
