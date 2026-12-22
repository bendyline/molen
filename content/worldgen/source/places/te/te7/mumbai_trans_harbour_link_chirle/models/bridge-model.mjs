import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { buildBridgeSection } from '../../mumbai_trans_harbour_link/models/bridge-model.mjs';

const id = 'mumbai_trans_harbour_link_chirle';
export const buildSkyline = outward((out) => buildBridgeSection(out, 'skyline', id), { grade: -3, maxTriangles: 1000 });
export const buildDistrict = outward((out) => buildBridgeSection(out, 'district', id), { grade: -3, maxTriangles: 4000 });
export const buildStreet = outward((out) => buildBridgeSection(out, 'street', id), { grade: -3, maxTriangles: 16000 });
export const buildCloseup = outward((out) => buildBridgeSection(out, 'closeup', id), { grade: -3, maxTriangles: 64000 });
export const buildMaster = (out) => buildBridgeSection(out, 'master', id);
