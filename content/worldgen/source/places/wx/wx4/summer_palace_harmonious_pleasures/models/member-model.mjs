import { readFileSync } from 'node:fs';
import { buildSummerPalaceMember } from '../../summer_palace/models/summer-palace-waterfront-model.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const layout = JSON.parse(readFileSync(new URL('../layout.json', import.meta.url), 'utf8'));
export { surfaces } from '../../summer_palace/models/summer-palace-waterfront-model.mjs';
export const buildMaster = outward((out) => buildSummerPalaceMember(out, layout, 'master'), { grade: -5 });
export const buildSkyline = outward((out) => buildSummerPalaceMember(out, layout, 'skyline'), { grade: -5, maxTriangles: 1000 });
export const buildDistrict = outward((out) => buildSummerPalaceMember(out, layout, 'district'), { grade: -5, maxTriangles: 4000 });
export const buildStreet = outward((out) => buildSummerPalaceMember(out, layout, 'street'), { grade: -5 });
export const buildCloseup = outward((out) => buildSummerPalaceMember(out, layout, 'closeup'), { grade: -5 });
