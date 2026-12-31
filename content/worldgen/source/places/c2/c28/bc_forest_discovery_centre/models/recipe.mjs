// BC Forest Discovery Centre: The forest museum near Duncan: a long timber hall with a low gabled roof, with the logging railway beside it, a black geared Shay steam locomotive with a flared stack and the little yellow locomotive named Sandy.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bc_forest_discovery_centre',
  title: 'BC Forest Discovery Centre',
  anchor: [-123.7151917,48.8021856],
  heading: 0.010411,
  description: 'The forest museum near Duncan: a long timber hall with a low gabled roof, with the logging railway beside it, a black geared Shay steam locomotive with a flared stack and the little yellow locomotive named Sandy.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 8,
  ground: false,
  tone: { wall: '8a5a3c', trim: 'd8d0bc', roof: '4f5e50', base: '6a6258', glass: '2e383c', door: '3c2c20' },
  mat: { wall: 'wood_vertical', roof: 'metal_standing_seam', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { rect: [0.8999999999999995,-5.050000000000001,24.4,34.5,0] },
      h: 4.6,
      floors: 1,
      face: { style: 'cottage', bay: 4.2, w: 1.4, h: 0.45, sillAt: 0.3, frame: 'e8e4d8', glass: '2e383c' },
      base: { h: 0.4, out: 0.06 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.6, gableColor: '8a5a3c', maxGable: 26 }
    },
    {
      of: { rect: [-5.6000000000000005,17.25,11.4,10.100000000000001,0] },
      h: 3.8,
      floors: 1,
      face: { style: 'cottage', bay: 4.2, w: 1.4, h: 0.45, sillAt: 0.3, frame: 'e8e4d8', glass: '2e383c' },
      base: { h: 0.4, out: 0.06 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.6, gableColor: '8a5a3c', maxGable: 26 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, w: 4, h: 3.6 },
    { t: 'box', at: [-2,0,-29], size: [17,0.15,2], color: '54463a', deg: 0, near: 1 },
    { t: 'box', at: [-2,1,-29], size: [13,0.45,2.2], color: '1c1c1e', deg: 0 },
    { t: 'rods', color: '222226', lines: [[[-3,2.6,-29],[3,2.6,-29],0.95]] },
    {
      t: 'rods',
      color: '222226',
      lines: [
        [[2.2,3.4,-29],[2.2,4.4,-29],0.3],
        [[2.2,4.4,-29],[2.2,5.2,-29],0.62],
        [[0.20000000000000018,3.3,-29],[0.20000000000000018,4.3,-29],0.45],
        [[-1.4,3.3,-29],[-1.4,4.2,-29],0.42]
      ]
    },
    { t: 'box', at: [-4.4,1.45,-29], size: [2.6,2.9,2.8], color: '1e1e22', deg: 0 },
    { t: 'box', at: [-4.4,4.35,-29], size: [3,0.2,3], color: '2c2a2a', deg: 0 },
    { t: 'box', at: [-4.4,3,-27.57], size: [0.8,0.9,0.04], color: '8a3428', deg: 0, near: 1 },
    { t: 'box', at: [-4.4,3,-30.43], size: [0.8,0.9,0.04], color: '8a3428', deg: 0, near: 1 },
    { t: 'box', at: [-7.6,1.45,-29], size: [3.4,1.9,2.7], color: '222226', deg: 0 },
    { t: 'box', at: [-7.6,2.1,-27.63], size: [2,0.8,0.04], color: 'b83a30', deg: 0, near: 1 },
    { t: 'box', at: [3.5999999999999996,2.9,-29], size: [0.6,0.7,0.7], color: 'e8e4d0', deg: 0, near: 1 },
    { t: 'rods', near: 1, color: '33282a', lines: [[[-7.8,0.65,-30.24],[-7.8,0.65,-30.06],0.62]] },
    { t: 'rods', near: 1, color: '33282a', lines: [[[-7.8,0.65,-27.94],[-7.8,0.65,-27.76],0.62]] },
    { t: 'rods', near: 1, color: '33282a', lines: [[[-6.4,0.65,-30.24],[-6.4,0.65,-30.06],0.62]] },
    { t: 'rods', near: 1, color: '33282a', lines: [[[-6.4,0.65,-27.94],[-6.4,0.65,-27.76],0.62]] },
    { t: 'rods', near: 1, color: '33282a', lines: [[[1.4,0.65,-30.24],[1.4,0.65,-30.06],0.62]] },
    { t: 'rods', near: 1, color: '33282a', lines: [[[1.4,0.65,-27.94],[1.4,0.65,-27.76],0.62]] },
    { t: 'rods', near: 1, color: '33282a', lines: [[[2.8,0.65,-30.24],[2.8,0.65,-30.06],0.62]] },
    { t: 'rods', near: 1, color: '33282a', lines: [[[2.8,0.65,-27.94],[2.8,0.65,-27.76],0.62]] },
    { t: 'box', at: [15,0.8,-29], size: [5,0.5,2.2], color: '222224', deg: 0 },
    { t: 'box', at: [14.1,1.3,-29], size: [2.8,1.3,1.6], color: 'd8c270', deg: 0 },
    { t: 'box', at: [16.5,1.3,-29], size: [1.8,2.7,2.2], color: 'd8c270', deg: 0 },
    { t: 'box', at: [16.5,4,-29], size: [2.1,0.18,2.5], color: '33302e', deg: 0 },
    { t: 'box', at: [16.5,2.8,-30.13], size: [1.2,0.9,0.04], deg: 0, near: 1, slot: 'glass' },
    { t: 'box', at: [16.5,2.8,-27.87], size: [1.2,0.9,0.04], deg: 0, near: 1, slot: 'glass' },
    { t: 'rods', color: '222224', lines: [[[13.4,2.6,-29],[13.4,3.6,-29],0.18]] },
    { t: 'rods', near: 1, color: '2a2426', lines: [[[13.5,0.55,-30.13],[13.5,0.55,-29.970000000000002],0.5]] },
    { t: 'rods', near: 1, color: '2a2426', lines: [[[13.5,0.55,-28.029999999999998],[13.5,0.55,-27.87],0.5]] },
    { t: 'rods', near: 1, color: '2a2426', lines: [[[16.2,0.55,-30.13],[16.2,0.55,-29.970000000000002],0.5]] },
    { t: 'rods', near: 1, color: '2a2426', lines: [[[16.2,0.55,-28.029999999999998],[16.2,0.55,-27.87],0.5]] }
  ],
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
