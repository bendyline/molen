/** Two curved cultural volumes, an X-shaped bridge and the 68 m B2 astronomy tower. */
import {
  beam,
  loft,
  normalFor,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  white: { graph: 'concrete_plain', slot: 'wall', roughness: 0.83, metallic: 0 },
  base: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.88, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.83, metallic: 0.03 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.48, metallic: 0.21 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.24, metallic: 0.18 },
};
const concrete = [0.845, 0.841, 0.8],
  edge = [0.736, 0.752, 0.713],
  gray = [0.493, 0.523, 0.524];
const glass = [0.151, 0.315, 0.381],
  blue = [0.216, 0.393, 0.437],
  green = [0.284, 0.429, 0.292],
  stone = [0.61, 0.58, 0.518];
const tint = (rgb, v) => rgb.map((x) => x * v);
const face = (out, slot, v, c) => quad(out, slot, v, normalFor(...v.slice(0, 3)), c);
const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);

function hall(out, { x, z, r, depth, seed }, tier) {
  const n = tier === 'master' ? 44 : tier === 'district' ? 25 : 8;
  const floors = [
    [0.41, r * 0.82, depth * 0.83, 0],
    [4.8, r * 0.97, depth * 0.96, -0.42],
    [10.45, r, depth, -0.91],
    [16.2, r * 0.96, depth * 0.98, -1.3],
    [21.75, r * 0.86, depth * 0.89, -1.67],
  ];
  const loop = (y, rx, rz, dx, ds = 0) => radialRing(y, rx, rz, n, [x + dx, z + ds]);
  loft(
    out,
    'base',
    [loop(0, r * 0.94, depth * 0.94, 0), loop(0.41, r * 0.94, depth * 0.94, 0)],
    stone,
  );
  for (let row = 0; row < floors.length - 1; row++) {
    const [lo, rad, dist, dx] = floors[row];
    const [hi, next, nextDepth, shift] = floors[row + 1];
    const bottom = loop(lo, rad - 0.67, dist - 0.52, dx);
    const top = loop(hi - 0.91, next - 1.2, nextDepth - 0.93, shift, -0.45 * row);
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const a = bottom[i],
        b = bottom[j],
        c = top[j],
        d = top[i];
      const qual = (i * 7 + seed + row * 13) % 9;
      face(out, 'glass', [a, b, c, d], tint(row === 0 ? blue : glass, 0.89 + qual * 0.039));
      if (tier === 'skyline') continue;
      const at = (p, q, d) =>
        mix(p, q, d).map((v, axis) =>
          axis === 1 ? v : v + (0.073 * (p[axis] - (axis === 0 ? x : z))) / r,
        );
      face(
        out,
        'metal',
        [at(a, b, 0.32), at(a, b, 0.354), at(d, c, 0.354), at(d, c, 0.32)],
        tint(gray, 0.91 + qual * 0.014),
      );
    }
    loft(
      out,
      'white',
      [
        loop(hi - 1.14, next + 0.23, nextDepth + 0.27, shift, -0.45 * row),
        loop(hi - 0.69, next + 0.98, nextDepth + 0.86, shift, -0.45 * row),
        loop(hi, next + 0.77, nextDepth + 0.8, shift, -0.45 * row),
      ],
      tint(concrete, 0.94 + (row % 4) * 0.021),
      { cap: false },
    );
  }
  const top = 21.75;
  const R = r * 0.86,
    D = depth * 0.89;
  const lip = loop(top - 0.015, R + 0.77, D + 0.8, -1.67, -1.35);
  const rim = loop(top + 1.03, R + 0.5, D + 0.54, -1.67, -1.35);
  const atrium = loop(top + 0.36, R * 0.58, D * 0.58, -1.67, -1.35);
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    face(out, 'white', [lip[i], lip[j], rim[j], rim[i]], concrete);
    face(
      out,
      'roof',
      [rim[i], rim[j], atrium[j], atrium[i]],
      tint(seed === 1 ? green : edge, 0.9 + (i % 6) * 0.022),
    );
  }
  loft(
    out,
    'glass',
    [
      loop(top - 0.06, R * 0.569, D * 0.567, -1.67, -1.35),
      loop(top + 0.53, R * 0.56, D * 0.556, -1.67, -1.35),
    ],
    tint(blue, seed === 1 ? 0.69 : 1.03),
  );
  if (tier === 'skyline') return;
  for (let i = 0; i < (tier === 'master' ? 10 : 6); i++) {
    const y = top + 0.58;
    const k = i / (tier === 'master' ? 10 : 6);
    const w = R * 0.51 * Math.sqrt(Math.max(0, 1 - (2 * k - 1) * (2 * k - 1))) + 0.27;
    const Z = z - 1.35 + D * (0.9 * k - 0.45);
    box(out, 'metal', [x - w - 1.6, y, Z], [x + w - 1.6, y + 0.075, Z + 0.11], tint(edge, 0.81));
  }
}

function tower(out, tier) {
  const x = 35.1,
    z = 50.4;
  const n = tier === 'master' ? 16 : tier === 'district' ? 10 : 5;
  const stories = tier === 'master' ? 18 : tier === 'district' ? 9 : 4;
  const points = (y, offset = 0) => {
    const t = y / 68,
      f = 1 - 0.24 * t;
    const rx = 6.4 * f + offset,
      rz = 7.15 * f + offset;
    return radialRing(y, rx, rz, n, [x - 0.15 * t, z - 3.4 * t], Math.PI * 0.25 * t);
  };
  loft(
    out,
    'base',
    [radialRing(0, 8, 8.5, n, [x, z]), radialRing(0.63, 7.38, 8.1, n, [x, z])],
    stone,
  );
  for (let i = 0; i < stories; i++) {
    const y = 0.63 + (61.66 * i) / stories,
      top = 0.63 + (61.66 * (i + 1)) / stories;
    const low = points(y),
      high = points(top - 0.42);
    for (let k = 0; k < n; k++) {
      const j = (k + 1) % n,
        m = tint(glass, 0.83 + ((k * 7 + i * 3) % 9) * 0.033);
      face(out, 'glass', [low[k], low[j], high[j], high[k]], m);
    }
    loft(
      out,
      'white',
      [points(top - 0.49, 0.34), points(top, 0.34)],
      tint(edge, 0.92 + (i % 4) * 0.035),
      { cap: false },
    );
  }
  const supports = tier === 'skyline' ? 5 : n;
  const bottom = points(0.64, 0.31),
    high = points(62.29, 0.42);
  for (let i = 0; i < supports; i++) {
    const index = Math.floor((i * n) / supports);
    beam(out, 'white', bottom[index], high[index], 0.37, 0.33, concrete);
  }
  loft(out, 'white', [points(62.29, 0.92), points(63.08, 1.11), points(64.03, 0.79)], concrete);
  loft(out, 'glass', [points(64.04, 0.68), points(67.02, 0.73)], tint(blue, 0.87));
  loft(out, 'white', [points(66.98, 0.78), points(68, 0.71)], tint(concrete, 0.96));
}

function crossover(out, tier) {
  for (const s of [-1, 1]) {
    const a = [-15.7, 8.63, s * 8.63],
      b = [18.3, 8.63, -s * 7.9];
    beam(out, 'white', a, b, 3.72, 0.46, concrete);
    if (tier === 'skyline') continue;
    for (const side of [-1, 1]) {
      beam(
        out,
        'metal',
        [a[0], 9.71, a[2] + side * 1.62],
        [b[0], 9.71, b[2] + side * 1.62],
        0.11,
        0.125,
        gray,
      );
    }
  }
  for (const x of [-8.1, 7.6]) {
    box(out, 'base', [x - 0.33, 0, -1.01], [x + 0.33, 8.54, 1.55], tint(stone, 0.88));
  }
  const c = tier === 'skyline' ? 4 : 8;
  for (let i = 0; i < c; i++) {
    const a = i / c,
      b = (i + 1) / c;
    box(
      out,
      'base',
      [-17.7, 0, 17.24 + 9.62 * a],
      [17.9, 0.45 - 0.41 * a, 17.44 + 9.62 * b],
      tint(stone, 0.93 + (i % 4) * 0.03),
    );
  }
}

function palace(out, tier) {
  hall(out, { x: -39.7, z: -7.3, r: 33.8, depth: 36.65, seed: 1 }, tier);
  hall(out, { x: 43.5, z: -2.9, r: 38.2, depth: 32.5, seed: 5 }, tier);
  crossover(out, tier);
  tower(out, tier);
}
export const buildMaster = outward((out) => palace(out, 'master'));
export const buildDistrict = outward((out) => palace(out, 'district'), { maxTriangles: 4000 });
export const buildSkyline = outward((out) => palace(out, 'skyline'), { maxTriangles: 1000 });
