import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  lathe,
  outwardRing,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = {
  floor: { slot: 'foundation', graph: 'gravel', roughness: 0.99 },
  pad: { slot: 'trim', graph: 'gravel', roughness: 0.99 },
  brick: { slot: 'wall', graph: 'brick_longformat', roughness: 0.97 },
};
const color = {
  soil: rgb('9d8a78'),
  pad: [rgb('ae8d77'), rgb('95816f'), rgb('b4a68c')],
  brick: [rgb('a27965'), rgb('ad8067'), rgb('947563')],
};
const g = site.grade;

function build(output, detail) {
  const out = withFootprintCaps(output);
  extrude(out, 'floor', site.outline, g - 0.75, g - 0.41, color.soil);
  const ring = outwardRing(site.outline);
  for (const [i, p] of ring.entries()) {
    const W = wallFace(p, ring[(i + 1) % ring.length]);
    const limit = W.length * (i === 1 || i === 6 ? 0.52 : 0.95);
    fbox(out, 'brick', W, 0.042, limit, g - 0.44, g - 0.038, -0.34, 0.018, color.brick[i % 3]);
    if (!detail) continue;
    for (let q = 0.83; q < limit - 0.44; q += 1.27) {
      const variation = ((i * 13 + Math.round(q * 8)) % 7) * 0.023;
      fbox(
        out,
        'brick',
        W,
        q - 0.24,
        q + 0.24,
        g - 0.042,
        g + 0.072 + variation,
        -0.253,
        -0.018,
        color.brick[(i + Math.round(q)) % 3],
      );
    }
  }
  for (const [i, p] of site.pads.entries()) {
    const r = p.radius;
    const top = g - 0.28 + (i % 3) * 0.021;
    lathe(
      out,
      'pad',
      p.center,
      [
        [g - 0.42, r, r * 0.91],
        [top, r * 0.86, r * 0.8],
      ],
      detail ? 14 : 7,
      color.pad[i % 3],
    );
  }
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
