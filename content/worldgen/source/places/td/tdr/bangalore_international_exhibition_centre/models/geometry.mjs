/** Original medium-fi exterior of the BIEC exhibition hall group and public entrance. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';

export const surfaces = {
  concrete: { slot: 'wall', graph: 'concrete_plain', roughness: 0.86 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.85 },
  steel: { slot: 'trim', graph: 'metal_painted', metallic: 0.34, roughness: 0.52 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Opaque exhibit frontage glazing',
    roughness: 0.36,
  },
};
const green = ['6d8c71', '688669', '728f72', '759374', '647f65'].map(rgb);
const light = rgb('d3d4c6');
const gray = rgb('aeb3a9');
const dark = rgb('556562');
const glass = rgb('5c7e7c');
const opening = rgb('46575a');
const bright = rgb('e0ddd0');

function tri(out, slot, points, tint) {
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
    tint,
  );
}

function quad(out, slot, a, b, c, d, tint) {
  tri(out, slot, [a, b, c], tint);
  tri(out, slot, [a, c, d], tint);
}

function hall(out, x, z, w, d, detail, color) {
  const eave = 9.0;
  const ridge = 16.0;
  const segments = [6, 12, 19, 24][detail];
  const depth = d / 2,
    width = w / 2;
  const profile = (i, z, elevation = 0) => {
    const t = (2 * i) / segments - 1;
    return [x + width * t, eave + (ridge - eave) * (1 - t * t) + elevation, z];
  };
  const roofFront = z + depth + 1.6;
  const roofRear = z - depth - 1.02;
  box(out, 'concrete', [x - width, -0.52, z - depth], [x + width, eave, z + depth], light);
  for (let i = 0; i < segments; i++) {
    const a = profile(i, roofFront),
      b = profile(i + 1, roofFront);
    const c = profile(i + 1, roofRear),
      d0 = profile(i, roofRear);
    const k = detail ? (i + color) % green.length : color;
    quad(out, 'roof', a, b, c, d0, green[k]);
    const lowerA = [a[0], eave, roofFront - 1.02],
      lowerB = [b[0], eave, roofFront - 1.02];
    const va = [a[0], a[1], roofFront - 1.02],
      vb = [b[0], b[1], roofFront - 1.02];
    if (i < segments - 1) tri(out, 'steel', [lowerA, lowerB, vb], gray);
    if (i > 0) tri(out, 'steel', [lowerA, vb, va], gray);
    const lowerC = [c[0], eave, roofRear + 0.5],
      lowerD = [d0[0], eave, roofRear + 0.5];
    const vc = [c[0], c[1], roofRear + 0.5],
      vd = [d0[0], d0[1], roofRear + 0.5];
    if (i > 0) tri(out, 'steel', [lowerC, lowerD, vd], gray);
    if (i < segments - 1) tri(out, 'steel', [lowerC, vd, vc], gray);
    if (detail >= 2 && i % 3 === 0)
      beam(
        out,
        'steel',
        profile(i, roofFront, 0.01),
        profile(i, roofRear, 0.01),
        0.24,
        0.15,
        light,
      );
  }
  for (const s of [-1, 1]) {
    const edge = x + s * width;
    beam(out, 'steel', [edge, 8.99, roofRear], [edge, 8.99, roofFront], 1.05, 0.62, light);
    if (detail)
      for (let j = 0; j < [0, 4, 8, 12][detail]; j++) {
        const at = z - depth + ((j + 0.5) * d) / [0, 4, 8, 12][detail];
        box(out, 'glass', [edge - 0.11, 2.74, at - 1.35], [edge + 0.11, 5.78, at + 1.35], opening);
      }
  }
  const face = z + depth;
  box(
    out,
    'glass',
    [x - width * 0.72, 1.63, face - 0.12],
    [x + width * 0.72, 7.32, face + 0.25],
    glass,
  );
  box(
    out,
    'steel',
    [x - width * 0.8, 7.31, face - 0.54],
    [x + width * 0.8, 7.97, face + 4.94],
    light,
  );
  for (let j = 0; j < (detail ? 9 : 3); j++) {
    const count = detail ? 9 : 3;
    const px = x + width * 0.72 * ((2 * j) / (count - 1) - 1);
    beam(out, 'steel', [px, 0.05, face + 4.32], [px, 7.31, face + 4.32], 0.37, 0.32, gray);
  }
}

function gallery(out, x, z, w, l) {
  box(out, 'concrete', [x - w / 2, -0.23, z - l / 2], [x + w / 2, 0.87, z + l / 2], gray);
  box(out, 'glass', [x - w / 2, 0.77, z - l / 2], [x + w / 2, 5.3, z + l / 2], glass);
  box(
    out,
    'steel',
    [x - w / 2 - 0.38, 5.2, z - l / 2 - 0.38],
    [x + w / 2 + 0.38, 5.73, z + l / 2 + 0.38],
    light,
  );
}

function plaza(out, detail) {
  const x = 90,
    z = 138;
  box(out, 'concrete', [x - 44, -0.21, z - 18], [x + 44, 0.58, z + 20], gray);
  for (let i = 0; i < 4; i++) {
    const dx = x - 34 + i * 22.5;
    const a = [dx - 10.5, 5.08, z - 10],
      b = [dx + 10.5, 5.36, z - 10],
      c = [dx + 10.5, 5.11, z + 9.7],
      d = [dx - 10.5, 5.61, z + 9.7];
    const peak = [dx + 0.1, 10.3, z - 0.8];
    for (const [u, v] of [
      [a, b],
      [b, c],
      [c, d],
      [d, a],
    ])
      tri(out, 'roof', [u, peak, v], bright);
    for (const p of detail ? [a, b, c, d] : [a, c])
      beam(out, 'steel', [p[0], 0.6, p[2]], p, 0.35, 0.35, light);
  }
}

function buildBiec(out, detail) {
  const halls = [
    [119, -4, 87, 119],
    [18, -14, 91, 121],
    [-80, -30, 77, 153],
    [-188, -51, 117, 149],
    [-193, -210, 117, 150],
  ];
  for (let i = 0; i < halls.length; i++) hall(out, ...halls[i], detail, i);
  gallery(out, 108, 67.7, 86, 26);
  gallery(out, 13, 60, 83, 28);
  gallery(out, 59.5, 69.6, 12.2, 8);
  gallery(out, -77, 55, 78, 20);
  gallery(out, 12, 105, 38, 26);
  gallery(out, -27, 91, 17, 19);
  if (detail) {
    gallery(out, -125, -59, 23, 15);
    gallery(out, -186, -129, 29, 17);
  }
  plaza(out, detail);
}

export const buildSkyline = (out) => buildBiec(out, 0);
export const buildDistrict = (out) => buildBiec(out, 1);
export const buildStreet = (out) => buildBiec(out, 2);
export const buildCloseup = (out) => buildBiec(out, 3);
