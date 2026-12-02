import { readFileSync } from 'node:fs';
import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  outwardRing,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const controls = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url)));
export const surfaces = {
  brick: { slot: 'wall', graph: 'brick_flemish', roughness: 0.97 },
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.98 },
  debris: { slot: 'foundation', graph: 'gravel', roughness: 1 },
  steel: { slot: 'trim', graph: 'metal_painted', roughness: 0.9, metallic: 0.3 },
};
const BRICK = rgb('ad8b78'),
  CONCRETE = rgb('a4a39a'),
  RUBBLE = rgb('99958a'),
  STEEL = rgb('4b4d49'),
  RUST = rgb('807367');
export function ground(x, z) {
  const g = controls.groundGrid,
    [nx, nz] = g.resolution,
    u = Math.max(0, Math.min(nx - 1, ((x - g.origin[0]) / g.size[0]) * (nx - 1))),
    v = Math.max(0, Math.min(nz - 1, ((z - g.origin[1]) / g.size[1]) * (nz - 1))),
    i = Math.min(nx - 2, Math.floor(u)),
    j = Math.min(nz - 2, Math.floor(v)),
    a = u - i,
    b = v - j,
    p = (x, z) => g.values[z * nx + x];
  return (
    (p(i, j) * (1 - a) + p(i + 1, j) * a) * (1 - b) +
    (p(i, j + 1) * (1 - a) + p(i + 1, j + 1) * a) * b
  );
}
const seed = (n) => {
  let v = (n * 1664525 + 1013904223) >>> 0;
  v ^= v >>> 16;
  v = Math.imul(v, 2246822519) >>> 0;
  return (v >>> 0) / 4294967296;
};
const tint = (color, n) => color.map((v) => v * (0.87 + seed(n) * 0.24));
function panel(out, slot, x0, z0, x1, z1, offset, color) {
  quad4(
    out,
    slot,
    [x0, ground(x0, z1) + offset, z1],
    [x1, ground(x1, z1) + offset, z1],
    [x1, ground(x1, z0) + offset, z0],
    [x0, ground(x0, z0) + offset, z0],
    color,
  );
}
function floor(out, x0, z0, x1, z1, offset, tier) {
  const n = tier ? Math.ceil((x1 - x0) / 4) : 1,
    m = tier ? Math.ceil((z1 - z0) / 4) : 1;
  for (let j = 0; j < m; j++)
    for (let i = 0; i < n; i++) {
      const a = x0 + ((x1 - x0) * i) / n,
        b = x0 + ((x1 - x0) * (i + 1)) / n,
        c = z0 + ((z1 - z0) * j) / m,
        d = z0 + ((z1 - z0) * (j + 1)) / m;
      panel(out, 'debris', a, c, b, d, offset, tint(RUBBLE, i + j * 13));
    }
}
function wall(out, a, b, width, bottom, top, tier, { cap = false, broken = false } = {}) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    length = Math.hypot(dx, dz),
    nx = ((-dz / length) * width) / 2,
    nz = ((dx / length) * width) / 2,
    n = tier ? Math.ceil(length / (broken ? (tier > 1 ? 1.2 : 2.4) : 4)) : 1;
  for (let i = 0; i < n; i++) {
    const u = i / n,
      v = (i + 1) / n,
      A = [a[0] + dx * u, a[1] + dz * u],
      B = [a[0] + dx * v, a[1] + dz * v],
      t0 = top + (broken ? (seed(i * 7 + Math.round(a[0] * 13)) - 0.5) * 0.38 : 0),
      t1 = top + (broken ? (seed((i + 1) * 7 + Math.round(a[0] * 13)) - 0.5) * 0.38 : 0);
    const lo = [A, B, B, A].map((p, k) => [
        p[0] + (k < 2 ? nx : -nx),
        ground(...p) + bottom,
        p[1] + (k < 2 ? nz : -nz),
      ]),
      hi = lo.map((p, k) => [
        p[0],
        ground(k === 0 || k === 3 ? A[0] : B[0], k === 0 || k === 3 ? A[1] : B[1]) +
          (k === 0 || k === 3 ? t0 : t1),
        p[2],
      ]);
    for (let k = 0; k < 4; k++)
      quad4(out, 'brick', lo[k], lo[(k + 1) % 4], hi[(k + 1) % 4], hi[k], BRICK);
    quad4(out, cap ? 'concrete' : 'brick', hi[0], hi[1], hi[2], hi[3], cap ? CONCRETE : BRICK);
  }
}
function chunk(out, slot, x, z, y, rx, rz, h, angle, color) {
  const points = Array.from({ length: 5 }, (_, i) => {
    const a = angle + (i * Math.PI * 2) / 5,
      r = 1 + (0.5 - seed(i + Math.round(x * 29 + z * 3))) * 0.24;
    return [x + Math.cos(a) * rx * r, z + Math.sin(a) * rz * r];
  });
  const r = outwardRing(points),
    base = r.map((p) => [p[0], y, p[1]]),
    top = r.map((p, i) => [p[0], y + h * (0.7 + seed(i + Math.round(x)) * 0.3), p[1]]);
  for (let i = 0; i < 5; i++)
    quad4(out, slot, base[i], base[(i + 1) % 5], top[(i + 1) % 5], top[i], color);
  const center = [x, y + h, z];
  for (let i = 0; i < 5; i++) tri(out, slot, top[i], top[(i + 1) % 5], center, color);
}
function rubble(out, x0, z0, x1, z1, offset, count, tier, key) {
  if (!tier) return;
  for (let i = 0; i < count; i++) {
    const x = x0 + (x1 - x0) * seed(key + i * 7),
      z = z0 + (z1 - z0) * seed(key + i * 7 + 1),
      brick = i % 2 === 0,
      r = seed(key + i * 7 + 2),
      w = brick ? 0.12 + r * 0.12 : i % 29 === 0 ? 0.45 + r * 0.35 : 0.12 + r * 0.35;
    chunk(
      out,
      brick ? 'brick' : 'concrete',
      x,
      z,
      ground(x, z) + offset,
      w,
      w * (0.5 + seed(i) * 0.6),
      w * 0.65,
      seed(i + 1) * 6.28,
      tint(brick ? BRICK : CONCRETE, key + i),
    );
  }
}
function slab(out, poly, y, thickness, { fractured = false, tier = 0 } = {}) {
  let r = outwardRing(poly);
  if (fractured && tier) {
    const broken = [];
    for (let i = 0; i < r.length; i++) {
      const a = r[i],
        b = r[(i + 1) % r.length],
        dx = b[0] - a[0],
        dz = b[1] - a[1],
        length = Math.hypot(dx, dz),
        steps = Math.ceil(length / 1.2);
      for (let k = 0; k < steps; k++) {
        const u = k / steps,
          chip = k ? seed(k + i * 23) * 0.21 : 0;
        broken.push([a[0] + dx * u - (dz / length) * chip, a[1] + dz * u + (dx / length) * chip]);
      }
    }
    r = broken;
  }
  const top = r.map(([x, z]) => [x, y(x, z), z]),
    bottom = top.map(([x, h, z]) => [x, h - thickness, z]);
  // A center fan supports the shallow chipped perimeter without crossing the fractured edge.
  const center = poly.reduce(
      (a, p) => [a[0] + p[0] / poly.length, a[1] + p[1] / poly.length],
      [0, 0],
    ),
    mid = [center[0], y(...center), center[1]],
    under = [mid[0], mid[1] - thickness, mid[2]];
  for (let i = 0; i < r.length; i++) {
    tri(out, 'concrete', top[i], top[(i + 1) % r.length], mid, CONCRETE);
    tri(out, 'concrete', bottom[(i + 1) % r.length], bottom[i], under, CONCRETE);
    quad4(
      out,
      'concrete',
      bottom[i],
      bottom[(i + 1) % r.length],
      top[(i + 1) % r.length],
      top[i],
      CONCRETE,
    );
  }
}
function trench(out, tier) {
  floor(out, -62.8, -7.38, -9.02, 0.54, -1.72, tier);
  for (const z of [-7.65, 0.82])
    wall(out, [-63, z], [-8.75, z], 0.54, -1.9, 0.14, tier, { cap: true });
  wall(out, [-63, -7.65], [-63, 0.82], 0.5, -1.9, 0.12, tier, { cap: true });
  wall(out, [-8.8, -7.65], [-8.8, 0.82], 0.52, -1.9, 0.2, tier, { broken: true });
  // The western access has a narrow descending flight between low masonry cheeks.
  const g = ground(-62, -3.4);
  for (let i = 0; i < 8; i++)
    box(
      out,
      'concrete',
      [-62.7 + i * 0.29, g - 0.23 * (i + 1), -4.5],
      [-62.4 + i * 0.29, g - 0.23 * i, -2.3],
      CONCRETE,
    );
  wall(out, [-62.7, -4.7], [-60.3, -4.7], 0.35, -1.9, 0.15, tier, { cap: true });
  wall(out, [-62.7, -2.1], [-60.3, -2.1], 0.35, -1.9, 0.15, tier, { cap: true });
  if (tier > 1)
    for (let x = -59; x < -10; x += 3) {
      const h = ground(x, -3.4) + 0.06;
      beam(out, 'steel', [x, h, -7.4], [x, h, 0.55], 0.055, 0.055, STEEL);
      for (const z of [-7.32, 0.49])
        beam(out, 'steel', [x, ground(x, z) - 1.6, z], [x, h, z], 0.065, 0.07, STEEL);
    }
  rubble(out, -59.8, -7.1, -9.5, 0.2, -1.69, [0, 12, 110, 280][tier], tier, 500);
}
function chamber(out, tier) {
  floor(out, -7.82, 4.5, -0.48, 34.14, -1.55, tier);
  for (const x of [-8.1, -0.21])
    wall(out, [x, 4.2], [x, 34.5], 0.58, -1.8, 0.1, tier, { broken: true });
  for (const z of [4.2, 34.5])
    wall(out, [-8.1, z], [-0.21, z], 0.55, -1.8, 0.12, tier, { broken: true });
  for (let i = 0; i < 6; i++) {
    const z = 6 + i * 4.3,
      poly = [
        [-7.6, z],
        [-1.1, z + 0.7],
        [-0.9, z + 3.7],
        [-6.8, z + 4],
      ],
      base = ground(-4, z) - 0.6,
      tilt = i % 2 ? 0.1 : -0.1;
    slab(out, poly, (x, q) => base + (x + 4) * tilt + (q - z) * 0.04, 0.35);
  }
  rubble(out, -7.4, 5, -0.9, 33.8, -1.4, [0, 5, 45, 110][tier], tier, 900);
}
function mainRuins(out, tier) {
  floor(out, -8.65, -7.8, 41.7, 3.9, 0.03, tier);
  floor(out, 10.7, -19.5, 26.1, -7.7, 0.03, tier);
  for (const [a, b] of [
    [
      [-8.8, -7.8],
      [41.7, -7.8],
    ],
    [
      [41.7, -7.8],
      [41.7, 3.9],
    ],
    [
      [-8.8, 3.9],
      [41.7, 3.9],
    ],
    [
      [10.7, -19.5],
      [26.1, -19.5],
    ],
    [
      [10.7, -19.5],
      [10.7, -7.7],
    ],
    [
      [26.1, -19.5],
      [26.1, -7.7],
    ],
  ])
    wall(out, a, b, 0.46, -0.3, 0.35, tier, { broken: true });
  // Exposed furnace-room floor remains low; broad cracks divide the surviving concrete.
  for (const [x0, x1, z0, z1] of [
    [0, 12, -6, 2.5],
    [12.12, 26, -6, 2.5],
    [26.14, 36, -5.7, 2.5],
  ])
    slab(
      out,
      [
        [x0, z0],
        [x1, z0 + 0.17],
        [x1 - 0.2, z1],
        [x0 + 0.1, z1],
      ],
      (x, z) => ground(x, z) + 0.17,
      0.25,
    );
  // The isolated stair-wall fragment and the adjacent folded roof slabs survive above grade.
  const y = ground(9, -3);
  // Build a broken masonry wall from courses; deliberately leave the photographed irregular holes.
  const rows = tier > 1 ? 12 : 4,
    cols = tier > 1 ? 16 : 6;
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const x = 6.2 + (i * 5.6) / cols,
        h = (j * 3.6) / rows,
        center = x + 2.8 / cols;
      if (h > 3.15 + seed(i + 70) * 0.5) continue;
      if (
        (Math.abs(center - 8.4) < 0.42 && h < 2.2) ||
        (Math.abs(center - 10.1) < 0.32 && h > 0.65 && h < 1.7)
      )
        continue;
      box(
        out,
        'brick',
        [x, y + h, -4.65],
        [x + 5.6 / cols, y + h + 3.6 / rows, -4.1],
        tint(BRICK, i + j),
      );
    }
  for (const [a, b, h] of [
    [6, 8.1, 3.4],
    [8.15, 10.3, 3.67],
    [10.36, 12, 3.55],
  ])
    slab(
      out,
      [
        [a, -4.85],
        [b, -4.85],
        [b, -3.7],
        [a, -3.7],
      ],
      () => y + h,
      0.2,
      { fractured: true, tier },
    );
  // A narrow concrete stair rises beside the wall; the fallen roof is an open folded shape.
  for (let i = 0; i < (tier ? 14 : 7); i++) {
    const n = tier ? 14 : 7,
      u = i / n;
    box(
      out,
      'concrete',
      [12.1, y + u * 3.35, -2.8 + u * 4.3],
      [13.5, y + ((i + 1) / n) * 3.35, -2.8 + ((i + 1) / n) * 4.3],
      CONCRETE,
    );
  }
  slab(
    out,
    [
      [13.5, -4.1],
      [18.2, -3.6],
      [24.8, 3.2],
      [14.6, 3.2],
    ],
    (x, z) => y + 3.45 - (x - 13.5) * 0.2 - (z + 4.1) * 0.1,
    0.42,
    { fractured: true, tier },
  );
  slab(
    out,
    [
      [7.8, -4.0],
      [13.5, -4.1],
      [14.6, 3.2],
      [4.2, 3.3],
    ],
    (x, z) => y + 3.45 - (13.5 - x) * 0.27 - (z + 4.1) * 0.1,
    0.4,
    { fractured: true, tier },
  );
  if (tier > 1)
    for (const [x, z, dx, dz] of [
      [17, -2, 2.5, 2.8],
      [20, 1, 2, 1.3],
      [10, -2, -2, 3],
      [12, 1, -3, 1.6],
    ]) {
      const h = (a, b) =>
        y + 3.45 - (a > 13.5 ? (a - 13.5) * 0.2 : (13.5 - a) * 0.27) - (b + 4.1) * 0.1 + 0.012;
      beamPath(
        out,
        'concrete',
        [
          [x, h(x, z), z],
          [x + dx * 0.4, h(x + dx * 0.4, z + dz * 0.4), z + dz * 0.4],
          [x + dx, h(x + dx, z + dz), z + dz],
        ],
        0.027,
        0.018,
        rgb('66665f'),
      );
    }
  if (tier)
    for (const [x, z] of [
      [13.8, -2.8],
      [16.7, -2],
      [20, 1.2],
      [10, 1],
      [7, 2.6],
    ]) {
      const roof =
        y + 3.45 - (x > 13.5 ? (x - 13.5) * 0.2 : (13.5 - x) * 0.27) - (z + 4.1) * 0.1 - 0.42;
      beam(out, 'steel', [x, ground(x, z) + 0.2, z], [x, roof, z], 0.14, 0.14, STEEL);
    }
  if (tier)
    for (const [x, z, w, h] of [
      [15, -15, 6, 5],
      [29, -3, 4, 4],
      [34, -1, 3, 3],
      [-3, -2, 4, 3],
    ]) {
      for (const [a, b] of [
        [
          [x, z],
          [x + w, z],
        ],
        [
          [x + w, z],
          [x + w, z + h],
        ],
        [
          [x + w, z + h],
          [x, z + h],
        ],
        [
          [x, z + h],
          [x, z],
        ],
      ])
        wall(out, a, b, 0.44, -0.15, 0.55, tier, { broken: true });
    }
  rubble(out, -8.5, -7.3, 41.2, 3.5, 0.18, [0, 20, 200, 580][tier], tier, 1300);
  rubble(out, 11, -19, 25.8, -8, 0.09, [0, 4, 35, 95][tier], tier, 3300);
  if (tier > 2)
    for (let i = 0; i < 20; i++) {
      const x = -3 + seed(i + 711) * 38,
        z = -6 + seed(i + 712) * 9,
        h = ground(x, z) + 0.3;
      beamPath(
        out,
        'steel',
        [
          [x, h, z],
          [x + 0.1, h + 0.6, z + 0.1],
          [x + 0.35, h + 0.95, z],
          [x + 0.5, h + 0.5, z - 0.1],
        ],
        0.025,
        0.025,
        RUST,
      );
    }
}
function build(out, tier) {
  trench(out, tier);
  chamber(out, tier);
  mainRuins(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
