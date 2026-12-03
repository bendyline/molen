import { readFileSync } from 'node:fs';
import {
  buildTrulliLane,
  surfaces,
} from '../../../../../../../../packages/worldgen/scripts/trulli-lane-geometry.mjs';

const { houses } = JSON.parse(
  readFileSync(new URL('./verdi-controls.json', import.meta.url), 'utf8'),
);

export { surfaces };
export const buildSkyline = (out) => buildTrulliLane(out, houses, 0);
export const buildDistrict = (out) => buildTrulliLane(out, houses, 1);
export const buildStreet = (out) => buildTrulliLane(out, houses, 2);
export const buildCloseup = (out) => buildTrulliLane(out, houses, 3);
export const buildMaster = buildCloseup;
