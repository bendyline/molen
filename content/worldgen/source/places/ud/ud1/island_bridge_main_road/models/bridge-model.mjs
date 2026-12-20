import {
  bridgeSurfaces,
  buildIslandComponent,
} from '../../island_bridge/models/island-bridge-kit.mjs';
import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';

export { bridgeSurfaces };
export const componentId = 'island_bridge_main_road';
export const buildBridgeLevel = layered((out, level = 'master') =>
  buildIslandComponent(out, level, componentId),
);
export const buildBridgeSkyline = layered((out) => buildBridgeLevel(out, 'skyline'));
export const buildBridgeDistrict = layered((out) => buildBridgeLevel(out, 'district'));
export const buildBridgeStreet = layered((out) => buildBridgeLevel(out, 'street'));
export const buildBridgeCloseup = layered((out) => buildBridgeLevel(out, 'closeup'));
