import { readFileSync } from 'node:fs';
import {
  buildChurch,
  surfaces,
} from '../../../../../structure-catalog/philippine-baroque-church-geometry.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url)));

export { surfaces };
export const buildSkyline = (out) => buildChurch(out, site, 0);
export const buildDistrict = (out) => buildChurch(out, site, 1);
export const buildStreet = (out) => buildChurch(out, site, 2);
export const buildCloseup = (out) => buildChurch(out, site, 3);
export const buildMaster = buildCloseup;
