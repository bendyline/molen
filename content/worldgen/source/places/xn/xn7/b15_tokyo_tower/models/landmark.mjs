import { withFootprintCaps } from '../../../../../../../../packages/worldgen/scripts/place-footprint-caps.mjs';
import {
  extrude,
  rgb,
} from '../../../../../../../../packages/worldgen/scripts/place-recipe-kit.mjs';
import {
  tokyoTower as model,
  surfaces,
} from '../../../../../structure-catalog/asian-landmark-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };

/** Footings on the four mapped feet. The legs end 3 m above the plaza, and the ground falls away under the east leg. */
const footingColor = rgb('a7a69e');
const footings = site.placementOutlines
  .filter((ring) => ring.length === 12)
  .map((ring) => ring.filter((_, i) => i % 3 === 0));

function tower(sink, detail) {
  model(sink, site, detail);
  const out = withFootprintCaps(sink);
  for (const ring of footings) extrude(out, 'foundation', ring, -2.6, 5.2, footingColor);
}

export const buildSkyline = (out) => tower(out, 0);
export const buildDistrict = (out) => tower(out, 1);
export const buildStreet = (out) => tower(out, 2);
export const buildCloseup = (out) => tower(out, 3);
export const buildMaster = buildCloseup;
