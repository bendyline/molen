/** Four progressively wider square gallery tiers and pinwheel skylights at Hanoi Museum. */
import { normalFor } from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  wall: { graph: 'concrete_plain', slot: 'wall', roughness: 0.85, metallic: 0 },
  ground: { graph: 'stone_ashlar', slot: 'foundation', roughness: 0.91, metallic: 0 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.82, metallic: 0.02 },
  trim: { graph: 'metal_painted', slot: 'trim', roughness: 0.5, metallic: 0.17 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.23, metallic: 0.13 },
  water: { localRef: 'palette:#cef8f2', slot: 'window', roughness: 0.28, metallic: 0 },
};
const cream = [0.793, 0.763, 0.699],
  gray = [0.598, 0.605, 0.567],
  overhang = [0.535, 0.526, 0.487];
const glass = [0.158, 0.289, 0.295],
  wet = [0.151, 0.405, 0.394],
  stone = [0.571, 0.546, 0.506],
  roofGray = [0.67, 0.687, 0.631];
const tint = (rgb, m) => rgb.map((v) => v * m);
const face = (out, slot, v, c) => quad(out, slot, v, normalFor(...v.slice(0, 3)), c);

function galleries(out, tier) {
  const plates = [
    [25.5, 0.52, 6.82],
    [35.8, 6.82, 13.45],
    [44.9, 13.45, 20.2],
    [54.65, 20.2, 27.91],
  ];
  for (const [index, [edge, low, high]] of plates.entries()) {
    const inward = 4.35 + index * 0.71,
      end = edge - inward;
    box(
      out,
      'wall',
      [-edge, high - 1.47, -edge],
      [edge, high, edge],
      tint(cream, 0.91 + index * 0.02),
    );
    box(out, 'wall', [-end, low, -end], [end, low + 0.18, end], tint(overhang, 0.94));
    const plane = [
      [-end, end],
      [end, end],
      [end, -end],
      [-end, -end],
    ];
    const outer = [
      [-edge, edge],
      [edge, edge],
      [edge, -edge],
      [-edge, -edge],
    ];
    for (let side = 0; side < 4; side++) {
      const a = plane[side],
        b = plane[(side + 1) % 4],
        A = outer[side],
        B = outer[(side + 1) % 4];
      const p = (u, y, d = 0) => [
        a[0] + (b[0] - a[0]) * u - ((b[1] - a[1]) * d) / (2 * end),
        y,
        a[1] + (b[1] - a[1]) * u + ((b[0] - a[0]) * d) / (2 * end),
      ];
      const n = Math.max(
        4,
        Math.round((2 * end) / (tier === 'master' ? 2.63 : tier === 'district' ? 5 : 11.5)),
      );
      for (let i = 0; i < n; i++) {
        const u = i / n,
          v = (i + 1) / n;
        const s = 0.79 + ((i * 11 + side * 7 + index * 3) % 12) * 0.039;
        face(
          out,
          'glass',
          [p(u, low + 0.17), p(v, low + 0.17), p(v, high - 1.47), p(u, high - 1.47)],
          tint(glass, s),
        );
        if (tier === 'skyline') continue;
        const offset = Math.min(0.18 / (2 * end), 0.024);
        face(
          out,
          'trim',
          [
            p(u, low + 0.17, 0.098),
            p(u + offset, low + 0.17, 0.098),
            p(u + offset, high - 1.47, 0.098),
            p(u, high - 1.47, 0.098),
          ],
          gray,
        );
        const c = side % 2 === 0 ? 0.09 : -0.09;
        const mid = low + (high - 1.47 - low) * 0.29 + c;
        face(
          out,
          'trim',
          [p(u, mid, 0.093), p(v, mid, 0.093), p(v, mid + 0.105, 0.093), p(u, mid + 0.105, 0.093)],
          tint(gray, 0.94),
        );
      }
      if (tier === 'skyline') continue;
      const cladding = tier === 'master' ? 18 : 9;
      const q = (u, y) => [
        A[0] + (B[0] - A[0]) * u - ((B[1] - A[1]) * 0.07) / (2 * edge),
        y,
        A[1] + (B[1] - A[1]) * u + ((B[0] - A[0]) * 0.07) / (2 * edge),
      ];
      for (let k = 0; k < cladding; k++) {
        const t = k / cladding,
          p = (k + 0.995) / cladding;
        face(
          out,
          'wall',
          [q(t, high - 1.43), q(p, high - 1.43), q(p, high - 0.04), q(t, high - 0.04)],
          tint(cream, 0.9 + ((k * 9 + side * 3 + index) % 9) * 0.017),
        );
      }
    }
  }
}

function upperRoof(out, tier) {
  box(out, 'roof', [-54.65, 27.76, -54.65], [54.65, 28.52, 54.65], roofGray);
  for (const z of [-53.98, 53.98])
    box(out, 'wall', [-54.65, 28.35, z - 0.6], [54.65, 29.03, z + 0.6], cream);
  for (const x of [-53.98, 53.98])
    box(out, 'wall', [x - 0.6, 28.35, -53.98], [x + 0.6, 29.03, 53.98], cream);
  const transform = (x, y, z, i) =>
    i === 0 ? [x, y, z] : i === 1 ? [z, y, -x] : i === 2 ? [-x, y, -z] : [-z, y, x];
  for (let i = 0; i < 4; i++) {
    const points = [
      [-4.4, 28.75, 8.37],
      [33.3, 28.81, 8.48],
      [28.8, 30.67, -6.2],
      [-4.4, 30.67, -6.2],
    ];
    const top = points.map(([x, y, z]) => transform(x, y, z, i));
    face(out, 'roof', top, tint(roofGray, 0.92 + 0.04 * i));
    const edge = [
      top[3],
      top[2],
      transform(28.8, 28.49, -6.2, i),
      transform(-4.4, 28.49, -6.2, i),
    ].reverse();
    face(out, 'glass', edge, tint(glass, 0.91 + i * 0.033));
    if (tier === 'skyline') continue;
    const num = tier === 'master' ? 16 : 8;
    for (let k = 1; k < num; k++) {
      const x = -4.4 + (33.2 * k) / num;
      const p = (x, y) => transform(x, y, -6.24, i);
      face(
        out,
        'trim',
        [p(x - 0.05, 28.52), p(x + 0.05, 28.52), p(x + 0.05, 30.64), p(x - 0.05, 30.64)],
        gray,
      );
    }
  }
  box(out, 'wall', [-3.7, 28.52, -3.8], [3.7, 30.7, 3.8], tint(cream, 0.9));
}

function site(out, tier) {
  box(out, 'ground', [-57.2, 0, -57.5], [57.2, 0.26, 57.5], stone);
  box(out, 'ground', [-29.8, 0.26, -28.8], [29.8, 0.52, 28.8], tint(stone, 0.95));
  for (const sign of [-1, 1]) {
    const offset = sign * 44.9;
    box(out, 'ground', [offset - 15.4, 0, 54.8], [offset + 15.4, 0.19, 69.4], cream);
    box(
      out,
      'water',
      [offset - 14.8, 0.187, 55.4],
      [offset + 14.8, 0.193, 68.8],
      tint(wet, 0.93 + sign * 0.07),
    );
  }
  const stairs = tier === 'master' ? 8 : tier === 'district' ? 6 : 3;
  for (let i = 0; i < stairs; i++) {
    const a = i / stairs,
      b = (i + 1) / stairs;
    box(
      out,
      'ground',
      [-13.8, 0, 28.3 + a * 7.6],
      [13.8, 0.51 - 0.37 * a, 28.45 + b * 7.6],
      tint(stone, 0.91 + (i % 3) * 0.06),
    );
  }
}
function museum(out, tier) {
  galleries(out, tier);
  upperRoof(out, tier);
  site(out, tier);
}
export const buildMaster = (out) => museum(out, 'master');
export const buildDistrict = (out) => museum(out, 'district');
export const buildSkyline = (out) => museum(out, 'skyline');
