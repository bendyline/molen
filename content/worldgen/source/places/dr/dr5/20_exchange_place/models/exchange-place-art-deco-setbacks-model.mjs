import { readFileSync } from 'node:fs';
import {
  buildArtDecoLandmark,
  surfaces,
} from '../../../../../structure-catalog/mapped-art-deco-geometry.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));

export { surfaces };
export const buildSkyline = (out) => buildArtDecoLandmark(out, site, 0);
export const buildDistrict = (out) => buildArtDecoLandmark(out, site, 1);
export const buildStreet = (out) => buildArtDecoLandmark(out, site, 2);
export const buildCloseup = (out) => buildArtDecoLandmark(out, site, 3);
export const buildMaster = buildCloseup;
