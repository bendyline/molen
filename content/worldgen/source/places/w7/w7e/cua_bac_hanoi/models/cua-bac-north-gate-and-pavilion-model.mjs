import {
  buildVietnameseCitadel,
  citadelSurfaces,
} from '../../../../../structure-catalog/vietnamese-citadel-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export const surfaces = citadelSurfaces;
export const buildSkyline = (out) => buildVietnameseCitadel(out, site, 0);
export const buildDistrict = (out) => buildVietnameseCitadel(out, site, 1);
export const buildStreet = (out) => buildVietnameseCitadel(out, site, 2);
export const buildCloseup = (out) => buildVietnameseCitadel(out, site, 3);
export const buildMaster = buildCloseup;
