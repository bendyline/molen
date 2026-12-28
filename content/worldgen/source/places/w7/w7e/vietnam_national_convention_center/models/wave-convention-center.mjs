/** Main convention building. Local +Z points southeast along the two projecting ends. */
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  profile,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
export const surfaces = {
  stone: { graph: 'concrete_plain', slot: 'wall', roughness: 0.84, metallic: 0 },
  base: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.9, metallic: 0 },
  roof: { graph: 'metal_painted', slot: 'roof', roughness: 0.6, metallic: 0.18 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.62, metallic: 0.15 },
  glass: {
    localRef: 'palette:#ffffff',
    name: 'Cool reflective entrance panels',
    slot: 'window',
    roughness: 0.3,
    metallic: 0.13,
  },
};
const stone = [0.69, 0.651, 0.58],
  limestone = [0.59, 0.56, 0.51],
  glass = [0.075, 0.137, 0.183],
  metal = [0.25, 0.28, 0.31],
  silver = [0.695, 0.718, 0.73],
  soffit = [0.42, 0.44, 0.45];
// A continuous shell includes its lower skin. Deep drops at either edge form the fascia.
function sheet(out, sections, depth, body) {
  const emit = (slot, points, color) =>
    quad(out, slot, points, normalFor(...points.slice(0, 3)), color);
  const ring = ([z, h, span]) => [
    [-span, h, z],
    [span, h, z],
    [span, body ? depth : h - depth, z],
    [-span, body ? depth : h - depth, z],
  ];
  let q = ring(sections[0]);
  emit('trim', q, metal);
  for (const [k, p] of sections.slice(1).entries()) {
    const r = ring(p);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      emit(
        i === 0 ? 'roof' : i === 2 ? 'trim' : body ? 'glass' : 'trim',
        [q[i], r[i], r[j], q[j]],
        i === 0
          ? k % 3 === 0
            ? [0.64, 0.66, 0.68]
            : silver
          : i === 2
            ? soffit
            : body
              ? glass
              : metal,
      );
    }
    q = r;
  }
  emit('trim', q.toReversed(), metal);
}
function convention(out, t) {
  box(out, 'base', [-68, 0, -99], [68, 1.81, 99], limestone);
  box(out, 'glass', [-66.8, 1.76, -97.8], [66.8, 22, 97.8], glass);
  const steps = t ? 8 : 3;
  for (let k = 0; k < steps; k++)
    box(
      out,
      'base',
      [-32 + k * 0.14, 0, 98.85 + k * 1.31],
      [32 - k * 0.14, (1.81 * (steps - k)) / steps, 100.19 + k * 1.31],
      stone,
    );
  for (const s of [-1, 1]) {
    const x = 57 * s;
    box(out, 'stone', [x - 11, 1.73, -98.37], [x + 11, 14.52, 98.37], stone);
    box(out, 'stone', [x - 11.04, 1.79, 98.29], [x + 11.04, 14.44, 103.75], stone);
    if (t) {
      for (let j = -14; j <= 14; j++) {
        const z = j * 6.42;
        for (const a of [2.09, 8.44]) {
          const fx = s * 68.12;
          quad(
            out,
            'glass',
            [
              [fx, a, z - 1.08],
              [fx, a, z + 1.08],
              [fx, a + 4.84, z + 1.08],
              [fx, a + 4.84, z - 1.08],
            ],
            [s, 0, 0],
            glass,
          );
        }
        box(
          out,
          'trim',
          [s * 66.85 - 0.17, 14.43, z - 0.12],
          [s * 66.85 + 0.17, 21.93, z + 0.12],
          metal,
        );
      }
      for (let j = -10; j <= 10; j++)
        box(
          out,
          'trim',
          [4.25 * j - 0.16, 1.78, s * 97.91 - 0.16],
          [4.25 * j + 0.16, 22.1, s * 97.91 + 0.16],
          metal,
        );
      for (const y of [5.87, 10.1, 14.49, 18.96])
        box(out, 'trim', [-45.45, y, s * 97.92 - 0.19], [45.45, y + 0.16, s * 97.92 + 0.19], metal);
    }
  }
  // Nine repeated folds, with separate extensions over the entrance and rear service court.
  const n = t === 0 ? 3 : t === 1 ? 8 : 16,
    sections = [];
  for (let j = 0; j <= 9 * n; j++) {
    const z = (j / n - 4.5) * 24;
    sections.push([z, 24.52 + 1.91 * Math.cos((2 * Math.PI * z) / 24), 77.24]);
  }
  sheet(out, sections, 2.31, false);
  for (const x of [-66.8, 66.8])
    for (let j = 0; j < sections.length - 1; j++) {
      const [z, h] = sections[j],
        [Z, H] = sections[j + 1];
      if (Math.max(h, H) < 24.21) continue;
      quad(
        out,
        'glass',
        [
          [x, 22, z],
          [x, 22, Z],
          [x, Math.max(H - 2.23, 22.03), Z],
          [x, Math.max(h - 2.23, 22.03), z],
        ],
        [Math.sign(x), 0, 0],
        glass,
      );
    }
  for (const s of [-1, 1]) {
    const a = s === 1 ? 36 : 45;
    const levels = [
      [107.72, 22.47, a],
      [111, 23.11, a],
      [116.49, 26.04, a],
      [120, 26.43, a],
      [124.1, 25.24, a],
    ];
    sheet(
      out,
      levels.map(([z, y, w]) => [s * z, y, w]).sort((a, b) => a[0] - b[0]),
      2.48,
      false,
    );
    const count = t ? 5 : 3;
    for (let i = 0; i < count; i++) {
      const x = (i / (count - 1) - 0.5) * 1.76 * a;
      profile(
        out,
        [
          [0, 0.74, 0.74],
          [19.33, 0.74, 0.74, 'trim', metal],
          [21.39, 2.12, 2.12, 'trim', soffit],
        ],
        t ? 12 : 4,
        [x, s * 110.3],
      );
    }
    for (let j = -4; j <= 4; j++) {
      const z = j * 24;
      box(out, 'trim', [s * 72 - 0.71, 0, z - 0.71], [s * 72 + 0.71, 24.26, z + 0.71], metal);
      if (t > 1)
        box(
          out,
          'trim',
          [s * 72 - 1.39, 21.95, z - 1.56],
          [s * 72 + 1.39, 24.12, z + 1.56],
          soffit,
        );
    }
  }
  // Raised hall section. The open side view shows a short return behind the taller curved peak.
  const folds = [
    [-82, 25, 47],
    [-61, 26.6, 47],
    [-53, 31.4, 47],
    [-46, 31.7, 47],
    [-37, 27.84, 47],
    [-30, 27.51, 47],
    [-22, 33.21, 47],
    [-13, 34.4, 47],
    [-5, 27.19, 47],
    [1, 26.58, 47],
    [11, 30.45, 47],
    [19, 32.1, 47],
    [29, 30.21, 47],
    [43, 26.19, 47],
    [72, 25, 47],
  ];
  sheet(out, t ? folds : folds.filter((_, i) => ![1, 4, 7, 9, 11, 13].includes(i)), 21.77, true);
  const crown = [
    [-44, 31.18, 32],
    [-29, 38.16, 32],
    [-22, 38.9, 32],
    [-18.7, 38.91, 32],
    [-18.4, 48.2, 32],
    [-17.1, 49.72, 32],
    [-15, 50, 32],
    [-12.64, 49.36, 32],
    [3, 41.3, 32],
    [22, 32.28, 32],
    [32, 30.12, 32],
    [42, 26.49, 32],
  ];
  sheet(out, crown, 25.1, true);
  if (t) {
    for (const [z, y] of [
      [-11, 48.53],
      [-3, 44.42],
      [5, 40.38],
      [13, 36.56],
    ])
      box(out, 'trim', [-31.72, y - 0.32, z - 0.26], [31.72, y + 0.31, z + 0.26], metal);
    for (const s of [-1, 1])
      for (let j = 0; j < 7; j++) {
        const x = s * 32.06,
          z = -17.8 + j * 3.3,
          y = 46 - j * 1.32;
        box(out, 'trim', [x - 0.07, 31.1, z], [x + 0.07, y, z + 0.22], metal);
      }
  }
}
export const buildSkyline = outward((out) => convention(out, 0), { maxTriangles: 1000 });
export const buildDistrict = outward((out) => convention(out, 1), { maxTriangles: 4000 });
export const buildMaster = outward((out) => convention(out, 2), { maxTriangles: 16000 });
