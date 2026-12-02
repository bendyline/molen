import { readFileSync } from 'node:fs';
import {
  buildTrellises,
  surfaces,
  terrainSampler,
} from '../../../../../../../../packages/worldgen/scripts/hop-trellis-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };

const ground = terrainSampler(
  site.terrain,
  readFileSync(new URL('../terrain-review.height.png', import.meta.url)),
);
export const buildSkyline = (out) => buildTrellises(out, site, ground, 0);
export const buildDistrict = (out) => buildTrellises(out, site, ground, 1);
export const buildStreet = (out) => buildTrellises(out, site, ground, 2);
export const buildCloseup = (out) => buildTrellises(out, site, ground, 3);
export const buildMaster = buildCloseup;
