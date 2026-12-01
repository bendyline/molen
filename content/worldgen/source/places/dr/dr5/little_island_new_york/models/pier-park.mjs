import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  B,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  concrete: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.94, metallic: 0 },
  piles: { slot: 'foundation', graph: 'concrete_boardformed', roughness: 0.98, metallic: 0 },
  paving: { slot: 'trim', graph: 'concrete_panel', roughness: 0.96, metallic: 0 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.96, metallic: 0 },
  rail: { slot: 'trim', graph: 'metal_painted', roughness: 0.78, metallic: 0.13 },
  lawn: { slot: 'roof', localRef: 'palette:#ffffff', roughness: 1, metallic: 0 },
};
const ref = 'palette:#ffffff';
const tones = {
  pearl: rgb('cec9b9'),
  stone: rgb('a6a69c'),
  paving: rgb('b5b0a3'),
  reeds: rgb('758353'),
  lawn: rgb('698649'),
  grass: rgb('7e9252'),
  wood: rgb('9c7855'),
  brown: rgb('5a5842'),
  brightLeaves: rgb('829453'),
  darkLeaves: rgb('577345'),
  rail: rgb('777f7d'),
};
function face(out, surface, points, color) {
  const normal = normalFor(...points);
  const uv = points.map(([x, y, z]) => [x + z, y]);
  if (points.length === 3) out.addTriangle(surface, ref, points, normal, uv, color);
  else out.addQuad(surface, ref, points, normal, uv, color);
}
function ring(cx, cy, cz, radius, n, angle = 0) {
  return Array.from({ length: n }, (_, i) => {
    const a = angle + (2 * Math.PI * i) / n;
    return [cx + radius * Math.cos(a), cy, cz + radius * Math.sin(a)];
  });
}
function profile(out, surface, rings, color, cap = true) {
  const n = rings[0].length;
  for (let k = 1; k < rings.length; k++)
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      face(out, surface, [rings[k - 1][i], rings[k][i], rings[k][j], rings[k - 1][j]], color);
    }
  if (!cap) return;
  const top = rings.at(-1);
  const center = top.reduce((a, p) => a.map((v, i) => v + p[i] / n), [0, 0, 0]);
  for (let i = 0; i < n; i++) face(out, surface, [center, top[(i + 1) % n], top[i]], color);
}
const bump = (x, z, cx, cz, size) =>
  Math.exp(-((x - cx) * (x - cx) + (z - cz) * (z - cz)) / (size * size));
function height(x, z) {
  return (
    5.7 +
    12.3 * bump(x, z, 33, -38, 23) +
    10.5 * bump(x, z, -38, -36, 19) +
    5.4 * bump(x, z, 37, 23, 21) +
    3.2 * bump(x, z, -17, -11, 28)
  );
}
function walk(out, points, width, detail) {
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1],
      b = points[i];
    const len = Math.hypot(b[0] - a[0], b[2] - a[2]);
    const dx = ((b[2] - a[2]) * width) / (2 * len),
      dz = (-(b[0] - a[0]) * width) / (2 * len);
    const p = (v, s, d = 0) => [v[0] + s * dx, v[1] + d, v[2] + s * dz];
    face(out, 'paving', [p(a, -1), p(b, -1), p(b, 1), p(a, 1)], tones.paving);
    if (!detail) continue;
    for (const side of [-1, 1]) {
      face(
        out,
        'concrete',
        [p(a, side, -0.35), p(b, side, -0.35), p(b, side), p(a, side)],
        tones.stone,
      );
      beam(out, 'rail', p(a, side, 0.93), p(b, side, 0.93), 0.1, 0.1, tones.rail);
    }
  }
}
function amphitheater(out, detail) {
  const rows = detail === 2 ? 8 : detail === 1 ? 5 : 3;
  const parts = detail === 2 ? 14 : detail === 1 ? 8 : 6;
  const point = (r, a, y) => [-8 + Math.cos(a) * r, y, -36 + Math.sin(a) * r * 0.7];
  const floor = 8.6;
  B(out, 'wood', -9, floor, -38, 12, 0.45, 5.2, tones.wood);
  for (let row = 0; row < rows; row++) {
    const radius = 7 + (row * 12) / rows;
    const next = radius + 12 / rows;
    const y = floor + 0.8 + (row * 4.8) / rows;
    for (let i = 0; i < parts; i++) {
      const a = 0.16 + (i * (Math.PI - 0.32)) / parts;
      const b = 0.16 + ((i + 1) * (Math.PI - 0.32)) / parts;
      face(
        out,
        'wood',
        [point(radius, a, y), point(radius, b, y), point(next, b, y), point(next, a, y)],
        tones.wood,
      );
      face(
        out,
        'wood',
        [
          point(radius, b, y - 0.6),
          point(radius, a, y - 0.6),
          point(radius, a, y),
          point(radius, b, y),
        ],
        tones.wood,
      );
    }
  }
}
function tree(out, x, z, tall) {
  const y = height(x, z);
  beam(out, 'wood', [x, y, z], [x, y + tall * 0.73, z], 0.23, 0.23, tones.brown);
  profile(
    out,
    'lawn',
    [
      ring(x, y + tall * 0.39, z, tall * 0.22, 5),
      ring(x + 0.28, y + tall * 0.83, z, tall * 0.38, 5),
      ring(x, y + tall, z, tall * 0.075, 5),
    ],
    tall > 5 ? tones.darkLeaves : tones.brightLeaves,
  );
}

function parkSurface(out, detail) {
  const columns = detail ? 12 : 5;
  const rows = detail ? 11 : 5;
  const point = (col, row) => {
    const x = -45 + (90 * col) / columns;
    const z = -42 + (84 * row) / rows;
    return [x, height(x, z) + 0.08, z];
  };
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {
      const points = [
        point(col, row),
        point(col, row + 1),
        point(col + 1, row + 1),
        point(col + 1, row),
      ];
      const [x, , z] = points[0];
      if (Math.abs(x + 8) < 17 && z < -20 && z > -42) continue;
      const paved = z > 25 || (x < -33 && z > 6);
      const color = paved ? tones.paving : (row + col) % 3 === 0 ? tones.grass : tones.lawn;
      const surface = paved ? 'paving' : 'lawn';
      face(out, surface, points.slice(0, 3), color);
      face(out, surface, [points[0], points[2], points[3]], color);
    }
  }
}
function build(out, detail) {
  for (let row = 0; row < 11; row++)
    for (let col = 0; col < 12; col++) {
      const edge = row === 0 || row === 10 || col === 0 || col === 11;
      if (!detail && !(edge || (row % 3 === 0 && col % 4 === 0))) continue;
      const x = (col - 5.5) * 8.27 + (row % 2 ? 0.55 : -0.55);
      const z = (row - 5) * 8.85;
      const y = height(x, z);
      const sides = detail === 2 ? 8 : detail === 1 ? 5 : 5;
      const angle = ((col % 2) + (row % 3)) * 0.17;
      const mouth = detail === 2 ? 5.36 : 5.29;
      const rings = [ring(x - 0.31, -5.8, z, 0.68, sides, angle)];
      if (detail === 2) rings.push(ring(x - 0.12, 1.25, z, 1.27, sides, angle));
      if (detail) rings.push(ring(x, y * 0.68, z, 3.18, sides, angle));
      rings.push(ring(x, y - 0.26, z, mouth, sides, angle));
      profile(out, 'concrete', rings, tones.pearl, false);
      const ground = ring(x, y, z, mouth, sides, angle);
      const top = [x, y + 0.03, z];
      const paved = z > 28 || (Math.abs(x + 9) < 14 && z < -17);
      for (let i = 0; i < sides; i++) {
        if (detail === 1 || detail === 2 || edge) {
          face(
            out,
            paved ? 'paving' : 'lawn',
            [top, ground[(i + 1) % sides], ground[i]],
            paved ? tones.paving : (row + col) % 3 === 0 ? tones.grass : tones.lawn,
          );
        }
      }
    }
  parkSurface(out, detail);
  walk(
    out,
    [
      [-34, height(-34, 45) + 0.3, 45],
      [-37, 6.4, 59],
      [-30, 5.9, 84],
    ],
    4.1,
    detail,
  );
  walk(
    out,
    [
      [32, height(32, 44) + 0.3, 44],
      [35, 6.15, 63],
      [28, 5.5, 89],
    ],
    4.5,
    detail,
  );
  if (detail)
    walk(
      out,
      [
        [-31, 6.4, 42],
        [-17, 6.18, 32],
        [10, 6.85, 27],
        [31, 7.3, 43],
      ],
      5.2,
      detail,
    );
  amphitheater(out, detail);
  if (detail === 2) {
    for (const [x, z, h] of [
      [-41, -33, 6],
      [-29, -41, 5],
      [-42, -20, 4.8],
      [24, -42, 6.2],
      [35, -37, 6.4],
      [43, -25, 4.8],
      [19, -24, 5.9],
      [37, 17, 4.5],
      [42, 27, 4.8],
      [-22, 18, 4.3],
      [-38, 28, 4.7],
      [4, 5, 5.2],
      [21, 10, 5.6],
      [26, -4, 5.1],
      [-42, -5, 4.8],
      [-30, 7, 5.4],
    ])
      tree(out, x, z, h);
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildMaster = (out) => build(out, 2);
