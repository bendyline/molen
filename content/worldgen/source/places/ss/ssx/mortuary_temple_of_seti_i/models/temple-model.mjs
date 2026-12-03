import {
  buildWestBankTemple,
  surfaces,
} from '../../../../../structure-catalog/west-bank-temple-geometry.mjs';
import site from '../site-controls.json' with { type: 'json' };

export { surfaces };

export const buildSkyline = (out) => buildWestBankTemple(out, site, 0);
export const buildDistrict = (out) => buildWestBankTemple(out, site, 1);
export const buildStreet = (out) => buildWestBankTemple(out, site, 2);
export const buildCloseup = (out) => buildWestBankTemple(out, site, 3);
export const buildMaster = buildCloseup;
