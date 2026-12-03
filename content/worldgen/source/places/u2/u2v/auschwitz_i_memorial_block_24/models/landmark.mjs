import { readFileSync } from 'node:fs';
import {
  beam,
  beamPath,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  fan,
  fbox,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

const controls = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url)));
export const surfaces = {
  masonry: { slot: 'wall', graph: 'brick_flemish', roughness: 0.95 },
  roof: { slot: 'roof', graph: 'tile_flat', roughness: 0.91 },
  wood: { slot: 'trim', graph: 'wood_plain', roughness: 0.88 },
  stone: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.97 },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.8, metallic: 0.18 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'block-24-window-glass',
    roughness: 0.3,
    metallic: 0.12,
  },
};
const brick = rgb('c18f78'),
  roof = rgb('c49176'),
  wood = rgb('5d4940'),
  pale = rgb('bab8a8'),
  stone = rgb('979180'),
  glass = rgb('647577');
const X = 6.77,
  Z = 22.46,
  eave = 7,
  ridge = 12,
  hip = 3.05,
  hipY = 9.8,
  hipX = (X * (ridge - hipY)) / (ridge - eave),
  ring = outwardRing(controls.outline);
const ends = [
  wallFace(controls.outline[0], controls.outline[7]),
  wallFace(controls.outline[2], controls.outline[1]),
];
const E = wallFace(controls.outline[1], controls.outline[0]),
  westSegments = [
    wallFace(controls.outline[7], controls.outline[6]),
    wallFace(controls.outline[3], controls.outline[2]),
  ];
function shell(out, outline, y0, y1, slot, color) {
  const r = outwardRing(outline);
  for (let i = 0; i < r.length; i++) {
    const a = r[i],
      b = r[(i + 1) % r.length];
    quad4(out, slot, [a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], color);
  }
}
function window(out, F, u, y, width, height, tier, { bars = false } = {}) {
  const h = width / 2,
    p = (a, b, d) => F.P(a, b, d);
  quad4(
    out,
    'glass',
    p(u - h, y, 0.02),
    p(u + h, y, 0.02),
    p(u + h, y + height, 0.02),
    p(u - h, y + height, 0.02),
    glass,
  );
  if (!tier) return;
  for (const x of [u - h, u + h])
    fbox(out, 'wood', F, x - 0.06, x + 0.06, y - 0.04, y + height + 0.04, 0.025, 0.12, wood);
  for (const b of [y, y + height])
    fbox(out, 'wood', F, u - h - 0.05, u + h + 0.05, b - 0.05, b + 0.05, 0.025, 0.12, wood);
  fbox(out, 'stone', F, u - h - 0.12, u + h + 0.12, y - 0.14, y - 0.045, 0.015, 0.21, stone);
  if (tier > 1)
    fbox(
      out,
      'stone',
      F,
      u - h - 0.07,
      u + h + 0.07,
      y + height + 0.06,
      y + height + 0.19,
      0.002,
      0.055,
      rgb('a39a83'),
    );
  if (tier < 2) return;
  fbox(out, 'wood', F, u - 0.035, u + 0.035, y, y + height, 0.04, 0.09, pale);
  for (const b of [y + height * 0.43, y + height * 0.73])
    fbox(out, 'wood', F, u - h, u + h, b - 0.022, b + 0.022, 0.04, 0.095, pale);
  if (tier > 2 && bars) {
    for (const x of [-width / 3, 0, width / 3])
      fbox(
        out,
        'metal',
        F,
        u + x - 0.014,
        u + x + 0.014,
        y + 0.04,
        y + height - 0.04,
        0.16,
        0.18,
        rgb('777b77'),
      );
  }
}
function doorway(out, F, u, tier) {
  fbox(out, 'wood', F, u - 0.64, u + 0.64, 0.15, 2.65, 0.015, 0.055, wood);
  if (!tier) return;
  for (const x of [u - 0.72, u + 0.72])
    fbox(out, 'stone', F, x - 0.075, x + 0.075, 0.1, 2.78, 0.0, 0.17, stone);
  fbox(out, 'stone', F, u - 0.8, u + 0.8, 2.68, 2.81, 0.0, 0.17, stone);
  fbox(out, 'stone', F, u - 0.95, u + 0.95, 2.93, 3.07, 0.01, 0.85, stone);
  if (tier > 1) {
    for (const x of [u - 0.57, u, u + 0.57])
      fbox(out, 'wood', F, x - 0.028, x + 0.028, 0.2, 2.6, 0.06, 0.095, wood);
    for (const y of [0.35, 0.95, 1.5, 2.2])
      fbox(out, 'wood', F, u - 0.6, u + 0.6, y, y + 0.035, 0.06, 0.1, wood);
    fbox(out, 'metal', F, u + 0.12, u + 0.17, 1.02, 1.25, 0.09, 0.15, pale);
  }
}
function roofs(out, tier) {
  const x = X + 0.34,
    z = Z + 0.32,
    y = eave - 0.08,
    hx = (x * (ridge - hipY)) / (ridge - y);
  // Half-hip roof: the end slopes start above a vertical trapezoidal attic gable.
  for (const side of [-1, 1]) {
    const p = [
      [side * x, y, -z],
      [side * x, y, z],
      [side * hx, hipY, z],
      [0, ridge, z - hip],
      [0, ridge, -z + hip],
      [side * hx, hipY, -z],
    ];
    if (side > 0) p.reverse();
    fan(out, 'roof', p, roof);
  }
  for (const sign of [-1, 1]) {
    const F = ends[sign < 0 ? 0 : 1],
      mid = F.length / 2;
    fan(
      out,
      'masonry',
      [F.P(0, eave), F.P(F.length, eave), F.P(mid + hipX, hipY), F.P(mid - hipX, hipY)],
      brick,
    );
    const q = [
      [-hx, hipY, sign * z],
      [0, ridge, sign * (z - hip)],
      [hx, hipY, sign * z],
    ];
    if (sign > 0) q.reverse();
    tri(out, 'roof', ...q, roof);
    if (tier)
      beamPath(
        out,
        'wood',
        [
          [-x, y, sign * z],
          [-hx, hipY, sign * z],
          [hx, hipY, sign * z],
          [x, y, sign * z],
        ],
        0.16,
        0.14,
        wood,
      );
  }
  if (tier) {
    for (const side of [-1, 1])
      beam(out, 'wood', [side * x, eave - 0.12, -z], [side * x, eave - 0.12, z], 0.15, 0.14, wood);
    beam(out, 'roof', [0, ridge + 0.04, -z + hip], [0, ridge + 0.04, z - hip], 0.22, 0.12, roof);
  }
  // Small photographed cross gables interrupt the long eaves near each end.
  for (const side of [-1, 1])
    for (const cz of [-14.2, 14.2]) {
      const width = 2.6,
        y1 = 9.65,
        px = side * (X + 0.08),
        inner = side * ((X * (ridge - y1)) / (ridge - eave));
      const p = [
        [px, eave, cz - width],
        [px, eave, cz + width],
        [px, y1, cz],
      ];
      if (side > 0) p.reverse();
      tri(out, 'masonry', ...p, brick);
      for (const sign of [-1, 1]) {
        const q = [
          [px, eave, cz + sign * width],
          [px, y1, cz],
          [inner, y1, cz],
          [inner, eave, cz + sign * width],
        ];
        const normal =
          (q[1][2] - q[0][2]) * (q[2][0] - q[0][0]) - (q[1][0] - q[0][0]) * (q[2][2] - q[0][2]);
        if (normal < 0) q.reverse();
        quad4(out, 'roof', ...q, roof);
      }
      const F = wallFace(
        side < 0 ? [px, cz - width] : [px, cz + width],
        side < 0 ? [px, cz + width] : [px, cz - width],
      );
      window(out, F, width, 7.38, 0.7, 0.8, tier);
      if (tier)
        beamPath(
          out,
          'wood',
          [
            [px, eave - 0.05, cz - width - 0.12],
            [px, y1 + 0.05, cz],
            [px, eave - 0.05, cz + width + 0.12],
          ],
          0.13,
          0.15,
          wood,
        );
    }
}
function build(out, tier) {
  shell(out, ring, -0.45, 0.28, 'stone', stone);
  shell(out, ring, 0.25, eave, 'masonry', brick);
  for (const [i, F] of ends.entries()) {
    for (const u of [2.8, 6.77, 10.75])
      for (const y of [1.03, 4.45]) {
        if (i === 1 && u === 2.8 && y < 2) doorway(out, F, u, tier);
        else window(out, F, u, y, 1.43, 1.96, tier, { bars: y < 2 });
      }
    for (const u of [5.2, 8.35]) window(out, F, u, 8.0, 0.68, 0.95, tier);
  }
  const positions = [-19.3, -15.5, -11.7, -7.9, -4.1, 0, 4.1, 7.9, 11.7, 15.5, 19.3];
  for (const side of [-1, 1])
    for (const z of positions)
      for (const y of [1.03, 4.45]) {
        if (side < 0 && z === 0) continue;
        const F = side > 0 ? E : westSegments[z < 0 ? 0 : 1],
          u = (z - F.origin[1]) / F.along[1];
        window(out, F, u, y, 1.43, 1.96, tier, { bars: y < 2 });
      }
  // Entrance projection remains fitted to the exact mapped stepped footprint.
  const P = wallFace(controls.outline[5], controls.outline[4]);
  doorway(out, P, P.length / 2, tier);
  window(out, P, P.length / 2, 4.45, 1.15, 1.96, tier);
  const pr = [controls.outline[3], controls.outline[4], controls.outline[5], controls.outline[6]];
  fan(
    out,
    'roof',
    outwardRing(pr).map(([x, z]) => [x, 7.04, z]),
    roof,
  );
  if (tier) {
    for (const F of [E, ...westSegments])
      fbox(out, 'masonry', F, 0, F.length, 3.52, 3.66, -0.01, 0.045, rgb('a68d78'));
    for (const F of ends)
      fbox(out, 'masonry', F, 0, F.length, 3.52, 3.66, -0.01, 0.045, rgb('a68d78'));
  }
  for (const [z, x, h] of [
    [-9, -0.5, 12.35],
    [3, 0.3, 12.55],
    [12, -0.3, 12.3],
  ]) {
    box(out, 'masonry', [x - 0.32, 10, z - 0.38], [x + 0.32, h, z + 0.38], brick);
    if (tier) box(out, 'stone', [x - 0.38, h - 0.13, z - 0.45], [x + 0.38, h, z + 0.45], stone);
  }
  roofs(out, tier);
  if (tier > 1)
    for (const side of [-1, 1])
      for (const z of [-Z + 0.15, -14.2, 14.2, Z - 0.15])
        beamPath(
          out,
          'metal',
          [
            [side * (X + 0.25), 6.9, z],
            [side * (X + 0.35), 6.65, z],
            [side * (X + 0.35), 0.3, z],
          ],
          0.08,
          0.08,
          rgb('aaa99a'),
        );
  if (tier > 2) {
    // A shallow enamel number board and lantern identify the entrance without photo artwork.
    const u = P.length / 2 - 0.98;
    fbox(out, 'wood', P, u, u + 0.24, 2.3, 2.83, 0.06, 0.1, rgb('514e46'));
    const digits = [
      [
        [0, 1],
        [1, 1],
        [1, 0.55],
        [0, 0],
        [1, 0],
      ],
      [
        [0.85, 0],
        [0.85, 1],
        [0, 0.35],
        [1, 0.35],
      ],
    ];
    for (const [i, path] of digits.entries())
      for (let k = 1; k < path.length; k++)
        beam(
          out,
          'wood',
          P.P(u + 0.025 + i * 0.105 + path[k - 1][0] * 0.07, 2.43 + path[k - 1][1] * 0.27, 0.12),
          P.P(u + 0.025 + i * 0.105 + path[k][0] * 0.07, 2.43 + path[k][1] * 0.27, 0.12),
          0.014,
          0.012,
          pale,
        );
    fbox(
      out,
      'metal',
      P,
      P.length / 2 + 0.69,
      P.length / 2 + 0.89,
      2.14,
      2.47,
      0.15,
      0.4,
      rgb('736e60'),
    );
    fbox(out, 'glass', P, P.length / 2 + 0.71, P.length / 2 + 0.87, 2.18, 2.43, 0.405, 0.41, pale);
  }
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
