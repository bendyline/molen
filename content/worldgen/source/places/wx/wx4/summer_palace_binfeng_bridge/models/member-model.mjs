import { readFileSync } from 'node:fs';
import { buildSummerPalaceMember } from '../../summer_palace/models/summer-palace-causeway-model.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

export const layout = JSON.parse(readFileSync(new URL('../layout.json', import.meta.url), 'utf8'));
export { surfaces } from '../../summer_palace/models/summer-palace-causeway-model.mjs';
export const buildMaster = outward((out) => buildSummerPalaceMember(out, layout, 'master'), { grade: -2 });
export const buildSkyline = outward((out) => buildSummerPalaceMember(out, layout, 'skyline'), { grade: -2 });
export const buildDistrict = outward((out) => buildSummerPalaceMember(out, layout, 'district'), { grade: -2 });
export const buildStreet = outward((out) => buildSummerPalaceMember(out, layout, 'street'), { grade: -2 });
export const buildCloseup = outward((out) => buildSummerPalaceMember(out, layout, 'closeup'), { grade: -2 });
