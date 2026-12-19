// Surviving North Tower fabric in local east / south axes; heights are photographic estimates.
import { readFileSync } from 'node:fs';
import { loft } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const { sides } = JSON.parse(
  readFileSync(new URL('./tower-controls.json', import.meta.url), 'utf8'),
);
export const surfaces = {
  ashlar: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.96 },
  rubble: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.99 },
};
// Neutral daylight reference: chalky cream ashlar, grey-brown rubble and pale dusty joints.
// These are linearized surface tints, not photographed shadows or a baked light gradient.
const ashlar = ['d9d3c6', 'cbc6ba', 'd3ccbc', 'c4c2b8', 'd1c7b5', 'c4baa7', 'dcd5c6'].map(rgb);
const rubble = ['ada99e', 'b9b3a6', 'b5ad9f', 'c0b8aa', 'a5a59e', 'bcb2a2', 'aea395', 'beb8af'].map(
  rgb,
);
const mortars = { ashlar: rgb('b0a696'), rubble: rgb('a49d8e') };

function stableNoise(a, b, c) {
  const n = Math.imul(((a + 1) * 47) ^ ((b + 1) * 67) ^ ((c + 1) * 113), 0x45d9f3b);
  return ((n ^ (n >>> 15)) >>> 0) / 4294967296;
}

function profile(values, along) {
  const step = along * (values.length - 1);
  const i = Math.min(values.length - 2, Math.max(0, Math.floor(step)));
  return values[i] + (values[i + 1] - values[i]) * (step - i);
}

function bench(out, wall, height, stone) {
  const [a, z] = wall.start;
  const [dx, dz] = wall.end.map((v, i) => v - wall.start[i]);
  const length = Math.hypot(dx, dz),
    ux = dx / length,
    uz = dz / length;
  const point = (s, w, y) => [a + ux * s + uz * w, y, z + uz * s - ux * w];
  const build = (left, right, halfWidth, base, top, paint, bevel = 0, seed = 0) => {
    const d = Math.min(bevel, (right - left) * 0.13, halfWidth * 0.34, (top - base) * 0.18);
    const ring = (y, inset) => {
      const lo = left + inset,
        hi = right - inset,
        w = halfWidth - inset;
      const corners =
        d > 0
          ? [
              [lo + d, -w],
              [hi - d, -w],
              [hi, -w + d],
              [hi, w - d],
              [hi - d, w],
              [lo + d, w],
              [lo, w - d],
              [lo, -w + d],
            ]
          : [
              [lo, -w],
              [hi, -w],
              [hi, w],
              [lo, w],
            ];
      return corners.map(([s, h], i) => {
        if (!d) return point(s, h, y);
        const x = (stableNoise(seed, i, 43) - 0.5) * d * 1.45;
        const across = (stableNoise(seed, i, 74) - 0.5) * d * 1.7;
        const slope = (stableNoise(seed, i, 13) - 0.5) * d * 1.65;
        const lift = (y - base) / (top - base);
        return point(s + x, h + across, y + lift * slope);
      });
    };
    const rings =
      d > 0
        ? [ring(base, d * 0.35), ring(base + d * 0.55, 0), ring(top - d, 0), ring(top, d * 0.48)]
        : [ring(base, 0), ring(top, 0)];
    loft(out, wall.material, rings, paint);
  };
  stone(build, length, height);
}

function wallGeometry(out, wall, index, tier) {
  const material = wall.material === 'ashlar' ? ashlar : rubble;
  const width = wall.width / 2;
  bench(out, wall, wall.height, (emit, length, heights) => {
    const h = (x) => profile(heights, x / length);
    const lower = -0.16;
    const coreSegments = tier === 0 ? 3 : heights.length + 1;
    for (let n = 0; n < coreSegments; n++) {
      const a = (n / coreSegments) * length,
        b = ((n + 1) / coreSegments) * length;
      const height = Math.min(h(a), h(b));
      const top = Math.max(0.2, height - (tier === 0 ? 0 : 0.085));
      emit(
        a,
        b,
        width - (tier === 0 ? 0 : 0.055),
        lower,
        top,
        tier === 0 ? material[(index + n) % material.length] : mortars[wall.material],
      );
    }
    if (tier === 0) return;
    const coarse = tier === 1;
    const course = wall.material === 'ashlar' ? (coarse ? 0.48 : 0.37) : coarse ? 0.37 : 0.25;
    const block = wall.material === 'ashlar' ? (coarse ? 1.32 : 0.83) : coarse ? 1.4 : 0.48;
    const rows = Math.ceil((Math.max(...heights) - lower) / course);
    for (let r = 0; r < rows; r++) {
      const y = lower + r * course;
      for (let l = 0, s = 0; s < length - 0.09; l++) {
        const noise = stableNoise(index, r, l);
        const desired = block * (0.57 + noise * 0.88);
        const width = r % 2 && l === 0 ? desired * 0.54 : desired;
        const end = Math.min(length, s + width);
        const surface = wall.material === 'rubble' ? 0.095 : 0.07;
        const chipped = (stableNoise(index + l, r, 111) - 0.2) * surface;
        const base = y + (stableNoise(index + l, r, 81) - 0.5) * surface * 0.65;
        const cap = Math.min(y + course - 0.012, h(s), h(end)) - Math.max(0, chipped);
        if (cap - y >= 0.07 && end - s >= 0.09) {
          const color = material[(l + 3 * r + index) % material.length];
          const bevel =
            tier === 3 ? (wall.material === 'rubble' ? 0.11 : 0.077) * (0.35 + noise) : 0;
          emit(
            s + 0.006,
            end - 0.008,
            (wall.width / 2) * (0.96 + 0.072 * noise),
            base + 0.004,
            cap,
            color,
            bevel,
            Math.floor(noise * 11597),
          );
        }
        s = end;
      }
    }
  });
}
function build(out, tier) {
  for (const [index, wall] of sides.entries()) wallGeometry(out, wall, index, tier);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildStreet = outward((out) => build(out, 2));
export const buildCloseup = outward((out) => build(out, 3));
export const buildMaster = buildCloseup;
