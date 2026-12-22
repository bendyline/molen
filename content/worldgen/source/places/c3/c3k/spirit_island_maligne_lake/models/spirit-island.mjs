import {
  outwardRing,
  rgb,
  tri,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  stone: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.96 },
  grass: {
    slot: 'wall',
    localRef: 'palette:#ffffff',
    name: 'Damp alpine grasses',
    roughness: 0.94,
  },
  bark: { slot: 'wall', graph: 'wood_plain', roughness: 0.93 },
  pine: { slot: 'trim', localRef: 'palette:#ffffff', name: 'Evergreen needles', roughness: 0.98 },
};

const forest = ['364e37', '3b533c', '304736', '415945', '4c5f3d', '53694b'].map(rgb);
const turf = ['7b814d', '7a8a50', '879051', '657b4a', '707e42', '9b8f50'].map(rgb);
const scree = ['979284', '999786', 'aca18c', '8c9387', 'a7a494'].map(rgb);
const timber = rgb('615947'),
  dry = rgb('8c816a');
const shade = rgb('2f4235');
const { shoreline, treePositions, baseTerrain } = site;
const coast = outwardRing(shoreline);
const lakeY = site.lakeHeight - site.terrainDatum;
const maximum = (n) => Math.min(1, Math.max(0, n));
const mix = (a, b, t) => a.map((u, i) => u + (b[i] - u) * t);

function base(x, z) {
  const radius = Math.hypot(x * 0.84, z);
  const hump = 2.2 * Math.pow(maximum(1 - radius / 23), 0.64);
  return lakeY + 0.1 + hump + 0.17 * Math.sin(x * 0.34 + z * 0.21) * maximum(1 - radius / 21);
}

function ground(out, stage) {
  const shape =
    stage === 0
      ? [1, 0.74, 0.41]
      : stage === 1
        ? [1, 0.89, 0.74, 0.57, 0.34, 0.14]
        : [1, 0.95, 0.875, 0.79, 0.69, 0.59, 0.47, 0.36, 0.22, 0.12];
  const rows = shape.map((q) =>
    coast.map(([x, z], i) => {
      const y = q === 1 ? lakeY : base(x * q, z * q) + 0.22 * (1 - q) * Math.sin(i * 1.3 + q * 3);
      return [x * q, y, z * q];
    }),
  );
  const N = coast.length;
  const next = (i) => (i + 1) % N;
  for (let r = 1; r < rows.length; r++)
    for (let i = 0; i < N; i++) {
      const a = rows[r - 1][i],
        b = rows[r - 1][next(i)],
        c = rows[r][next(i)],
        d = rows[r][i];
      const sand = shape[r] > 0.83 || (shape[r] > 0.69 && (i + 3) % 8 < 2);
      const color = sand
        ? mix(scree[i % scree.length], turf[i % turf.length], 0.24)
        : turf[(i + r * 3) % turf.length];
      tri(out, sand ? 'stone' : 'grass', a, b, c, color);
      tri(out, sand ? 'stone' : 'grass', a, c, d, mix(color, sand ? scree[1] : turf[2], 0.1));
    }
  const end = rows.at(-1),
    p = [0, baseTerrain, 0];
  for (let i = 0; i < N; i++) {
    const a = rows[0][i],
      b = rows[0][next(i)],
      c = [b[0], -1.8, b[2]],
      d = [a[0], -1.8, a[2]];
    tri(out, 'stone', a, b, c, scree[i % scree.length]);
    tri(out, 'stone', a, c, d, scree[(i + 1) % scree.length]);
    tri(out, 'grass', p, end[i], end[next(i)], turf[i % turf.length]);
  }
}

function cylinder(out, slot, p, q, r, sides, color) {
  for (let j = 0; j < sides; j++) {
    const a = (-j * Math.PI * 2) / sides,
      b = (-(j + 1) * Math.PI * 2) / sides;
    const side = (center, t, radius) => [
      center[0] + radius * Math.cos(t),
      center[1],
      center[2] + radius * Math.sin(t),
    ];
    const u = side(p, a, r),
      v = side(p, b, r),
      w = side(q, b, r * 0.38),
      z = side(q, a, r * 0.38);
    tri(out, slot, u, v, w, color);
    tri(out, slot, u, w, z, mix(color, dry, 0.1));
  }
}

function spruceTier(out, shape, origin, extent, seed, stage) {
  const [x, y, z] = origin;
  const [r, h] = extent;
  const n = stage === 0 ? 5 : stage === 1 ? 7 : stage === 2 ? 8 : 10;
  const turn = seed * 1.69 + shape * 0.7;
  const upper = [x + 0.17 * r * Math.sin(turn + 1), y + h, z + 0.19 * r * Math.cos(turn)];
  const underside = [x, y + h * 0.34, z];
  const halo = (i) => {
    const a = (-i * Math.PI * 2) / n + turn;
    const bent =
      0.79 + 0.25 * Math.sin(seed * 0.56 + i * 1.8) + 0.13 * Math.cos(i * 3.44 + shape * 1.9);
    const level = 0.08 + 0.15 * (i % 2) + 0.09 * Math.sin(seed + i * 0.92);
    return [x + r * bent * Math.cos(a), y + h * level, z + r * bent * Math.sin(a)];
  };
  for (let j = 0; j < n; j++) {
    const a = halo(j),
      b = halo((j + 1) % n);
    const sideColor = mix(
      forest[(seed + shape + j) % forest.length],
      forest[(seed + j * 2 + 1) % forest.length],
      0.54,
    );
    tri(out, 'pine', upper, a, b, sideColor);
    if (stage >= 1) tri(out, 'pine', underside, b, a, mix(sideColor, shade, 0.42));
  }
}

function conifers(out, stage) {
  const count = stage === 0 ? 11 : treePositions.length;
  for (let i = 0; i < count; i++) {
    const [x, z, h, r, leanX, leanZ] = treePositions[i];
    const y = base(x, z) - 0.13;
    const root = [x, y, z];
    const top = [x + leanX, y + h, z + leanZ];
    cylinder(out, 'bark', root, top, Math.max(0.085, h * 0.018), stage < 2 ? 4 : 7, timber);
    const tiers =
      stage === 0
        ? [0.27, 0.47, 0.65, 0.81]
        : stage === 1
          ? [0.24, 0.36, 0.48, 0.58, 0.68, 0.77, 0.84, 0.9]
          : [0.21, 0.29, 0.38, 0.46, 0.54, 0.62, 0.69, 0.75, 0.8, 0.85, 0.89, 0.92];
    tiers.forEach((a, j) => {
      const w = r * Math.pow(1 - (a - 0.17), 1.65) * (0.86 + 0.18 * Math.sin(i * 1.74 + j * 1.72));
      const p = [x + leanX * a, y + h * a, z + leanZ * a];
      spruceTier(out, j, p, [w, h * Math.min(0.27, 1 - a)], 5 + i * 37, stage);
    });
  }
}

function stones(out, stage) {
  if (stage < 2) return;
  const count = stage === 2 ? 12 : 25;
  for (let i = 0; i < count; i++) {
    const j = (i * 7 + 3) % coast.length;
    const p = coast[j],
      q = coast[(j + 1) % coast.length];
    const ratio = 0.85 + 0.107 * Math.sin(i * 2.17 + 1.3);
    const [x, z] = mix(p, q, 0.45).map((n) => n * ratio);
    const rad = 0.22 + 0.39 * Math.pow(0.5 + 0.5 * Math.cos(i * 1.91), 1.4);
    const y = base(x, z) - 0.11;
    const crest = [x + 0.1, y + rad * 0.47, z - 0.06];
    const contour = Array.from({ length: 5 }, (_, k) => {
      const a = (-k * Math.PI * 2) / 5 + i * 0.9;
      const r = rad * (0.84 + 0.19 * Math.cos(i + k * 1.8));
      return [x + r * Math.cos(a), y - 0.21, z + r * 0.72 * Math.sin(a)];
    });
    for (let k = 0; k < contour.length; k++)
      tri(
        out,
        'stone',
        crest,
        contour[k],
        contour[(k + 1) % contour.length],
        scree[(i + k) % scree.length],
      );
  }
}

function build(out, stage) {
  ground(out, stage);
  conifers(out, stage);
  stones(out, stage);
}

export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
