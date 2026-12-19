/** Open cricket bowl, separate radial roof structure and elevated northern arrival. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  wall: { slot: 'wall', graph: 'concrete_plain', roughness: 0.9 },
  roof: { slot: 'roof', graph: 'membrane', roughness: 0.77, doubleSided: true },
  metal: { slot: 'trim', graph: 'metal_painted', roughness: 0.47, metallic: 0.28 },
  glass: {
    slot: 'window',
    localRef: 'palette:#ffffff',
    name: 'Suite level glazing and scoreboard backing',
    roughness: 0.47,
    metallic: 0.19,
  },
  seats: {
    slot: 'trim',
    localRef: 'palette:#d3a563',
    name: 'Color-banded spectator seating',
    roughness: 0.73,
  },
  turf: {
    slot: 'roof',
    localRef: 'palette:#83a269',
    name: 'Field grass and pitch',
    roughness: 0.94,
  },
};
const concrete = rgb('b2ad9d'),
  cream = rgb('c9c6b6'),
  dark = rgb('4b5d60'),
  white = rgb('e3e3d6'),
  silver = rgb('babfb7');
const grass = ['6d8955', '77935d', '6a8754', '789761'].map(rgb);
const field = rgb('a49c7b'),
  mark = rgb('dddcc6');
const upper = ['bd7851', 'c58255', 'c4885a', 'ac7951', 'b97c52'].map(rgb);
const lower = ['4b7686', '627f89', '6f8d8f', '52717f', '997a55'].map(rgb);
function tri(out, slot, a, b, c, tint) {
  out.addTriangle(
    slot,
    'palette:#ffffff',
    [a, b, c],
    normalFor(a, b, c),
    [
      [0, 0],
      [1, 0],
      [1, 1],
    ],
    tint,
  );
}
function quad(out, slot, a, b, c, d, tint) {
  tri(out, slot, a, b, c, tint);
  tri(out, slot, a, c, d, tint);
}
function point([x, z, y], a) {
  return [x * Math.cos(a), y, z * Math.sin(a)];
}
function step(a, b, t) {
  return a.map((v, i) => v + (b[i] - v) * t);
}
function ring(out, slot, n, radiiA, radiiB, color, up) {
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n,
      b = (2 * Math.PI * (i + 1)) / n;
    const p = point(radiiA, a),
      q = point(radiiA, b),
      r = point(radiiB, b),
      s = point(radiiB, a);
    if (up) quad(out, slot, p, s, r, q, color);
    else quad(out, slot, p, q, r, s, color);
  }
}
function shell(out, detail) {
  const n = [24, 36, 54, 72][detail];
  const bands = [
    [148, 148, 0],
    [151, 151, 12],
    [147, 147, 13.65],
    [150, 150, 24],
    [150.8, 150.8, 35.6],
    [146, 146, 38.5],
  ];
  for (let i = 0; i < bands.length - 1; i++) {
    ring(
      out,
      i === 2 ? 'glass' : 'wall',
      n,
      bands[i],
      bands[i + 1],
      i % 2 ? cream : concrete,
      true,
    );
  }
  const columns = [6, 14, 24, 36][detail];
  for (let i = 0; i < columns; i++) {
    const a = (2 * Math.PI * i) / columns,
      b = a + 0.031;
    const p = point([147.8, 147.8, 11.6], a),
      q = point([151.9, 151.9, 45.8], b);
    beam(out, 'metal', p, q, 1.02, 1.2, silver);
    if (detail >= 1)
      beam(out, 'metal', p, point([151.9, 151.9, 45.8], a - 0.039), 0.76, 0.91, silver);
  }
}
function canopy(out, detail) {
  const n = [24, 36, 54, 72][detail];
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n,
      b = (2 * Math.PI * (i + 1)) / n,
      m = (a + b) / 2;
    const crest = (t) => 46.52 + 0.48 * Math.cos(8 * t);
    const outerA = point([153, 153, crest(a)], a),
      outerB = point([153, 153, crest(b)], b);
    const innerA = point([123, 123, 39.3], a),
      innerB = point([123, 123, 39.3], b);
    const raised = point([137.8, 137.8, 43.3], m);
    if (detail) {
      tri(out, 'roof', outerA, innerA, raised, white);
      tri(out, 'roof', innerA, innerB, raised, white);
      tri(out, 'roof', innerB, outerB, raised, i % 2 ? white : cream);
      tri(out, 'roof', outerB, outerA, raised, white);
    } else quad(out, 'roof', outerA, innerA, innerB, outerB, i % 2 ? white : cream);
    if (detail && i % (detail === 1 ? 3 : 2) === 0) {
      beam(
        out,
        'metal',
        [outerA[0], outerA[1] - 0.59, outerA[2]],
        [innerA[0], innerA[1] - 0.48, innerA[2]],
        0.35,
        0.36,
        silver,
      );
      if (detail >= 2)
        beam(
          out,
          'metal',
          [outerA[0], outerA[1] - 1.33, outerA[2]],
          [outerB[0], outerB[1] - 1.33, outerB[2]],
          0.32,
          0.39,
          silver,
        );
    }
  }
  if (detail) ring(out, 'metal', n, [123, 123, 39.33], [123, 123, 38.9], silver, true);
}
function seating(out, detail) {
  const n = [24, 36, 54, 72][detail],
    m = [2, 4, 7, 12][detail];
  const tiers = [
    [[83, 69, 0.6], [115, 113, 18.3], lower],
    [[117.8, 116, 21.4], [143.5, 143.5, 39.4], upper],
  ];
  for (const [lo, hi, colors] of tiers)
    for (let j = 0; j < m; j++) {
      const a0 = step(lo, hi, j / m),
        a1 = step(lo, hi, (j + 1) / m);
      const seatBack = [a1[0], a1[1], a0[2] + (a1[2] - a0[2]) * 0.29];
      for (let i = 0; i < n; i++) {
        const a = (2 * Math.PI * i) / n,
          b = (2 * Math.PI * (i + 1)) / n;
        const c = point(a0, a),
          d = point(a0, b),
          p = point(a1, b),
          q = point(a1, a);
        const tint =
          i % 13 === 0 ? concrete : colors[(Math.floor((8 * i) / n) + Math.floor(j / 3)) % 5];
        if (detail) {
          const r = point(seatBack, a),
            s = point(seatBack, b);
          quad(out, 'seats', r, c, d, s, tint);
          quad(out, 'seats', q, r, s, p, tint);
        } else quad(out, 'seats', q, c, d, p, tint);
      }
    }
  ring(out, 'glass', n, [115, 113, 18.3], [117.8, 116, 21.4], dark, false);
  if (detail) ring(out, 'wall', n, [117.85, 116, 21.36], [117.85, 116, 20.92], cream, true);
}
function cricket(out, detail) {
  const n = [24, 36, 54, 72][detail];
  for (let i = 0; i < n; i++) {
    const a = (2 * Math.PI * i) / n,
      b = (2 * Math.PI * (i + 1)) / n;
    tri(
      out,
      'turf',
      [0, 0.44, 0],
      point([83, 69, 0.44], b),
      point([83, 69, 0.44], a),
      grass[Math.floor(i / 5) % 4],
    );
  }
  box(out, 'turf', [-3.55, 0.44, -10.06], [3.59, 0.49, 10.06], field);
  if (detail) {
    ring(out, 'turf', n, [79.9, 65.7, 0.47], [80.1, 65.9, 0.47], mark, false);
    for (const z of [-8.58, 8.58])
      beam(out, 'turf', [-3.55, 0.492, z], [3.59, 0.492, z], 0.11, 0.03, mark);
  }
}
function entry(out, detail) {
  const a = [-28.4, 0.1, 205],
    b = [28.4, 0.1, 205],
    c = [41, 12.1, 143],
    d = [-41, 12.1, 143];
  quad(out, 'wall', a, b, c, d, cream);
  quad(out, 'wall', [-28.4, -0.36, 205], a, d, [-41, -0.36, 143], concrete);
  quad(out, 'wall', [41, -0.36, 143], c, b, [28.4, -0.36, 205], concrete);
  box(out, 'wall', [-41.13, 11.31, 138], [41.16, 12.04, 150], concrete);
  for (const s of [-1, 1]) {
    beam(out, 'metal', [s * 28.26, 1.14, 204.78], [s * 40.7, 13.08, 143.4], 0.25, 0.31, silver);
    if (detail)
      for (let i = 0; i < 10; i++) {
        const t = i / 9,
          z = 203 - 59 * t,
          x = s * (28.26 + 12.44 * t),
          y = 0.3 + 11.7 * t;
        beam(out, 'metal', [x, y, z], [x, y + 1.05, z], 0.12, 0.16, silver);
      }
  }
}
function stadium(out, detail) {
  shell(out, detail);
  seating(out, detail);
  canopy(out, detail);
  cricket(out, detail);
  entry(out, detail);
}
export const buildSkyline = outward((out) => stadium(out, 0), { open: ['roof'], maxTriangles: 1000 });
export const buildDistrict = outward((out) => stadium(out, 1), { open: ['roof'], maxTriangles: 4000 });
export const buildStreet = outward((out) => stadium(out, 2), { open: ['roof'] });
export const buildCloseup = outward((out) => stadium(out, 3), { open: ['roof'] });
