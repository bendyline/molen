import { readFileSync } from 'node:fs';
import {
  buildChurch,
  surfaces,
} from '../../../../../structure-catalog/philippine-baroque-church-geometry.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url)));

export { surfaces };
export const buildSkyline = outward((out) => buildChurch(out, site, 0), { grade: -3, maxTriangles: 1000 });
export const buildDistrict = outward((out) => buildChurch(out, site, 1), { grade: -3 });
export const buildStreet = outward((out) => buildChurch(out, site, 2), { grade: -3 });
export const buildCloseup = outward((out) => buildChurch(out, site, 3), { grade: -3 });
export const buildMaster = buildCloseup;
