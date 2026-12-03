import {
  beam,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  lathe,
  quad4,
  rgb,
  roundArch,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  core: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.96 },
  blocks: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.96 },
  edge: { slot: 'trim', graph: 'stone_sandstone_raw', roughness: 0.94 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.94 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.88 },
  gravel: { slot: 'foundation', graph: 'earth_rammed', roughness: 0.99 },
};
const core = rgb('a48968');
const pale = rgb('cfb48a');
const cut = rgb('d5b98c');
const shade = rgb('73614d');
const rail = rgb('7b6048');
const wood = rgb('6a4d32');
const dryWood = rgb('8c7559');
const iron = rgb('40403d');
const earth = rgb('baa58b');
const rows = ['c2a57e', 'cbb18c', 'ccb18a', 'bfa27b', 'd0bb99', 'ba9a73', 'b79976', 'd8bd91'].map(
  rgb,
);
const center = site.well.center;

function block(out, slot, x0, x1, y0, y1, z0, z1, tint) {
  abox(out, slot, [x0, y0, z0], [x1, y1, z1], tint);
}

function weatheredBlock(out, slot, x0, x1, y0, y1, z0, z1, tint, seed) {
  const bevel = Math.min((x1 - x0) * 0.1, (z1 - z0) * 0.13, (y1 - y0) * 0.22);
  const chip = bevel * (1.1 + 0.37 * Math.sin(seed * 1.53));
  const footprint = (y, inset) => {
    const l = x0 + inset,
      r = x1 - inset,
      b = z0 + inset,
      f = z1 - inset;
    return [
      [l, y, b + chip],
      [l, y, f - chip * 0.59],
      [l + chip, y, f],
      [r - chip * 0.92, y, f],
      [r, y, f - chip],
      [r, y, b + chip * 0.71],
      [r - chip * 0.72, y, b],
      [l + chip * 0.63, y, b],
    ];
  };
  loft(
    out,
    slot,
    [
      footprint(y0, bevel * 0.48),
      footprint(y0 + bevel * 0.6, 0),
      footprint(y1 - bevel * 0.82, 0),
      footprint(y1, bevel * 0.64),
    ],
    tint,
  );
}

function masonryPier(out, pier, level, side) {
  const [x, z] = pier.center,
    ground = pier.grade;
  const low = ground - 0.23,
    top = pier.height;
  if (level < 2) {
    block(out, 'blocks', x - 0.59, x + 0.59, low, top - 0.13, z - 0.47, z + 0.47, pale);
    block(out, 'edge', x - 0.54, x + 0.45, top - 0.13, top, z - 0.41, z + 0.45, cut);
    return;
  }
  block(out, 'core', x - 0.535, x + 0.535, low, top - 0.16, z - 0.425, z + 0.425, core);
  const courses = [0.4, 0.36, 0.33, 0.4, 0.31, 0.37, 0.32, 0.32, 0.29, 0.34, 0.29];
  let base = low;
  for (let i = 0; base < top - 0.075; i++) {
    const y1 = Math.min(top, base + courses[i % courses.length]);
    const count = i % 3 === 0 ? 3 : 2;
    const previousBase = base;
    const start = x - 0.59 + 0.021 * Math.sin(side * 2.3 + i * 0.78);
    const finish = x + 0.59 + 0.029 * Math.sin(side - i * 0.81);
    let left = start;
    for (let j = 0; j < count; j++) {
      const right =
        j === count - 1
          ? finish
          : start +
            ((finish - start) * (j + 1)) / count +
            0.095 * Math.sin(i * 1.91 + j * 2.32 + side);
      if (y1 - previousBase > 0.03) {
        const front = z + 0.469 + 0.026 * Math.sin(i * 1.82 + j * 0.87);
        const back = z - 0.469 + 0.02 * Math.sin(i * 0.63 + j * 1.96 + side);
        weatheredBlock(
          out,
          'blocks',
          left + 0.009,
          right - 0.009,
          previousBase + 0.009,
          y1 - 0.009,
          back,
          front,
          rows[(3 * i + j + side * 4) % rows.length],
          7 * i + j + side * 3,
        );
      }
      left = right;
    }
    base = y1;
  }
  for (const [x0, x1, rise, z0, z1, tint] of [
    [x - 0.53, x - 0.1, 0.12, z - 0.41, z + 0.36, pale],
    [x - 0.2, x + 0.39, 0.17, z - 0.29, z + 0.41, cut],
    [x + 0.37, x + 0.55, 0.07, z - 0.27, z + 0.38, core],
  ])
    weatheredBlock(out, 'edge', x0, x1, top - 0.05, top + rise, z0, z1, tint, x0 * 11);
}

function backArch(out, level) {
  const { x0, x1, z0, z1, openingCenter: x, spring, radius, height } = site.backdrop;
  const pierEdges = [
    [x0, x - radius],
    [x + radius, x1],
  ];
  for (const [left, right] of pierEdges) {
    block(out, 'core', left, right, -0.22, height - 0.06, z0, z1, core);
    if (level < 2) continue;
    const n = level === 2 ? 6 : 8;
    for (let j = 0; j < n; j++) {
      const floor = (j * (height - 0.1)) / n - 0.11;
      const top = ((j + 1) * (height - 0.1)) / n - 0.133;
      const mid = left + (right - left) * (0.52 + 0.14 * Math.sin(j * 1.4 + left));
      for (const [lo, hi, k] of [
        [left, mid, 0],
        [mid, right, 1],
      ]) {
        const back = z0 - 0.026 + 0.009 * Math.sin(j * 0.87 + k);
        const front = z1 + 0.037 + 0.011 * Math.sin(j * 0.52 + k);
        weatheredBlock(
          out,
          'blocks',
          lo + 0.008,
          hi - 0.008,
          floor,
          top,
          back,
          front,
          rows[(j * 3 + k) % rows.length],
          5 * j + left + k,
        );
      }
    }
  }
  const n = [6, 10, 14, 19][level];
  const inner = roundArch(radius, n).map(([dx, dy]) => [x + dx, spring + dy]);
  const outer = roundArch(radius + 0.2, n).map(([dx, dy]) => [x + dx, spring + dy]);
  for (let i = 0; i < n; i++) {
    const [a, b] = [inner[i], inner[i + 1]],
      [A, B] = [outer[i], outer[i + 1]];
    const left = height - 0.052 + 0.033 * Math.sin(i * 1.1),
      right = height - 0.052 + 0.033 * Math.sin((i + 1) * 1.1);
    quad4(
      out,
      'core',
      [a[0], a[1], z1],
      [b[0], b[1], z1],
      [b[0], right, z1],
      [a[0], left, z1],
      pale,
    );
    quad4(
      out,
      'core',
      [b[0], b[1], z0],
      [a[0], a[1], z0],
      [a[0], left, z0],
      [b[0], right, z0],
      core,
    );
    quad4(
      out,
      'blocks',
      [a[0], left, z1],
      [b[0], right, z1],
      [b[0], right, z0],
      [a[0], left, z0],
      pale,
    );
    quad4(
      out,
      'edge',
      [a[0], a[1], z0],
      [b[0], b[1], z0],
      [b[0], b[1], z1],
      [a[0], a[1], z1],
      pale,
    );
    quad4(
      out,
      'edge',
      [a[0], a[1], z1 + 0.025],
      [b[0], b[1], z1 + 0.025],
      [B[0], B[1], z1 + 0.05],
      [A[0], A[1], z1 + 0.05],
      rows[(i + 1) % rows.length],
    );
    quad4(
      out,
      'edge',
      [b[0], b[1], z0 - 0.025],
      [a[0], a[1], z0 - 0.025],
      [A[0], A[1], z0 - 0.05],
      [B[0], B[1], z0 - 0.05],
      pale,
    );
  }
  for (const [left, right] of pierEdges) {
    const x = left < 0 ? right : left;
    const points = [
      [x, -0.22, z1],
      [x, -0.22, z0],
      [x, spring, z0],
      [x, spring, z1],
    ];
    if (left > 0) points.reverse();
    quad4(out, 'edge', ...points, pale);
  }
  block(out, 'edge', x - radius - 0.18, x + radius + 0.18, -0.18, 0.19, z0 - 0.26, z1 + 0.29, cut);
  const railZ = (z0 + z1) / 2;
  beam(out, 'wood', [x - radius, 0.77, railZ], [x + radius, 0.77, railZ], 0.075, 0.083, dryWood);
  for (let i = 0; i < (level < 2 ? 4 : 6); i++) {
    const u = x + radius * ((2 * (i + 0.5)) / (level < 2 ? 4 : 6) - 1);
    beam(out, 'wood', [u, 0.18, railZ], [u, 0.746, railZ], 0.043, 0.046, rail);
  }
}

function ring(out, slot, [cx, cz], rx, rz, width, bottom, top, segments, worn) {
  for (let i = 0; i < segments; i++) {
    const a = (2 * Math.PI * i) / segments,
      b = (2 * Math.PI * (i + 1)) / segments;
    const A = top + (worn ? 0.037 * Math.sin(i * 1.12) : 0);
    const B = top + (worn ? 0.037 * Math.sin((i + 1) * 1.12) : 0);
    const P = (angle, offset, y) => [
      cx + (rx - offset) * Math.cos(angle),
      y,
      cz + (rz - offset) * Math.sin(angle),
    ];
    const face = rows[i % rows.length];
    quad4(out, slot, P(a, 0, bottom), P(a, 0, A), P(b, 0, B), P(b, 0, bottom), face);
    quad4(
      out,
      slot,
      P(a, width, bottom),
      P(b, width, bottom),
      P(b, width, B),
      P(a, width, A),
      core,
    );
    quad4(out, slot, P(a, 0, A), P(a, width, A), P(b, width, B), P(b, 0, B), cut);
  }
}

function well(out, level) {
  const count = [9, 15, 26, 36][level];
  if (level < 2) ring(out, 'blocks', center, 0.84, 0.82, 0.2, -0.2, 0.7, count, false);
  else {
    ring(out, 'core', center, 0.803, 0.789, 0.18, -0.2, 0.72, count, false);
    for (const [y0, y1, rx] of [
      [-0.194, 0.16, 0.85],
      [0.171, 0.33, 0.824],
      [0.342, 0.515, 0.858],
      [0.528, 0.713, 0.837],
    ]) {
      ring(out, 'blocks', center, rx, rx * 0.975, 0.196, y0, y1, count, false);
    }
  }
  ring(out, 'edge', center, 0.85, 0.84, 0.28, 0.7, 0.76, count, level > 1);
  lathe(
    out,
    'gravel',
    center,
    [
      [0.005, 0.64, 0.62],
      [0.04, 0.638, 0.615],
    ],
    count,
    shade,
  );
  if (level > 0)
    for (let i = 0; i < (level === 1 ? 4 : 8); i++) {
      const d = ((i + 0.5) / (level === 1 ? 4 : 8)) * 0.99 - 0.5;
      const half = Math.sqrt(0.57 * 0.57 - d * d);
      beam(
        out,
        'iron',
        [center[0] + d, 0.72, center[1] - half],
        [center[0] + d, 0.72, center[1] + half],
        0.019,
        0.023,
        iron,
      );
    }
  ring(out, 'blocks', [0, 0.34], 3.48, 2.35, 0.23, -0.19, 0.15, [12, 20, 34, 49][level], level > 1);
  if (level > 1)
    for (let i = 0; i < (level === 2 ? 16 : 33); i++) {
      const angle = i * (level === 2 ? 0.39 : 0.19);
      const outer = 3.5 + 0.085 * Math.sin(3 * i),
        x = outer * Math.cos(angle),
        z = 0.34 + 2.36 * Math.sin(angle);
      const h = 0.07 + 0.064 * (i % 4);
      weatheredBlock(
        out,
        'edge',
        x - 0.14,
        x + 0.15,
        -0.13,
        h,
        z - 0.09,
        z + 0.09,
        rows[(i + 2) % rows.length],
        i + 18,
      );
    }
}

function mechanism(out, level) {
  const z = 0.66,
    y = 3.19;
  beam(out, 'wood', [-3.79, y, z - 0.15], [3.78, y + 0.025, z - 0.11], 0.19, 0.15, wood);
  beam(out, 'wood', [-3.78, y - 0.04, z + 0.16], [3.79, y - 0.021, z + 0.17], 0.18, 0.14, rail);
  beam(out, 'wood', [0.08, 0.07, z], [0.08, 4.36, z + 0.023], 0.126, 0.127, rail);
  beam(out, 'wood', [-1.75, 3.23, z - 0.22], [1.55, 3.32, z + 0.07], 0.09, 0.105, dryWood);
  beam(out, 'wood', [-1.52, 2.83, z + 0.12], [1.6, 3.02, z + 0.35], 0.093, 0.101, dryWood);
  beam(out, 'wood', [-1.42, 2.95, z + 0.35], [1.78, 2.8, z + 0.07], 0.112, 0.098, wood);
  beam(out, 'wood', [-1.02, 3.67, z - 0.15], [1.3, 3.61, z + 0.13], 0.088, 0.077, dryWood);
  beam(out, 'wood', [-0.24, 2.93, z - 0.12], [-0.2, 4.48, z - 0.098], 0.078, 0.074, dryWood);
  beam(out, 'wood', [0.36, 2.92, z - 0.101], [0.42, 4.48, z - 0.021], 0.07, 0.07, dryWood);
  if (level < 1) return;
  beam(out, 'wood', [-0.92, 1.26, z + 0.2], [0.91, 2.6, z + 0.05], 0.07, 0.08, rail);
  beam(out, 'wood', [-0.1, 1.8, z + 0.005], [1.07, 1.69, z + 0.075], 0.071, 0.08, rail);
  beam(out, 'wood', [-0.32, 3.48, z - 0.42], [0.42, 3.43, z + 0.48], 0.09, 0.118, wood);
  block(out, 'wood', -0.17, 0.34, 3.41, 3.61, z - 0.22, z + 0.22, wood);
  if (level > 1) {
    for (const [x, yy] of [
      [-0.2, 3.39],
      [0.38, 3.39],
      [-0.16, 2.83],
      [0.22, 2.02],
    ]) {
      beam(out, 'iron', [x, yy, z - 0.225], [x, yy, z + 0.225], 0.041, 0.042, iron);
      block(out, 'iron', x - 0.031, x + 0.03, yy - 0.03, yy + 0.036, z + 0.219, z + 0.244, iron);
    }
    for (let i = 0; i < 5; i++) {
      const x = -3.0 + 1.4 * i;
      beam(
        out,
        'wood',
        [x + 0.11, y + 0.075, z + 0.184],
        [x + 0.4, y + 0.074, z + 0.183],
        0.016,
        0.02,
        dryWood,
      );
    }
  }
}

function build(out, level) {
  site.piers.forEach((pier, side) => {
    masonryPier(out, pier, level, side);
  });
  backArch(out, level);
  well(out, level);
  mechanism(out, level);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
