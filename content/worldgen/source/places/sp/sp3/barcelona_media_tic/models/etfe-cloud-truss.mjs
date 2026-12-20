/** The Media-TIC suspended cube, structural lime frames and two solar membrane skins. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export const surfaces = {
  wall: { graph: 'concrete_plain', slot: 'wall', roughness: 0.84, metallic: 0 },
  ground: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.9, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.75, metallic: 0.04 },
  steel: { graph: 'metal_painted', slot: 'trim', roughness: 0.49, metallic: 0.14 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.23, metallic: 0.13 },
  etfe: { localRef: 'palette:#eaf8f6', slot: 'window', roughness: 0.36, metallic: 0.05 },
};
const green = [0.365, 0.525, 0.124],
  pale = [0.61, 0.662, 0.606];
const dark = [0.193, 0.313, 0.322],
  mineral = [0.552, 0.561, 0.524];
const tint = (rgb, n) => rgb.map((v) => v * n);
const quadFace = (out, slot, p, c) => quad(out, slot, p, normalFor(...p.slice(0, 3)), c);

function core(out, tier) {
  box(out, 'ground', [-22, -0.55, -22], [22, 0.18, 22], mineral);
  box(out, 'wall', [-18.25, 0.18, -17.8], [-12.15, 9, -8.7], tint(mineral, 0.89));
  box(out, 'wall', [12.3, 0.18, -17.65], [18.25, 9, -8.85], tint(mineral, 0.92));
  box(out, 'glass', [-14, 0.18, -18], [13, 7.5, -10.8], tint(dark, 0.74));
  box(out, 'wall', [-19.5, 7.8, -19.8], [19.5, 9, -9.4], mineral);
  for (let i = 0; i < 6; i++) {
    const y = 8.1 + i * 4.52;
    box(out, 'glass', [-19.65, y, -19.8], [19.65, y + 4.1, 19.8], tint(dark, 0.89 + i * 0.044));
    box(out, 'steel', [-20.4, y + 4.1, -20.4], [20.4, y + 4.52, 20.4], tint(pale, 0.7 + i * 0.036));
  }
  box(out, 'roof', [-21, 35.22, -21], [21, 36.74, 21], tint(mineral, 0.86));
  for (const z of [-22, 21.4]) {
    box(out, 'steel', [-22, 36.74, z], [22, 37.82, z + 0.6], tint(green, 0.8));
  }
  for (const x of [-22, 21.4]) {
    box(out, 'steel', [x, 36.74, -21.4], [x + 0.6, 37.82, 21.4], tint(green, 0.8));
  }
  box(out, 'roof', [-21.43, 36.82, -21.43], [21.43, 37.4, 21.43], tint(mineral, 0.85));
  const count = tier === 'master' ? 10 : tier === 'district' ? 5 : 2;
  for (let i = 0; i < count; i++) {
    const x = -17 + (31 * i) / count;
    box(
      out,
      'glass',
      [x, 37.43, -17],
      [x + 20 / count, 37.73, 14.1],
      tint(dark, 0.89 + (i % 5) * 0.09),
    );
  }
  if (tier === 'skyline') return;
  const n = tier === 'master' ? 30 : 13;
  for (let i = 0; i < n; i++) {
    const u = -19.5 + (39 * i) / n;
    box(out, 'steel', [u, 8.15, -19.89], [u + 0.105, 35.1, -19.77], tint(pale, 0.79));
    box(out, 'steel', [19.59, 8.15, u], [19.74, 35.1, u + 0.105], tint(pale, 0.88));
    box(out, 'steel', [u, 0.2, -10.85], [u + 0.12, 7.48, -10.71], tint(pale, 0.73));
  }
}
function structure(out, tier) {
  const stride = tier === 'skyline' ? 2 : 1;
  for (const x of [-21, -7, 7, 21]) {
    for (const z of [-20.7, 20.7]) {
      const atCorner = Math.abs(x) > 20;
      if (atCorner)
        box(out, 'steel', [x - 0.57, 0.18, z - 0.62], [x + 0.57, 37.05, z + 0.62], green);
      else beam(out, 'steel', [x, 8.5, z], [x, 37, z], 0.46, 0.51, tint(green, 0.92));
    }
    for (let i = 0; i < 4; i += stride) {
      const z = -20.7 + i * 10.35,
        end = z + 10.35 * stride;
      const offset = i % 2 ? 0 : 3.7;
      beam(
        out,
        'steel',
        [x, 19 + offset, z],
        [x, 32.3 - offset, end],
        0.68,
        0.72,
        tint(green, 0.94),
      );
      if (tier !== 'skyline')
        beam(out, 'steel', [x, 31.5, z], [x, 36.15, end], 0.35, 0.43, tint(green, 0.76));
    }
  }
  for (const z of [-21.35, 21.35]) {
    for (let j = 0; j < 5; j++) {
      const x = -21 + j * 8.4,
        mid = x + 4.2;
      const y = 8.8 + (j % 2) * 2.7;
      const s = 0.73 + (j % 3) * 0.11;
      beam(out, 'steel', [x, y, z], [mid, 23.42, z], s, s, tint(green, 0.97));
      beam(out, 'steel', [mid, 23.42, z], [x + 8.4, 36.42, z], s, s, green);
      if (tier !== 'skyline')
        beam(out, 'steel', [x, 35.6, z], [x + 8.4, 28.5, z], 0.4, 0.48, tint(green, 0.93));
    }
  }
}
function diaphragm(out, tier) {
  const n = tier === 'master' ? 10 : tier === 'district' ? 7 : 4;
  const rows = tier === 'master' ? 8 : tier === 'district' ? 6 : 3;
  const at = (i, j) => [-20.5 + (41 * i) / n, 8.55 + (27.32 * j) / rows, 20.89];
  for (let i = 0; i < n; i++)
    for (let j = 0; j < rows; j++) {
      const a = at(i, j),
        b = at(i + 1, j),
        c = at(i + 1, j + 1),
        d = at(i, j + 1);
      const shapes =
        (i + j) % 2 === 0
          ? [
              [a, b, c],
              [a, c, d],
            ]
          : [
              [a, b, d],
              [b, c, d],
            ];
      for (const [k, points] of shapes.entries()) {
        const mid = [
          (points[0][0] + points[1][0] + points[2][0]) / 3,
          (points[0][1] + points[1][1] + points[2][1]) / 3,
          21.12 + 0.18 * ((i + j) % 3),
        ];
        const style = (5 * i + 7 * j + 11 * k) % 13;
        const color =
          style > 7
            ? [0.494, 0.632, 0.596]
            : style > 3
              ? [0.725, 0.773, 0.692]
              : [0.548, 0.685, 0.514];
        for (let e = 0; e < 3; e++) {
          const edge = [points[e], points[(e + 1) % 3], mid];
          out.addTriangle(
            'etfe',
            'palette:#ffffff',
            edge,
            normalFor(...edge),
            [
              [0, 0],
              [1, 0],
              [0.5, 0.5],
            ],
            tint(color, 0.86 + 0.069 * e),
          );
        }
      }
    }
}
function cushions(out, tier) {
  const bands = tier === 'master' ? 21 : tier === 'district' ? 13 : 6;
  for (let i = 0; i < bands; i++) {
    const z = -20.5 + (41 * i) / bands,
      end = -20.5 + (41 * (i + 1)) / bands;
    const middle = (z + end) / 2;
    const p = (a, b, y) => [a, y, b];
    const a = p(-20.66, z, 8.4),
      b = p(-21.72, middle, 8.8),
      c = p(-20.66, end, 8.4);
    const d = p(-20.66, z, 36.62),
      e = p(-21.72, middle, 36.4),
      f = p(-20.66, end, 36.62);
    const color = tint([0.69, 0.734, 0.7], 0.77 + ((i * 9) % 11) * 0.034);
    quadFace(out, 'etfe', [a, b, e, d], color);
    quadFace(out, 'etfe', [b, c, f, e], tint(color, 0.88));
  }
}
function asset(out, tier) {
  core(out, tier);
  structure(out, tier);
  diaphragm(out, tier);
  cushions(out, tier);
}
export const buildMaster = layered((out) => asset(out, 'master'));
export const buildDistrict = layered((out) => asset(out, 'district'));
export const buildSkyline = layered((out) => asset(out, 'skyline'));
