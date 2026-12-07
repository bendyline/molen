import {
  normalFor,
  loft,
  beam,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
export const surfaces = {
  wall: { slot: 'wall', graph: 'plaster_lime', roughness: 0.94 },
  stone: { slot: 'foundation', graph: 'stone_limestone_raw', roughness: 0.92 },
  pier: { slot: 'foundation', graph: 'stone_ashlar', roughness: 0.95 },
  road: { slot: 'roof', graph: 'concrete_plain', roughness: 0.98 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.85 },
};
const colors = {
  wall: rgb('ffffff'),
  stone: rgb('9b9382'),
  pier: rgb('8b8274'),
  road: rgb('3c3f3e'),
  iron: rgb('5c5d58'),
};
const half = 46.065,
  total = 83.65,
  span = 8.53,
  pitch = 10.45,
  inside = 3.415,
  outside = 3.895;
export function deck(x) {
  if (x < -half) return 1.56 + ((6.02 - 1.56) * (x + total)) / (total - half);
  if (x > half) return 6.02 + ((4.468 - 6.02) * (x - half)) / (total - half);
  return x < -15.675
    ? 6.02 + (0.28 * (x + half)) / (half - 15.675)
    : 6.3 - (0.28 * (x + 15.675)) / (half + 15.675);
}
export function width(x) {
  const t = Math.max(0, (Math.abs(x) - half) / (total - half));
  return inside + 2.55 * t * t;
}
function faced(out, slot, points, color, n) {
  if (n && normalFor(...points.slice(0, 3)).reduce((v, a, i) => v + a * n[i], 0) < 0)
    points.reverse();
  quad(out, slot, points, n ?? normalFor(...points.slice(0, 3)), color);
}
function prism(out, slot, profile, z0, z1, color) {
  for (let i = 0; i < profile.length; i++) {
    const a = profile[i],
      b = profile[(i + 1) % profile.length];
    faced(
      out,
      slot,
      [
        [...a, z0],
        [...b, z0],
        [...b, z1],
        [...a, z1],
      ],
      color,
    );
  }
  for (const [z, normal] of [
    [z0, [0, 0, -1]],
    [z1, [0, 0, 1]],
  ]) {
    const pts = profile.map((p) => [...p, z]);
    if (normalFor(...pts.slice(0, 3))[2] * normal[2] < 0) pts.reverse();
    out.addConvexPolygon(slot, 'palette:#ffffff', pts, normal, (p) => [p[0], p[1]], color);
  }
}
function pier(out, x, segments) {
  const r = 0.96,
    zFront = 3.895,
    zBack = -3.895,
    tip = -5.925;
  const ring = [
    [x - r, zFront],
    [x - r, zBack],
    [x, tip],
    [x + r, zBack],
    [x + r, zFront],
  ];
  for (let i = 1; i < segments; i++) {
    const a = (i * Math.PI) / segments;
    ring.push([x + r * Math.cos(a), zFront + r * Math.sin(a)]);
  } // downstream rounded nose
  ring.reverse();
  loft(
    out,
    'pier',
    [ring.map(([u, v]) => [u, 0, v]), ring.map(([u, v]) => [u, 2.7, v])],
    colors.pier,
  );
}
export function build(out, detail = 3) {
  const seg = [3, 10, 20, 40, 64][detail];
  // Nine segmental barrel vaults: open air below, real intrados and visible stone archivolts.
  const r = ((span * span) / 4 + 2.58 * 2.58) / (2 * 2.58),
    cy = 2.7 + 2.58 - r,
    alpha = Math.asin(span / 2 / r);
  for (let i = 0; i < 9; i++) {
    const cx = (i - 4) * pitch;
    for (let j = 0; j < seg; j++) {
      const a = -alpha + (2 * alpha * j) / seg,
        b = -alpha + (2 * alpha * (j + 1)) / seg;
      const a0 = [cx + r * Math.sin(a), cy + r * Math.cos(a)],
        b0 = [cx + r * Math.sin(b), cy + r * Math.cos(b)];
      const a1 = [cx + (r + 0.48) * Math.sin(a), cy + (r + 0.48) * Math.cos(a)],
        b1 = [cx + (r + 0.48) * Math.sin(b), cy + (r + 0.48) * Math.cos(b)];
      const archShade = 1 + (((j * 7 + i * 3) % 9) - 4) * 0.012,
        stone = colors.stone.map((v) => v * archShade);
      faced(
        out,
        'wall',
        [
          [...a0, -outside],
          [...b0, -outside],
          [...b0, outside],
          [...a0, outside],
        ],
        colors.wall,
        [-Math.sin((a + b) / 2), -Math.cos((a + b) / 2), 0],
      );
      for (const sign of [-1, 1]) {
        const z = sign * outside,
          sz = z + sign * 0.018;
        faced(
          out,
          'stone',
          [
            [...a0, sz],
            [...b0, sz],
            [...b1, sz],
            [...a1, sz],
          ],
          stone,
          [0, 0, sign],
        );
        faced(
          out,
          'wall',
          [
            [...a0, z],
            [...b0, z],
            [b0[0], deck(b0[0]) - 0.06, z],
            [a0[0], deck(a0[0]) - 0.06, z],
          ],
          colors.wall,
          [0, 0, sign],
        );
      }
    }
  }
  // Fill pier spandrels up to the road; distinct masonry piers extend to the floodplain.
  for (let i = 0; i < 8; i++) {
    const x = (i - 3.5) * pitch;
    if (detail === 0)
      box(out, 'pier', [x - 0.96, 0, -outside], [x + 0.96, 2.7, outside], colors.pier);
    else pier(out, x, [3, 5, 9, 12, 16][detail]);
    prism(
      out,
      'wall',
      [
        [x - 0.96, 2.7],
        [x + 0.96, 2.7],
        [x + 0.96, deck(x + 0.96) - 0.05],
        [x - 0.96, deck(x - 0.96) - 0.05],
      ],
      -outside,
      outside,
      colors.wall,
    );
  }
  // Real foundation blocks and whitewashed fan-shaped approach retaining walls.
  const xs = (
    detail === 0
      ? [-total, -half, -15.675, half, total]
      : [
          -total,
          -74,
          -63,
          -half,
          ...Array.from({ length: 10 }, (_, i) => -half + (i * 2 * half) / 9),
          half,
          63,
          74,
          total,
        ]
  )
    .filter((x, i, a) => i === 0 || Math.abs(x - a[i - 1]) > 0.001)
    .sort((a, b) => a - b);
  for (let i = 1; i < xs.length; i++) {
    const x0 = xs[i - 1],
      x1 = xs[i],
      w0 = width(x0),
      w1 = width(x1),
      y0 = deck(x0),
      y1 = deck(x1);
    faced(
      out,
      'road',
      [
        [x0, y0, -w0],
        [x1, y1, -w1],
        [x1, y1, w1],
        [x0, y0, w0],
      ],
      colors.road,
      [0, 1, 0],
    );
    for (const sign of [-1, 1]) {
      const ring = (x, y, w) => [
        [x, y, sign * w],
        [x, y, sign * (w + 0.48)],
        [x, y + 1.2, sign * (w + 0.48)],
        [x, y + 1.2, sign * w],
      ];
      const rings = [ring(x0, y0, w0), ring(x1, y1, w1)];
      if (sign > 0) rings.forEach((r) => r.reverse());
      loft(out, 'wall', rings, colors.wall);
      beam(
        out,
        'stone',
        [x0, y0 + 1.23, sign * (w0 + 0.24)],
        [x1, y1 + 1.23, sign * (w1 + 0.24)],
        0.59,
        0.12,
        colors.stone,
      );
      if (Math.abs((x0 + x1) / 2) > half) {
        const a = ring(x0, 0.1, w0),
          b = ring(x1, 0.1, w1);
        a[2][1] = a[3][1] = y0;
        b[2][1] = b[3][1] = y1;
        if (sign > 0) {
          a.reverse();
          b.reverse();
        }
        loft(out, 'wall', [a, b], colors.wall);
        faced(
          out,
          'pier',
          [
            [x0, 0.1, sign * (w0 + 0.485)],
            [x1, 0.1, sign * (w1 + 0.485)],
            [x1, Math.min(y1 - 0.05, 0.9), sign * (w1 + 0.485)],
            [x0, Math.min(y0 - 0.05, 0.9), sign * (w0 + 0.485)],
          ],
          colors.pier,
          [0, 0, sign],
        );
      }
    }
  }
  for (const sign of [-1, 1]) {
    const x = sign * (half + 1.6);
    box(out, 'pier', [x - 1.61, 0, -outside], [x + 1.61, 2.7, outside], colors.pier);
  }
  // Raised horizontal face string courses, stone drainage spouts and the modest end tablets.
  if (detail > 0)
    for (const zsign of [-1, 1]) {
      beam(
        out,
        'wall',
        [-half, deck(-half) - 0.1, zsign * (outside + 0.06)],
        [half, deck(half) - 0.1, zsign * (outside + 0.06)],
        0.15,
        0.14,
        colors.wall,
      );
      for (let i = 0; i < 8; i++) {
        const x = (i - 3.5) * pitch;
        if (detail > 1) {
          beam(
            out,
            'stone',
            [x, deck(x) + 0.08, zsign * outside],
            [x, deck(x) - 0.03, zsign * (outside + 0.42)],
            0.26,
            0.18,
            colors.stone,
          );
          box(
            out,
            'stone',
            [x - 0.22, deck(x), zsign < 0 ? -inside : -inside + 2 * inside - 0.55],
            [x + 0.22, deck(x) + 0.36, zsign < 0 ? -inside + 0.55 : inside],
            colors.stone,
          );
        }
      }
    }
  if (detail > 0)
    for (const zsign of [-1, 1]) {
      const x = half - 1.25,
        z = zsign * (inside + 0.24),
        y = deck(x) + 1.3;
      box(out, 'wall', [x - 0.55, y, z - 0.25], [x + 0.55, y + 1.6, z + 0.25], colors.wall);
      box(
        out,
        'stone',
        [x - 0.62, y + 1.58, z - 0.31],
        [x + 0.62, y + 1.7, z + 0.31],
        colors.stone,
      );
      if (detail > 1)
        box(
          out,
          'stone',
          [x - 0.24, y + 0.42, zsign > 0 ? z + 0.253 : z - 0.265],
          [x + 0.24, y + 1.24, zsign > 0 ? z + 0.265 : z - 0.253],
          colors.stone,
        );
    }
}

export const buildSkyline = (out) => build(out, 0),
  buildDistrict = (out) => build(out, 1),
  buildStreet = (out) => build(out, 2),
  buildCloseup = (out) => build(out, 3),
  buildMaster = (out) => build(out, 4);
