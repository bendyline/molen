/** The reassembled iron pavilion and the glazed park entrance at Estação Gasômetro. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import site from './site-controls.json' with { type: 'json' };

export const surfaces = {
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.25 },
  roof: { slot: 'roof', graph: 'metal_corrugated', roughness: 0.73, metallic: 0.24 },
  plinth: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.88, metallic: 0 },
  footing: { slot: 'wall', graph: 'plaster_lime', roughness: 0.9, metallic: 0 },
  stage: { slot: 'trim', graph: 'wood_plain', roughness: 0.75, metallic: 0 },
  glass: {
    slot: 'window',
    localRef: 'palette:#dfedee',
    name: 'Clear pavilion glazing',
    roughness: 0.21,
    metallic: 0.02,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.37],
    doubleSided: true,
  },
  roofGlass: {
    slot: 'roof',
    localRef: 'palette:#b4d2cb',
    name: 'Tempered roof glazing',
    roughness: 0.25,
    metallic: 0.05,
    alphaMode: 'BLEND',
    baseColorFactor: [1, 1, 1, 0.52],
    doubleSided: true,
  },
  fascia: {
    slot: 'trim',
    localRef: 'palette:#f3e2b0',
    name: 'Entrance sign trim',
    roughness: 0.69,
    metallic: 0,
  },
};
const paint = {
  green: rgb('44735a'),
  darkGreen: rgb('345945'),
  nile: rgb('63917f'),
  iron: rgb('376550'),
  roof: rgb('7d8884'),
  seam: rgb('647571'),
  glass: rgb('97c4bc'),
  glassRoof: rgb('7eaca9'),
  concrete: rgb('aaa6a0'),
  stone: rgb('827f74'),
  timber: rgb('786755'),
  plaster: rgb('8f9c89'),
  trim: rgb('e5d8b2'),
};
const [frontLeft, rearLeft, rearRight, frontRight] = site.outline;
const blend = (a, b, t) => a + (b - a) * t;
const { center: entryX, z: entryZ } = site.entrance;
const quadRef = 'palette:#ffffff';

function face(out, slot, points, desired, color) {
  const n = normalFor(...points);
  const ring = n.reduce((v, a, i) => v + a * desired[i], 0) > 0 ? points : [...points].reverse();
  const normal = normalFor(...ring);
  if (ring.length === 3)
    out.addTriangle(
      slot,
      quadRef,
      ring,
      normal,
      [
        [0, 0],
        [1, 0],
        [0.5, 1],
      ],
      color,
    );
  else quad(out, slot, ring, normal, color);
}

function point(u, v, y) {
  const x = blend(blend(frontLeft[0], frontRight[0], u), blend(rearLeft[0], rearRight[0], u), v);
  return [x, y, blend(frontLeft[1], rearLeft[1], v)];
}

const panels = [
  { point: (t, y) => point(0, t, y), normal: [-1, 0, 0] },
  { point: (t, y) => point(t, 1, y), normal: [0, 0, -1] },
  { point: (t, y) => point(1, 1 - t, y), normal: [1, 0, 0] },
  { point: (t, y) => point(1 - t, 0, y), normal: [0, 0, 1] },
];
const level = (edge, t) => {
  const limits = site.baseBands[edge],
    p = t * 8;
  const i = Math.min(7, Math.floor(p));
  return blend(limits[i], limits[i + 1], p - i);
};

function plinth(out, detail) {
  for (const [edge, { point: at, normal }] of panels.entries()) {
    const spacing = detail < 0 ? 4 : 8;
    for (let i = 0; i < spacing; i++) {
      const a = i / spacing,
        b = (i + 1) / spacing;
      const lowA = level(edge, a),
        lowB = level(edge, b);
      face(
        out,
        'plinth',
        [at(a, site.footing), at(b, site.footing), at(b, lowB), at(a, lowA)],
        normal,
        paint.concrete,
      );
      if (detail > 0) beam(out, 'plinth', at(a, lowA), at(b, lowB), 0.16, 0.1, paint.stone);
    }
  }
  face(
    out,
    'plinth',
    site.outline.map(([x, z]) => [x, site.footing, z]),
    [0, -1, 0],
    paint.concrete,
  );
}

const roofY = (u) => blend(site.eave, site.ridge, 1 - Math.abs(2 * u - 1));

function shellRoof(out, detail) {
  const seams = [0, 0.105, 0.222, 0.374, 0.5, 0.605, 0.778, 0.882, 1];
  const columns = [0, 0.19, 0.35, 0.5, 0.65, 0.82, 1];
  for (let j = 0; j < seams.length - 1; j++) {
    const a = seams[j],
      b = seams[j + 1];
    for (let i = 0; i < columns.length - 1; i++) {
      const u = columns[i],
        v = columns[i + 1];
      const glazing = detail >= 0 && (j === 1 || j === 6) && (i === 1 || i === 2);
      face(
        out,
        glazing ? 'roofGlass' : 'roof',
        [
          point(u, a, roofY(u)),
          point(v, a, roofY(v)),
          point(v, b, roofY(v)),
          point(u, b, roofY(u)),
        ],
        [0, 1, 0],
        glazing ? paint.glassRoof : paint.roof,
      );
    }
  }
  for (const u of [0, 0.5, 1])
    beam(out, 'roof', point(u, 0, roofY(u)), point(u, 1, roofY(u)), 0.12, 0.16, paint.seam);
  if (detail > 0) {
    for (const v of seams.slice(1, -1)) {
      for (const [a, b] of [
        [0, 0.5],
        [0.5, 1],
      ])
        beam(
          out,
          'frame',
          point(a, v, roofY(a) - 0.081),
          point(b, v, roofY(b) - 0.081),
          0.062,
          0.09,
          paint.darkGreen,
        );
    }
  }
}

function skin(out, detail) {
  const count = detail < 0 ? 4 : 8;
  for (const [edge, { point: at, normal }] of panels.entries()) {
    for (let j = 0; j < count; j++) {
      const a = j / count,
        b = (j + 1) / count;
      const lowA = level(edge, a),
        lowB = level(edge, b);
      face(
        out,
        'glass',
        [at(a, lowA + 0.034), at(b, lowB + 0.034), at(b, site.eave), at(a, site.eave)],
        normal,
        paint.glass,
      );
      if (detail < 0 || j === 0) continue;
      const p = at(a, 0);
      beam(
        out,
        'frame',
        [p[0], lowA + 0.022, p[2]],
        [p[0], site.eave, p[2]],
        0.084,
        0.111,
        paint.green,
      );
    }
    beam(
      out,
      'frame',
      at(0, site.eave - 0.075),
      at(1, site.eave - 0.075),
      0.203,
      0.24,
      paint.darkGreen,
    );
    if (detail >= 0) beam(out, 'frame', at(0, 3.12), at(1, 3.12), 0.104, 0.099, paint.nile);
  }
  for (const v of [0, 1]) {
    const normal = [0, 0, v === 0 ? 1 : -1];
    face(
      out,
      'glass',
      [point(0, v, site.eave), point(1, v, site.eave), point(0.5, v, site.ridge)],
      normal,
      paint.glass,
    );
  }
}

function ironSupports(out, detail) {
  const sections =
    detail < 0 ? [0, 0.34, 0.67, 1] : [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875, 1];
  for (const v of sections) {
    const left = point(0.016, v, site.eave);
    const right = point(0.984, v, site.eave);
    const top = point(0.5, v, site.ridge - 0.12);
    for (const [u, edge, order] of [
      [0.016, 0, v],
      [0.984, 2, 1 - v],
    ]) {
      const y = level(edge, order);
      const base = point(u, v, y);
      const cap = point(u, v, site.eave);
      beam(out, 'frame', base, cap, 0.21, 0.23, paint.green);
      if (detail > 0) {
        beam(out, 'frame', base, point(u, v, y + 0.25), 0.28, 0.31, paint.darkGreen);
        beam(
          out,
          'frame',
          point(u, v, site.eave - 0.31),
          point(u, v, site.eave - 0.096),
          0.31,
          0.33,
          paint.nile,
        );
      }
    }
    beam(out, 'frame', left, top, 0.151, 0.166, paint.green);
    beam(out, 'frame', top, right, 0.151, 0.166, paint.green);
    beam(out, 'frame', left, right, 0.125, 0.135, paint.green);
    const joint = point(0.5, v, site.eave);
    beam(out, 'frame', joint, top, 0.104, 0.117, paint.nile);
    if (detail < 0) continue;
    for (const [lower, higher] of [
      [0.2, 0.34],
      [0.37, 0.5],
      [0.63, 0.5],
      [0.8, 0.66],
    ]) {
      const low = point(lower, v, site.eave);
      const high = point(higher, v, roofY(higher) - 0.14);
      beam(out, 'frame', low, high, 0.081, 0.092, paint.iron);
    }
    if (detail > 1) {
      for (const u of [0.2, 0.37, 0.63, 0.8]) {
        const [x, y, z] = point(u, v, site.eave);
        box(
          out,
          'frame',
          [x - 0.11, y - 0.08, z - 0.115],
          [x + 0.11, y + 0.08, z + 0.115],
          paint.nile,
        );
      }
    }
  }
}

function apron(out) {
  const half = 3.32,
    near = entryZ - 0.06,
    far = entryZ + site.toe;
  const floor = site.toeHeight + 0.1;
  const q = (side, z, h) => [entryX + side, h + site.toeSlope * side, z];
  const a = q(-half, near, floor),
    b = q(half, near, floor),
    c = q(half, far, site.toeHeight),
    d = q(-half, far, site.toeHeight);
  const lower = (p) => [p[0], p[1] - 0.36, p[2]];
  face(out, 'plinth', [a, b, c, d], [0, 1, 0], paint.concrete);
  for (const [i, [left, right]] of [
    [0, [a, b]],
    [1, [b, c]],
    [2, [c, d]],
    [3, [d, a]],
  ])
    face(
      out,
      'plinth',
      [left, right, lower(right), lower(left)],
      [
        [0, 0, -1],
        [1, 0, 0],
        [0, 0, 1],
        [-1, 0, 0],
      ][i],
      paint.stone,
    );
}

function entry(out, detail) {
  const z = entryZ + 0.084;
  const y = site.toeHeight + 0.1;
  for (const x of [-3.11, -1.55, 0, 1.55, 3.11])
    box(
      out,
      'frame',
      [entryX + x - 0.054, y, z - 0.139],
      [entryX + x + 0.054, 3.29, z],
      paint.green,
    );
  box(out, 'frame', [entryX - 3.14, 3.086, z - 0.143], [entryX + 3.14, 3.27, z], paint.darkGreen);
  box(
    out,
    'fascia',
    [entryX - 2.42, 3.32, z - 0.038],
    [entryX + 2.42, 3.52, z + 0.015],
    paint.trim,
  );
  if (detail < 0) return;
  for (const dx of [-1.39, -0.17, 0.17, 1.39]) {
    const x = entryX + dx;
    box(
      out,
      'frame',
      [x - 0.019, y + 1.02, z - 0.022],
      [x + 0.019, y + 1.22, z + 0.071],
      paint.nile,
    );
  }
  for (const [x, s] of [
    [entryX - 3.04, 1],
    [entryX + 3.04, -1],
  ]) {
    beam(
      out,
      'frame',
      [x, 3.31, z - 0.09],
      [x + s * 0.8, 4.43, z - 0.09],
      0.067,
      0.083,
      paint.iron,
    );
    beam(
      out,
      'frame',
      [x, 4.43, z - 0.09],
      [x + s * 0.8, 3.31, z - 0.09],
      0.067,
      0.083,
      paint.iron,
    );
  }
}

function exteriorVisibleHalls(out, detail) {
  const a = [-9.55, site.toeHeight + 0.13, -10.5],
    b = [9.55, site.toeHeight + 0.22, 18.73];
  box(out, 'plinth', a, b, paint.stone);
  box(out, 'stage', [-7.75, 1.19, -12.65], [7.75, 1.44, -7.04], paint.timber);
  box(out, 'footing', [-10.54, -0.03, -18.26], [10.55, 4.15, -14.74], paint.plaster);
  if (detail < 0) return;
  for (const s of [-1, 1]) {
    for (let i = 0; i < 5; i++) {
      const x1 = s * (8.0 + i * 0.52),
        x2 = s * (8.0 + (i + 1) * 0.52);
      box(
        out,
        'plinth',
        [Math.min(x1, x2), 0.16, -10.25],
        [Math.max(x1, x2), 0.59 + i * 0.39, 11.6],
        paint.concrete,
      );
    }
    for (const x of [s * 8.29, s * 10.51])
      beam(out, 'frame', [x, 2.83, -10.25], [x, 2.83, 11.61], 0.061, 0.076, paint.nile);
  }
}
function build(out, detail) {
  plinth(out, detail);
  shellRoof(out, detail);
  skin(out, detail);
  ironSupports(out, detail);
  apron(out);
  entry(out, detail);
  exteriorVisibleHalls(out, detail);
}
export const buildSkyline = (out) => build(out, -1);
export const buildDistrict = (out) => build(out, 0);
export const buildStreet = (out) => build(out, 1);
export const buildCloseup = (out) => build(out, 2);
