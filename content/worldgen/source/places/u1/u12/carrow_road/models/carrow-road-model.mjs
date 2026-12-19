import {
  drawEnglishFootballGround,
  surfaces,
} from '../../../../../structure-catalog/english-football-grounds.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export { surfaces };
export const buildSkyline = outward((out) => drawEnglishFootballGround(out, site, 0));
export const buildDistrict = outward((out) => drawEnglishFootballGround(out, site, 1));
export const buildStreet = outward((out) => drawEnglishFootballGround(out, site, 2));
export const buildCloseup = outward((out) => drawEnglishFootballGround(out, site, 3));
export const buildMaster = buildCloseup;
