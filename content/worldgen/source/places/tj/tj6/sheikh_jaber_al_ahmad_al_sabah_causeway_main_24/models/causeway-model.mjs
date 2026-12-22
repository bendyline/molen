import { buildCausewaySection } from '../../../tj4/sheikh_jaber_al_ahmad_al_sabah_causeway/models/causeway-model.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const id = 'sheikh_jaber_al_ahmad_al_sabah_causeway_main_24';
export const buildSkyline = outward((out) => buildCausewaySection(out, 'skyline', id));
export const buildDistrict = outward((out) => buildCausewaySection(out, 'district', id));
export const buildStreet = outward((out) => buildCausewaySection(out, 'street', id));
export const buildCloseup = outward((out) => buildCausewaySection(out, 'closeup', id));
export const buildMaster = outward((out) => buildCausewaySection(out, 'master', id));
