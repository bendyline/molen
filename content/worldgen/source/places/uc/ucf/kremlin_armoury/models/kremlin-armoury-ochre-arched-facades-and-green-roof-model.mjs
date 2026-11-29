import { readFileSync } from 'node:fs';
import {
  buildMappedPalace,
  surfaces,
} from '../../../../../structure-catalog/mapped-palatial-geometry.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));

export { surfaces };
export const buildSkyline = (out) => buildMappedPalace(out, site, 0);
export const buildDistrict = (out) => buildMappedPalace(out, site, 1);
export const buildStreet = (out) => buildMappedPalace(out, site, 2);
export const buildCloseup = (out) => buildMappedPalace(out, site, 3);
export const buildMaster = buildCloseup;
