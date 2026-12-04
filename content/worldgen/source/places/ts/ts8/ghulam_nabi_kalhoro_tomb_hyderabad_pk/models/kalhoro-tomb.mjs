import {
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  box,
  quad,
  tube,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  plaster: { graph: 'plaster_lime', slot: 'wall', roughness: 0.88, metallic: 0 },
  cream: { graph: 'stone_limestone', slot: 'trim', roughness: 0.84, metallic: 0 },
  gloss: { graph: 'tile_glazed', slot: 'trim', roughness: 0.53, metallic: 0.06 },
  stone: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.88, metallic: 0 },
  roof: { graph: 'plaster_lime', slot: 'roof', roughness: 0.88, metallic: 0 },
  portal: {
    localRef: 'palette:#ffffff',
    name: 'deep portal recess',
    slot: 'door',
    roughness: 0.88,
    metallic: 0,
  },
};
const lime = [0.86, 0.8, 0.65],
  plaster = [0.88, 0.84, 0.72],
  white = [0.91, 0.87, 0.76];
const sandstone = [0.66, 0.56, 0.41],
  navy = [0.19, 0.36, 0.47],
  azur = [0.25, 0.54, 0.66],
  shadow = [0.22, 0.25, 0.22];
function ring(y, r, n, phase = Math.PI / n) {
  return Array.from({ length: n }, (_, i) => {
    const a = (i * 2 * Math.PI) / n + phase;
    return [Math.sin(a) * r, y, Math.cos(a) * r];
  });
}
function rotate([x, y, z], a) {
  const c = Math.cos(a),
    s = Math.sin(a);
  return [x * c + z * s, y, z * c - x * s];
}
function face(out, slot, vertices, a, c) {
  const p = vertices.map((v) => rotate(v, a));
  const normal = normalFor(...p.slice(0, 3));
  if (p.length === 3)
    out.addTriangle(
      slot,
      'palette:#ffffff',
      p,
      normal,
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      c,
    );
  else quad(out, slot, p, normal, c);
}
function panel(out, slot, x, w, y, h, z, a, c) {
  face(
    out,
    slot,
    [
      [x - w / 2, y, z],
      [x + w / 2, y, z],
      [x + w / 2, y + h, z],
      [x - w / 2, y + h, z],
    ],
    a,
    c,
  );
}
function kiosk(out, a, major, detail) {
  const z = 7.3 * Math.cos(Math.PI / 8) + 0.076;
  const width = major ? 2.19 : 1.47;
  const start = major ? 1.63 : 3.0;
  const height = major ? 6.25 : 4.1;
  const r = width * 0.5;
  const spring = start + height - r * 1.44;
  const color = major ? shadow : azur;
  panel(out, 'portal', 0, width, start, spring - start, z, a, color);
  const count = detail === 2 ? 10 : 4;
  const arch = (i, R, off) => [
    R * Math.cos((i * Math.PI) / count),
    spring + R * 1.44 * Math.sin((i * Math.PI) / count),
    z + off,
  ];
  for (let i = 0; i < count; i++) {
    face(out, 'portal', [[0, spring, z], arch(i, r, 0), arch(i + 1, r, 0)], a, color);
    face(
      out,
      'gloss',
      [
        arch(i, r, 0.028),
        arch(i, r + 0.21, 0.04),
        arch(i + 1, r + 0.21, 0.04),
        arch(i + 1, r, 0.028),
      ],
      a,
      i % 2 ? azur : navy,
    );
  }
  for (const x of [-r - 0.12, r + 0.12])
    panel(out, 'gloss', x, 0.22, start, spring - start, z + 0.035, a, navy);
  if (detail === 2)
    for (const x of [-2.0, -1.5, 1.5, 2.0]) {
      panel(out, 'gloss', x, 0.19, 2.19, 4.69, z - 0.02, a, navy);
      for (let i = 0; i < 5; i++) {
        const y = 2.45 + 0.88 * i;
        face(
          out,
          'gloss',
          [
            [x - 0.17, y, z],
            [x, y - 0.13, z + 0.007],
            [x + 0.17, y, z],
            [x, y + 0.13, z + 0.007],
          ],
          a,
          azur,
        );
      }
    }
}
function tomb(out, detail) {
  box(out, 'stone', [-11.85, 0, -11.85], [11.85, 1.62, 11.85], sandstone);
  const shell = [
    [1.59, 7.36],
    [2.18, 7.52],
    [2.43, 7.33],
    [8.75, 7.3],
    [9.2, 7.55],
    [9.67, 7.15],
    [10.16, 6.91],
  ];
  loft(
    out,
    'plaster',
    shell.map(([y, r]) => ring(y, r, 8)),
    lime,
  );
  loft(
    out,
    'cream',
    [
      [8.68, 7.36],
      [9.03, 7.57],
    ].map(([y, r]) => ring(y, r, 8)),
    white,
  );
  const n = detail === 0 ? 16 : detail === 1 ? 24 : 40;
  loft(out, 'cream', [ring(10.0, 6.13, 16), ring(10.48, 6.17, 16), ring(11.78, 5.78, 16)], plaster);
  const levels = [
    [11.7, 5.68],
    [12.23, 5.93],
    [13.08, 5.85],
    [14.45, 5.32],
    [15.65, 4.58],
    [16.65, 3.56],
    [17.47, 2.45],
    [18.14, 1.25],
    [18.48, 0.42],
  ];
  const contour = detail === 0 ? levels.filter((_, i) => i % 2 === 0) : levels;
  loft(
    out,
    'roof',
    contour.map(([y, r]) => ring(y, r, n)),
    white,
  );
  loft(
    out,
    'cream',
    [
      [18.4, 0.4],
      [18.63, 0.54],
      [19.05, 0.28],
      [19.27, 0.13],
    ].map(([y, r]) => ring(y, r, 10)),
    plaster,
  );
  tube(out, 'cream', [0, 19.22, 0], [0, 19.52, 0], 0.074, white, 5);
  const steps = detail === 2 ? 8 : 3;
  for (let i = 0; i < steps; i++) {
    const z = 11.77 + (i * 2.8) / steps;
    box(
      out,
      'stone',
      [-2.76, 0, z],
      [2.76, (1.62 * (steps - i)) / steps, z + 2.8 / steps],
      sandstone,
    );
  }
  if (detail) {
    for (let i = 0; i < 8; i++) {
      const angle = (i * Math.PI) / 4;
      kiosk(out, angle, i === 0, detail);
      panel(out, 'gloss', 0, 4.59, 7.26, 0.37, 7.3 * Math.cos(Math.PI / 8) + 0.05, angle, navy);
      panel(out, 'gloss', 0, 4.59, 7.67, 0.13, 7.3 * Math.cos(Math.PI / 8) + 0.051, angle, azur);
    }
  }
}
export function buildMaster(out) {
  tomb(out, 2);
}
export function buildDistrict(out) {
  tomb(out, 1);
}
export function buildSkyline(out) {
  tomb(out, 0);
}
