import {
  beam,
  chamferedRectangle,
  loft,
  radialRing,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  B,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';

export const surfaces = {
  brick: { slot: 'wall', graph: 'brick', roughness: 0.88 },
  stone: { slot: 'wall', graph: 'stone_limestone_raw', roughness: 0.84 },
  roof: { slot: 'roof', graph: 'tile_ceramic', roughness: 0.87 },
  timber: { slot: 'trim', graph: 'wood_plain', roughness: 0.8 },
  glass: { slot: 'trim', graph: 'metal_painted', roughness: 0.46 },
};
const brick = rgb('986049');
const bright = rgb('c7b99e');
const dark = rgb('4f4238');
const shadow = rgb('4e6669');
const tile = rgb('995741');
const tileShade = rgb('784c3d');

function hip(out, x, z, y, w, d, height, ridge, color = tile) {
  const from = chamferedRectangle(x, y, z, w, d, 0.59);
  const skirt = chamferedRectangle(x, y + height * 0.17, z, w * 0.9, d * 0.85, 0.55);
  const cap = chamferedRectangle(x, y + height, z, ridge, 0.43, 0.09);
  loft(out, 'roof', [from, skirt, cap], color);
}

function arched(out, x, y, z, width, height, side, detail) {
  const r = width / 2;
  const span = detail ? 8 : 4;
  const shape = (radius, bottom, offset) => {
    const shoulder = y + height - r;
    return [
      [x - radius, bottom, z + side * offset],
      [x + radius, bottom, z + side * offset],
      ...Array.from({ length: span + 1 }, (_, i) => {
        const angle = (Math.PI * i) / span;
        return [
          x + radius * Math.cos(angle),
          shoulder + radius * Math.sin(angle),
          z + side * offset,
        ];
      }),
    ];
  };
  for (const [slot, radius, bottom, offset, color] of [
    ['stone', r + 0.12, y - 0.15, 0, bright],
    ['glass', r, y, 0.021, shadow],
  ]) {
    const outline = shape(radius, bottom, offset);
    if (side < 0) outline.reverse();
    out.addConvexPolygon(
      slot,
      'palette:#ffffff',
      outline,
      [0, 0, side],
      (p) => [p[0], p[1]],
      color,
    );
  }
  if (detail) {
    B(out, 'timber', x, y, z + side * 0.06, 0.105, height - 0.14, 0.13, dark);
    B(out, 'stone', x, y - 0.2, z, width + 0.42, 0.2, 0.39, bright);
  }
}

function stairs(out, z, width, rise, depth, detail) {
  const steps = detail === 2 ? 9 : detail === 1 ? 6 : 3;
  for (let i = 0; i < steps; i++) {
    const p = i / steps;
    B(
      out,
      'stone',
      0,
      -0.14,
      z + depth * p,
      width + p * 0.3,
      rise * (1 - p) + 0.14,
      depth / steps + 0.36,
      bright,
    );
  }
}

const red = rgb('a04e3c');
const cream = rgb('ded1b6');
const white = rgb('cfc2a9');

function apse(y, radius, end, front, segments) {
  return [
    [-radius, y, front],
    [radius, y, front],
    ...Array.from({ length: segments + 1 }, (_, i) => {
      const t = (Math.PI * i) / segments;
      return [radius * Math.cos(t), y, end - radius * Math.sin(t)];
    }),
  ];
}

function emit(out, detail) {
  const segments = detail === 2 ? 22 : detail === 1 ? 15 : 9;
  const base = [-0.25, 0.54].map((y) => apse(y, 12.47, -13.08, 20.61, segments));
  loft(out, 'stone', base, bright);
  const walls = [0.48, 6.72].map((y) => apse(y, 11.43, -13.3, 19.6, segments));
  loft(out, 'brick', walls, red);
  for (const y of [0.7, 5.07, 6.3]) {
    const course = [y, y + 0.19].map((yy) => apse(yy, 11.53, -13.32, 19.71, segments));
    loft(out, 'stone', course, cream);
  }
  const vaulted = [
    [6.57, 12.11, -13.42, 20.32],
    [7.29, 11.45, -13.43, 19.88],
    [9.72, 8.35, -13.41, 19.06],
    [11.81, 3.36, -13.3, 18.43],
    [12.13, 0.65, -13.2, 17.82],
  ].map(([y, r, end, front]) => apse(y, r, end, front, segments));
  loft(out, 'roof', vaulted, tileShade);

  B(out, 'brick', -13.04, -0.13, 2.22, 11.33, 5.61, 16.45, red);
  B(out, 'stone', -13.09, -0.21, 2.32, 11.94, 0.64, 17.13, bright);
  hip(out, -13.8, 2.13, 5.39, 12.6, 18.13, 3.82, 5.72);
  B(out, 'stone', 0, -0.14, 21.8, 14.89, 0.92, 8.2, bright);
  stairs(out, 25.2, 10.76, 0.77, 3.16, detail);
  B(out, 'stone', 0, 4.91, 22.87, 15.28, 0.54, 7.05, cream);
  B(out, 'stone', 0, 5.46, 22.88, 15.63, 0.28, 7.03, white);
  hip(out, 0, 22.89, 5.66, 16.02, 7.83, 2.94, 8.9, tile);

  for (const x of [-5.93, -2.49, 2.49, 5.93]) {
    const r = detail ? 10 : 6;
    const ring = [
      [0.76, 0.48],
      [1.21, 0.31],
      [4.73, 0.29],
      [4.98, 0.46],
    ].map(([y, width]) => radialRing(y, width, width, r, [x, 25.52]));
    loft(out, 'stone', ring, white);
  }
  arched(out, 0, 0.79, 19.73, 3.06, 4.55, 1, detail === 2);
  if (detail) {
    for (const x of [-6.55, 6.55]) arched(out, x, 1.22, 19.73, 1.24, 3.46, 1, detail === 2);
    for (const x of [-1, 1]) {
      const openings = detail === 2 ? 7 : 4;
      for (let i = 0; i < openings; i++) {
        const z = -11.78 + (29.28 * i) / (openings - 1);
        B(out, 'stone', x * 11.5, 1.36, z, 0.21, 3.62, 1.8, white);
        B(out, 'glass', x * 11.66, 1.52, z, 0.14, 3.27, 1.48, shadow);
        if (detail === 2) B(out, 'timber', x * 11.74, 1.56, z, 0.1, 3.13, 0.09, dark);
      }
    }
    const count = detail === 2 ? 10 : 6;
    for (let i = 1; i < count; i++) {
      const a = (Math.PI * i) / count;
      const x = 11.56 * Math.cos(a);
      const z = -13.31 - 11.56 * Math.sin(a);
      beam(out, 'stone', [x, 1.21, z], [x, 5.94, z], 0.28, 0.39, white);
      B(out, 'stone', x, 1.17, z, 0.43, 0.21, 0.43, bright);
      const angle = (Math.PI * (i - 0.5)) / count;
      const normal = [Math.cos(angle), 0, -Math.sin(angle)];
      const tangent = [Math.sin(angle), 0, Math.cos(angle)];
      const radius = 11.58;
      const center = [radius * normal[0], 0, -13.31 + radius * normal[2]];
      const pane = (width, bottom, faceOffset) => {
        const point = (u, y) => [
          center[0] + tangent[0] * u + normal[0] * faceOffset,
          y,
          center[2] + tangent[2] * u + normal[2] * faceOffset,
        ];
        const arch = [point(-width, bottom), point(width, bottom)];
        for (let n = 0; n <= 6; n++) {
          const t = (n * Math.PI) / 6;
          arch.push(point(width * Math.cos(t), 4.12 + width * Math.sin(t)));
        }
        return arch.reverse();
      };
      out.addConvexPolygon(
        'stone',
        'palette:#ffffff',
        pane(0.84, 1.36, 0.015),
        normal,
        (v) => [v[0] + v[2], v[1]],
        white,
      );
      out.addConvexPolygon(
        'glass',
        'palette:#ffffff',
        pane(0.69, 1.5, 0.052),
        normal,
        (v) => [v[0] + v[2], v[1]],
        shadow,
      );
    }
  }
}
export const buildSkyline = (out) => emit(out, 0);
export const buildDistrict = (out) => emit(out, 1);
export const buildMaster = (out) => emit(out, 2);
