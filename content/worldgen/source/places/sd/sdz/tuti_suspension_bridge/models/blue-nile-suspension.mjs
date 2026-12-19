/** Twin light portals and single suspended road span to Tuti Island. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
  tubePath,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  tower: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.88 },
  grade: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.9 },
  steel: { graph: 'metal_painted', slot: 'trim', metallic: 0.29, roughness: 0.61 },
  cable: { graph: 'metal_painted', slot: 'trim', metallic: 0.33, roughness: 0.59 },
  road: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.9 },
};
const pale = [0.7, 0.75, 0.68],
  gray = [0.58, 0.61, 0.56],
  stone = [0.52, 0.53, 0.49];
const cable = [0.58, 0.63, 0.57],
  asphalt = [0.27, 0.29, 0.27],
  paint = [0.72, 0.72, 0.65];
const main = 105,
  end = 155;
const datum = (x) => 6.0 + 1.55 * (1 - (x * x) / (end * end));
const line = (a, b, n) => Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
const at = (x, y, z) => [x, datum(x) + y, z];
const height = (x) => {
  const p = Math.abs(x);
  return p <= main
    ? 9.15 + 20.85 * (p / main) * (p / main)
    : 30.0 - (25.75 * (p - main)) / (end - main);
};
function strip(out, key, a, b, z0, z1, y, depth, color) {
  const [p, q, r, s] = [at(a, y, z0), at(b, y, z0), at(b, y, z1), at(a, y, z1)];
  const [v, w, x, y0] = [p, q, r, s].map(([u, h, z]) => [u, h - depth, z]);
  for (const points of [
    [s, r, q, p],
    [v, w, x, y0],
    [p, q, w, v],
    [r, s, y0, x],
  ]) {
    quad(out, key, points, normalFor(...points.slice(0, 3)), color);
  }
}
function roadway(out, tier) {
  const xs = line(-155, 155, [6, 16, 27][tier]);
  for (let i = 0; i < xs.length - 1; i++) {
    const [a, b] = [xs[i], xs[i + 1]];
    strip(out, 'grade', a, b, -10, 10, 0, 1.35, gray);
    if (tier === 0) continue;
    strip(out, 'road', a, b, -8.16, 8.16, 0.06, 0.1, asphalt);
    strip(out, 'grade', a, b, -0.255, 0.255, 0.32, 0.3, stone);
    for (const z of [-9.76, 9.76]) {
      strip(out, 'steel', a, b, z - 0.1, z + 0.1, 1.04, 0.125, pale);
      if (tier === 2)
        box(
          out,
          'steel',
          [a - 0.056, datum(a) - 0.01, z - 0.062],
          [a + 0.056, datum(a) + 1.0, z + 0.062],
          cable,
        );
    }
    if (tier === 2 && i % 2 === 0)
      for (const z of [-4.08, 4.08]) {
        const ps = [
          at(a, 0.095, z + 0.06),
          at(b, 0.095, z + 0.06),
          at(b, 0.095, z - 0.06),
          at(a, 0.095, z - 0.06),
        ];
        quad(out, 'road', ps, normalFor(...ps.slice(0, 3)), paint);
      }
  }
  for (const x of [-153, -130, 130, 153]) {
    box(out, 'grade', [x - 2.36, 0, -6.7], [x + 2.36, datum(x) - 1.34, 6.7], stone);
  }
}
function portals(out, tier) {
  for (const x of [-main, main]) {
    for (const z of [-8.54, 8.54]) {
      box(out, 'grade', [x - 3.25, 0, z - 2.12], [x + 3.25, 2.65, z + 2.12], stone);
      box(out, 'tower', [x - 1.62, 2.65, z - 1.31], [x + 1.62, 30.29, z + 1.31], pale);
      box(out, 'tower', [x - 1.95, 30.26, z - 1.59], [x + 1.95, 31, z + 1.59], pale);
      if (tier > 0) box(out, 'steel', [x - 1.72, 8.36, z - 1.38], [x + 1.72, 8.86, z + 1.38], gray);
    }
    box(out, 'tower', [x - 1.54, 26.03, -8.19], [x + 1.54, 27.2, 8.19], pale);
    if (tier > 0) box(out, 'tower', [x - 1.52, 2.9, -8.24], [x + 1.52, 4.62, 8.24], gray);
  }
}
function suspension(out, tier) {
  const n = [14, 28, 60][tier],
    back = [3, 6, 10][tier];
  const xs = line(-end, -main, back)
    .slice(0, -1)
    .concat(line(-main, main, n), line(main, end, back).slice(1));
  for (const z of [-8.54, 8.54]) {
    tubePath(
      out,
      'cable',
      xs.map((x) => [x, height(x), z]),
      [0.26, 0.19, 0.175][tier],
      cable,
      [4, 5, 6][tier],
    );
    for (const x of line(-main, main, [9, 20, 36][tier]).slice(1, -1)) {
      tube(
        out,
        'cable',
        at(x, -0.12, z),
        [x, height(x), z],
        [0.12, 0.074, 0.053][tier],
        cable,
        [3, 3, 5][tier],
      );
    }
  }
}
function build(out, tier) {
  roadway(out, tier);
  portals(out, tier);
  suspension(out, tier);
}
export const buildSkyline = outward((out) => build(out, 0));
export const buildDistrict = outward((out) => build(out, 1));
export const buildMaster = outward((out) => build(out, 2));
