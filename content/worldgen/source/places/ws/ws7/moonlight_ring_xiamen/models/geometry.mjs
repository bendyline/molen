/** Thirty-six-metre laminated glass ring over Xinglin Bay. */
import {
  beam,
  normalFor,
} from '../../../../../../../../packages/worldgen/scripts/authored-structure-mesh.mjs';
import { rgb } from '../../../../../../../../packages/worldgen/scripts/landmark-model-helpers.mjs';
import { box, quad } from '../../../../../../../../packages/worldgen/scripts/structure-mesh.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = {
  glass: {
    slot: 'window',
    localRef: 'palette:#7da49d',
    name: 'Laminated aquamarine display glass',
    roughness: 0.39,
    metallic: 0.12,
  },
  frame: { slot: 'trim', graph: 'metal_painted', roughness: 0.55, metallic: 0.25 },
  plinth: { slot: 'foundation', graph: 'concrete_plain', roughness: 0.91 },
};
const light = rgb('97b0a3'),
  sea = rgb('87a49a'),
  tint = rgb('90aca0');
const dark = rgb('647f77'),
  edge = rgb('a2ae9f'),
  seam = rgb('627f78');
const concrete = rgb('7a837d');
function panel(out, slot, p, color) {
  quad(out, slot, p, normalFor(p[0], p[1], p[2]), color);
}
const pt = (angle, r, z) => [r * Math.cos(angle), 14 + r * Math.sin(angle), z];
function annulus(out, detail) {
  const count = [26, 56, 80, 112][detail];
  const bands = detail
    ? [
        [11, 0.72],
        [11.2, 1.2],
        [12.64, 1.45],
        [15.8, 1.54],
        [17.64, 1.31],
        [18, 0.83],
      ]
    : [
        [11, 0.9],
        [11.45, 1.39],
        [17.54, 1.39],
        [18, 0.88],
      ];
  for (let i = 0; i < count; i++) {
    const a = (2 * Math.PI * i) / count,
      b = (2 * Math.PI * (i + 1)) / count;
    for (const sign of [-1, 1]) {
      for (let j = 1; j < bands.length; j++) {
        const [r, z] = bands[j - 1],
          [rr, zz] = bands[j];
        const profile = [
          pt(a, r, z * sign),
          pt(a, rr, zz * sign),
          pt(b, rr, zz * sign),
          pt(b, r, z * sign),
        ];
        const pale = (j + Math.floor(i / 3) + sign + 4) % 6;
        const color = [light, tint, sea, tint, light, sea][pale];
        panel(out, 'glass', sign === 1 ? profile : [...profile].reverse(), color);
      }
    }
    const [inner, iZ] = bands[0],
      [outer, oZ] = bands.at(-1);
    panel(
      out,
      'frame',
      [pt(b, inner, -iZ), pt(b, inner, iZ), pt(a, inner, iZ), pt(a, inner, -iZ)],
      dark,
    );
    panel(
      out,
      'glass',
      [pt(a, outer, -oZ), pt(b, outer, -oZ), pt(b, outer, oZ), pt(a, outer, oZ)],
      edge,
    );
    if (detail > 1) {
      const iEvery = detail === 2 ? 4 : 3;
      if (i % iEvery === 0)
        for (const sign of [-1, 1])
          for (let j = 1; j < bands.length; j++) {
            const [r, z] = bands[j - 1],
              [rr, zz] = bands[j];
            beam(
              out,
              'frame',
              pt(a, r, (z + 0.028) * sign),
              pt(a, rr, (zz + 0.028) * sign),
              0.036,
              0.027,
              seam,
            );
          }
      if (i % 2 === 0)
        for (const sign of [-1, 1]) {
          const [r, z] = bands[3];
          beam(
            out,
            'frame',
            pt(a, r, (z + 0.03) * sign),
            pt(b, r, (z + 0.03) * sign),
            0.024,
            0.025,
            seam,
          );
        }
    }
  }
}
function foot(out, detail) {
  box(out, 'plinth', [-6.2, -5.3, -1.82], [6.2, -2.42, 1.82], concrete);
  for (const x of [-4.6, 4.6]) {
    box(out, 'plinth', [x - 1.32, -5.65, -2.1], [x + 1.32, -1.98, 2.1], concrete);
    if (detail) box(out, 'frame', [x - 1.19, -2.02, -1.51], [x + 1.19, -0.99, 1.51], dark);
  }
}
function ring(out, detail) {
  annulus(out, detail);
  foot(out, detail);
}
export const buildSkyline = outward((out) => ring(out, 0), { grade: -4 });
export const buildDistrict = outward((out) => ring(out, 1), { grade: -4 });
export const buildStreet = outward((out) => ring(out, 2), { grade: -4 });
export const buildCloseup = outward((out) => ring(out, 3), { grade: -4 });
