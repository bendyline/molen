import { readFileSync } from 'node:fs';
import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  fbox,
  outwardRing,
  rgb,
  wallFace,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  lowRange,
  rangeSurfaces,
} from '../../../../../structure-catalog/surveyed-low-ranges-geometry.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));
export const surfaces = {
  ...rangeSurfaces,
  earth: { slot: 'foundation', graph: 'earth_rammed', roughness: 0.98 },
  masonry: { slot: 'wall', graph: 'stone_limestone_weathered', roughness: 0.98 },
};
const C = { earth: rgb('aa967c'), ruins: rgb('b0a08d'), cap: rgb('c8bfae') };
function build(output, detail) {
  const out = withFootprintCaps({
    ...output,
    addTriangle(slot, ref, points, n, uv, color) {
      if (Math.hypot(...n) > 0.999) output.addTriangle(slot, ref, points, n, uv, color);
    },
  });
  const y = site.floor;
  const ring = outwardRing(site.palace);
  extrude(out, 'earth', ring, y - 0.61, y, C.earth);
  for (const [i, a] of ring.entries()) {
    const w = wallFace(a, ring[(i + 1) % ring.length]);
    const h = [1.18, 0.94, 0.83, 1.34, 1.01, 0.74][i % 6];
    fbox(out, 'masonry', w, 0, w.length, y - 0.16, y + h, -0.49, 0, C.ruins);
    if (detail)
      fbox(
        out,
        'masonry',
        w,
        0.03,
        w.length - 0.03,
        y + h - 0.055,
        y + h + 0.09,
        -0.535,
        0.028,
        C.cap,
      );
  }
  for (const p of site.lowTraces) extrude(out, 'masonry', p.ring, y - 0.035, y + p.h, C.ruins);
  for (const p of site.sheds) lowRange(out, p, detail);
}
export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
