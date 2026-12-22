import {
  buildVietnameseCitadel,
  citadelSurfaces,
} from '../../../../../structure-catalog/vietnamese-citadel-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const surfaces = citadelSurfaces;
export const buildSkyline = outward((out) => buildVietnameseCitadel(out, site, 0));
export const buildDistrict = outward((out) => buildVietnameseCitadel(out, site, 1));
export const buildStreet = outward((out) => buildVietnameseCitadel(out, site, 2));
export const buildCloseup = outward((out) => buildVietnameseCitadel(out, site, 3));
export const buildMaster = buildCloseup;
