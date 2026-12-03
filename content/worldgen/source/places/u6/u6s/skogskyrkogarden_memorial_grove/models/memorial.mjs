import { beam } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  facade,
  fbox,
  quad4,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../grove-controls.json' with { type: 'json' };

export const surfaces = {
  stone: { slot: 'foundation', graph: 'stone_granite', roughness: 0.91 },
  boulder: { slot: 'wall', graph: 'stone_granite', roughness: 0.8 },
  gravel: { slot: 'foundation', graph: 'gravel', roughness: 0.98 },
  wood: { slot: 'wall', graph: 'wood_plain', roughness: 0.94 },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.77 },
  water: {
    slot: 'roof',
    localRef: 'palette:#fefefe',
    name: 'Still basin water',
    roughness: 0.22,
    metallic: 0.09,
  },
  flower: { slot: 'trim', localRef: 'palette:#ffffff', name: 'Seasonal flowers', roughness: 0.95 },
  leaf: { slot: 'roof', localRef: 'palette:#ffffff', name: 'Woodland foliage', roughness: 0.99 },
};

const natural = {
  granite: rgb('8b8983'),
  ash: rgb('737571'),
  wetRock: rgb('4e524d'),
  rock: rgb('696a61'),
  water: rgb('516f68'),
  deep: rgb('425b55'),
  gravel: rgb('a19584'),
  wood: rgb('665342'),
  iron: rgb('4a534a'),
  bark: rgb('604e40'),
  leaf: rgb('384b34'),
  leafLight: rgb('718653'),
  stem: rgb('52704e'),
  flame: rgb('dbb880'),
  wax: rgb('d6ccb1'),
};
const petals = ['b34255', 'bf6880', 'd19a68', 'ece5ce', 'a85c7e', 'cbb289', 'adb8b2'].map(rgb);
const [px, , pz] = site.pool,
  radius = site.basinRadius,
  water = site.waterHeight,
  rim = site.rimHeight;
const variation = (u, v) =>
  0.5 + 0.23 * Math.sin(0.58 * u + 1.29 * v) + 0.19 * Math.sin(1.73 * u - 0.37 * v);
const mix = (a, b, t) => a + (b - a) * t;
const tint = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
const circular = (x, y, z, r, a) => [x + r * Math.cos(a), y, z + r * Math.sin(a)];

function disc(out, slot, x, y, z, r, n, color) {
  const center = [x, y, z];
  for (let i = 0; i < n; i++) {
    const a = circular(x, y, z, r, (2 * Math.PI * i) / n),
      b = circular(x, y, z, r, (2 * Math.PI * (i + 1)) / n);
    tri(out, slot, center, b, a, color);
  }
}

function tapered(out, slot, x, z, base, top, r0, r1, n, color) {
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n,
      b = (2 * Math.PI * (i + 1)) / n;
    quad4(
      out,
      slot,
      circular(x, base, z, r0, a),
      circular(x, top, z, r1, a),
      circular(x, top, z, r1, b),
      circular(x, base, z, r0, b),
      color,
    );
  }
}

function stoneBasin(out, quality) {
  const n = [14, 22, 36, 48][quality];
  const inner = radius - 0.23;
  // The square slabs rise above a continuous dark water plane within the stone circle.
  disc(out, 'water', px, water, pz, inner, n, natural.water);
  for (let i = 0; i < n; i++) {
    const cut = quality === 0 ? 0 : 0.006,
      a = (2 * Math.PI * i) / n + cut,
      b = (2 * Math.PI * (i + 1)) / n - cut;
    const tone = tint(natural.granite, natural.ash, 0.17 + 0.45 * variation(i, 6));
    const A = circular(px, rim, pz, radius, a),
      B = circular(px, rim, pz, radius, b);
    const C = circular(px, rim - 0.026, pz, inner, b),
      D = circular(px, rim - 0.026, pz, inner, a);
    quad4(out, 'stone', D, C, B, A, tone);
    const lo = water - 0.35;
    quad4(
      out,
      'stone',
      circular(px, lo, pz, radius, a),
      A,
      B,
      circular(px, lo, pz, radius, b),
      tone,
    );
    quad4(
      out,
      'stone',
      D,
      circular(px, lo, pz, inner, a),
      circular(px, lo, pz, inner, b),
      C,
      natural.wetRock,
    );
    const a0 = (2 * Math.PI * i) / n,
      b0 = (2 * Math.PI * (i + 1)) / n,
      outer = radius + 0.97;
    const foot = site.pool[1] - 0.065;
    const g0 = circular(px, foot + 0.078 * Math.cos(a0), pz, outer, a0);
    const g1 = circular(px, foot + 0.078 * Math.cos(b0), pz, outer, b0);
    const in0 = circular(px, water - 0.072, pz, radius - 0.02, a0);
    const in1 = circular(px, water - 0.072, pz, radius - 0.02, b0);
    tri(out, 'gravel', in0, in1, g1, tint(natural.gravel, natural.ash, 0.29));
    tri(out, 'gravel', in0, g1, g0, tint(natural.gravel, natural.ash, 0.29));
  }
  if (quality > 0)
    tapered(
      out,
      'stone',
      px,
      pz,
      water - 0.35,
      rim - 0.056,
      radius - 0.019,
      radius - 0.019,
      n,
      natural.ash,
    );
  const cell = quality === 0 ? 0.79 : 0.48,
    gap = quality === 0 ? 0.039 : 0.038;
  const count = Math.floor((inner - cell * 0.72) / cell);
  for (let x = -count; x <= count; x++)
    for (let z = -count; z <= count; z++) {
      const gx = cell * x,
        gz = cell * z;
      if (Math.hypot(Math.abs(gx) + cell / 2, Math.abs(gz) + cell / 2) > inner - 0.045) continue;
      if (Math.hypot(gx - 0.1, gz + 0.28) < 0.52) continue;
      const lo = [px + gx - cell / 2 + gap, water - 0.11, pz + gz - cell / 2 + gap];
      const hi = [
        px + gx + cell / 2 - gap,
        water + 0.071 + 0.027 * variation(x, z),
        pz + gz + cell / 2 - gap,
      ];
      abox(
        out,
        'stone',
        lo,
        hi,
        tint(natural.granite, natural.ash, 0.12 + 0.48 * variation(x, z)),
        { bottom: false },
      );
    }
}

function boulder(out, quality) {
  const n = [7, 11, 16, 23][quality];
  const levels = [
    [0.97, -0.127],
    [1.08, 0.15],
    [0.87, 0.46],
    [0.51, 0.666],
  ];
  const rings = levels.map(([scale, h], j) =>
    Array.from({ length: n }, (_, i) => {
      const a = -0.33 + (2 * Math.PI * i) / n;
      const f = scale * (0.84 + 0.23 * variation(i + 2, j));
      return [
        px + 0.145 + 0.41 * Math.cos(a) * f + 0.13 * Math.sin(a) * f - 0.028 * j,
        water + h + (0.02 + 0.028 * scale) * Math.sin(a * 2.0 + j * 0.63),
        pz - 0.3 + 0.7 * Math.sin(a) * f,
      ];
    }),
  );
  for (let k = 0; k < rings.length - 1; k++)
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n,
        a = rings[k][i],
        b = rings[k + 1][i],
        c = rings[k + 1][j],
        d = rings[k][j];
      const color = tint(
        k === 0 ? natural.wetRock : natural.rock,
        natural.granite,
        0.13 + 0.37 * variation(i, k),
      );
      tri(out, 'boulder', a, b, c, color);
      tri(out, 'boulder', a, c, d, color);
    }
  const apex = [px + 0.035, water + 0.73, pz - 0.27];
  for (let i = 0; i < n; i++)
    tri(
      out,
      'boulder',
      apex,
      rings.at(-1)[(i + 1) % n],
      rings.at(-1)[i],
      tint(natural.rock, natural.granite, 0.3 + 0.19 * variation(i, 10)),
    );
}

function benches(out, quality) {
  for (const [x, y, z] of site.benches) {
    const dx = px - x,
      dz = pz - z,
      l = Math.hypot(dx, dz);
    const frame = facade([x, z], [dz / l, -dx / l]);
    const ground = y + 0.065;
    disc(out, 'gravel', x, y + 0.07, z, 1.11, 8, natural.gravel);
    for (const c of [-0.7, 0.7]) {
      fbox(
        out,
        'frame',
        frame,
        c - 0.044,
        c + 0.044,
        ground - 0.15,
        ground + 0.47,
        -0.18,
        0.11,
        natural.iron,
      );
      fbox(
        out,
        'frame',
        frame,
        c - 0.031,
        c + 0.031,
        ground + 0.41,
        ground + 0.86,
        -0.21,
        -0.13,
        natural.iron,
      );
    }
    if (quality === 0) {
      fbox(
        out,
        'wood',
        frame,
        -0.91,
        0.91,
        ground + 0.42,
        ground + 0.47,
        -0.17,
        0.21,
        natural.wood,
      );
      fbox(
        out,
        'wood',
        frame,
        -0.91,
        0.91,
        ground + 0.6,
        ground + 0.85,
        -0.2,
        -0.148,
        natural.wood,
      );
      continue;
    }
    for (let j = 0; j < 4; j++) {
      const d = -0.168 + 0.096 * j;
      fbox(
        out,
        'wood',
        frame,
        -0.91,
        0.91,
        ground + 0.444,
        ground + 0.48,
        d,
        d + 0.086,
        natural.wood,
      );
    }
    for (let j = 0; j < 3; j++) {
      const b = ground + 0.597 + 0.078 * j;
      fbox(out, 'wood', frame, -0.89, 0.89, b, b + 0.06, -0.209, -0.165, natural.wood);
    }
  }
}

function ritualFlowers(out, quality) {
  if (quality === 0) return;
  const rings = quality === 1 ? 9 : quality === 2 ? 17 : 26;
  const blooms = quality === 1 ? 3 : quality === 2 ? 5 : 8;
  for (let i = 0; i < rings; i++) {
    const a = (2 * Math.PI * (i + 0.13 * variation(i, 13))) / rings;
    const r = radius * (0.56 + 0.26 * variation(i, 4));
    const color = petals[i % petals.length];
    const seat = circular(px, water + 0.099, pz, r, a);
    const center = [
      px + 0.48 * Math.round((seat[0] - px) / 0.48),
      seat[1],
      pz + 0.48 * Math.round((seat[2] - pz) / 0.48),
    ];
    for (let j = 0; j < blooms; j++) {
      const angle = j * 2.39 + 0.74 * i,
        radius = 0.035 + 0.127 * variation(i + 6, j);
      const x = center[0] + radius * Math.cos(angle),
        z = center[2] + radius * Math.sin(angle);
      const y = center[1] + 0.031 + 0.055 * variation(i, j);
      if (quality >= 2)
        beam(
          out,
          'leaf',
          [center[0] - 0.15 * Math.cos(a), center[1] - 0.006, center[2] - 0.16 * Math.sin(a)],
          [x, y, z],
          0.012,
          0.012,
          natural.stem,
        );
      const n = quality >= 2 ? 6 : 4;
      for (let q = 0; q < n; q++) {
        const az = (q * 2 * Math.PI) / n + angle;
        const w = 0.034 + 0.018 * variation(i, j);
        const tip = circular(x, y + 0.028, z, w, az);
        const left = circular(x, y + 0.018, z, w * 0.6, az + 0.51);
        const right = circular(x, y + 0.016, z, w * 0.6, az - 0.52);
        tri(out, 'flower', [x, y, z], left, tip, color);
        tri(out, 'flower', [x, y, z], tip, right, tint(color, natural.wax, 0.22));
      }
    }
    if (quality >= 2 && i % 3 === 1) {
      const candle = circular(px, rim - 0.025, pz, radius - 0.12, a + 0.03);
      tapered(
        out,
        'flower',
        candle[0],
        candle[2],
        rim - 0.03,
        rim + 0.066,
        0.035,
        0.034,
        6,
        natural.wax,
      );
      disc(out, 'flower', candle[0], rim + 0.067, candle[2], 0.034, 6, natural.wax);
      disc(out, 'flower', candle[0], rim + 0.102, candle[2], 0.009, 5, natural.flame);
    }
  }
  if (quality < 2) return;
  for (const [x, z, y] of [
    [-4.85, -0.92, 0.58],
    [-5.7, 14.2, 0.47],
  ]) {
    const d = 0.38;
    abox(out, 'frame', [x - 0.57, y - 0.04, z - d], [x + 0.57, y + 0.015, z + d], natural.iron);
    for (const X of [x - 0.44, x + 0.44])
      abox(out, 'frame', [X - 0.024, y - 0.53, z - 0.27], [X + 0.025, y, z - 0.225], natural.iron);
    for (let j = 0; j < 8; j++) {
      const b = x - 0.48 + j * 0.134,
        a = z + 0.145 * Math.sin(j * 1.9),
        w = 0.076 + 0.025 * variation(j, 3);
      disc(
        out,
        'flower',
        b,
        y + 0.036 + variation(j, 2) * 0.035,
        a,
        w,
        7,
        petals[(j + 1) % petals.length],
      );
    }
  }
}

function canopy(out, x, y, z, xSize, ySize, zSize, n, seed) {
  const ring = Array.from({ length: n }, (_, q) => {
    const a = (2 * Math.PI * q) / n + seed,
      r = 0.78 + 0.27 * variation(q, seed);
    return [
      x + r * xSize * Math.cos(a),
      y + 0.14 * ySize * Math.sin(q * 1.8 + seed),
      z + r * zSize * Math.sin(a),
    ];
  });
  const top = [x + 0.17 * xSize, y + ySize, z - 0.1 * zSize],
    middle = [x, y - 0.31 * ySize, z];
  for (let j = 0; j < n; j++) {
    const a = ring[j],
      b = ring[(j + 1) % n];
    tri(
      out,
      'leaf',
      top,
      b,
      a,
      tint(natural.leaf, natural.leafLight, 0.16 + 0.57 * variation(j, seed)),
    );
    tri(
      out,
      'leaf',
      middle,
      a,
      b,
      tint(natural.leaf, natural.leafLight, 0.12 + 0.27 * variation(j, seed)),
    );
  }
}

function forestEdge(out, quality) {
  for (const [i, [x, y, z]] of site.forestEdge.entries()) {
    if (quality === 0 && i % 3) continue;
    const h = 9.7 + 6.4 * variation(i, 0),
      base = y - 0.29;
    const n = [4, 5, 7, 9][quality],
      c = [2, 3, 4, 6][quality];
    tapered(
      out,
      'wood',
      x,
      z,
      base,
      base + h * 0.77,
      0.232 + 0.14 * variation(i, 8),
      0.056,
      n,
      natural.bark,
    );
    for (let j = 0; j < c; j++) {
      const f = j / (c - 1),
        r = 2.6 - 1.25 * f + 0.37 * variation(j, i);
      const a = i * 0.86 + j * 2.16,
        dx = 0.47 * r * Math.cos(a),
        dz = 0.47 * r * Math.sin(a);
      const h0 = base + h * mix(0.54, 0.88, f);
      canopy(out, x + dx, h0, z + dz, r, 1.5 + 0.62 * variation(i, j), r * 0.91, n, a);
      if (quality >= 2)
        beam(
          out,
          'wood',
          [x, h0 - 0.37, z],
          [x + dx * 1.6, h0 + 0.13, z + dz * 1.6],
          0.085,
          0.078,
          natural.bark,
        );
    }
  }
  const hedge = [
    [-7.95, 0.21, -1.5],
    [-8.35, 0.11, 13.8],
    [-9.24, 0.2, 0.65],
    [5.65, -0.32, 2.39],
    [5.83, -0.37, 7.38],
  ];
  for (const [i, [x, y, z]] of hedge.entries()) {
    canopy(
      out,
      x,
      y + 0.78,
      z,
      0.94 + variation(i, 6) * 0.37,
      0.94,
      1.15,
      quality === 0 ? 5 : 8,
      i * 0.91,
    );
    if (quality >= 2) canopy(out, x - 0.52, y + 0.57, z + 0.52, 0.81, 0.78, 0.81, 8, 1.83 + i);
  }
}

function build(out, quality) {
  stoneBasin(out, quality);
  boulder(out, quality);
  benches(out, quality);
  ritualFlowers(out, quality);
  forestEdge(out, quality);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
