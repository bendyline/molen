import { readFileSync } from 'node:fs';
import {
  buildTrellises,
  surfaces,
  terrainSampler,
} from '../../../../../../../../packages/worldgen/scripts/hop-trellis-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export { surfaces };

const ground = terrainSampler(
  site.terrain,
  readFileSync(new URL('../terrain-review.height.png', import.meta.url)),
);
export const buildSkyline = outward((out) => buildTrellises(out, site, ground, 0));
export const buildDistrict = outward((out) => buildTrellises(out, site, ground, 1));
export const buildStreet = outward((out) => buildTrellises(out, site, ground, 2));
export const buildCloseup = outward((out) => buildTrellises(out, site, ground, 3));
export const buildMaster = buildCloseup;
