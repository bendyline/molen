/** Yangsigang's central suspended span, twin road decks and yellow steel truss. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
  tubePath,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  tower: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.84 },
  foundation: { graph: 'concrete_plain', slot: 'foundation', metallic: 0, roughness: 0.9 },
  truss: { graph: 'metal_painted', slot: 'trim', metallic: 0.37, roughness: 0.56 },
  cable: { graph: 'metal_painted', slot: 'trim', metallic: 0.28, roughness: 0.63 },
  road: { graph: 'concrete_plain', slot: 'wall', metallic: 0, roughness: 0.89 },
};
const amber = [0.91, 0.62, 0.18],
  gold = [0.86, 0.57, 0.15],
  asphalt = [0.27, 0.29, 0.27];
const stone = [0.53, 0.53, 0.47],
  cable = [0.76, 0.55, 0.24],
  paint = [0.77, 0.77, 0.71];
const mainHalf = 850,
  end = 1315,
  deckHalf = 16.25;
const road = (x) => 65 - 4 * (x / end) * (x / end);
const towerX = [-mainHalf, mainHalf],
  saddle = [251.4, 245.0];
const line = (a, b, count) =>
  Array.from({ length: count + 1 }, (_, i) => a + ((b - a) * i) / count);

function cableY(x) {
  const gap = Math.abs(x);
  const mid = 68.7,
    endY = x < 0 ? saddle[0] : saddle[1];
  if (gap <= mainHalf) {
    const t = x / mainHalf;
    const mean = (saddle[0] + saddle[1]) / 2;
    return mid + (mean - mid) * t * t + ((saddle[1] - saddle[0]) * t) / 2;
  }
  const q = (gap - mainHalf) / (end - mainHalf);
  return endY + (21 - endY) * q - 6.1 * q * (1 - q);
}
function sides(out, key, a, b, top, dz, thickness, color) {
  const center = (x) => road(x) + top;
  const at = (x, delta, z) => [x, center(x) + delta, z];
  const faces = [
    [at(a, 0, -dz), at(b, 0, -dz), at(b, 0, dz), at(a, 0, dz)],
    [at(a, -thickness, -dz), at(a, -thickness, dz), at(b, -thickness, dz), at(b, -thickness, -dz)],
    [at(a, 0, dz), at(b, 0, dz), at(b, -thickness, dz), at(a, -thickness, dz)],
    [at(a, 0, -dz), at(a, -thickness, -dz), at(b, -thickness, -dz), at(b, 0, -dz)],
  ];
  for (const face of faces) {
    const p = [...face].reverse();
    quad(out, key, p, normalFor(...p.slice(0, 3)), color);
  }
}
function deck(out, tier) {
  const stations = line(-end, end, [5, 12, 28][tier]);
  for (let i = 0; i < stations.length - 1; i++) {
    const [a, b] = [stations[i], stations[i + 1]];
    sides(out, 'truss', a, b, 0, deckHalf, 1.42, gold);
    sides(out, 'truss', a, b, -10, deckHalf, 1.48, gold);
    if (tier === 0) continue;
    sides(out, 'road', a, b, 0.06, 13.45, 0.12, asphalt);
    sides(out, 'road', a, b, -9.94, 13.45, 0.12, asphalt);
    if (tier < 2) continue;
    for (const upper of [-9.84, 0.16]) {
      const p = (x, z) => [x, road(x) + upper, z];
      for (const z of [-9.0, -4.45, 0, 4.45, 9.0]) {
        const ps = [p(a, z + 0.085), p(b, z + 0.085), p(b, z - 0.085), p(a, z - 0.085)];
        quad(out, 'road', ps, normalFor(...ps.slice(0, 3)), paint);
      }
    }
  }
  const joints = line(-mainHalf, mainHalf, [7, 22, 48][tier]);
  for (const z of [-15.6, 15.6]) {
    for (let i = 0; i < joints.length - 1; i++) {
      const [a, b] = [joints[i], joints[i + 1]];
      const [y0, y1] = i % 2 === 0 ? [-9.6, -0.9] : [-0.9, -9.6];
      beam(
        out,
        'truss',
        [a, road(a) + y0, z],
        [b, road(b) + y1, z],
        tier === 0 ? 1.7 : 1.1,
        0.88,
        amber,
      );
      if (tier === 2 && i % 2 === 0)
        beam(out, 'truss', [a, road(a) - 10.2, z], [a, road(a) - 1.02, z], 0.82, 0.73, gold);
    }
    for (const side of [-1, 1]) {
      const approach = line(mainHalf, end, [2, 5, 12][tier]).map((x) => x * side);
      for (let i = 0; i < approach.length - 1; i++) {
        const [a, b] = [approach[i], approach[i + 1]];
        beam(
          out,
          'truss',
          [a, road(a) + (i % 2 === 0 ? -9.6 : -0.9), z],
          [b, road(b) + (i % 2 === 0 ? -0.9 : -9.6), z],
          1.15,
          0.88,
          gold,
        );
      }
    }
  }
}
function cables(out, tier) {
  const n = [10, 25, 60][tier],
    outer = [3, 7, 15][tier];
  const xs = line(-end, -mainHalf, outer)
    .slice(0, -1)
    .concat(line(-mainHalf, mainHalf, n), line(mainHalf, end, outer).slice(1));
  for (const z of [-14, 14]) {
    tubePath(
      out,
      'cable',
      xs.map((x) => [x, cableY(x), z]),
      [1.08, 0.78, 0.68][tier],
      cable,
      [4, 5, 7][tier],
    );
    for (const x of line(-mainHalf, mainHalf, [8, 20, 46][tier]).slice(1, -1)) {
      const ground = road(x) - 0.18;
      tube(
        out,
        'cable',
        [x, ground, z],
        [x, cableY(x), z],
        tier === 0 ? 0.55 : 0.29,
        cable,
        tier === 0 ? 3 : 4,
      );
    }
  }
}
function towers(out, tier) {
  for (let i = 0; i < towerX.length; i++) {
    const x = towerX[i],
      top = saddle[i];
    for (const z of [-14, 14]) {
      box(out, 'foundation', [x - 12, 0, z - 10.55], [x + 12, 17, z + 10.55], stone);
      beam(out, 'tower', [x, 16, z * 1.29], [x, top + 3.8, z], 12.9, 11.2, amber);
      if (tier > 0) {
        box(out, 'tower', [x - 5.3, top - 9.5, z - 5.0], [x + 5.3, top + 5.4, z + 5.0], gold);
        box(out, 'truss', [x - 4.8, top + 5.45, z - 3.7], [x + 4.8, top + 6.05, z + 3.7], stone);
      }
    }
    box(out, 'tower', [x - 5.8, top - 40.4, -12.8], [x + 5.8, top - 27.5, 12.8], amber);
    box(out, 'tower', [x - 6.8, 73.0, -15.9], [x + 6.8, 85.2, 15.9], amber);
    for (const pos of [i === 0 ? -1080 : 1080, i === 0 ? -1248 : 1248]) {
      box(out, 'foundation', [pos - 5.6, 0, -11.0], [pos + 5.6, road(pos) - 10.6, 11.0], stone);
    }
  }
  for (const x of [-end, end]) {
    box(out, 'foundation', [x - 13.5, 0, -24], [x + 13.5, 21, -5], stone);
    box(out, 'foundation', [x - 13.5, 0, 5], [x + 13.5, 21, 24], stone);
  }
}
function build(out, tier) {
  deck(out, tier);
  cables(out, tier);
  towers(out, tier);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
