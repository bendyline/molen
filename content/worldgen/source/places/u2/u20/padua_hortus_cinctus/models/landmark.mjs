import { readFileSync } from 'node:fs';
import {
  abox,
  fbox,
  lathe,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url)));
const tau = 2 * Math.PI;
const polar = (r, a) => [r * Math.cos(a), r * Math.sin(a)];
const transform = ([x, z], angle) => [
  x * Math.cos(angle) - z * Math.sin(angle),
  x * Math.sin(angle) + z * Math.cos(angle),
];
const tones = {
  wall: rgb('a7a095'),
  wallShade: rgb('91867a'),
  pier: rgb('b0a491'),
  trim: rgb('d5cec0'),
  urn: rgb('ded3bd'),
  iron: rgb('41464a'),
  path: rgb('b5b3a9'),
  soil: rgb('8a7862'),
  court: rgb('a5a08a'),
  basin: rgb('626c4c'),
  edge: rgb('a4a093'),
  hedges: ['657b45', '6e824f', '779352', '829257', '506e43', '557948'].map(rgb),
  flower: ['aa758e', 'a5a0b4', 'ddc98e'].map(rgb),
};

export const surfaces = {
  wall: { slot: 'wall', graph: 'stone_limestone', roughness: 0.94 },
  cut: { slot: 'trim', graph: 'stone_limestone_raw', roughness: 0.88 },
  iron: { slot: 'trim', graph: 'metal_painted', roughness: 0.75, metallic: 0.2 },
  path: { slot: 'foundation', graph: 'gravel', roughness: 0.97 },
  soil: { slot: 'foundation', graph: 'gravel', roughness: 0.96 },
  foliage: { slot: 'foundation', localRef: 'palette:#ffffff', roughness: 1 },
};

function ground([x, z]) {
  const { gradeGrid: grid, gradeStep: step } = site;
  const a = x / step + 32,
    b = z / step + 32;
  const i = Math.floor(a),
    j = Math.floor(b);
  const u = a - i,
    v = b - j;
  return (
    (grid[j][i] * (1 - u) + grid[j][i + 1] * u) * (1 - v) +
    (grid[j + 1][i] * (1 - u) + grid[j + 1][i + 1] * u) * v
  );
}

function at([x, z], h) {
  return [x, ground([x, z]) + h, z];
}

function top(out, slot, a, b, c, d, height, color) {
  const p = [a, b, c, d];
  const cross = (b[1] - a[1]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[1] - a[1]);
  if (cross < 0) p.reverse();
  quad4(out, slot, ...p.map((point) => at(point, height)), color);
}

function course(out, slot, a, b, inner, outer, lo, hi, color, caps = false) {
  const [a0, a1, b0, b1] = [polar(inner, a), polar(outer, a), polar(inner, b), polar(outer, b)];
  quad4(out, slot, at(a1, lo), at(a1, hi), at(b1, hi), at(b1, lo), color);
  quad4(out, slot, at(b0, lo), at(b0, hi), at(a0, hi), at(a0, lo), color);
  top(out, slot, a0, b0, b1, a1, hi, color);
  if (caps) {
    quad4(out, slot, at(a0, lo), at(a0, hi), at(a1, hi), at(a1, lo), color);
    quad4(out, slot, at(b1, lo), at(b1, hi), at(b0, hi), at(b0, lo), color);
  }
}

function ringWall(out, tier) {
  const r = site.outerRadius,
    g = site.gateWidth;
  const steps = [9, 16, 34, 52][tier],
    posts = [0, 9, 39, 65][tier];
  const gap = Math.asin((g / 2 + 0.45) / r);
  for (let quadrant = 0; quadrant < 4; quadrant++) {
    const start = (quadrant * tau) / 4 + gap,
      end = ((quadrant + 1) * tau) / 4 - gap;
    for (let j = 0; j < steps; j++) {
      const a = start + ((end - start) * j) / steps,
        b = start + ((end - start) * (j + 1)) / steps;
      const cap = j === 0 || j === steps - 1;
      course(out, 'wall', a, b, r - 0.48, r + 0.45, -0.2, 1.08, tones.wall, cap);
      if (tier === 0) course(out, 'cut', a, b, r - 0.21, r + 0.21, 1.08, 1.88, tones.trim, cap);
      else {
        course(out, 'cut', a, b, r - 0.55, r + 0.52, 1.08, 1.23, tones.trim, cap);
        course(out, 'cut', a, b, r - 0.26, r + 0.26, 1.81, 1.98, tones.trim, cap);
      }
    }
    for (let j = 0; j < posts; j++) {
      const a = start + ((end - start) * (j + 0.5)) / posts;
      const point = polar(r, a),
        y = ground(point);
      const body =
        tier > 1
          ? [
              [1.23, 0.13],
              [1.38, 0.12],
              [1.5, 0.071],
              [1.72, 0.09],
              [1.81, 0.125],
            ]
          : [
              [1.23, 0.15],
              [1.55, 0.085],
              [1.81, 0.12],
            ];
      lathe(
        out,
        'cut',
        point,
        body.map(([h, w]) => [y + h, w, w]),
        tier === 3 ? 6 : 4,
        tones.trim,
        { capTop: false },
      );
    }
  }
}

function urn(out, point, tier) {
  const y = ground(point);
  const mouldings =
    tier < 2
      ? [
          [2.73, 0.28],
          [3.16, 0.38],
          [3.53, 0.09],
        ]
      : [
          [2.73, 0.29],
          [2.8, 0.26],
          [2.9, 0.19],
          [3.06, 0.33],
          [3.19, 0.385],
          [3.25, 0.32],
          [3.3, 0.22],
          [3.42, 0.15],
          [3.53, 0.09],
        ];
  lathe(
    out,
    'cut',
    point,
    mouldings.map(([h, r]) => [y + h, r, r]),
    [4, 6, 10, 14][tier],
    tones.urn,
  );
}

function gate(out, quarter, tier) {
  const phi = (quarter * tau) / 4,
    g = site.gateWidth / 2,
    r = site.outerRadius;
  for (const side of [-1, 1]) {
    const post = transform([r, side * (g + 0.54)], phi);
    const y = ground(post),
      face = wallFace(
        transform([r - 0.62, side * (g + 0.54) - 0.56], phi),
        transform([r - 0.62, side * (g + 0.54) + 0.56], phi),
      );
    if (tier === 0) {
      fbox(out, 'wall', face, 0, 1.12, y - 0.2, y + 2.73, 0, 1.2, tones.pier);
      urn(out, post, tier);
      continue;
    }
    fbox(out, 'wall', face, 0, 1.12, y - 0.2, y + 0.32, 0, 1.2, tones.wallShade);
    if (tier < 2) fbox(out, 'wall', face, 0.07, 1.05, y + 0.32, y + 2.53, 0.06, 1.14, tones.pier);
    else
      for (let course = 0; course < 6; course++) {
        const inset = course % 2 === 0 ? 0.06 : 0.095,
          h = 0.32 + course * 0.365;
        fbox(
          out,
          'cut',
          face,
          inset,
          1.12 - inset,
          y + h,
          y + h + 0.35,
          inset,
          1.2 - inset,
          tones.pier,
        );
      }
    fbox(out, 'cut', face, -0.09, 1.21, y + 2.53, y + 2.73, -0.08, 1.28, tones.trim);
    urn(out, post, tier);
    const door = wallFace(
      transform([r + 0.19, side * (g - 0.1)], phi),
      transform([r - 1.6, side * (g - 0.2)], phi),
    );
    const count = tier === 1 ? 5 : 9;
    for (let j = 0; j < count; j++) {
      const u = 0.04 + j * (1.6 / (count - 1));
      const q = 0.08 * (1 - j / (count - 1)) + 0.018;
      fbox(out, 'iron', door, u, u + 0.036, y + 0.13, y + 2.04 + q, -0.025, 0.025, tones.iron);
      if (tier > 1) {
        const a = door.P(u - 0.04, y + 2.03 + q, 0),
          b = door.P(u + 0.084, y + 2.03 + q, 0);
        tri(out, 'iron', a, b, door.P(u + 0.015, y + 2.18 + q, 0), tones.iron);
      }
    }
    for (const h of [0.18, 0.59, 1.43, 2.04])
      fbox(out, 'iron', door, 0.015, 1.72, y + h, y + h + 0.049, -0.024, 0.024, tones.iron);
    if (tier >= 2) {
      const ornamentAngles = [-0.72, -0.35, 0, 0.33, 0.68];
      for (const [index, incline] of ornamentAngles.entries()) {
        const a = door.P(0.87 + 0.1 * incline, y + 1.46, 0);
        const b = door.P(0.87 + incline * 0.78, y + 1.83 + 0.14 * Math.cos(index + quarter), 0);
        const c = door.P(0.91 + incline * 0.79, y + 1.73 + 0.14 * Math.cos(index + quarter), 0);
        tri(out, 'iron', a, b, c, tones.iron);
      }
    }
  }
}

function pointIn(point, ring) {
  const [x, z] = point;
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [a, b] = ring[i],
      [c, d] = ring[j];
    if (b > z !== d > z && x < ((c - a) * (z - b)) / (d - b) + a) inside = !inside;
  }
  return inside;
}

function protectedPatch(points) {
  return [...site.water, ...site.independentBuildings].some(
    ([outer, ...holes]) =>
      points.some(
        (point) => pointIn(point, outer) && !holes.some((ring) => pointIn(point, ring)),
      ) || outer.some((point) => pointIn(point, points)),
  );
}

function patch(out, slot, points, h, color) {
  if (protectedPatch(points)) return false;
  top(out, slot, ...points, h, color);
  return true;
}

function pathNetwork(out, tier) {
  const step = tier === 0 ? 8 : 2.4;
  for (let direction = 0; direction < 4; direction++) {
    const rotate = (p) => transform(p, (direction * tau) / 4);
    for (let a = 2.25; a < site.outerRadius + 1.7; a += step) {
      const b = Math.min(a + step, site.outerRadius + 2);
      const width = (x) => (x < 25 ? 1.95 : 2.07);
      patch(
        out,
        'path',
        [
          [a, -width(a)],
          [b, -width(b)],
          [b, width(b)],
          [a, width(a)],
        ].map(rotate),
        0.082,
        tones.path,
      );
    }
  }
  // The pale path surrounding the four quarters is nearly square with trimmed corners.
  const h = site.innerGardenHalfSize,
    ends = [
      [-h - 1.55, -h - 1.55],
      [h + 1.55, -h - 1.55],
      [h + 1.55, h + 1.55],
      [-h - 1.55, h + 1.55],
    ];
  for (let i = 0; i < 4; i++) {
    const [x, z] = ends[i],
      [e, s] = ends[(i + 1) % 4];
    const parts = tier === 0 ? 5 : 20,
      dx = (e - x) / parts,
      dz = (s - z) / parts;
    const length = Math.hypot(dx, dz),
      nx = (-dz * 1.45) / length,
      nz = (dx * 1.45) / length;
    for (let j = 0; j < parts; j++) {
      const a = x + dx * j,
        b = z + dz * j;
      if (Math.min(Math.abs(a + dx / 2), Math.abs(b + dz / 2)) < 1.7) continue;
      patch(
        out,
        'path',
        [
          [a - nx, b - nz],
          [a + dx - nx, b + dz - nz],
          [a + dx + nx, b + dz + nz],
          [a + nx, b + nz],
        ],
        0.094,
        tones.path,
      );
    }
  }
  const center = site.centerBasin,
    offset = (r, i) => polar(r, (tau * (i + 0.5)) / 8).map((v, j) => v + center[j]);
  for (let i = 0; i < 8; i++) {
    const a = offset(1.49, i),
      b = offset(1.49, i + 1),
      c = offset(2.05, i + 1),
      d = offset(2.05, i);
    const e = offset(2.96, i + 1),
      f = offset(2.96, i);
    top(out, 'path', d, c, e, f, 0.085, tones.path);
    const waterA = offset(1.52, i);
    const waterB = offset(1.52, i + 1);
    tri(out, 'foliage', at(center, 0.015), at(waterB, 0.015), at(waterA, 0.015), tones.basin);
    top(out, 'cut', a, b, c, d, 0.34, tones.urn);
    quad4(out, 'cut', at(d, 0.1), at(d, 0.34), at(c, 0.34), at(c, 0.1), tones.urn);
    if (tier > 0) quad4(out, 'cut', at(b, 0.1), at(b, 0.34), at(a, 0.34), at(a, 0.1), tones.trim);
  }
}

function plant(out, point, extent, tier, color, accent) {
  const [x, z] = point,
    [w, d] = extent,
    h = 0.33 + Math.min(w, d) * 0.38;
  const center = at(point, h),
    colorLeaf = tones.hedges[color % tones.hedges.length];
  const border = [
    [x - w * 0.5, z - d * 0.5],
    [x - w * 0.5, z + d * 0.5],
    [x + w * 0.5, z + d * 0.5],
    [x + w * 0.5, z - d * 0.5],
  ];
  for (let side = 0; side < 4; side++)
    tri(
      out,
      'foliage',
      at(border[side], 0.25),
      at(border[(side + 1) % 4], 0.25),
      center,
      colorLeaf,
    );
  if (tier === 3 && accent) {
    const x1 = x + 0.14,
      z1 = z + 0.15;
    const y = ground([x1, z1]) + h;
    abox(
      out,
      'foliage',
      [x1 - 0.04, y, z1 - 0.04],
      [x1 + 0.04, y + 0.06, z1 + 0.04],
      tones.flower[color % 3],
      { bottom: false },
    );
  }
}

function bed(out, points, tier, seed) {
  if (!patch(out, 'soil', points, 0.24, tones.soil)) return;
  const a = points[0],
    b = points[1];
  const width = Math.hypot(b[0] - a[0], b[1] - a[1]);
  if (tier <= 1) {
    const inset = points.map((p, i) => p.map((v, k) => v * 0.89 + points[(i + 2) % 4][k] * 0.11));
    top(out, 'foliage', ...inset, 0.29, tones.hedges[seed % 6]);
    return;
  }
  const center = points.reduce(([x, z], p) => [x + p[0] / 4, z + p[1] / 4], [0, 0]);
  const count = Math.min(8, Math.max(1, Math.floor(width / [1, 1.0, 0.66, 0.51][tier])));
  for (let i = 0; i < count; i++) {
    const shift = (i + 0.5) / count - 0.5;
    const p = [center[0] + (b[0] - a[0]) * shift, center[1] + (b[1] - a[1]) * shift];
    plant(out, p, [0.45, 0.48], tier, seed + i, (seed + 3 * i) % 19 === 0);
  }
}

function gardens(out, tier) {
  const h = site.innerGardenHalfSize;
  const patches = [3, 4, 6, 6][tier];
  let seed = 0;
  // Two opposing quarters have concentric beds. The third has diagonal rows.
  // The fourth is partially shaded, so represent only its visible rectangular field.
  for (const [sx, sz, circular] of [
    [-1, -1, true],
    [1, 1, true],
    [-1, 1, false],
    [1, -1, false],
  ]) {
    const rect = (a, b, c, d) =>
      [
        [a, b],
        [c, b],
        [c, d],
        [a, d],
      ].map(([x, z]) => [sx * x, sz * z]);
    patch(out, 'path', rect(2.92, 2.92, h, h), 0.078, tones.court);
    if (tier === 0) {
      for (let i = 0; i < 3; i++)
        for (let j = 0; j < 3; j++)
          bed(out, rect(3.1 + i * 5.5, 3.1 + j * 5.5, 7.4 + i * 5.5, 7.4 + j * 5.5), tier, seed++);
      continue;
    }
    if (circular) {
      const center = (h + 2.65) / 2;
      for (let i = 0; i < patches; i++) {
        const a = 0.9 + (i + 1) * 1.4,
          b = a + 0.66,
          count = 8 + i * 2;
        for (let j = 0; j < count; j++) {
          const p = (k) => (Math.PI * 2 * k) / count;
          if (j % (count / 2) === 0) continue;
          const points = [
            polar(a, p(j) + 0.03),
            polar(a, p(j + 1) - 0.04),
            polar(b, p(j + 1) - 0.04),
            polar(b, p(j) + 0.03),
          ].map(([x, z]) => [sx * (x + center), sz * (z + center)]);
          if (
            points.every(
              ([x, z]) =>
                Math.abs(x) > 2.65 && Math.abs(z) > 2.65 && Math.abs(x) < h && Math.abs(z) < h,
            )
          )
            bed(out, points, tier, seed++);
        }
      }
    } else {
      for (let i = 0; i < patches; i++)
        for (let j = 0; j < patches; j++) {
          let x = 3.0 + (i * (h - 3.1)) / patches,
            z = 3.0 + (j * (h - 3.1)) / patches;
          if (sx === -1) {
            z += ((i % 3) - 1) * 0.47;
            x += ((j % 3) - 1) * 0.38;
          }
          bed(
            out,
            rect(x, z, x + ((h - 3) / patches) * 0.72, z + ((h - 3) / patches) * 0.52),
            tier,
            seed++,
          );
        }
    }
  }
  if (tier === 0) return;
  // Low planted strips in the annulus, interrupted at all four gates and mapped water.
  const strips = tier === 1 ? 32 : 72;
  for (let i = 0; i < strips; i++) {
    const a = (i * tau) / strips;
    if (Math.abs(Math.sin(a * 2)) < 0.23) continue;
    for (let band = 0; band < 3; band++) {
      // Bands start 1.25 m outside the OSM circular footway (way 58670947, radius about 31 m).
      const r = 32.25 + band * 2.53;
      const points = [
        polar(r, a - 0.016),
        polar(r, a + 0.016),
        polar(r + 1.91, a + 0.015),
        polar(r + 1.91, a - 0.015),
      ];
      bed(out, points, tier, seed++);
    }
  }
}

function build(out, tier) {
  ringWall(out, tier);
  for (let i = 0; i < 4; i++) gate(out, i, tier);
  pathNetwork(out, tier);
  gardens(out, tier);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
