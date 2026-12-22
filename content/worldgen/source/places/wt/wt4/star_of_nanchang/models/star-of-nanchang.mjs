import {
  beam,
  loft,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import {
  abox,
  quad4,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  structure: { slot: 'trim', graph: 'metal_painted', roughness: 0.78 },
  rim: { slot: 'trim', graph: 'metal_painted', roughness: 0.75 },
  cabin: { slot: 'wall', graph: 'metal_painted', roughness: 0.78 },
  base: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.94 },
  shade: { slot: 'roof', graph: 'metal_standing_seam', roughness: 0.78 },
  glass: { slot: 'window', localRef: 'palette:#ffffff', roughness: 0.22 },
};
const white = ['c6c9c0', 'd5d5c8', 'babfbb', 'c6c8c2'].map(rgb);
const cars = ['b88256', '948a77', 'b69461', '9d7c66', 'c69563', 'ae9265'].map(rgb);
const gray = rgb('a6a59a'),
  steel = rgb('949b98'),
  window = rgb('627477');
const centerY = 83.5;
const wheel = (a, r, z) => [r * Math.cos(a), centerY + r * Math.sin(a), z];
function wheelRing(out, n, z, w, h, colors) {
  for (let i = 0; i < n; i++) {
    const a = (i * 2 * Math.PI) / n,
      b = ((i + 1) * 2 * Math.PI) / n;
    const r = 76.5,
      R = r - h,
      from = z - w / 2,
      to = z + w / 2;
    const pf = wheel(a, r, to),
      qf = wheel(b, r, to),
      rf = wheel(b, R, to),
      sf = wheel(a, R, to);
    const pb = wheel(a, r, from),
      qb = wheel(b, r, from),
      rb = wheel(b, R, from),
      sb = wheel(a, R, from);
    const color = colors[i % colors.length];
    quad4(out, 'rim', pf, qf, rf, sf, color);
    quad4(out, 'rim', qb, pb, sb, rb, color);
    quad4(out, 'structure', pf, pb, qb, qf, color);
    quad4(out, 'structure', sf, rf, rb, sb, white[2]);
  }
}
function hub(out, n, w) {
  const rings = [-w / 2, w / 2].map((z) =>
    Array.from({ length: n }, (_, i) => wheel((-i * 2 * Math.PI) / n, 4.8, z)),
  );
  loft(out, 'structure', rings, white[1]);
  const core = [-w / 2 - 0.64, w / 2 + 0.64].map((z) =>
    Array.from({ length: n }, (_, i) => wheel((-i * 2 * Math.PI) / n, 2.47, z)),
  );
  loft(out, 'rim', core, steel);
}
function support(out, detail) {
  const n = detail === 'master' ? 9 : detail === 'district' ? 5 : 2;
  for (const sign of [-1, 1]) {
    const zBase = sign * 15.7,
      zTop = sign * 4.5;
    for (const flank of [-1, 1]) {
      abox(
        out,
        'base',
        [flank * 24 - 3.6, 0, zBase - 3.3],
        [flank * 24 + 3.6, 1.8, zBase + 3.3],
        gray,
      );
      const a = [flank * 24, 1.8, zBase],
        b = [flank * 2.7, centerY - 3, zTop];
      beam(out, 'structure', a, b, 3.15, 3.45, white[1]);
      if (detail === 'skyline') continue;
      for (let i = 1; i < n; i++) {
        const y = 1.8 + ((centerY - 5) * i) / n;
        const x = 24 + ((2.7 - 24) * i) / n;
        const z = zBase + ((zTop - zBase) * i) / n;
        const rise = (centerY - 5) / n;
        beam(
          out,
          'structure',
          [flank * x, y, z],
          [flank * (x - 4.3), y + rise * 0.72, z],
          0.59,
          0.61,
          white[(i + 1) % 4],
        );
      }
    }
    for (let i = 1; i < n; i++) {
      const u = i / n,
        y = 1.8 + (centerY - 5) * u,
        x = 24 + (2.7 - 24) * u,
        z = zBase + (zTop - zBase) * u;
      beam(out, 'structure', [-x, y, z], [x, y, z], 0.84, 0.92, white[2]);
    }
  }
}
function ride(out, detail) {
  const n = detail === 'master' ? 120 : detail === 'district' ? 64 : 40;
  const spokes = detail === 'master' ? 60 : detail === 'district' ? 30 : 15;
  if (detail === 'master') {
    wheelRing(out, n, 2.6, 0.83, 1.47, white);
    wheelRing(out, n, -2.6, 0.83, 1.47, white);
  } else {
    wheelRing(out, n, 0, detail === 'district' ? 4.5 : 3.2, 1.53, white);
  }
  for (let i = 0; i < spokes; i++) {
    const a = (i * 2 * Math.PI) / spokes;
    if (detail === 'master') {
      for (const sign of [-1, 1]) {
        const z = sign * 2.6,
          b = ((i + 0.72) * 2 * Math.PI) / spokes;
        beam(
          out,
          'structure',
          wheel(a, 3.3, sign * 4.9),
          wheel(a, 75.65, z),
          0.31,
          0.35,
          white[i % 4],
        );
        beam(
          out,
          'structure',
          wheel(a, 74.82, z),
          wheel(b, 74.82, -z),
          0.33,
          0.32,
          white[(i + 1) % 4],
        );
      }
      beam(out, 'rim', wheel(a, 74.82, -2.6), wheel(a, 74.82, 2.6), 0.52, 0.45, white[0]);
    } else {
      beam(
        out,
        'structure',
        wheel(a, 3.7, 0),
        wheel(a, 75.4, 0),
        detail === 'district' ? 0.43 : 0.52,
        0.77,
        white[i % 4],
      );
    }
  }
  hub(
    out,
    detail === 'master' ? 18 : detail === 'district' ? 12 : 8,
    detail === 'skyline' ? 6 : 10.7,
  );
}
function gondola(out, id, x, y, detail) {
  const c = cars[id % cars.length];
  const points = [
    [-1.87, 1.28],
    [-0.9, 1.74],
    [0.91, 1.74],
    [1.82, 1.21],
    [1.68, -1.28],
    [1.02, -1.71],
    [-1.15, -1.71],
    [-1.78, -1.25],
  ];
  if (detail === 'district') {
    abox(out, 'cabin', [x - 1.7, y - 1.4, -1.25], [x + 1.7, y + 1.35, 1.25], c);
    quad4(
      out,
      'glass',
      [x - 1.36, y - 0.43, 1.27],
      [x + 1.36, y - 0.43, 1.27],
      [x + 1.36, y + 0.77, 1.27],
      [x - 1.36, y + 0.77, 1.27],
      window,
    );
    return;
  }
  const rings = [-1.59, 1.59].map((z) => points.map(([dx, dy]) => [x + dx, y + dy, z]));
  loft(out, 'cabin', rings, c);
  for (const sign of [-1, 1]) {
    const z = sign * 1.611,
      p = (u, v) => [x + u, y + v, z];
    const a = p(-1.43, -0.63),
      b = p(1.42, -0.63),
      d = p(-1.35, 1.08),
      e = p(1.35, 1.08);
    if (sign === 1) quad4(out, 'glass', a, b, e, d, window);
    else quad4(out, 'glass', b, a, d, e, window);
    beam(out, 'cabin', p(0, -0.63), p(0, 1.08), 0.12, 0.13, c);
  }
  beam(out, 'cabin', [x, y + 1.05, -1.23], [x, y + 1.05, 1.23], 0.58, 0.6, c);
}
function make(out, detail) {
  abox(out, 'base', [-30, 0, -24], [30, 1.2, 22], gray);
  abox(out, 'base', [-13, 1.2, -9], [13, 3.45, 9.5], gray);
  abox(out, 'structure', [-14, 3.4, 8.2], [-11.2, 9.4, 9.65], white[1]);
  abox(out, 'structure', [10.8, 3.4, 8.2], [14, 9.4, 9.65], white[1]);
  abox(out, 'shade', [-14, 10, 5.2], [14, 10.9, 10.7], steel);
  for (const x of [-11.7, 11.7])
    beam(out, 'structure', [x, 3.4, 5.8], [x, 10.4, 5.8], 0.8, 0.83, white[2]);
  support(out, detail);
  ride(out, detail);
  if (detail === 'skyline') return;
  for (let i = 0; i < 60; i++) {
    if (detail === 'district' && i % 2 !== 0) continue;
    const a = (i * 2 * Math.PI) / 60;
    const p = wheel(a, 74.58, 0);
    gondola(out, i, p[0], p[1] - 2.05, detail);
    beam(out, 'structure', p, [p[0], p[1] - 1.06, 0], 0.64, 0.78, white[2]);
  }
}
export const buildMaster = outward((out) => make(out, 'master'));
export const buildDistrict = outward((out) => make(out, 'district'));
export const buildSkyline = outward((out) => make(out, 'skyline'));
