/** Piassa civic memorial with the red portico and the patterned curved assembly wing. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
export const surfaces = {
  grade: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.91, metallic: 0 },
  wall: { graph: 'stone_ashlar', slot: 'wall', roughness: 0.87, metallic: 0 },
  metal: { graph: 'metal_painted', slot: 'trim', roughness: 0.53, metallic: 0.13 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.86, metallic: 0 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.32, metallic: 0.15 },
};
const red = [0.638, 0.169, 0.135];
const bone = [0.704, 0.663, 0.59];
const gray = [0.46, 0.453, 0.421];
const roof = [0.578, 0.585, 0.546];
const pavement = [0.636, 0.605, 0.538];
const glaze = [0.201, 0.347, 0.383];
const bronze = [0.493, 0.318, 0.21];
const steel = [0.392, 0.456, 0.45];
const tau = 2 * Math.PI;
const tint = (clr, f) => clr.map((c) => c * f);

function face(out, slot, p, color) {
  quad(out, slot, p, normalFor(...p.slice(0, 3)), color);
}
function quadRings(out, slot, low, high, color) {
  for (let i = 0; i < low.length; i++) {
    const k = (i + 1) % low.length;
    face(out, slot, [low[i], low[k], high[k], high[i]], color);
  }
}
function top(out, slot, points, color) {
  out.addConvexPolygon(slot, 'palette:#ffffff', points, [0, 1, 0], (p) => [p[0], p[2]], color);
}

function redPortico(out, tier) {
  const brow = [
    [-60, 24],
    [-52, 33],
    [-7, 30],
    [27, 23],
    [28, -20],
    [-61, -22],
  ];
  const eave = brow.map(([x, z]) => [x, 24.38 + x * 0.026 - z * 0.036, z]);
  const soffit = brow.map(([x, z]) => [x, 21.43 + x * 0.026 - z * 0.029, z]);
  quadRings(out, 'wall', soffit, eave, bone);
  top(out, 'roof', eave, roof);
  out.addConvexPolygon('wall', 'palette:#ffffff', soffit, [0, -1, 0], (p) => [p[0], p[2]], gray);

  const posts = [-51, -41, -31, -21, -11, -1, 9, 19];
  const levels = [2.01, 8.37, 14.99, 21.15];
  for (let i = 0; i < posts.length; i++) {
    const x = posts[i],
      z = 19.6 + 0.042 * Math.max(0, 8 - x);
    const section = (xx, y, zz) => [
      [xx - 0.85, y, zz + 0.74],
      [xx + 0.85, y, zz + 0.74],
      [xx + 0.85, y, zz - 0.74],
      [xx - 0.85, y, zz - 0.74],
    ];
    const low = section(x, 2.01, z);
    const hi = section(x + (i % 4 === 2 ? 1.18 : -0.46), 21.47 + 0.026 * x - 0.029 * z, z - 0.52);
    quadRings(out, 'metal', low, hi, tint(red, 0.85 + (i % 4) * 0.065));
    top(out, 'metal', hi, red);
    box(out, 'wall', [x - 1.07, 1.94, z - 0.96], [x + 1.07, 2.28, z + 0.96], gray);
  }
  box(out, 'grade', [-60.7, 0, -38.3], [28.5, 2.01, 26.4], pavement);
  box(out, 'wall', [-57.9, 2.01, -37.05], [25.52, 20.08, 11.65], gray);
  box(out, 'roof', [-58, 19.96, -37.1], [25.61, 20.35, 11.78], roof);
  box(out, 'wall', [-57.96, 2, -25.25], [-46.42, 20.5, 12.28], bone);
  box(out, 'wall', [20.6, 2, -28.34], [25.28, 20.02, 14.28], bone);
  const spans = tier === 'master' ? 22 : tier === 'district' ? 13 : 6;
  const faceZ = 12.05;
  for (let row = 0; row < levels.length - 1; row++) {
    const y0 = levels[row],
      y1 = levels[row + 1] - 0.4;
    for (let i = 0; i < spans; i++) {
      const x = -46.3 + (66.77 * i) / spans,
        b = -46.3 + (66.77 * (i + 1)) / spans;
      face(
        out,
        'glass',
        [
          [x, y0, faceZ],
          [b, y0, faceZ],
          [b, y1, faceZ],
          [x, y1, faceZ],
        ],
        tint(glaze, 0.89 + ((row + 2 * i) % 6) * 0.052),
      );
      if (tier === 'skyline') continue;
      box(out, 'metal', [x - 0.085, y0, faceZ - 0.06], [x + 0.085, y1, faceZ + 0.08], steel);
    }
    box(out, 'wall', [-46.45, y1, faceZ - 0.11], [20.55, y1 + 0.36, faceZ + 0.36], gray);
  }

  const steps = tier === 'master' ? 14 : tier === 'district' ? 8 : 4;
  for (let i = 0; i < steps; i++) {
    const z = 39 - (i * 12.7) / steps;
    box(out, 'grade', [-47, 0, z - 12.7 / steps], [20.8, (2.01 * (i + 1)) / steps, z], pavement);
  }
}

function roundedWing(out, tier) {
  const n = tier === 'master' ? 52 : tier === 'district' ? 32 : 18;
  const point = (a, y, offset = 0) => [
    40 + (29.5 + offset) * Math.sin(a),
    y,
    -6 + (29.2 + offset) * Math.cos(a),
  ];
  for (let i = 0; i < n; i++) {
    const a = (tau * i) / n,
      b = (tau * (i + 1)) / n;
    face(out, 'wall', [point(a, 0), point(b, 0), point(b, 4.11), point(a, 4.11)], gray);
    for (const [y0, y1, slot, color] of [
      [4.11, 17.92, 'wall', bone],
      [17.92, 18.58, 'metal', bronze],
      [18.58, 19.44, 'wall', bone],
    ]) {
      face(
        out,
        slot,
        [point(a, y0), point(b, y0), point(b, y1), point(a, y1)],
        tint(color, 0.94 + (i % 5) * 0.032),
      );
    }
    if (tier === 'skyline') continue;
    const lead = a + (b - a) * 0.13,
      tail = b - (b - a) * 0.12;
    for (let row = 0; row < 3; row++) {
      const y = 5.22 + 3.88 * row;
      const swatch = (i * 9 + row * 3) % 8;
      const color = swatch < 2 ? glaze : swatch < 4 ? bronze : gray;
      face(
        out,
        'metal',
        [
          point(lead, y, 0.063),
          point(tail, y, 0.063),
          point(tail, y + 2.45, 0.063),
          point(lead, y + 2.45, 0.063),
        ],
        tint(color, 0.91 + (i % 5) * 0.037),
      );
      if (tier === 'district') continue;
      for (let bar = 1; bar < 4; bar++) {
        const a0 = lead + (tail - lead) * (bar / 4),
          a1 = a0 + (tail - lead) * 0.028;
        face(
          out,
          'metal',
          [
            point(a0, y + 0.1, 0.1),
            point(a1, y + 0.1, 0.1),
            point(a1, y + 2.36, 0.1),
            point(a0, y + 2.36, 0.1),
          ],
          bone,
        );
      }
    }
  }
  top(
    out,
    'roof',
    Array.from({ length: n }, (_, i) => point((tau * i) / n, 19.44)),
    roof,
  );
  for (const [x, z] of [
    [28, -10],
    [53, -16],
  ])
    box(out, 'wall', [x - 5, 19.39, z - 6.2], [x + 5, 20.37, z + 5.1], gray);
}

function forecourt(out, tier) {
  box(out, 'grade', [-67, 0, -47], [72, 0.39, 49], pavement);
  for (const [x, z] of [
    [-58, 32],
    [48, 39],
    [62, 29],
  ]) {
    box(out, 'wall', [x - 3.6, 0.39, z - 1.58], [x + 3.6, 0.79, z + 1.58], gray);
    box(out, 'roof', [x - 3.48, 0.8, z - 1.42], [x + 3.48, 0.84, z + 1.42], [0.314, 0.386, 0.232]);
  }
  const n = tier === 'skyline' ? 10 : tier === 'district' ? 18 : 28;
  const ring = (r, y) =>
    Array.from({ length: n }, (_, i) => {
      const a = (i * tau) / n;
      return [5 + r * Math.sin(a), y, 43 + r * Math.cos(a)];
    });
  quadRings(out, 'wall', ring(4.22, 0.39), ring(4.22, 1.19), bone);
  top(out, 'glass', ring(3.95, 1.17), [0.244, 0.495, 0.504]);
  if (tier === 'skyline') return;
  const a = ring(4.22, 1.19),
    b = ring(3.94, 1.19);
  for (let i = 0; i < n; i++) {
    const k = (i + 1) % n;
    face(out, 'wall', [b[i], a[i], a[k], b[k]], bone);
  }
}

function memorial(out, tier) {
  forecourt(out, tier);
  redPortico(out, tier);
  roundedWing(out, tier);
  box(out, 'wall', [-60.1, 0, -46.13], [49.43, 8.06, -12.45], gray);
  box(out, 'roof', [-60.2, 7.99, -46.22], [49.51, 8.23, -12.42], roof);
}
export const buildMaster = (out) => memorial(out, 'master');
export const buildDistrict = (out) => memorial(out, 'district');
export const buildSkyline = (out) => memorial(out, 'skyline');
