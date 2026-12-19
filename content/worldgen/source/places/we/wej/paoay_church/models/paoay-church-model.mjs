import { readFileSync } from 'node:fs';
import {
  buildChurch,
  surfaces,
} from '../../../../../structure-catalog/philippine-baroque-church-geometry.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const site = JSON.parse(readFileSync(new URL('../site-controls.json', import.meta.url)));
// The end walls meet the ridge, so each end of the nave roof is closed by a gable.
const [entrance, , , rear] = site.nave.cells[0][0];
const [a, b, c, d] = site.nave.ring;
const church = { ...site, nave: { ...site.nave, ring: [entrance, a, b, rear, c, d] } };

export { surfaces };
export const buildSkyline = outward((out) => buildChurch(out, church, 0), { grade: -3 });
export const buildDistrict = outward((out) => buildChurch(out, church, 1), { grade: -3 });
export const buildStreet = outward((out) => buildChurch(out, church, 2), { grade: -3 });
export const buildCloseup = outward((out) => buildChurch(out, church, 3), { grade: -3 });
export const buildMaster = buildCloseup;
