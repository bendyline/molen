import {
  drawOldGoaChurch,
  surfaces,
} from '../../../../../structure-catalog/old-goa-church-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };
export const buildSkyline = (out) => drawOldGoaChurch(out, site, 0);
export const buildDistrict = (out) => drawOldGoaChurch(out, site, 1);
export const buildStreet = (out) => drawOldGoaChurch(out, site, 2);
export const buildCloseup = (out) => drawOldGoaChurch(out, site, 3);
export const buildMaster = buildCloseup;
