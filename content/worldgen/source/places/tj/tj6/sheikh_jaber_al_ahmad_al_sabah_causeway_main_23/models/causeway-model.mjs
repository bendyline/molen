import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { buildCausewaySection } from '../../../tj4/sheikh_jaber_al_ahmad_al_sabah_causeway/models/causeway-model.mjs';

const id = 'sheikh_jaber_al_ahmad_al_sabah_causeway_main_23';
export const buildSkyline = outward((out) => buildCausewaySection(out, 'skyline', id), { grade: -9, maxTriangles: 1000 });
export const buildDistrict = outward((out) => buildCausewaySection(out, 'district', id), { grade: -9, maxTriangles: 4000 });
export const buildStreet = outward((out) => buildCausewaySection(out, 'street', id), { grade: -9, maxTriangles: 16000 });
export const buildCloseup = outward((out) => buildCausewaySection(out, 'closeup', id), { grade: -9, maxTriangles: 64000 });
export const buildMaster = (out) => buildCausewaySection(out, 'master', id);
