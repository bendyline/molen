import {
  buildGraniteWall,
  surfaces,
} from '../../../../../../../../packages/worldgen/scripts/woodland-granite-wall.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };

function build(out, detail) {
  for (const run of site.runs) buildGraniteWall(out, run, detail);
}

export const buildSkyline = (out) => build(out, 0);
export const buildDistrict = (out) => build(out, 1);
export const buildStreet = (out) => build(out, 2);
export const buildCloseup = (out) => build(out, 3);
export const buildMaster = buildCloseup;
