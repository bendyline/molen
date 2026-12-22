import { buildHalicComponent } from '../../halic_bridge/models/bridge-kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const id = 'halic_bridge_southeast_deck';
export const buildBridgeLevel = (out, level) => buildHalicComponent(out, level, id);
export const buildBridgeSkyline = outward((out) => buildBridgeLevel(out, 'skyline'), { ground: ['roadway'], maxTriangles: 1000 });
export const buildBridgeDistrict = outward((out) => buildBridgeLevel(out, 'district'), { ground: ['roadway'] });
export const buildBridgeStreet = outward((out) => buildBridgeLevel(out, 'street'), { ground: ['roadway'] });
export const buildBridgeCloseup = outward((out) => buildBridgeLevel(out, 'closeup'), { ground: ['roadway'] });
