import {
  drawEnglishFootballGround,
  surfaces,
} from '../../../../../structure-catalog/english-football-grounds.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export { surfaces };
export const buildSkyline = layered(outward((out) => drawEnglishFootballGround(out, site, 0)));
export const buildDistrict = layered(outward((out) => drawEnglishFootballGround(out, site, 1)));
export const buildStreet = layered(outward((out) => drawEnglishFootballGround(out, site, 2)));
export const buildCloseup = layered(outward((out) => drawEnglishFootballGround(out, site, 3)));
export const buildMaster = buildCloseup;
