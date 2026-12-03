import { readFileSync } from 'node:fs';
import {
  buildCastle,
  surfaces,
} from '../../../../../structure-catalog/bellinzona-fortifications-geometry.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url)));

export { surfaces };
export const buildSkyline = (out) => buildCastle(out, site, 0);
export const buildDistrict = (out) => buildCastle(out, site, 1);
export const buildStreet = (out) => buildCastle(out, site, 2);
export const buildCloseup = (out) => buildCastle(out, site, 3);
export const buildMaster = buildCloseup;
