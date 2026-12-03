import {
  drawEnglishFootballGround,
  surfaces,
} from '../../../../../structure-catalog/english-football-grounds.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };
export const buildSkyline = (out) => drawEnglishFootballGround(out, site, 0);
export const buildDistrict = (out) => drawEnglishFootballGround(out, site, 1);
export const buildStreet = (out) => drawEnglishFootballGround(out, site, 2);
export const buildCloseup = (out) => drawEnglishFootballGround(out, site, 3);
export const buildMaster = buildCloseup;
