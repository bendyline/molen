import { readFileSync } from 'node:fs';
import {
  buildCladTower,
  surfaces,
} from '../../../../../structure-catalog/clad-office-tower-geometry.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));

export { surfaces };
export const buildSkyline = (out) => buildCladTower(out, site, 0);
export const buildDistrict = (out) => buildCladTower(out, site, 1);
export const buildStreet = (out) => buildCladTower(out, site, 2);
export const buildCloseup = (out) => buildCladTower(out, site, 3);
export const buildMaster = buildCloseup;
