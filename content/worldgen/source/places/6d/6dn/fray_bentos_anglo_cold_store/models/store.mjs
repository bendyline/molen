import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.96 },
  board: { slot: 'wall', graph: 'concrete_boardformed', roughness: 0.93 },
  trim: { slot: 'trim', graph: 'concrete_plain', roughness: 0.94 },
  roof: { slot: 'roof', graph: 'concrete_panel', roughness: 0.91 },
  metal: { slot: 'roof', graph: 'metal_corrugated', roughness: 0.92 },
  opening: { slot: 'trim', graph: 'metal_painted', roughness: 0.89 },
};
const c = {
  wall: rgb('c2ac8b'),
  plinth: rgb('a99c83'),
  beam: rgb('aba08b'),
  upper: rgb('99917d'),
  damp: rgb('817b6e'),
  south: rgb('aa9b82'),
  roof: rgb('837d72'),
  joint: rgb('a8a094'),
  stain: rgb('978976'),
  oxide: rgb('a88d73'),
  door: rgb('655c50'),
  dark: rgb('433f36'),
  rust: rgb('986556'),
  gravel: rgb('a9a08b'),
};
const colors = ['bdab90', 'c0ad90', 'bbab95', 'b6a790', 'c0ad8a', 'b5a993', 'b5a38a'].map(rgb);
const [left, right, river, land] = site.bbox;
const groundBottom = Math.min(...site.terrain.outer) - site.datum - 0.48;
const roofY = 26.45,
  bayTop = 20.65;

const wall = (origin, axis, normal) => ({
  at: (x, y, d = 0) => [
    origin[0] + x * axis[0] + d * normal[0],
    y,
    origin[1] + x * axis[1] + d * normal[1],
  ],
  norm: [normal[0], 0, normal[1]],
});
const waterSide = wall([0, river], [1, 0], [0, -1]);
const landSide = wall([0, land], [1, 0], [0, 1]);
const northEnd = wall([right, 0], [0, 1], [1, 0]);
const southEnd = wall([left, 0], [0, 1], [-1, 0]);
function face(out, slot, points, tint, normal) {
  if (normalFor(...points).reduce((sum, v, i) => sum + v * normal[i], 0) < 0) points.reverse();
  if (points.length === 4) quad(out, slot, points, normalFor(...points), tint);
  else
    out.addTriangle(
      slot,
      'palette:#ffffff',
      points,
      normalFor(...points),
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      tint,
    );
}
function plane(out, w, slot, a, b, y0, y1, d, tint) {
  const { at } = w;
  face(out, slot, [at(a, y0, d), at(b, y0, d), at(b, y1, d), at(a, y1, d)], tint, w.norm);
}
const bar = (out, w, slot, a, b, y, d, height, width, tint) =>
  beam(out, slot, w.at(a, y, d), w.at(b, y, d), height, width, tint);
const pilaster = (out, w, x, bottom, top, d, width, depth, tint) =>
  beam(out, 'trim', w.at(x, bottom, d), w.at(x, top, d), width, depth, tint);
function cladSide(out, w, a, b, bays, detail, short = false) {
  plane(out, w, 'concrete', a, b, groundBottom, 2.12, 0, c.plinth);
  plane(out, w, 'board', a, b, 2.12, bayTop, 0, short ? c.south : c.wall);
  plane(out, w, 'board', a, b, bayTop, roofY + 0.39, 0, c.upper);
  for (const [y, thick, depth] of [
    [2.16, 0.18, 0.16],
    [bayTop, 0.51, 0.49],
    [roofY - 0.21, 0.36, 0.43],
    [roofY + 0.34, 0.25, 0.39],
  ]) {
    bar(out, w, 'trim', a, b, y, 0.055, thick, depth, c.beam);
  }
  const stride = (b - a) / bays;
  for (let j = 0; j < bays; j++) {
    const x = a + j * stride,
      xa = x + 0.39,
      xb = x + stride - 0.39;
    if (j > 0) pilaster(out, w, x, 2.11, roofY - 0.38, 0.081, short ? 0.35 : 0.49, 0.36, c.beam);
    plane(out, w, 'board', xa, xb, 2.55, bayTop - 0.55, 0.012, colors[j % colors.length]);
    plane(
      out,
      w,
      'concrete',
      xa,
      xb,
      bayTop + 0.66,
      roofY - 0.42,
      0.014,
      j % 3 === 0 ? c.damp : c.upper,
    );
    if (detail >= 1) {
      const stripe = 0.36 + 0.09 * (j % 3),
        center = xa + (xb - xa) * 0.67;
      plane(
        out,
        w,
        'board',
        center - stripe / 2,
        center + stripe / 2,
        bayTop + 1.2,
        roofY - 0.09,
        0.028,
        c.damp,
      );
      bar(out, w, 'trim', xa, xb, 3.03, 0.028, 0.072, 0.07, c.plinth);
      if (detail >= 2) {
        const x0 = xa + stride * (0.17 + 0.061 * (j % 4));
        const top = roofY - 0.31 - 0.07 * (j % 4),
          base = bayTop + 1.07 + 0.64 * (j % 3);
        face(
          out,
          'board',
          [
            w.at(x0, base, 0.034),
            w.at(x0 + 0.57, base + 0.76, 0.034),
            w.at(x0 + 0.38, top, 0.034),
            w.at(x0 - 0.02, top, 0.034),
          ],
          c.stain,
          w.norm,
        );
        if (detail === 3) {
          const ux = xa + stride * (0.34 + 0.043 * (j % 5)),
            low = 11.17 + 1.13 * (j % 5),
            high = bayTop - 0.53;
          face(
            out,
            'board',
            [
              w.at(ux, low, 0.031),
              w.at(ux + 0.23, low + 0.42, 0.031),
              w.at(ux + 0.32, high, 0.031),
              w.at(ux - 0.07, high, 0.031),
            ],
            j % 2 ? c.oxide : c.stain,
            w.norm,
          );
        }
        for (const y of [7.0, 11.42, 15.64, 19.53])
          plane(out, w, 'board', xa, xb, y - 0.032, y + 0.032, 0.021, c.plinth);
        for (const y of [8.11, 13.57]) {
          const bx = x + stride * 0.29 + 0.085 * (j % 4);
          plane(out, w, 'board', bx, bx + 0.17, y, y + 0.75, 0.022, c.upper);
        }
      }
    }
  }
  for (const dir of [-1, 1])
    pilaster(out, w, dir < 0 ? a + 0.18 : b - 0.18, 2.1, roofY + 0.31, 0.08, 0.39, 0.32, c.beam);
}
function riverTowers(out, detail) {
  for (const [x, half, depth, top, pediment] of [
    [22.8, 4.82, 1.68, 27.35, true],
    [-25.37, 4.98, 1.86, 29.03, false],
  ]) {
    box(
      out,
      'board',
      [x - half, groundBottom, river - depth],
      [x + half, top, river + 0.08],
      c.wall,
    );
    const f = wall([0, river - depth], [1, 0], [0, -1]);
    bar(out, f, 'trim', x - half - 0.18, x + half + 0.18, top - 0.14, 0.08, 0.26, 0.35, c.beam);
    if (pediment) {
      face(
        out,
        'trim',
        [f.at(x - half + 0.21, top), f.at(x, top + 1.2), f.at(x + half - 0.21, top)],
        c.beam,
        f.norm,
      );
      if (detail >= 1)
        for (const dir of [-1, 1])
          beam(
            out,
            'trim',
            f.at(x, top + 1.19, 0.086),
            f.at(x + dir * (half - 0.12), top - 0.07, 0.082),
            0.18,
            0.266,
            c.joint,
          );
    } else {
      box(
        out,
        'board',
        [x + 0.56, top, river - depth + 0.31],
        [x + 3.73, top + 1.57, river + 0.049],
        c.upper,
      );
      box(
        out,
        'roof',
        [x + 0.43, top + 1.49, river - depth + 0.19],
        [x + 3.89, top + 1.72, river + 0.16],
        c.roof,
      );
      for (const lane of [1.2, 2.17, 3.13])
        plane(
          out,
          f,
          'opening',
          x + lane - 0.2,
          x + lane + 0.2,
          top + 0.25,
          top + 1.08,
          -0.278,
          c.dark,
        );
    }
    if (detail >= 1) {
      for (const v of [-half + 0.29, half - 0.29])
        pilaster(out, f, x + v, 2.12, top - 0.49, 0.082, 0.31, 0.32, c.plinth);
      for (const y of [16.1, 23.45])
        plane(out, f, 'opening', x - 0.6, x + 0.6, y, y + 1.14, 0.022, c.dark);
    }
  }
}
function loadingDoors(out, detail) {
  for (const [w, x, y, width, height] of [
    [northEnd, -11.35, 1.61, 4.1, 4.31],
    [northEnd, 2.36, 3.18, 3.29, 3.59],
    [southEnd, -12.63, 12.26, 3.38, 3.67],
    [landSide, -34.41, 14.02, 4.2, 3.62],
    [landSide, 14.18, 7.66, 3.15, 3.64],
  ]) {
    plane(
      out,
      w,
      'trim',
      x - width / 2 - 0.21,
      x + width / 2 + 0.21,
      y - 0.18,
      y + height + 0.29,
      0.041,
      c.plinth,
    );
    plane(out, w, 'opening', x - width / 2, x + width / 2, y, y + height, 0.058, c.door);
    if (detail >= 2)
      for (let i = 1; i < 7; i++)
        bar(
          out,
          w,
          'opening',
          x - width / 2 + 0.072,
          x + width / 2 - 0.072,
          y + (i * height) / 7,
          0.079,
          0.044,
          0.057,
          c.dark,
        );
  }
  // The small rusted lean-to belongs to the riverside shell. The neighboring hall remains separate.
  const a = -55.94,
    b = -37.31,
    start = river - 0.11,
    end = river - 2.47;
  face(
    out,
    'metal',
    [
      [a, 10.96, end],
      [b, 10.96, end],
      [b, 12.19, start],
      [a, 12.19, start],
    ],
    c.rust,
    [0, 1, 0],
  );
  const roofEdge = wall([0, end], [1, 0], [0, -1]);
  if (detail >= 1)
    for (let x = a + 0.16; x < b; x += 3.06) {
      pilaster(out, roofEdge, x, 5.47, 10.95, 0, 0.17, 0.19, c.plinth);
    }
}
function roofSurface(out, detail) {
  const [a, b, c0, d] = site.outline;
  face(
    out,
    'roof',
    [a, b, c0, d].map(([x, z]) => [x, roofY, z]),
    c.roof,
    [0, 1, 0],
  );
  if (detail >= 1) {
    const nx = 16,
      nz = 6;
    const width = (right - left - 0.96) / nx,
      depth = (land - river - 0.96) / nz;
    for (let ix = 0; ix < nx; ix++)
      for (let iz = 0; iz < nz; iz++) {
        const x = left + 0.48 + ix * width,
          z = river + 0.48 + iz * depth;
        const tone = [c.roof, c.damp, c.upper, c.beam][(3 * ix + 5 * iz + ix * iz) % 4];
        face(
          out,
          'roof',
          [
            [x + 0.055, roofY + 0.012, z + 0.045],
            [x + width - 0.055, roofY + 0.012, z + 0.045],
            [x + width - 0.055, roofY + 0.012, z + depth - 0.045],
            [x + 0.055, roofY + 0.012, z + depth - 0.045],
          ],
          tone,
          [0, 1, 0],
        );
      }
    for (const [x, z] of [
      [-24.9, 4.47],
      [6.19, -4.6],
      [22.9, 15.1],
      [43.8, 6.29],
    ]) {
      box(out, 'trim', [x - 0.57, roofY, z - 0.68], [x + 0.57, roofY + 0.45, z + 0.68], c.plinth);
      box(
        out,
        'roof',
        [x - 0.62, roofY + 0.39, z - 0.73],
        [x + 0.62, roofY + 0.51, z + 0.73],
        c.roof,
      );
    }
  }
  if (detail === 3)
    for (let j = 1; j < 27; j++) {
      const x = left + 3.93 * j,
        z = river + 1.22 + ((j * 31) % 7) * 4.91;
      const y = roofY + 0.024,
        dx = 0.7 + (j % 4) * 0.25,
        dz = 0.45 + (j % 6) * 0.21;
      face(
        out,
        'roof',
        [
          [x, y, z],
          [x + dx, y, z - 0.17],
          [x + dx * 0.85, y, z + dz],
          [x - 0.15, y, z + dz * 0.67],
        ],
        c.gravel,
        [0, 1, 0],
      );
    }
}
function build(out, detail) {
  cladSide(out, waterSide, left, right, detail === 0 ? 12 : 15, detail);
  cladSide(out, landSide, left, right, detail === 0 ? 12 : 15, detail);
  cladSide(out, northEnd, river, land, 6, detail, true);
  cladSide(out, southEnd, river, land, 6, detail, true);
  riverTowers(out, detail);
  if (detail >= 1) loadingDoors(out, detail);
  roofSurface(out, detail);
}
export function buildSkyline(out) {
  build(out, 0);
}
export function buildDistrict(out) {
  build(out, 1);
}
export function buildStreet(out) {
  build(out, 2);
}
export function buildCloseup(out) {
  build(out, 3);
}
export const buildMaster = buildCloseup;
