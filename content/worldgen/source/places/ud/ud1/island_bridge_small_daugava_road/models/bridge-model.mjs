import { layered } from '../../../../../../../../packages/worldgen/scripts/layered-faces.mjs';
import {
  bridgeSurfaces,
  buildIslandComponent,
} from '../../island_bridge/models/island-bridge-kit.mjs';

export { bridgeSurfaces };
export const componentId = 'island_bridge_small_daugava_road';
export const buildBridgeLevel = (out, level = 'master') =>
  buildIslandComponent(out, level, componentId);
const surfaceOrder = { over: ['concrete', 'mark'] };
export const buildBridgeSkyline = layered((out) => buildBridgeLevel(out, 'skyline'), surfaceOrder);
export const buildBridgeDistrict = layered((out) => buildBridgeLevel(out, 'district'), surfaceOrder);
export const buildBridgeStreet = layered((out) => buildBridgeLevel(out, 'street'), surfaceOrder);
export const buildBridgeCloseup = layered((out) => buildBridgeLevel(out, 'closeup'), surfaceOrder);
