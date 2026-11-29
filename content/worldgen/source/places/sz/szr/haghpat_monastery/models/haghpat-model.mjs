import {
  drawArmenianMonastery,
  surfaces,
} from '../../../../../../../../content/worldgen/source/structure-catalog/armenian-monastery-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };
export const buildSkyline = (out) => drawArmenianMonastery(out, site, 0);
export const buildDistrict = (out) => drawArmenianMonastery(out, site, 1);
export const buildStreet = (out) => drawArmenianMonastery(out, site, 2);
export const buildCloseup = (out) => drawArmenianMonastery(out, site, 3);
export const buildMaster = buildCloseup;
