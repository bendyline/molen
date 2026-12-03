import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  outwardRing,
  quad4,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import { glassWall } from '../../../../../structure-catalog/curtain-wall-landmark-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  steel: { slot: 'wall', graph: 'metal_stainless_beadblasted', roughness: 0.71 },
  trim: { slot: 'trim', graph: 'metal_stainless', roughness: 0.68 },
  glass: { slot: 'window', graph: 'window_grid', roughness: 0.62 },
  podium: { slot: 'wall', graph: 'brick_stack', roughness: 0.95 },
  cap: { slot: 'roof', graph: 'concrete_panel', roughness: 0.91 },
};
const y = site.grade;
const C = {
  steel: rgb('b7b8b0'),
  gleam: rgb('c9ccc6'),
  gray: rgb('9a9e95'),
  glass: rgb('596c70'),
  brick: rgb('b08969'),
  roof: rgb('8c938e'),
};

function details(out, p, detail) {
  const { ring, height, metal } = p,
    top = y + height;
  const bottom = metal ? y + 25.99 : site.foundation;
  extrude(out, metal ? 'steel' : 'podium', ring, bottom, top, metal ? C.steel : C.brick, {
    topSlot: 'cap',
    topColor: C.roof,
  });
  const rim = outwardRing(ring);
  for (const [i, r] of rim.entries()) {
    const W = wallFace(r, rim[(i + 1) % rim.length]);
    if (W.length < 1.23) continue;
    if (!metal) {
      if (detail)
        glassWall(
          out,
          'glass',
          [
            W.P(0.34, y + 3.14, 0.025),
            W.P(W.length - 0.34, y + 3.14, 0.025),
            W.P(W.length - 0.34, top - 2.62, 0.025),
            W.P(0.34, top - 2.62, 0.025),
          ],
          2.98,
          3.71,
          C.glass,
        );
      if (detail >= 2)
        fbox(out, 'trim', W, 0, W.length, top - 0.62, top - 0.29, 0.015, 0.122, C.gray);
      continue;
    }
    const low = bottom + 1.14,
      high = top - 1.08;
    const sculpt = detail > 0 && (W.normal[1] < 0.83 || W.normal[0] > 0.44) && W.length > 3.43;
    const width = sculpt
      ? Math.max(
          1,
          Math.min(detail === 1 ? 5 : 11, Math.round(W.length / (detail === 3 ? 2.07 : 4.6))),
        )
      : 1;
    const bands = sculpt
      ? Math.ceil((high - low) / (detail === 1 ? 28 : detail === 2 ? 13.5 : 6.8))
      : 1;
    const x0 = 0.09,
      x1 = W.length - 0.09;
    const point = (u, z, d) => {
      const fade = Math.sin((Math.PI * u) / W.length);
      const shape = sculpt
        ? (0.69 + 0.37 * Math.sin(z * 0.153 + u * 0.19)) *
          (0.51 + 0.41 * Math.sin(z * 0.097 - u * 0.44 + 3 * i))
        : 0;
      return W.P(u, z, 0.07 + fade * shape + d);
    };
    for (let k = 0; k < bands; k++) {
      const A = low + ((high - low) * k) / bands,
        B = low + ((high - low) * (k + 1)) / bands;
      for (let j = 0; j < width; j++) {
        const f = x0 + ((x1 - x0) * j) / width,
          g = x0 + ((x1 - x0) * (j + 1)) / width;
        const seam = sculpt ? f + (g - f) * (0.19 + 0.12 * Math.sin(A * 0.21 + g * 0.42)) : f;
        const e = sculpt ? f + (g - f) * (0.19 + 0.12 * Math.sin(B * 0.21 + g * 0.42)) : f;
        if (sculpt) {
          quad4(
            out,
            'steel',
            point(f, A, 0),
            point(seam, A, 0),
            point(e, B, 0),
            point(f, B, 0),
            j % 3 === 0 ? C.gleam : C.steel,
          );
        }
        glassWall(
          out,
          'glass',
          [point(seam, A, 0.012), point(g, A, 0.012), point(g, B, 0.012), point(e, B, 0.012)],
          2.24,
          3.67,
          C.glass,
        );
        if (detail >= 2 && sculpt) {
          const s = Math.min(0.2, (g - f) * 0.1);
          quad4(
            out,
            'trim',
            point(seam - s, A, 0.028),
            point(seam + s, A, 0.028),
            point(e + s, B, 0.028),
            point(e - s, B, 0.028),
            C.gray,
          );
        }
      }
    }
  }
}
function build(output, detail) {
  const out = withFootprintCaps(output);
  for (const p of site.parts) details(out, p, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
