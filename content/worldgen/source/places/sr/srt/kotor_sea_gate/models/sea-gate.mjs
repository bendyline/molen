import {
  facade,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.95 },
  panel: { slot: 'wall', graph: 'stone_sandstone', roughness: 0.97 },
  trim: { slot: 'trim', graph: 'stone_limestone', roughness: 0.92 },
  vault: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.98 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.63 },
  plaster: { slot: 'wall', graph: 'stucco', roughness: 0.96 },
  shutter: { slot: 'trim', graph: 'wood_painted_lap', roughness: 0.78 },
  tile: { slot: 'roof', graph: 'clay_fired', roughness: 0.93 },
};

const { tangent, transverse, length } = site.axes;
const { clearWidth, spring, rise } = site.arch;
const half = clearWidth / 2;
const floorRise = site.hostGrade.at(-1).y;
const top = site.stoneCeiling;
const shell = rgb('ad9e87');
const vault = rgb('8b7e6b');
const panel = rgb('bf9f98');
const trim = rgb('c4b9a1');
const faded = rgb('9d9280');
const iron = rgb('393a34');
const clay = rgb('935941');
const shutter = rgb('445c50');
const plaster = rgb('c5bca2');
const wallColors = ['aca08c', 'b0a48d', 'b4aa97', 'a89a87', 'b6aa93'].map(rgb);
const ringColors = ['c9b5ab', 'c2aa9e', 'd2bdb4', 'c5afa3', 'c7b5ad'].map(rgb);
const P = (d, s, y) => [d * tangent[0] + s * transverse[0], y, d * tangent[1] + s * transverse[1]];
const frame = (d, reverse = false) =>
  facade([d * tangent[0], d * tangent[1]], reverse ? transverse.map((v) => -v) : transverse);
const front = frame(0),
  back = frame(length, true);
const L = (d) => -2.51 - (0.276 * d) / length;
const R = 2.18;
const archPoint = (a, thickness = 0) => [
  (half + thickness) * Math.cos(a),
  spring + (rise + thickness) * Math.sin(a),
];

function stoneBlock(out, F, u, y, w, h, depth, color, bevel) {
  const b = Math.min(w, h) * 0.13;
  if (!bevel) {
    fbox(out, 'trim', F, u, u + w, y, y + h, depth - 0.14, depth, color);
    return;
  }
  const loop = [
    [u, y],
    [u + w, y],
    [u + w, y + h],
    [u, y + h],
  ];
  const inset = [
    [u + b, y + b],
    [u + w - b, y + b],
    [u + w - b, y + h - b],
    [u + b, y + h - b],
  ];
  const face = inset.map(([s, v]) => F.P(s, v, depth));
  quad4(out, 'trim', ...face, color);
  for (let i = 0; i < 4; i++) {
    const j = (i + 1) % 4;
    quad4(
      out,
      'trim',
      F.P(...loop[i], depth - 0.095),
      F.P(...loop[j], depth - 0.095),
      face[j],
      face[i],
      color,
    );
  }
}

function shellBody(out, steps) {
  for (const d of [0, length]) {
    const y = (d / length) * floorRise;
    const F = d === 0 ? front : back;
    const side =
      d === 0
        ? [
            [L(d), -half],
            [half, R],
          ]
        : [
            [-R, -half],
            [half, -L(d)],
          ];
    for (const [s0, s1] of side) {
      quad4(out, 'wall', F.P(s0, y - 0.6), F.P(s1, y - 0.6), F.P(s1, top), F.P(s0, top), shell);
    }
    for (let i = 0; i < steps; i++) {
      const [a, ha] = archPoint(Math.PI * (1 - i / steps));
      const [b, hb] = archPoint(Math.PI * (1 - (i + 1) / steps));
      quad4(out, 'wall', F.P(a, y + ha), F.P(b, y + hb), F.P(b, top), F.P(a, top), shell);
    }
  }
  quad4(
    out,
    'wall',
    P(0, L(0), -0.6),
    P(0, L(0), top),
    P(length, L(length), top),
    P(length, L(length), floorRise - 0.6),
    shell,
  );
  quad4(
    out,
    'wall',
    P(length, R, floorRise - 0.6),
    P(length, R, top),
    P(0, R, top),
    P(0, R, -0.6),
    shell,
  );
  quad4(
    out,
    'wall',
    P(0, L(0), top),
    P(0, R, top),
    P(length, R, top),
    P(length, L(length), top),
    trim,
  );
  quad4(
    out,
    'vault',
    P(length, -half, floorRise - 0.6),
    P(length, -half, floorRise + spring),
    P(0, -half, spring),
    P(0, -half, -0.6),
    vault,
  );
  quad4(
    out,
    'vault',
    P(0, half, -0.6),
    P(0, half, spring),
    P(length, half, floorRise + spring),
    P(length, half, floorRise - 0.6),
    vault,
  );
  for (let i = 0; i < steps; i++) {
    const [a, ha] = archPoint(Math.PI * (1 - i / steps));
    const [b, hb] = archPoint(Math.PI * (1 - (i + 1) / steps));
    quad4(
      out,
      'vault',
      P(0, a, ha),
      P(length, a, ha + floorRise),
      P(length, b, hb + floorRise),
      P(0, b, hb),
      vault,
    );
  }
}

function archTrim(out, F, steps, y, depth, band, detailed) {
  for (let i = 0; i < steps; i++) {
    const gap = detailed ? 0.007 : 0;
    const a = Math.PI * (1 - (i + 1) / steps) + gap;
    const b = Math.PI * (1 - i / steps) - gap;
    const widest = band + (i === Math.floor(steps / 2) && detailed ? 0.115 : 0);
    const coords = [archPoint(b), archPoint(a), archPoint(a, widest), archPoint(b, widest)];
    const face = coords.map(([s, h]) => F.P(s, h + y, depth));
    const color = ringColors[(i * 3 + Math.floor(i / 3)) % ringColors.length];
    quad4(out, 'trim', ...face, color);
    if (!detailed) continue;
    for (let j = 0; j < 4; j++) {
      const k = (j + 1) % 4;
      quad4(
        out,
        'trim',
        F.P(coords[j][0], coords[j][1] + y, depth - 0.16),
        F.P(coords[k][0], coords[k][1] + y, depth - 0.16),
        face[k],
        face[j],
        color,
      );
    }
  }
}

function profiledSolid(out, F, slot, center, y0, y1, depth, width, height, segments, color) {
  const n = segments;
  const disks = [0, 1, 2, 3].map((i) => {
    const ya = i === 0 ? y0 : i === 3 ? y1 : y0 + (y1 - y0) * (i === 1 ? 0.28 : 0.72);
    const scale = i === 0 || i === 3 ? 0.39 : 1;
    return Array.from({ length: n }, (_, j) => {
      const a = (2 * Math.PI * j) / n;
      return F.P(center + Math.cos(a) * width * scale, ya, depth + Math.sin(a) * height * scale);
    });
  });
  for (let ring = 0; ring < 3; ring++)
    for (let j = 0; j < n; j++) {
      const k = (j + 1) % n;
      quad4(
        out,
        slot,
        disks[ring][j],
        disks[ring + 1][j],
        disks[ring + 1][k],
        disks[ring][k],
        color,
      );
    }
  for (let j = 0; j < n; j++) {
    const k = (j + 1) % n;
    tri(out, slot, F.P(center, y1, depth), disks[3][k], disks[3][j], color);
    tri(out, slot, F.P(center, y0, depth), disks[0][j], disks[0][k], color);
  }
}

function plaque(out, F, tier) {
  fbox(out, 'trim', F, -0.8, 0.8, 4.77, 5.6, 0.08, 0.203, faded);
  fbox(out, 'trim', F, -0.74, 0.74, 4.84, 5.55, 0.2, 0.255, trim);
  if (tier === 0) return;
  const letters = {
    2: [0, 1, 6, 4, 2],
    1: [5, 2, 7],
    X: [0, 2, 1, 3],
    I: [5, 6, 7],
    9: [4, 0, 1, 2, 6],
    4: [5, 4, 6, 1, 2],
  };
  const times = [
    [0, 1],
    [1, 1],
    [1, 0],
    [0, 0],
    [0, 0.47],
    [0.5, 1],
    [1, 0.47],
    [0.5, 0],
  ];
  for (const [i, letter] of Array.from('21XI1944').entries()) {
    const points = letters[letter].map((n) => times[n]);
    const u = (i - 3.75) * 0.155;
    for (let j = 1; j < points.length; j++) {
      const [a, b] = points[j - 1],
        [c, d] = points[j];
      const x = c - a,
        v = d - b,
        l = Math.hypot(x, v),
        dx = (-v / l) * 0.012,
        dy = (x / l) * 0.013;
      quad4(
        out,
        'trim',
        F.P(u + a * 0.1 + dx, 5.0 + b * 0.19 + dy, 0.256),
        F.P(u + a * 0.1 - dx, 5.0 + b * 0.19 - dy, 0.256),
        F.P(u + c * 0.1 - dx, 5.0 + d * 0.19 - dy, 0.256),
        F.P(u + c * 0.1 + dx, 5.0 + d * 0.19 + dy, 0.256),
        rgb('716653'),
      );
    }
  }
}

function gateFace(out, tier, steps) {
  const F = front;
  fbox(out, 'wall', F, -3.38, 3.38, 5.685, top, -0.225, 0.028, shell);
  for (const sign of [-1, 1]) {
    const fold = (a, b) => [Math.min(a * sign, b * sign), Math.max(a * sign, b * sign)];
    const jamb = fold(half, 2.61);
    fbox(out, 'panel', F, ...jamb, -0.34, 4.64, -0.06, 0.087, panel);
    const wing = fold(2.6, 3.38);
    fbox(out, 'wall', F, ...wing, -0.46, 5.7, -0.23, 0.026, shell);
    fbox(out, 'trim', F, ...fold(2.53, 3.24), -0.28, 0.27, 0.017, 0.32, trim);
    fbox(out, 'trim', F, ...fold(2.58, 3.19), 0.24, 3.8, 0.06, 0.21, trim);
    fbox(out, 'trim', F, ...fold(2.55, 3.23), 3.68, 3.84, 0.018, 0.3, trim);
    fbox(out, 'trim', F, ...fold(2.5, 3.28), 4.27, 4.47, 0.04, 0.38, trim);
    fbox(out, 'trim', F, ...fold(2.67, 3.08), 4.46, 5.66, 0.03, 0.22, trim);
    if (tier > 0) {
      for (let row = 0; row < 10; row++) {
        const y = 0.27 + row * 0.335;
        const [s0, s1] = fold(2.57 + row * 0.009, 3.23 - row * 0.007);
        stoneBlock(out, F, s0, y, s1 - s0, 0.311, 0.3, ringColors[row % 5], tier > 1);
      }
      for (let row = 0; row < 12; row++) {
        const y = 0.35 + row * 0.55;
        const [s0, s1] = fold(3.2, 3.36);
        fbox(out, 'wall', F, s0, s1, y, y + 0.52, 0.026, 0.039, wallColors[(row + sign + 5) % 5]);
      }
      for (const [y0, y1, depth, width] of [
        [3.8, 4.29, 0.22, 0.216],
        [4.5, 5.11, 0.105, 0.118],
      ]) {
        profiledSolid(
          out,
          F,
          'trim',
          2.86 * sign,
          y0,
          y1,
          depth,
          width,
          0.15,
          tier > 1 ? 9 : 5,
          trim,
        );
      }
    }
  }
  for (const [y0, y1, d, s] of [
    [4.49, 4.63, 0.25, 2.56],
    [4.63, 5.71, 0.12, 2.62],
    [5.67, 5.88, 0.31, 3.2],
    [5.88, 6.02, 0.39, 3.25],
    [6.07, 6.49, 0.11, 2.69],
    [6.49, 6.57, 0.21, 2.52],
  ]) {
    fbox(
      out,
      y0 === 4.63 ? 'panel' : 'trim',
      F,
      -s,
      s,
      y0,
      y1,
      -0.1,
      d,
      y0 === 4.63 ? panel : trim,
    );
  }
  // Triangular set-back dressed field above the deep continuous entablature.
  tri(out, 'trim', F.P(-2.24, 6.48, 0.051), F.P(2.24, 6.48, 0.051), F.P(0, 8.08, 0.051), trim);
  if (tier > 0) {
    for (let row = 0; row < 7; row++) {
      const y = 6.02 + row * 0.335;
      for (let column = -6; column < 7; column++) {
        const a = Math.max(-3.34, (column + (row % 2) * 0.48) * 0.59);
        const b = Math.min(3.34, (column + (row % 2) * 0.48 + 1) * 0.59 - 0.016);
        if (b - a < 0.035) continue;
        quad4(
          out,
          'wall',
          F.P(a, y, 0.041),
          F.P(b, y, 0.041),
          F.P(b, y + 0.307, 0.041),
          F.P(a, y + 0.307, 0.041),
          wallColors[(column + row + 10) % 5],
        );
      }
    }
  }
  const shield = [
    [-0.52, 7.25],
    [-0.43, 6.98],
    [0, 6.65],
    [0.43, 6.98],
    [0.52, 7.25],
    [0.38, 7.49],
    [-0.38, 7.49],
  ];
  for (let i = 0; i < shield.length; i++) {
    const next = shield[(i + 1) % shield.length];
    tri(
      out,
      'trim',
      F.P(0, 7.19, 0.25),
      F.P(...shield[i], 0.108),
      F.P(...next, 0.108),
      ringColors[i % 5],
    );
  }
  if (tier > 0) {
    for (const dx of [-0.39, 0.39]) {
      profiledSolid(out, F, 'trim', dx, 6.91, 7.45, 0.127, 0.095, 0.096, tier > 1 ? 9 : 5, trim);
      profiledSolid(
        out,
        F,
        'trim',
        dx * 0.64,
        7.39,
        7.62,
        0.112,
        0.124,
        0.08,
        tier > 1 ? 8 : 5,
        trim,
      );
    }
    for (let i = 0; i < 5; i++)
      fbox(out, 'trim', F, -0.2, 0.2, 6.94 + i * 0.075, 6.96 + i * 0.075, 0.205, 0.275, faded);
    for (const s of [-2.34, 2.34])
      profiledSolid(out, F, 'trim', s, 6.04, 6.55, 0.183, 0.17, 0.17, tier > 1 ? 10 : 5, trim);
  }
  plaque(out, F, tier);
  // The spandrel pieces share the inner radius of the vault. None crosses its void.
  for (let i = 0; i < steps; i++) {
    const [a, ha] = archPoint(Math.PI * (1 - i / steps));
    const [b, hb] = archPoint(Math.PI * (1 - (i + 1) / steps));
    quad4(
      out,
      'panel',
      F.P(a, ha, 0.088),
      F.P(b, hb, 0.088),
      F.P(b, 4.6, 0.088),
      F.P(a, 4.6, 0.088),
      panel,
    );
  }
  archTrim(out, F, steps, 0, 0.225, 0.44, tier > 0);
  archTrim(out, back, steps, floorRise, 0.065, 0.197, tier > 1);
  for (const F of [front, back])
    for (const s of [-1, 1]) {
      const [a, b] = s > 0 ? [half, half + 0.42] : [-half - 0.42, -half];
      const y = F === front ? 0 : floorRise;
      fbox(out, 'trim', F, a, b, y - 0.48, y + spring - 0.28, -0.035, 0.116, trim);
      fbox(
        out,
        'trim',
        F,
        a - 0.06,
        b + 0.06,
        y + spring - 0.3,
        y + spring + 0.065,
        0.016,
        0.195,
        trim,
      );
    }
}

function inside(out, tier) {
  if (tier === 0) return;
  const coursing = 12;
  for (const sign of [-1, 1]) {
    const origin = P(0, sign * half, 0);
    const F = facade([origin[0], origin[2]], sign > 0 ? tangent.map((v) => -v) : tangent);
    for (let row = 0; row < 6; row++)
      for (let j = 0; j < coursing; j++) {
        const d = ((j - (row % 2) * 0.46) * length) / (coursing - 0.1);
        const a = Math.max(0.055, d),
          b = Math.min(length - 0.055, d + length / coursing - 0.022);
        if (b - a < 0.1) continue;
        const y = 0.09 + row * 0.365;
        const v0 = sign > 0 ? -b : a,
          v1 = sign > 0 ? -a : b;
        const g0 = (Math.abs(v0) / length) * floorRise,
          g1 = (Math.abs(v1) / length) * floorRise;
        quad4(
          out,
          'vault',
          F.P(v0, y + g0, 0.009),
          F.P(v1, y + g1, 0.009),
          F.P(v1, y + g1 + 0.33, 0.012),
          F.P(v0, y + g0 + 0.33, 0.012),
          wallColors[(row * 2 + j) % 5],
        );
      }
  }
  const reliefOrigin = P(5.35, -half, 0);
  const F = facade([reliefOrigin[0], reliefOrigin[2]], tangent);
  const base = 1.23;
  fbox(out, 'trim', F, -0.8, 0.8, base, base + 0.17, 0.02, 0.17, trim);
  fbox(out, 'vault', F, -0.73, 0.73, base + 0.18, base + 1.02, 0.01, 0.027, rgb('807463'));
  const section = [
    [-0.76, 0.2],
    [-0.69, 0.65],
    [-0.53, 0.97],
    [-0.31, 1.15],
    [-0.14, 1.22],
    [0, 1.36],
    [0.14, 1.22],
    [0.31, 1.15],
    [0.53, 0.97],
    [0.69, 0.65],
    [0.76, 0.2],
  ];
  for (let i = 1; i < section.length; i++) {
    const [a, b] = section[i - 1],
      [c, d] = section[i];
    const u = c - a,
      v = d - b,
      l = Math.hypot(u, v);
    const x = (-v / l) * 0.082,
      y = (u / l) * 0.082;
    quad4(
      out,
      'trim',
      F.P(a - x, base + b - y, 0.132),
      F.P(c - x, base + d - y, 0.132),
      F.P(c + x, base + d + y, 0.132),
      F.P(a + x, base + b + y, 0.132),
      trim,
    );
  }
  if (tier < 2) return;
  for (const [u, h, wide] of [
    [-0.45, 0.61, 0.117],
    [0, 0.84, 0.18],
    [0.46, 0.62, 0.12],
    [0.2, 0.38, 0.073],
  ]) {
    profiledSolid(out, F, 'trim', u, base + 0.19, base + h + 0.1, 0.073, wide, 0.058, 7, faded);
    profiledSolid(
      out,
      F,
      'trim',
      u,
      base + h + 0.09,
      base + h + 0.25,
      0.089,
      wide * 0.54,
      0.062,
      9,
      trim,
    );
    for (let j = -2; j <= 2; j++) {
      const v = u + j * wide * 0.28;
      tri(
        out,
        'trim',
        F.P(v - 0.014, base + 0.21, 0.136),
        F.P(v + 0.014, base + 0.21, 0.143),
        F.P(u, base + h + 0.034, 0.15),
        trim,
      );
    }
  }
  for (const u of [-0.51, -0.25, 0, 0.25, 0.51]) {
    profiledSolid(out, F, 'trim', u, base + 0.03, base + 0.14, 0.154, 0.046, 0.029, 6, faded);
  }
}

function lanterns(out, tier) {
  if (tier < 2) return;
  for (const s of [-3.48, 3.47]) {
    const F = front;
    fbox(out, 'iron', F, s - 0.035, s + 0.035, 3.48, 3.65, 0.008, 0.28, iron);
    profiledSolid(out, F, 'iron', s, 3.69, 3.77, 0.24, 0.117, 0.093, 4, iron);
    const poles = [
      [-0.095, -0.085],
      [0.095, -0.085],
      [0.095, 0.085],
      [-0.095, 0.085],
    ];
    for (const [u, d] of poles)
      fbox(out, 'iron', F, s + u - 0.011, s + u + 0.011, 3.76, 4.1, 0.227 + d, 0.249 + d, iron);
    profiledSolid(out, F, 'iron', s, 4.09, 4.23, 0.24, 0.134, 0.117, 4, iron);
  }
}

function galleryAndTowerJoin(out, tier) {
  const parapet = 8.93;
  const eave = 11.24;
  const towerHeight = site.preservedBuildings.guardTower.unclippedHeight + 0.57;
  const shoulderHeight = towerHeight - 0.55;
  const roofJoinOverlap = 0.28;
  const clipped = site.towerJoinOutline.map(([x, z]) => [
    x * tangent[0] + z * tangent[1],
    x * transverse[0] + z * transverse[1],
  ]);
  const start = 1.05;
  const F = frame(start);
  const edge = (a, b, y) =>
    quad4(out, 'wall', P(...b, top - 0.03), P(...a, top - 0.03), P(...a, y), P(...b, y), shell);
  // Rebuild only the piece of the upper tower removed by the vault mask. At the shared edge
  // the cap rejoins the archive-height remainder instead of terminating at the arch crown.
  const innerOutline = [
    [start, L(start)],
    ...clipped.slice(1, 5).map(([d, s]) => [d, s > 0 ? s + roofJoinOverlap : s]),
    [start, R + roofJoinOverlap],
  ];
  for (let i = 0; i < innerOutline.length; i++) {
    edge(innerOutline[i], innerOutline[(i + 1) % innerOutline.length], shoulderHeight);
  }
  const roof = innerOutline.map(([d, s]) => P(d, s, towerHeight - Math.abs(d - 6.1) * 0.062));
  const ridge = P(6.1, 0, towerHeight);
  for (let i = 0; i < roof.length; i++) {
    const j = (i + 1) % roof.length;
    tri(out, 'tile', ridge, roof[j], roof[i], i % 2 === 0 ? clay : rgb('9d634c'));
    quad4(
      out,
      'wall',
      P(...innerOutline[j], shoulderHeight),
      P(...innerOutline[i], shoulderHeight),
      roof[i],
      roof[j],
      shell,
    );
  }
  fbox(out, 'wall', front, -2.56, 2.21, top - 0.024, parapet, -1.12, 0.014, shell);
  fbox(out, 'trim', front, -2.64, 2.25, parapet - 0.115, parapet, 0.005, 0.107, trim);
  fbox(out, 'plaster', F, -2.48, 2.16, parapet - 0.02, eave + 0.39, -0.046, 0.046, plaster);
  for (const s of [-2.28, 0, 2.07]) {
    fbox(out, 'trim', front, s - 0.1, s + 0.1, parapet, eave, 0.016, 0.2, trim);
    if (tier > 0)
      fbox(out, 'trim', front, s - 0.144, s + 0.144, eave - 0.17, eave + 0.018, 0.012, 0.245, trim);
  }
  for (const s of [-1.25, 0.99]) {
    fbox(out, 'trim', F, s - 0.4, s + 0.4, 9.27, 10.69, 0.049, 0.075, trim);
    fbox(out, 'shutter', F, s - 0.343, s + 0.343, 9.31, 10.62, 0.077, 0.105, shutter);
    if (tier > 0) {
      fbox(out, 'trim', F, s - 0.445, s + 0.445, 9.23, 9.33, 0.071, 0.147, trim);
      for (let row = 0; row < 8; row++) {
        const y = 9.37 + row * 0.147;
        fbox(out, 'shutter', F, s - 0.31, s + 0.31, y, y + 0.032, 0.106, 0.119, rgb('384d43'));
      }
    }
  }
  fbox(out, 'shutter', front, -2.67, 2.29, eave - 0.065, eave + 0.105, 0, 0.36, rgb('4c3e31'));
  quad4(
    out,
    'tile',
    P(-0.36, -2.7, eave + 0.1),
    P(-0.36, 2.33, eave + 0.1),
    P(start, 2.33, eave + 0.5),
    P(start, -2.7, eave + 0.5),
    clay,
  );
  if (tier > 1) {
    for (let u = -2.62; u < 2.23; u += 0.245) {
      quad4(
        out,
        'tile',
        P(-0.36, u, eave + 0.113),
        P(-0.36, u + 0.052, eave + 0.113),
        P(start, u + 0.052, eave + 0.513),
        P(start, u, eave + 0.513),
        rgb('aa7259'),
      );
    }
    for (const s of [-1.37, 0.9]) {
      fbox(out, 'trim', F, s - 0.39, s + 0.39, 11.96, 13.24, 0.004, 0.056, trim);
      fbox(out, 'shutter', F, s - 0.325, s + 0.325, 12.04, 13.16, 0.057, 0.093, shutter);
      fbox(out, 'trim', F, s - 0.45, s + 0.45, 11.94, 12.02, 0.06, 0.136, trim);
    }
  }
}

function build(out, tier, steps) {
  shellBody(out, steps);
  gateFace(out, tier, steps);
  galleryAndTowerJoin(out, tier);
  inside(out, tier);
  lanterns(out, tier);
}

export const buildSkyline = (out) => build(out, 0, 8);
export const buildDistrict = (out) => build(out, 1, 14);
export const buildStreet = (out) => build(out, 2, 22);
export const buildCloseup = (out) => build(out, 3, 34);
export const buildMaster = buildCloseup;
