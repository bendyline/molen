/** Five-floor stone art museum and the concourse bays immediately in front of it. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import {
  box,
  quad,
  tube,
  tubePath,
} from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  stone: { graph: 'concrete_plain', slot: 'wall', roughness: 0.87 },
  foundation: { graph: 'concrete_plain', slot: 'foundation', roughness: 0.89 },
  frame: { graph: 'metal_painted', slot: 'trim', roughness: 0.55, metallic: 0.25 },
  roof: { graph: 'membrane', slot: 'roof', roughness: 0.84 },
  glazing: { localRef: 'palette:#ffffff', slot: 'window', roughness: 0.38, metallic: 0.16 },
  canopy: {
    localRef: 'palette:#ffffff',
    slot: 'roof',
    roughness: 0.42,
    metallic: 0.19,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.79],
  },
  patio: { localRef: 'palette:#ffffff', slot: 'roof', roughness: 0.91 },
};
const stone = rgb('e4e5e0');
const stoneShade = rgb('dbded9');
const foundation = rgb('b5b3a7');
const sill = rgb('c4c4b8');
const frame = rgb('586065');
const glass = [rgb('435765'), rgb('586d78'), rgb('536775'), rgb('627683')];
const clearRoof = rgb('91a2a6');
const roof = rgb('a1a6a2');
const planter = rgb('778169');
const bronze = rgb('71695a');
const half = 54.78;
const depth = 28.5;
const deck = 5.62;
const floors = [0.11, deck, 12.35, 19.05, 25.68, 31.12];
const portalWest = [30.8, 29.2, 25, 19.2, 0];
const portalEast = [13.4, 29.4, 25.5, 20.1, 0];
const recess = [0.32, 2.18, 4.33, 6.49, 0];

function panel(out, slot, points, tint) {
  quad(out, slot, points, normalFor(points[0], points[1], points[2]), tint);
}

function glassFace(out, detail, floor, side, lo, hi, x0, x1, setback, columns) {
  const z = side * (depth - setback);
  const count = [2, Math.ceil(columns / 2), Math.ceil(columns * 0.77), columns][detail];
  for (let i = 0; i < count; i++) {
    const x = x0 + ((x1 - x0) * i) / count;
    const next = x0 + ((x1 - x0) * (i + 1)) / count;
    const points = [
      [x, lo, z],
      [next, lo, z],
      [next, hi, z],
      [x, hi, z],
    ];
    panel(out, 'glazing', side > 0 ? points : points.reverse(), glass[(floor + i) % glass.length]);
    if (detail && i)
      beam(out, 'frame', [x, lo, z + side * 0.11], [x, hi, z + side * 0.11], 0.13, 0.17, frame);
  }
  if (detail > 1)
    beam(
      out,
      'frame',
      [x0, lo + 0.29, z + side * 0.12],
      [x1, lo + 0.29, z + side * 0.12],
      0.12,
      0.11,
      bronze,
    );
}

function slots(out, detail, floor, low, high, at, sideways) {
  if (!detail || high - low < 2) return;
  const targets = Math.ceil((high - low) / [6.5, 5.1, 5.05, 3.0, 2.38][floor]);
  const tint = glass[floor % glass.length];
  for (let i = 0; i < targets; i++) {
    const p = low + ((high - low) * (i + 0.47 + (floor % 2) * 0.21)) / targets;
    const a = p - 0.35 - (i % 5) * 0.025,
      b = p + 0.35;
    const lo = floors[floor] + 0.57,
      hi = floors[floor + 1] - (floor === 4 ? 0.32 : 0.38);
    const q = at < 0 ? at - 0.035 : at + 0.035;
    const points = sideways
      ? [
          [q, lo, a],
          [q, hi, a],
          [q, hi, b],
          [q, lo, b],
        ]
      : [
          [a, lo, q],
          [b, lo, q],
          [b, hi, q],
          [a, hi, q],
        ];
    panel(out, 'glazing', at > 0 ? points : points.reverse(), tint);
  }
}

function elevations(out, detail) {
  for (const side of [-1, 1]) {
    const widths = side > 0 ? portalWest : portalEast;
    for (let j = 0; j < widths.length; j++) {
      const width = widths[j],
        lo = floors[j],
        hi = floors[j + 1];
      const z0 = Math.min(0, side * depth),
        z1 = Math.max(0, side * depth);
      const setback = recess[j],
        face = side * (depth - setback);
      if (width === 0) {
        const edge = side > 0 ? 12.8 : -12.4;
        box(
          out,
          'stone',
          [-half, lo, Math.min(edge, side * depth)],
          [half, hi, Math.max(edge, side * depth)],
          stone,
        );
        for (const [a, b] of [
          [-half, -44],
          [-19, 16],
          [42, half],
        ])
          box(out, 'stone', [a, lo, Math.min(0, edge)], [b, hi, Math.max(0, edge)], stone);
        slots(out, detail, j, -half + 1.2, half - 1.2, side * depth, false);
        continue;
      }
      // The podium covers the east side of the street level: a plain wall behind it.
      if (j === 0 && side < 0) {
        box(out, 'stone', [-half, lo, -depth], [half, hi, 0], stoneShade);
        continue;
      }
      for (const [a, b] of [
        [-half, -width],
        [width, half],
      ]) {
        box(out, 'stone', [a, lo, z0], [b, hi, z1], j % 2 ? stone : stoneShade);
        if (j === 0 && detail)
          glassFace(out, detail, j, side, lo + 0.1, hi - 0.15, a + 0.9, b - 0.9, -0.035, 6);
        else slots(out, detail, j, a + 0.8, b - 0.8, side * depth, false);
      }
      const floorY = j === 0 ? 0.18 : lo + 0.1;
      glassFace(out, detail, j, side, floorY, hi - 0.31, -width, width, setback, j > 0 ? 16 : 12);
      box(
        out,
        'stone',
        [-width - 0.02, hi - 0.36, Math.min(face, side * depth)],
        [width + 0.02, hi - 0.034, Math.max(face, side * depth)],
        stone,
      );
      if (detail > 1 && j === (side > 0 ? 0 : 1)) {
        for (const x of [-4.4, -2.2, 0, 2.2, 4.4])
          beam(
            out,
            'frame',
            [x, floorY, face + side * 0.18],
            [x, floorY + 3.95, face + side * 0.18],
            0.085,
            0.092,
            bronze,
          );
        beam(
          out,
          'frame',
          [-4.4, floorY + 3.95, face + side * 0.18],
          [4.4, floorY + 3.95, face + side * 0.18],
          0.1,
          0.13,
          bronze,
        );
      }
    }
  }
  // Blind side-wall areas still express the documented floor-by-floor slit rhythm.
  for (const side of [-1, 1])
    for (let floor = 1; floor < floors.length - 1; floor++)
      slots(out, detail, floor, -depth + 1.0, depth - 1.0, side * half, true);
}

function roofCourts(out, detail) {
  box(out, 'roof', [-half - 0.12, 31.1, -depth - 0.06], [half + 0.12, 31.53, -12.4], roof);
  box(out, 'roof', [-half - 0.12, 31.1, 12.8], [half + 0.12, 31.53, depth + 0.06], roof);
  for (const [a, b] of [
    [-half, -44],
    [-19, 16],
    [42, half],
  ])
    box(out, 'roof', [a, 31.1, -12.43], [b, 31.53, 12.84], roof);
  for (const [a, b] of [
    [-44, -19],
    [16, 42],
  ]) {
    box(out, 'foundation', [a, 28.65, -12.35], [b, 28.92, 12.73], sill);
    if (detail) box(out, 'patio', [a + 0.9, 28.92, -10.75], [b - 0.9, 29.03, 11.17], planter);
  }
}

function concourse(out, detail) {
  // The street level under the upper walk holds shops, so the podium is solid and ends at the museum wall.
  box(out, 'foundation', [-half, -3.1, -72.3], [half, deck, -depth], sill);
  // The near pair frames the east doorway. The end bays finish within the museum's frontage.
  const groups = [-49.95, -16.65, 16.65, 49.95];
  const corners = [
    [-1, -1],
    [0, -1],
    [1, -1],
    [1, 0],
    [1, 1],
    [0, 1],
    [-1, 1],
    [-1, 0],
  ];
  const split = detail > 1 ? [0.18, 0.36, 0.58, 0.79, 1] : [0.24, 0.6, 1];
  for (const x of groups) {
    const center = [x, 0, -50.75];
    const point = ([u, v], t) => {
      const span = Math.min(16.65, u < 0 ? x + 54.55 : 54.55 - x);
      return [
        x + u * (1.28 + (span - 1.28) * t),
        20.4 + 9.55 * Math.sqrt(t),
        center[2] + v * (1.28 + 20.32 * t),
      ];
    };
    tube(out, 'frame', [x, -2.18, center[2]], [x, 23.0, center[2]], 0.6, bronze, detail ? 8 : 4);
    if (!detail) {
      const a = point(corners[0], 1),
        b = point(corners[2], 1),
        c = point(corners[4], 1),
        d = point(corners[6], 1);
      panel(out, 'roof', [a, d, c, b], clearRoof);
      continue;
    }
    for (let i = 0; i < corners.length; i++) {
      const a = corners[i],
        b = corners[(i + 1) % corners.length];
      for (const [low, high] of [
        [0.21, 0.53],
        [0.53, 0.76],
        [0.76, 1],
      ]) {
        panel(
          out,
          'canopy',
          [point(a, low), point(b, low), point(b, high), point(a, high)],
          clearRoof,
        );
        panel(
          out,
          'canopy',
          [point(a, high), point(b, high), point(b, low), point(a, low)],
          clearRoof,
        );
      }
      tubePath(
        out,
        'frame',
        // Every rib starts on the column, a little below its top.
        [[x + a[0] * 0.45, 22.4, center[2] + a[1] * 0.45], ...split.map((t) => point(a, t))],
        0.14,
        bronze,
        4,
      );
      beam(out, 'frame', point(a, 1), point(b, 1), 0.19, 0.21, frame);
      if (detail >= 2) beam(out, 'frame', point(a, 0.76), point(b, 0.76), 0.14, 0.15, frame);
    }
  }
}

function museum(out, detail) {
  box(out, 'foundation', [-half, -3.1, -depth], [half, 0.12, depth], foundation);
  elevations(out, detail);
  roofCourts(out, detail);
  concourse(out, detail);
  box(out, 'foundation', [-15, -1.65, depth - 3], [15, 0.17, depth + 4.6], sill);
}

export const buildSkyline = (out) => museum(out, 0);
export const buildDistrict = (out) => museum(out, 1);
export const buildStreet = (out) => museum(out, 2);
export const buildMaster = (out) => museum(out, 3);
