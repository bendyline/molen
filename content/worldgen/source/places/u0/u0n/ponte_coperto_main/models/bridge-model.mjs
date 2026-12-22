import { buildCopertoComponent, surfacesById } from '../../ponte_coperto/models/kit.mjs';
import { outward } from '../../../../../../../../packages/worldgen/scripts/outward-faces.mjs';
export const componentId = 'ponte_coperto_main';
export const bridgeSurfaces = surfacesById[componentId];
export const buildBridgeLevel = (out, level = 'master') =>
  buildCopertoComponent(out, level, componentId);
export const buildBridgeSkyline = outward((out) => buildBridgeLevel(out, 'skyline'), { ground: ['road'], maxTriangles: 1000 });
export const buildBridgeDistrict = outward((out) => buildBridgeLevel(out, 'district'), { ground: ['road'] });
export const buildBridgeStreet = outward((out) => buildBridgeLevel(out, 'street'), { ground: ['road'] });
export const buildBridgeCloseup = outward((out) => buildBridgeLevel(out, 'closeup'), { ground: ['road'] });
