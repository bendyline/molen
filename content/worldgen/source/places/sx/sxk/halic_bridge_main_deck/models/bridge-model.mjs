import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
import { buildHalicComponent } from '../../halic_bridge/models/bridge-kit.mjs';

const id = 'halic_bridge_main_deck';
export const buildBridgeLevel = (out, level) => buildHalicComponent(out, level, id);
export const buildBridgeSkyline = layered(outward((out) => buildBridgeLevel(out, 'skyline'), { grade: -3, maxTriangles: 1000 }));
export const buildBridgeDistrict = outward((out) => buildBridgeLevel(out, 'district'), { grade: -3, maxTriangles: 4000 });
export const buildBridgeStreet = outward((out) => buildBridgeLevel(out, 'street'), { grade: -3, maxTriangles: 16000 });
export const buildBridgeCloseup = outward((out) => buildBridgeLevel(out, 'closeup'), { grade: -3, maxTriangles: 64000 });
