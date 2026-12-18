/** Alvear Tower’s recessed balcony wings, rising bow and Azucena Villaflor entrance. */
import earcut from '../../../../../../../../packages/worldgen/node_modules/earcut/src/earcut.js';
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from './geometry-controls.mjs';

export const surfaces = {
  stone: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.84 },
  frame: { graph: 'metal_painted', slot: 'trim', roughness: 0.51, metallic: 0.14 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.86 },
  glass: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.32, metallic: 0.15 },
  infill: {
    localRef: 'palette:#ffffff',
    slot: 'roof',
    name: 'Translucent entrance screen',
    roughness: 0.76,
    alphaMode: 'BLEND',
    doubleSided: true,
    baseColorFactor: [1, 1, 1, 0.53],
  },
};

const glaze = rgb('667b84');
const tallWindow = rgb('5e7886');
const darkRibbon = rgb('67757b');
const lobbyGlass = rgb('667980');
const softGlass = rgb('8b9ca0');
const ivory = rgb('e5e5df');
const cream = rgb('d7d9d6');
const dark = rgb('424950');
const roofStone = rgb('aaa89e');
const lightStone = rgb('c4bcab');
const translucentFabric = rgb('dce1dc');
const tint = (color, amount) => color.map((v) => v * amount);
const plans = [
  { base: 11.1, top: 92, rise: 20, ring: site.rings[1] },
  { base: 92, top: 116, rise: 6, ring: site.rings[2] },
  { base: 116, top: 149, rise: 8, ring: site.rings[3] },
  { base: 149, top: 218.4, rise: 18, ring: site.rings[4] },
];

function panel(out, slot, points, color) {
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), color);
}

function triangle(out, slot, points, color) {
  out.addTriangle(
    slot,
    'palette:#ffffff',
    points,
    normalFor(...points),
    [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
    color,
  );
}

function simplify(ring, epsilon) {
  const points = ring.slice();
  let changed = true;
  while (changed && points.length > 9) {
    changed = false;
    for (let i = 0; i < points.length; i++) {
      const a = points[(i + points.length - 1) % points.length];
      const b = points[i];
      const c = points[(i + 1) % points.length];
      const dx = c[0] - a[0],
        dz = c[1] - a[1];
      const distance = Math.abs(dx * (a[1] - b[1]) - dz * (a[0] - b[0])) / Math.hypot(dx, dz);
      if (distance < epsilon) {
        points.splice(i, 1);
        changed = true;
        break;
      }
    }
  }
  return points;
}

const vertex = ([x, z], y) => [x, y, z];
function directions(ring) {
  const a = ring.reduce((sum, [x, z], i) => {
    const b = ring[(i + 1) % ring.length];
    return sum + x * b[1] - z * b[0];
  }, 0);
  return a < 0 ? ring : ring.toReversed();
}

function floorCap(out, ring, y, color, slot = 'roof') {
  const indices = earcut(ring.flat());
  for (let i = 0; i < indices.length; i += 3) {
    const p = indices.slice(i, i + 3).map((id) => vertex(ring[id], y));
    if (normalFor(...p)[1] < 0) p.reverse();
    triangle(out, slot, p, color);
  }
}

function walls(out, ring, lo, hi, color, slot = 'glass') {
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    panel(out, slot, [vertex(a, lo), vertex(b, lo), vertex(b, hi), vertex(a, hi)], color);
  }
}

function residentialFloors(out, span, detail) {
  const step = [6, 1.55, 1.15, 1][detail];
  const ring = directions(simplify(span.ring, [2.2, 1.14, 0.27, 0.085][detail]));
  const floors = Math.ceil(span.rise / step);
  const rise = (span.top - span.base) / floors;
  for (let i = 0; i < ring.length; i++) {
    const a = ring[i],
      b = ring[(i + 1) % ring.length];
    const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const xc = (a[0] + b[0]) / 2;
    const zc = (a[1] + b[1]) / 2;
    const ribbon =
      (Math.abs(zc) > 13 && Math.abs(xc) < 3.25) ||
      (Math.abs(zc) < 3.7 && Math.abs(xc) > 7.8 && length < 8);
    const smooth = (low, high, offset, color, slot) => {
      const dx = (-(b[1] - a[1]) * offset) / length;
      const dz = ((b[0] - a[0]) * offset) / length;
      const c = [a[0] + dx, a[1] + dz],
        d = [b[0] + dx, b[1] + dz];
      panel(out, slot, [vertex(c, low), vertex(d, low), vertex(d, high), vertex(c, high)], color);
    };
    for (let level = 0; level < floors; level++) {
      const y = span.base + rise * level;
      const ratio = ribbon ? 0.15 : 0.6;
      const sill = y + rise * ratio;
      smooth(y, sill, 0, ribbon ? darkRibbon : tint(ivory, 0.95 + (i % 3) * 0.024), 'frame');
      const windowTone = detail ? glaze : tint(glaze, 1.22);
      smooth(
        sill,
        y + rise,
        0,
        ribbon ? tallWindow : tint(windowTone, 0.94 + ((i + level) % 5) * 0.021),
        'glass',
      );
      if (detail >= 2 && !ribbon && length > 1.9) {
        const dx = b[0] - a[0],
          dz = b[1] - a[1];
        const side = Math.min(0.065, 0.07 / length);
        const low = [
          a[0] + dx * (0.46 - side) - (0.05 * dz) / length,
          a[1] + dz * (0.46 - side) + (0.05 * dx) / length,
        ];
        const high = [
          a[0] + dx * (0.46 + side) - (0.05 * dz) / length,
          a[1] + dz * (0.46 + side) + (0.05 * dx) / length,
        ];
        panel(
          out,
          'frame',
          [
            vertex(low, sill),
            vertex(high, sill),
            vertex(high, y + rise - 0.02),
            vertex(low, y + rise - 0.02),
          ],
          cream,
        );
      }
    }
  }
  floorCap(out, ring, span.top, roofStone);
}

function crown(out, detail) {
  const segments = [12, 24, 40, 64][detail];
  const samples = Array.from({ length: segments }, (_, i) => {
    const a = (-2 * Math.PI * i) / segments;
    const x = Math.cos(a);
    const z = Math.sin(a);
    return { x: 2.3 + x * 10.4, z: 0.7 + z * 13.7, y: 232.7 + (2.5 * (z + 1)) / 2 };
  });
  const collarBase = plans.at(-1).top;
  const trimBase = 220.1;
  for (let i = 0; i < samples.length; i++) {
    const a = samples[i],
      b = samples[(i + 1) % samples.length];
    const ia = [2.3 + (a.x - 2.3) * 0.91, a.y - 0.16, 0.7 + (a.z - 0.7) * 0.91];
    const ib = [2.3 + (b.x - 2.3) * 0.91, b.y - 0.16, 0.7 + (b.z - 0.7) * 0.91];
    panel(out, 'glass', [
      [a.x, collarBase, a.z], [b.x, collarBase, b.z], [b.x, trimBase, b.z], [a.x, trimBase, a.z],
    ], tint(glaze, 0.76));
    panel(
      out,
      'frame',
      [
        [a.x, trimBase, a.z],
        [b.x, trimBase, b.z],
        [b.x, b.y, b.z],
        [a.x, a.y, a.z],
      ],
      ivory,
    );
    panel(out, 'frame', [[a.x, a.y, a.z], [b.x, b.y, b.z], ib, ia], cream);
    panel(out, 'frame', [ia, ib, [ib[0], trimBase + 0.3, ib[2]], [ia[0], trimBase + 0.3, ia[2]]], cream);
  }
  floorCap(
    out,
    samples.map((a) => [a.x, a.z]),
    trimBase + 0.3,
    roofStone,
  );
  if (detail > 0) {
    box(out, 'roof', [-2.8, trimBase + 0.25, -5.6], [5.4, trimBase + 2.4, 5.0], roofStone);
    box(out, 'frame', [-1.25, trimBase + 2.4, -4.2], [3.9, trimBase + 2.82, 3.4], cream);
  }
}

const canopyRoot = 14.15;
const canopySpan = 14.5;
const canopyShape = [
  [0, -5.55], [3.4, -6.57], [8.2, -6.83], [12.1, -6.01], [14.5, -4.39],
  [14.5, 4.39], [12.1, 6.01], [8.2, 6.83], [3.4, 6.57], [0, 5.55],
];
const canopyOpenings = [
  [[0.54, -4.89], [2.0, -5.79], [4.65, -5.97], [4.31, 5.82], [1.73, 5.36], [0.54, 4.87]],
  [[5.32, -6.01], [7.79, -6.09], [9.35, -5.73], [9.62, 5.59], [7.87, 6.28], [5.35, 6.07]],
  [[9.99, -5.71], [11.88, -5.42], [13.83, -4.04], [13.94, 3.96], [12.03, 5.23], [10.22, 5.55]],
];

function canopyPoint([x, z], offset = 0) {
  const along = x / canopySpan;
  return [canopyRoot + x, 6.37 + 0.27 * along + 0.55 * (1 - (z * z) / 49) + offset, z];
}

function canopySurface(out, outline, holes, depth, slot, color, up) {
  const points = [outline, ...holes].flat();
  const starts = [];
  let length = outline.length;
  for (const hole of holes) {
    starts.push(length);
    length += hole.length;
  }
  const indices = earcut(points.flat(), starts);
  for (let index = 0; index < indices.length; index += 3) {
    const vertices = indices.slice(index, index + 3).map((vertex) => canopyPoint(points[vertex], depth));
    if ((normalFor(...vertices)[1] > 0) !== up) vertices.reverse();
    triangle(out, slot, vertices, color);
  }
}

function canopy(out, detail) {
  const edge = detail > 0 ? canopyShape : canopyShape.filter((_, index) => index !== 2 && index !== 7);
  const openings = detail > 0 ? canopyOpenings : [];
  const thickness = 0.36;
  canopySurface(out, edge, openings, 0, 'stone', ivory, true);
  canopySurface(out, edge, openings, -thickness, 'stone', cream, false);
  for (const ring of [edge, ...openings]) {
    for (let index = 0; index < ring.length; index++) {
      const a = ring[index];
      const b = ring[(index + 1) % ring.length];
      const side = [canopyPoint(a), canopyPoint(b), canopyPoint(b, -thickness), canopyPoint(a, -thickness)];
      if (ring !== edge) side.reverse();
      panel(out, 'stone', side, ivory);
    }
  }
  for (const ring of openings) canopySurface(out, ring, [], -thickness * 0.48, 'infill', translucentFabric, true);
  if (detail > 1) {
    for (const z of [-4.9, 4.9]) {
      const root = canopyPoint([0.36, z], -thickness);
      beam(out, 'stone', [13.73, 5.97, z], root, 0.36, 0.42, cream);
    }
  }
}

function lobby(out, detail) {
  const ring = directions(simplify(site.rings[0], [1.5, 0.62, 0.22, 0.095][detail]));
  walls(out, ring, -1.8, 0.29, dark, 'stone');
  walls(out, ring, 0.29, 10.58, lobbyGlass);
  walls(out, ring, 10.58, 11.16, ivory, 'frame');
  floorCap(out, ring, 11.16, roofStone);
  box(out, 'stone', [13.38, -0.46, -3.1], [16.24, 0.12, 3.19], lightStone);
  box(out, 'glass', [13.83, 0.12, -3.02], [14.05, 5.94, 3.05], softGlass);
  box(out, 'frame', [13.78, 5.82, -3.05], [14.23, 6.11, 3.07], dark);
  if (detail > 0) {
    for (const z of [-5.9, -4.0, -2.86, -0.94, 0.99, 2.87, 4.1, 5.55]) {
      const x = Math.abs(z) > 3.01 ? 15.01 : 14.03;
      const width = Math.abs(z) > 3.01 ? 0.32 : 0.085;
      box(out, 'frame', [x - width, 0.14, z - width], [x + width, 10.61, z + width], cream);
    }
  }
  canopy(out, detail);
}

function tower(out, detail) {
  lobby(out, detail);
  for (const span of plans) residentialFloors(out, span, detail);
  crown(out, detail);
}

export const buildMaster = (out) => tower(out, 3);
export const buildStreet = (out) => tower(out, 2);
export const buildDistrict = (out) => tower(out, 1);
export const buildSkyline = (out) => tower(out, 0);
