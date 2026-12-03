import { readFileSync } from 'node:fs';
import {
  buildDowntownTower,
  surfaces,
} from '../../../../../structure-catalog/mapped-downtown-tower-geometry.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url), 'utf8'));

export { surfaces };
export const buildSkyline = (out) => buildDowntownTower(out, site, 0);
export const buildDistrict = (out) => buildDowntownTower(out, site, 1);
export const buildStreet = (out) => buildDowntownTower(out, site, 2);
export const buildCloseup = (out) => buildDowntownTower(out, site, 3);
export const buildMaster = buildCloseup;
