import {
  beam,
  loft,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  foundation: { slot: 'foundation', graph: 'stone_limestone_weathered', roughness: 0.91 },
  brick: { slot: 'wall', graph: 'brick', roughness: 0.89 },
  stone: { slot: 'trim', graph: 'stone_limestone', roughness: 0.84 },
  tile: { slot: 'roof', graph: 'tile_flat', roughness: 0.84 },
  copper: { slot: 'roof', graph: 'metal_copper', roughness: 0.69 },
  glass: {
    slot: 'window',
    localRef: 'palette:#586971',
    name: 'Recessed dark glass',
    roughness: 0.47,
  },
  clock: {
    slot: 'trim',
    localRef: 'palette:#ffffff',
    name: 'Clock dial and accents',
    roughness: 0.66,
  },
};

const brick = rgb('c7a477');
const stone = rgb('bdb6a8');
const roof = rgb('9c5442');
const copper = rgb('698784');
const glass = rgb('566e6c');
const dial = rgb('73918a');
const dialMarks = rgb('e0d9c4');
const clockTrim = rgb('454740');
const radius = 1.18;
const clockX = -33.6;
const clockZ = 15.05;

function block(out, slot, cx, bottom, cz, width, height, depth, tint) {
  box(
    out,
    slot,
    [cx - width / 2, bottom, cz - depth / 2],
    [cx + width / 2, bottom + height, cz + depth / 2],
    tint,
  );
}

function triangle(out, slot, points, outward, color) {
  const normal = normalFor(...points);
  if (normal.reduce((sum, value, index) => sum + value * outward[index], 0) < 0) points.reverse();
  out.addTriangle(
    slot,
    'palette:#ffffff',
    points,
    outward,
    [
      [0, 0],
      [1, 0],
      [0.5, 1],
    ],
    color,
  );
}

function arches(out, x, z, width, base, spring, archRise, outward, segments, mullions) {
  const rel = (u, y, lift) =>
    z === null ? [x + outward * lift, y, u] : [x + u, y, z + outward * lift];
  const normal = z === null ? [outward, 0, 0] : [0, 0, outward];
  const hw = width / 2;
  const point = (a, rim, lift) =>
    rel(Math.cos(a) * (hw + rim), spring + Math.sin(a) * (archRise + rim), lift);
  const panel = [
    rel(-hw, base, 0.06),
    rel(hw, base, 0.06),
    rel(hw, spring, 0.06),
    rel(-hw, spring, 0.06),
  ];
  quad(out, 'glass', panel, normal, glass);
  for (let index = 0; index < segments; index++) {
    const a = (index * Math.PI) / segments;
    const b = ((index + 1) * Math.PI) / segments;
    triangle(
      out,
      'glass',
      [rel(0, spring, 0.06), point(a, 0, 0.06), point(b, 0, 0.06)],
      normal,
      glass,
    );
    quad(
      out,
      'stone',
      [point(a, 0, 0.12), point(b, 0, 0.12), point(b, 0.34, 0.12), point(a, 0.34, 0.12)],
      normal,
      stone,
    );
  }
  for (const side of [-1, 1]) {
    const at = side * hw;
    const edge = at + side * 0.34;
    quad(
      out,
      'stone',
      [
        rel(at, base - 0.2, 0.12),
        rel(edge, base - 0.2, 0.12),
        rel(edge, spring, 0.12),
        rel(at, spring, 0.12),
      ],
      normal,
      stone,
    );
  }
  quad(
    out,
    'stone',
    [
      rel(-hw - 0.35, base - 0.25, 0.15),
      rel(hw + 0.35, base - 0.25, 0.15),
      rel(hw + 0.35, base, 0.15),
      rel(-hw - 0.35, base, 0.15),
    ],
    normal,
    stone,
  );
  if (mullions) {
    const spans = width > 8 ? [-hw / 2, 0, hw / 2] : [0];
    for (const at of spans)
      quad(
        out,
        'stone',
        [
          rel(at - 0.045, base, 0.1),
          rel(at + 0.045, base, 0.1),
          rel(at + 0.045, spring + archRise * 0.79, 0.1),
          rel(at - 0.045, spring + archRise * 0.79, 0.1),
        ],
        normal,
        stone,
      );
    const h = base + (spring - base) * 0.56;
    quad(
      out,
      'stone',
      [rel(-hw, h, 0.1), rel(hw, h, 0.1), rel(hw, h + 0.08, 0.1), rel(-hw, h + 0.08, 0.1)],
      normal,
      stone,
    );
  }
}

function hall(out, detail) {
  const minX = -36.87,
    maxX = 37.61,
    depth = 18.56;
  const eaves = 11.1,
    ridge = 17.2;
  block(out, 'foundation', 0.37, -0.95, 0, 74.48, 1.91, depth * 2, stone);
  block(out, 'brick', 0.37, 0.95, 0, 74.48, eaves - 0.94, depth * 2, brick);
  for (const side of [-1, 1]) {
    block(out, 'stone', 0.37, 10.6, side * depth, 74.9, 0.5, 0.48, stone);
    const top = [
      [minX - 0.2, ridge, 0],
      [maxX + 0.2, ridge, 0],
      [maxX + 0.2, eaves, side * 18.82],
      [minX - 0.2, eaves, side * 18.82],
    ];
    const outward = [0, 0.95, side * 0.31];
    quad(out, 'tile', top, outward, roof);
    const x = side > 0 ? maxX : minX;
    triangle(
      out,
      'brick',
      [
        [x, eaves, -depth],
        [x, eaves, depth],
        [x, ridge, 0],
      ],
      [side, 0, 0],
      brick,
    );
    arches(out, x, null, 17.2, 4.25, 8.4, 6.4, side, detail ? 14 : 7, detail > 0);
    if (side < 0) {
      const n = [-1, 0, 0];
      const segments = detail ? 14 : 7;
      const panel = (u,y,lift) => [x-lift,y,u];
      const curve = (a,r,lift) => panel(Math.cos(a)*(10.42+r),8.4+Math.sin(a)*(7+r),lift);
      for (let i=0; i<segments; i++) {
        const a=i*Math.PI/segments, b=(i+1)*Math.PI/segments;
        quad(out,'stone',[curve(a,0,0.32),curve(b,0,0.32),curve(b,0.49,0.32),curve(a,0.49,0.32)],n,stone);
        if (detail) quad(out,'stone',[curve(a,0.72,0.42),curve(b,0.72,0.42),curve(b,1.05,0.42),curve(a,1.05,0.42)],n,stone);
      }
      block(out,'stone',x-0.1,3.77,0,0.38,0.46,21.4,stone);
      for (const edge of [-1,1]) {
        block(out,'stone',x-0.08,0.95,edge*10.68,0.44,9.65,1.03,stone);
        block(out,'stone',x-0.08,10.62,edge*14.61,0.47,0.58,7.2,stone);
      }
      for (const door of detail ? [-4.75,0,4.75] : [0]) {
        block(out,'glass',x-0.09,0.95,door,0.2,2.46,2.28,glass);
        block(out,'stone',x-0.14,3.35,door,0.23,0.19,2.52,stone);
      }
      if (detail)
        for (const u of [-7.2,-5.76,-4.32,-2.88,-1.44,1.44,2.88,4.32,5.76,7.2]) {
          const rise=6.4*Math.sqrt(1-u*u/(8.6*8.6));
          block(out,'glass',x-0.11,4.25,u,0.07,4.15+rise-0.18,0.074,rgb('81938e'));
        }
    }
    const bays =
      detail > 0 ? [-25.8, -16.7, -7.6, 1.5, 10.6, 19.7, 28.8] : [-24, -10.5, 3, 16.5, 30];
    for (const bay of bays) {
      if (side < 0) {
        arches(out, bay, -depth, 5.8, 2.0, 6.3, 2.7, side, detail > 1 ? 12 : 6, detail > 0);
        continue;
      }
      block(out,'stone',bay,3.08,depth+0.035,5.86,4.91,0.10,stone);
      block(out,'glass',bay,3.36,depth+0.095,5.22,4.33,0.075,glass);
      block(out,'stone',bay,2.98,depth+0.15,6.1,0.29,0.36,stone);
      if (detail)
        for (const offset of [-1.74,-0.87,0,0.87,1.74])
          block(out,'glass',bay+offset,3.36,depth+0.15,0.08,4.33,0.072,rgb('81938e'));
    }
    if (detail) {
      for (const bay of [-30.4, -21.2, -12.1, -3.0, 6.1, 15.2, 24.3, 33.4])
        block(out, 'brick', bay, 0.94, side * (depth + 0.06), 0.96, 9.64, 0.16, brick);
    }
  }
}

function clock(out, x, z, side, alongX, segments, detail) {
  const center = 30.97;
  const p = (u, v, offset) =>
    alongX ? [x + side * offset, center + v, z + u] : [x + u, center + v, z + side * offset];
  const n = alongX ? [side, 0, 0] : [0, 0, side];
  for (let i = 0; i < segments; i++) {
    const a = (i * 2 * Math.PI) / segments,
      b = ((i + 1) * 2 * Math.PI) / segments;
    const at = (a, k, d) => p(Math.cos(a) * k, Math.sin(a) * k, d);
    triangle(out, 'clock', [p(0, 0, 0.08), at(a, radius, 0.08), at(b, radius, 0.08)], n, dial);
    quad(
      out,
      'clock',
      [
        at(a, radius, 0.095),
        at(b, radius, 0.095),
        at(b, radius + 0.13, 0.095),
        at(a, radius + 0.13, 0.095),
      ],
      n,
      clockTrim,
    );
  }
  beam(out, 'clock', p(0, 0, 0.13), p(0.66, 0.46, 0.13), 0.12, 0.08, dialMarks);
  beam(out, 'clock', p(0, 0, 0.14), p(-0.39, 0.5, 0.14), 0.11, 0.08, dialMarks);
  if (detail)
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6;
      beam(
        out,
        'clock',
        p(Math.cos(a) * 0.85, Math.sin(a) * 0.85, 0.13),
        p(Math.cos(a) * 1.03, Math.sin(a) * 1.03, 0.13),
        0.10,
        0.035,
        dialMarks,
      );
    }
}

function tower(out, detail) {
  block(out, 'foundation', clockX, -0.95, clockZ, 10.61, 1.91, 7.22, stone);
  block(out, 'brick', clockX, 0.9, clockZ, 10.61, 9.12, 7.22, brick);
  block(out, 'brick', clockX, 9.8, clockZ, 7.65, 17.95, 6.12, brick);
  block(out, 'brick', clockX, 27.56, clockZ, 6.9, 7.02, 5.82, brick);
  for (const [y, w, d] of [
    [9.7, 10.64, 7.25],
    [27.3, 8.12, 6.52],
    [33.78, 7.31, 6.2],
    [34.31, 7.71, 6.4],
  ])
    block(out, 'stone', clockX, y, clockZ, w, 0.36, d, stone);
  block(out,'stone',clockX,26.97,clockZ,7.89,0.34,6.35,stone);
  for (const side of [-1, 1]) {
    clock(out, clockX, clockZ + side * 2.93, side, false, detail ? 18 : 11, detail > 1);
    clock(out, clockX + side * 3.48, clockZ, side, true, detail ? 18 : 11, detail > 1);
  }
  if (detail) {
    for (const sign of [-1,1]) {
      for (const u of [-1,1])
        for (const y of [28.06,29.03,30,31.0,32,33]) {
          block(out,'stone',clockX+u*3.12,y,clockZ+sign*2.98,0.64,0.29,0.2,stone);
          block(out,'stone',clockX+sign*3.51,y,clockZ+u*2.62,0.19,0.29,0.54,stone);
        }
      for (const y of [15.3,19.3,23.3]) {
        block(out,'glass',clockX+sign*3.85,y,clockZ,0.09,0.75,0.34,glass);
        block(out,'glass',clockX,y,clockZ+sign*3.085,0.34,0.75,0.09,glass);
      }
    }
  }
  const count = detail ? 16 : 8;
  const ring = (y, x, z) =>
    Array.from({ length: count }, (_, i) => {
      const a = Math.PI / 8 - (i * 2 * Math.PI) / count;
      return [clockX + Math.cos(a) * x, y, clockZ + Math.sin(a) * z];
    });
  loft(
    out,
    'copper',
    [
      ring(34.65, 3.75, 3.1),
      ring(35.05, 3.75, 3.1),
      ring(35.72, 3.34, 2.77),
      ring(36.62, 3.05, 2.52),
      ring(37.4, 2.49, 2.1),
      ring(37.94, 1.4, 1.26),
      ring(38.1, 0.47, 0.44),
    ],
    copper,
  );
  block(out, 'copper', clockX, 37.98, clockZ, 0.54, 0.86, 0.54, copper);
  beam(out, 'copper', [clockX, 38.78, clockZ], [clockX, 41.76, clockZ], 0.115, 0.115, copper);
}

function build(out, detail) {
  hall(out, detail);
  tower(out, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
