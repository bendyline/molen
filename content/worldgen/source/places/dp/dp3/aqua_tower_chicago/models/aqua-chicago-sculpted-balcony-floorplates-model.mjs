import { readFileSync } from 'node:fs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  outwardRing,
  quad4,
  rgb,
  tri,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { glassWall } from '../../../../../structure-catalog/curtain-wall-landmark-geometry.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
export const surfaces = {
  glass: { slot: 'window', graph: 'window_grid', roughness: 0.53 },
  balcony: { slot: 'trim', graph: 'concrete_plain', roughness: 0.86 },
  underside: { slot: 'roof', graph: 'concrete_plain', roughness: 0.94 },
  foundation: { slot: 'foundation', graph: 'concrete_panel', roughness: 0.91 },
  terrace: { slot: 'roof', graph: 'gravel', roughness: 0.94 },
};
const C = {
  slab: rgb('d1d3cb'),
  soffit: rgb('b0b5ab'),
  glass: rgb('607783'),
  terrace: rgb('9a9b84'),
  foundation: rgb('b7b3a8'),
  roof: rgb('a8afa8'),
};
const { grade: g, top } = site;
const tower = outwardRing(site.tower);
const pt = ([x, z], y) => [x, y, z];

function balcony(out, h, row, detail) {
  const n = [3, 5, 7, 11][detail];
  const band = row * 0.085;
  const z = 0.37 + (detail === 0 ? 0.7 : 0.08);
  for (const [i, p] of tower.entries()) {
    const face = wallFace(p, tower[(i + 1) % tower.length]);
    const point = (t, y) => {
      const taper = Math.sin(Math.PI * t);
      const swing = Math.sin(Math.PI * t * 2.25 + band + i * 1.16);
      const slow = Math.sin(Math.PI * t * 0.97 - 0.6 * band + i * 0.82);
      const projection = z + taper * (1.52 + 1.29 * swing + 0.64 * slow);
      return face.P(t * face.length, y, Math.max(z, projection));
    };
    for (let j = 0; j < n; j++) {
      const a = j / n,
        b = (j + 1) / n;
      const A = point(a, h),
        B = point(b, h),
        low = h - (detail === 0 ? 0.83 : 0.31);
      quad4(out, 'balcony', point(a, low), point(b, low), B, A, C.slab);
      if (detail) {
        const p = face.P(a * face.length, h, -0.01);
        const q = face.P(b * face.length, h, -0.01);
        tri(out, 'underside', A, B, q, C.soffit);
        tri(out, 'underside', A, q, p, C.soffit);
        const c = face.P(a * face.length, low, -0.01);
        const d = face.P(b * face.length, low, -0.01);
        tri(out, 'underside', point(a, low), c, d, C.soffit);
        tri(out, 'underside', point(a, low), d, point(b, low), C.soffit);
      }
      if (detail === 3) {
        const rail = h + 0.96;
        const p = point(a, rail),
          q = point(b, rail);
        quad4(out, 'balcony', p, q, point(b, rail + 0.075), point(a, rail + 0.075), C.slab);
      }
    }
    const next = wallFace(tower[(i + 1) % tower.length], tower[(i + 2) % tower.length]);
    const h0 = h - (detail ? 0.31 : 0.83);
    quad4(out, 'balcony', point(1, h0), next.P(0, h0, z), next.P(0, h, z), point(1, h), C.slab);
    if (detail)
      tri(out, 'underside', point(1, h), next.P(0, h, z), face.P(face.length, h, -0.01), C.soffit);
  }
}

function build(output, detail) {
  const out = withFootprintCaps({
    ...output,
    addTriangle(slot, ref, points, n, uv, color) {
      if (Math.hypot(...n) > 0.999) output.addTriangle(slot, ref, points, n, uv, color);
    },
  });
  extrude(out, 'foundation', site.outline, site.foundation, g + 7.96, C.foundation, {
    topSlot: 'terrace',
    topColor: C.terrace,
  });
  extrude(out, 'foundation', tower, g + 7.93, g + top, C.roof, {
    topSlot: 'underside',
    topColor: C.roof,
  });
  for (const [i, p] of tower.entries()) {
    const q = tower[(i + 1) % tower.length],
      f = wallFace(p, q);
    glassWall(
      out,
      'glass',
      [
        f.P(0, g + 8, 0.026),
        f.P(f.length, g + 8, 0.026),
        f.P(f.length, g + top - 0.71, 0.026),
        f.P(0, g + top - 0.71, 0.026),
      ],
      2.76,
      3.18,
      C.glass,
    );
  }
  if (detail)
    for (const ring of outwardRing(site.outline).map((p, i, r) => [p, r[(i + 1) % r.length]])) {
      const [p, q] = ring;
      const f = wallFace(p, q);
      if (f.length < 3) continue;
      const a = 0.18,
        b = f.length - 0.16;
      glassWall(
        out,
        'glass',
        [
          f.P(a, g + 0.8, 0.026),
          f.P(b, g + 0.8, 0.026),
          f.P(b, g + 6.62, 0.026),
          f.P(a, g + 6.62, 0.026),
        ],
        2.76,
        3.02,
        C.glass,
      );
    }
  const stride = [6, 3, 1, 1][detail];
  for (let row = 0; row < 81; row += stride)
    balcony(out, g + 9.55 + (row * (top - 10.72)) / 81, row, detail);
  if (detail > 1)
    for (const [ring, ...holes] of site.podiumAreas)
      extrude(out, 'terrace', ring, g + 7.97, g + 8.36, C.terrace, { holes });
  // Keep the roof slab at the documented total height.
  for (const [i, p] of tower.entries()) {
    const q = tower[(i + 1) % tower.length];
    quad4(
      out,
      'balcony',
      pt(p, g + top - 0.71),
      pt(q, g + top - 0.71),
      pt(q, g + top),
      pt(p, g + top),
      C.slab,
    );
  }
}
export const buildSkyline = layered((out) => build(out, 0));
export const buildDistrict = layered((out) => build(out, 1));
export const buildStreet = layered((out) => build(out, 2));
export const buildCloseup = layered((out) => build(out, 3));
export const buildMaster = buildCloseup;
