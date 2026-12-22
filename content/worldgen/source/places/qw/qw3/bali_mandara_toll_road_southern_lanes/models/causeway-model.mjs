import { buildCausewaySection } from '../../bali_mandara_toll_road/models/causeway-model.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const id = 'bali_mandara_toll_road_southern_lanes';
export const buildMaster = outward((out) => buildCausewaySection(out, 'master', id), { ground: ['pavement'] });
export const buildSkyline = outward((out) => buildCausewaySection(out, 'skyline', id), { ground: ['pavement'] });
export const buildDistrict = outward((out) => buildCausewaySection(out, 'district', id), { ground: ['pavement'] });
export const buildStreet = outward((out) => buildCausewaySection(out, 'street', id), { ground: ['pavement'] });
export const buildCloseup = outward((out) => buildCausewaySection(out, 'closeup', id), { ground: ['pavement'] });
