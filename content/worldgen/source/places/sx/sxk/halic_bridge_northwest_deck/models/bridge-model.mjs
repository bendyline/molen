import { buildHalicComponent } from '../../halic_bridge/models/bridge-kit.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';

const id = 'halic_bridge_northwest_deck';
export const buildBridgeLevel = (out, level) => buildHalicComponent(out, level, id);
export const buildBridgeSkyline = layered(outward((out) => buildBridgeLevel(out, 'skyline')));
export const buildBridgeDistrict = outward((out) => buildBridgeLevel(out, 'district'));
export const buildBridgeStreet = outward((out) => buildBridgeLevel(out, 'street'));
export const buildBridgeCloseup = outward((out) => buildBridgeLevel(out, 'closeup'));
