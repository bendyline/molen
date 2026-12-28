import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { buildCausewaySection } from '../../bali_mandara_toll_road/models/causeway-model.mjs';
import { distantDeck } from '../../bali_mandara_toll_road/models/skyline-deck.mjs';

const id = 'bali_mandara_toll_road_airport_interchange';
export const buildMaster = (out) => buildCausewaySection(out, 'master', id);
export const buildSkyline = distantDeck(id);
export const buildDistrict = outward((out) => buildCausewaySection(out, 'district', id), { grade: -2, maxTriangles: 4000 });
export const buildStreet = outward((out) => buildCausewaySection(out, 'street', id), { grade: -2, maxTriangles: 16000 });
export const buildCloseup = outward((out) => buildCausewaySection(out, 'closeup', id), { grade: -2, maxTriangles: 64000 });
