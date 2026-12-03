import { readFileSync } from 'node:fs';
import { beamPath } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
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
const BRICK = rgb('b08d79'),
  CONCRETE = rgb('8d897e'),
  RUBBLE = rgb('81796b'),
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
        steps = Math.ceil(length / (tier > 1 ? 1.2 : 2.4));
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
function westRoom(out, tier) {
  floor(out, -53.3, 0.57, -0.55, 8.14, -1.92, tier);
  for (const z of [0.29, 8.45])
    wall(out, [-53.6, z], [-0.25, z], 0.56, -2.1, 0.17, tier, { cap: true });
  wall(out, [-53.6, 0.3], [-53.6, 8.45], 0.55, -2.1, 0.14, tier, { cap: true });
  wall(out, [-0.275, 0.3], [-0.275, 8.45], 0.55, -2.1, 0.18, tier, { broken: true });
  // Museum entrance view: a straight exposed concrete stair between brick cheeks.
  const y = ground(-53, 4.4);
  for (let i = 0; i < 10; i++)
    box(
      out,
      'concrete',
      [-53.3 + i * 0.3, y - (i + 1) * 0.192, 3.15],
      [-53 + i * 0.3, y - i * 0.192, 5.55],
      CONCRETE,
    );
  for (const z of [2.91, 5.79])
    wall(out, [-53.3, z], [-49.9, z], 0.44, -2.1, 0.16, tier, { cap: true });
  // This ruin does not duplicate Crematorium II's regular conservation crossbars.
  for (const [x, z, w, l, h, dx, dz] of [
    [-24, 1.1, 7, 5.8, -1.1, 0.08, 0.02],
    [-15, 1, 8, 6.5, -0.65, 0.14, -0.04],
    [-7, 0.8, 7, 7, 1.25, -0.29, -0.08],
  ]) {
    slab(
      out,
      [
        [x, z],
        [x + w, z + 0.4],
        [x + w - 0.5, z + l],
        [x + 0.3, z + l - 0.2],
      ],
      (a, b) => ground(x, z) + h + (a - x) * dx + (b - z) * dz,
      0.32,
      { fractured: true, tier },
    );
  }
  rubble(out, -49.6, 0.8, -0.7, 7.9, -1.85, [0, 17, 110, 310][tier], tier, 6100);
  if (tier > 1)
    for (let i = 0; i < 4; i++) {
      const x = -18 + i * 4.2,
        z = 3.5,
        y = ground(x, z) - 1.85;
      chunk(out, 'concrete', x, z, y, 1.7, 1.4, 0.95, 0.35 + i * 0.7, CONCRETE);
    }
}
function northChamber(out, tier) {
  floor(out, 0.55, -32.8, 11.48, -0.4, -1.4, tier);
  for (const x of [0.27, 11.75])
    wall(out, [x, -33.05], [x, -0.1], 0.55, -1.8, 0.1, tier, { broken: true });
  wall(out, [0.27, -33.05], [11.75, -33.05], 0.55, -1.8, 0.15, tier, { broken: true });
  wall(out, [0.27, -0.125], [11.75, -0.125], 0.55, -1.8, 0.15, tier, { broken: true });
  const fragments = [
    {
      p: [
        [0.8, -32.4],
        [7.2, -32.2],
        [6.9, -24.2],
        [1, -25],
      ],
      h: -0.65,
      tx: 0.06,
      tz: -0.03,
    },
    {
      p: [
        [7.3, -31.7],
        [11, -31.5],
        [10.9, -22.7],
        [7.6, -24],
      ],
      h: -1.1,
      tx: -0.12,
      tz: 0.06,
    },
    {
      p: [
        [1, -24],
        [10.7, -21.9],
        [9.7, -15],
        [0.9, -16.8],
      ],
      h: 0.15,
      tx: -0.1,
      tz: -0.1,
    },
    {
      p: [
        [1.2, -16],
        [8.4, -16.5],
        [10.8, -9],
        [2.4, -8.8],
      ],
      h: -0.9,
      tx: 0.1,
      tz: 0.03,
    },
    {
      p: [
        [1, -8.4],
        [10.9, -8],
        [11, -0.8],
        [2.4, -0.4],
      ],
      h: 0.9,
      tx: -0.1,
      tz: -0.17,
    },
  ];
  for (const { p, h, tx, tz } of fragments) {
    const [x, z] = p[0];
    slab(out, p, (a, b) => ground(x, z) + h + (a - x) * tx + (b - z) * tz, 0.36, {
      fractured: true,
      tier,
    });
  }
  rubble(out, 0.9, -32.3, 11, -0.7, -1.3, [0, 10, 65, 170][tier], tier, 7100);
}
function furnaceGround(out, tier) {
  floor(out, 0.05, -0.05, 11.7, 8.4, 0.02, tier);
  floor(out, 11.8, -4.8, 51.5, 9.8, 0.02, tier);
  floor(out, 19, 9.9, 35.3, 23.25, 0.02, tier);
  const lines = [
    [
      [12, -4.8],
      [51.6, -4.8],
    ],
    [
      [51.6, -4.8],
      [51.6, 9.8],
    ],
    [
      [18.9, 9.8],
      [51.6, 9.8],
    ],
    [
      [19, 9.8],
      [19, 23.25],
    ],
    [
      [19, 23.25],
      [35.3, 23.25],
    ],
    [
      [35.3, 23.25],
      [35.3, 9.8],
    ],
    [
      [0.1, 8.4],
      [18.9, 8.4],
    ],
  ];
  for (const [a, b] of lines) wall(out, a, b, 0.47, -0.3, 0.22, tier, { broken: true });
  // The distinctive surviving form is a scattered chain of low folded slabs and shattered
  // upright pieces, without the tall brick stair-wall that survives at Crematorium II.
  const roofPieces = [
    {
      p: [
        [-0.2, 1.2],
        [7.7, 1],
        [9.1, 6.8],
        [1.2, 8],
      ],
      h: 2.25,
      tx: -0.18,
      tz: -0.12,
    },
    {
      p: [
        [7.8, 0.7],
        [12.4, -2.2],
        [17, 1],
        [11, 6.8],
      ],
      h: 0.45,
      tx: 0.1,
      tz: -0.09,
    },
    {
      p: [
        [13, -3.5],
        [20, -4],
        [22.5, 2.7],
        [16, 3.1],
      ],
      h: 1.85,
      tx: -0.12,
      tz: -0.17,
    },
    {
      p: [
        [22.4, -3.8],
        [29.8, -2.9],
        [28.4, 5.8],
        [21.5, 3.4],
      ],
      h: 0.35,
      tx: 0.05,
      tz: 0.06,
    },
    {
      p: [
        [31, -4],
        [37.2, -3.9],
        [39, 4.8],
        [31.5, 5.9],
      ],
      h: 1.15,
      tx: 0.07,
      tz: -0.11,
    },
    {
      p: [
        [41, -3.1],
        [50, -3.4],
        [50.5, 2.8],
        [44, 4.2],
      ],
      h: 0.3,
      tx: -0.03,
      tz: 0.06,
    },
  ];
  for (const { p, h, tx, tz } of roofPieces) {
    const [x, z] = p[0];
    slab(out, p, (a, b) => ground(x, z) + h + (a - x) * tx + (b - z) * tz, 0.35, {
      fractured: true,
      tier,
    });
  }
  // Bare, broken concrete column stubs and sparse rebar remain in the furnace debris.
  for (const [x, z, h] of [
    [28.6, 7.5, 1.65],
    [34.3, 6.8, 1.3],
    [40.7, 5.9, 0.7],
  ]) {
    chunk(out, 'concrete', x, z, ground(x, z), 0.35, 0.32, h, 0, CONCRETE);
    if (tier > 1)
      for (const dx of [-0.14, 0.14])
        beamPath(
          out,
          'steel',
          [
            [x + dx, ground(x, z) + h * 0.85, z],
            [x + dx, ground(x, z) + h + 0.36, z],
            [x + dx + 0.08, ground(x, z) + h + 0.48, z + 0.07],
          ],
          0.025,
          0.025,
          RUST,
        );
  }
  if (tier)
    for (const [a, b] of [
      [
        [19.5, 12],
        [28, 12],
      ],
      [
        [28, 12],
        [28, 20],
      ],
      [
        [28, 20],
        [34.7, 20],
      ],
      [
        [18, 5],
        [26, 5],
      ],
      [
        [42, 6],
        [49, 6],
      ],
    ])
      wall(out, a, b, 0.46, -0.15, 0.4, tier, { broken: true });
  rubble(out, 0.3, 0.3, 11.4, 8.1, 0.1, [0, 6, 45, 115][tier], tier, 8100);
  rubble(out, 12, -4.4, 51.1, 9.5, 0.08, [0, 20, 160, 490][tier], tier, 9100);
  rubble(out, 19.3, 10.2, 35, 22.9, 0.08, [0, 6, 45, 120][tier], tier, 10100);
  if (tier > 2)
    for (let i = 0; i < 16; i++) {
      const x = 12 + seed(i + 77) * 38,
        z = -4 + seed(i + 78) * 13,
        y = ground(x, z) + 0.25;
      beamPath(
        out,
        'steel',
        [
          [x, y, z],
          [x + 0.15, y + 0.55, z],
          [x + 0.36, y + 0.66, z - 0.1],
          [x + 0.55, y + 0.35, z],
        ],
        0.025,
        0.025,
        RUST,
      );
    }
}
function build(out, tier) {
  westRoom(out, tier);
  northChamber(out, tier);
  furnaceGround(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
