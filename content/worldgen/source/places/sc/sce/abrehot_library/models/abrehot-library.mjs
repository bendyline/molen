/** Arada library with a large angular concrete canopy over the seven-column public entry. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { transformed } from '../../../../../../../../packages/worldgen/scripts/lighthouse-models.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  base: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.89, metallic: 0 },
  concrete: { graph: 'concrete_plain', slot: 'wall', roughness: 0.88, metallic: 0 },
  stone: { graph: 'stone_ashlar', slot: 'wall', roughness: 0.86, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.54, metallic: 0.12 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.84, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.34, metallic: 0.13 },
};

const pale = [0.772, 0.731, 0.657];
const dark = [0.373, 0.388, 0.372];
const concrete = [0.605, 0.595, 0.542];
const ochre = [0.639, 0.358, 0.129];
const ground = [0.583, 0.561, 0.505];
const metal = [0.432, 0.478, 0.452];
const glass = [0.173, 0.355, 0.429];
const tint = (c, s) => c.map((v) => v * s);
const baseZ = 19.85;
const grade = 1.88;

function panel(out, slot, p, color) {
  quad(out, slot, p, normalFor(...p.slice(0, 3)), color);
}

function canopy(out) {
  const outline = [
    [-33.25, 29.4],
    [-23.8, 32.19],
    [24.5, 32.19],
    [33.23, 24.9],
    [32.99, -8.2],
    [-33.25, -10.5],
  ];
  const top = outline.map(([x, z]) => [x, 18.21 - 0.015 * z + 0.021 * x, z]);
  const bottom = outline.map(([x, z]) => [x, 14.03 + 0.014 * z + 0.012 * x, z]);
  for (let i = 0; i < outline.length; i++) {
    const next = (i + 1) % outline.length;
    panel(
      out,
      'concrete',
      [bottom[i], bottom[next], top[next], top[i]],
      tint(concrete, i === 0 ? 1.08 : 1),
    );
  }
  out.addConvexPolygon('roof', 'palette:#ffffff', top, [0, 1, 0], (p) => [p[0], p[2]], concrete);
  out.addConvexPolygon(
    'concrete',
    'palette:#ffffff',
    bottom,
    [0, -1, 0],
    (p) => [p[0], p[2]],
    tint(concrete, 0.82),
  );
}

function entrance(out, tier) {
  const columns = [-26, -17.2, -8.4, 0.4, 9.2, 18, 26.8];
  for (const x of columns) {
    const r = 0.97;
    box(out, 'concrete', [x - r, grade, 26.2 - r], [x + r, grade + 12, 26.2 + r], pale);
    box(
      out,
      'metal',
      [x - r - 0.05, grade + 11.97, 26.14 - r],
      [x + r + 0.05, 14.43 + 0.012 * x, 26.24 + r],
      metal,
    );
    if (tier === 'skyline') continue;
    const gap = 1.46;
    for (let i = 1; i < 8; i++) {
      const y = grade + i * gap;
      box(
        out,
        'stone',
        [x - r - 0.018, y - 0.034, 26.2 - r - 0.018],
        [x + r + 0.018, y + 0.034, 26.2 + r + 0.018],
        tint(pale, 0.81),
      );
    }
    if (tier === 'master') {
      for (let i = 0; i < 7; i++) {
        const y = grade + 0.74 + i * gap;
        for (let pattern = 0; pattern < 3; pattern++) {
          const dx = -0.62 + pattern * 0.41;
          const w = 0.15 + ((i + pattern) % 3) * 0.056;
          panel(
            out,
            'stone',
            [
              [x + dx, y, 27.177],
              [x + dx + w, y, 27.177],
              [x + dx + w, y + 0.061, 27.177],
              [x + dx, y + 0.061, 27.177],
            ],
            tint(pale, 0.72),
          );
        }
      }
    }
  }
  const stepCount = tier === 'master' ? 13 : tier === 'district' ? 8 : 4;
  for (let i = 0; i < stepCount; i++) {
    const z = 39 - i * (11.7 / stepCount),
      y = (grade * (i + 1)) / stepCount;
    box(out, 'base', [-22.05, -1.36, z - 11.7 / stepCount], [22.05, y, z], ground);
  }
  box(out, 'base', [-32.3, 0, baseZ - 0.19], [32.5, grade, 27.3], ground);
}

function windowPanel(out, x0, x1, y0, y1, z, tier, count) {
  const n = tier === 'skyline' ? 4 : count;
  for (let i = 0; i < n; i++) {
    const a = x0 + ((x1 - x0) * i) / n,
      b = x0 + ((x1 - x0) * (i + 1)) / n;
    const points = [
      [a, y0, z],
      [b, y0, z],
      [b, y1, z],
      [a, y1, z],
    ];
    panel(out, 'glass', z > 0 ? points : points.reverse(), tint(glass, 0.89 + (i % 6) * 0.055));
    if (tier === 'skyline') continue;
    box(out, 'metal', [a - 0.075, y0, z - 0.06], [a + 0.075, y1, z + 0.09], metal);
  }
}

function rooms(out, tier) {
  box(out, 'base', [-33.2, 0, -32.23], [33.22, 2.0, baseZ], ground);
  box(out, 'concrete', [-32.75, 2, -31.82], [32.74, 17.52, -9.37], dark);
  box(out, 'concrete', [-32.75, 2, -9.37], [32.74, 16.72, baseZ - 0.09], dark);
  box(out, 'roof', [-32.98, 17.48, -32.03], [32.95, 18.14, -9.37], dark);
  box(out, 'concrete', [-27.15, 18.1, -28.05], [21.9, 20.4, -11.03], concrete);
  box(out, 'concrete', [-31.91, 2, -21.13], [-14.7, 17.68, baseZ + 0.03], dark);
  box(out, 'concrete', [18.06, 2, -16.45], [32.85, 15.47, baseZ + 0.02], ochre);
  for (let floor = 0; floor < 4; floor++) {
    const y = grade + floor * 3.02;
    windowPanel(
      out,
      -14.63,
      18.02,
      y + 0.13,
      y + 2.87,
      baseZ + 0.05,
      tier,
      tier === 'master' ? 15 : 8,
    );
    box(out, 'metal', [-14.65, y + 2.82, baseZ - 0.038], [18.05, y + 2.99, baseZ + 0.117], metal);
    windowPanel(out, -24.42, 28.14, y + 0.3, y + 2.72, -31.86, tier, tier === 'master' ? 18 : 10);
  }
  if (tier === 'skyline') return;
  for (const sign of [-1, 1]) {
    const x = sign * 32.79;
    const slots = tier === 'master' ? 15 : 8;
    for (let i = 0; i < slots; i++) {
      const z = -29.56 + i * (47 / slots);
      const b = z + 1.08;
      for (const y of [2.58, 6.04, 9.16, 12.44]) {
        const p = [
          [x, y, z],
          [x, y, b],
          [x, y + 2.05, b],
          [x, y + 2.05, z],
        ];
        panel(out, 'glass', sign > 0 ? p.reverse() : p, tint(glass, 0.98 + (i % 4) * 0.036));
      }
    }
  }
  for (let i = 0; i < 10; i++) {
    const y = 2.5 + i * 1.16;
    box(
      out,
      'stone',
      [-31.92, y, baseZ + 0.009],
      [-15.02, y + 0.046, baseZ + 0.052],
      tint(dark, 0.83),
    );
    box(
      out,
      'stone',
      [18.1, y, baseZ + 0.012],
      [32.68, y + 0.035, baseZ + 0.05],
      tint(ochre, 0.944),
    );
  }
}

function entranceApron(out) {
  // Extend the bottom landing inside the mapped forecourt. The remote edge follows
  // retained Terrarium control lines, especially the lower southern half of the lawn.
  const x = [
    -22.05, -18.375, -14.7, -11.025, -7.35, -3.675, 0.0, 3.675, 7.35, 11.025, 14.7, 18.375, 22.05,
  ];
  const lines = [
    [
      39,
      [4.742, 4.742, 4.742, 4.742, 4.742, 4.742, 4.742, 4.742, 4.742, 4.748, 4.814, 4.857, 4.878],
    ],
    [
      40.5,
      [4.644, 4.665, 4.675, 4.676, 4.672, 4.672, 4.683, 4.704, 4.735, 4.826, 4.916, 4.979, 5.012],
    ],
    [
      42,
      [4.547, 4.589, 4.609, 4.61, 4.602, 4.603, 4.623, 4.665, 4.729, 4.862, 4.975, 5.058, 5.104],
    ],
    [
      43.5,
      [4.449, 4.512, 4.542, 4.543, 4.532, 4.533, 4.564, 4.627, 4.738, 4.897, 5.035, 5.137, 5.195],
    ],
    [45, [4.352, 4.436, 4.476, 4.477, 4.462, 4.464, 4.504, 4.588, 4.746, 4.923, 5.081, 5.2, 5.269]],
    [
      46.5,
      [4.254, 4.359, 4.409, 4.411, 4.391, 4.394, 4.458, 4.579, 4.753, 4.949, 5.125, 5.261, 5.342],
    ],
    [
      47.65,
      [4.18, 4.301, 4.358, 4.36, 4.338, 4.341, 4.399, 4.52, 4.703, 4.913, 5.104, 5.253, 5.342],
    ],
  ];
  for (let row = 0; row + 1 < lines.length; row++) {
    const [nearZ, near] = lines[row];
    const [farZ, far] = lines[row + 1];
    for (let i = 0; i + 1 < x.length; i++) {
      const vertices = [
        [x[i], near[i], nearZ],
        [x[i], far[i], farZ],
        [x[i + 1], far[i + 1], farZ],
        [x[i + 1], near[i + 1], nearZ],
      ];
      for (const points of [
        [vertices[0], vertices[1], vertices[2]],
        [vertices[0], vertices[2], vertices[3]],
      ])
        out.addTriangle(
          'base',
          'palette:#ffffff',
          points,
          normalFor(...points),
          points.map(([px, , pz]) => [px, pz]),
          tint(ground, 0.99),
        );
    }
    for (const side of [0, x.length - 1]) {
      const outer = [
        [x[side], 3.34, nearZ],
        [x[side], 3.34, farZ],
        [x[side], far[side], farZ],
        [x[side], near[side], nearZ],
      ];
      panel(out, 'base', side === 0 ? outer : outer.reverse(), tint(ground, 0.95));
    }
  }
}
function library(out, tier) {
  const entryRise = 4.74;
  box(out, 'base', [-33.2, -0.45, -32.23], [33.22, entryRise, 27.3], ground);
  entranceApron(out);
  const aboveEntry = transformed(out, 0, [0, entryRise, 0]);
  rooms(aboveEntry, tier);
  canopy(aboveEntry);
  entrance(aboveEntry, tier);
}
export const buildMaster = (out) => library(out, 'master');
export const buildDistrict = (out) => library(out, 'district');
export const buildSkyline = (out) => library(out, 'skyline');
