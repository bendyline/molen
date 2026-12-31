// Musgrave Telegraph Station: The former Musgrave telegraph station on Cape York, now a roadhouse: a high timber house on stumps with a closed-in upper verandah of many windows, partly enclosed below, under a broad hipped iron roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'musgrave_telegraph_station',
  title: 'Musgrave Telegraph Station',
  anchor: [143.503556,-14.7810917],
  heading: -84.5,
  description: 'The former Musgrave telegraph station on Cape York, now a roadhouse: a high timber house on stumps with a closed-in upper verandah of many windows, partly enclosed below, under a broad hipped iron roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[0,-6.51],[-6.96,-6.42],[-6.81,10.09],[7.37,9.89],[7.4,-11],[-0.13,-10.86]]}], parts: [] };

const design = {
  front: 3,
  tone: { wall: 'd6c99c', trim: 'eee9d8', roof: 'b4b4ae', base: '6a5a48', door: '6a4b34', glass: '3f4a50' },
  mat: { wall: 'wood_painted_lap', roof: 'metal_standing_seam' },
  masses: [
    {
      of: 'plan',
      grow: -0.6,
      h: 2.6,
      floors: 1,
      color: 'c3b690',
      face: { bay: 3.4, w: 1.2, h: 1.2, sillAt: 0.35 },
      faces: { "3": 'blank' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      y: 2.6,
      h: 3.2,
      floors: 1,
      face: { style: 'modern', bay: 1.25, w: 1.02, h: 1.6, sillAt: 0.34, lights: [2,2] },
      base: false,
      courses: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 24, over: 0.8, color: 'b4b4ae' }
    }
  ],
  parts: [
    {
      t: 'boxes',
      color: '5a4a3a',
      at: [[7.25,0,-9,0.24,2.62,0.24,0],[7.25,0,-3.5,0.24,2.62,0.24,0],[7.25,0,2,0.24,2.62,0.24,0],[7.25,0,7.5,0.24,2.62,0.24,0]]
    },
    { t: 'door', mass: 0, edge: 3, w: 1.3, h: 2.2 },
    { t: 'canopy', mass: 1, edge: 4, w: 2.4, depth: 0.8, y: 2.3, color: 'b4b4ae' },
    { t: 'canopy', mass: 1, edge: 2, w: 2.4, depth: 0.8, y: 2.3, color: 'b4b4ae' },
    { t: 'bands', mass: 1, ys: [0.05], h: 0.25, out: 0.06, color: '8b7a5a' },
    { t: 'box', at: [7.6,5.75,-0.6], size: [0.12,0.95,9.4], color: 'a9a9a2' },
    { t: 'sign', at: [7.68,-0.6], deg: -90, y: 5.95, h: 0.65, text: 'MUSGRAVE', color: '8a3328', w: 8.6, d: 0.03 },
    { t: 'turned', at: [0,-1], layers: [[7.4,0.25],[9.1,0.2],[9.2,0.34],[9.4,0.06]], color: 'c8cac6', near: 1 },
    { t: 'turned', at: [0,4], layers: [[7.4,0.25],[9.1,0.2],[9.2,0.34],[9.4,0.06]], color: 'c8cac6', near: 1 },
    {
      t: 'rods',
      near: 1,
      color: '8a857a',
      lines: [
        [[13,0,-12],[13,1.2,-12],0.05],
        [[13,0,-12],[13,1.2,-12],0.05],
        [[13,0,-9],[13,1.2,-9],0.05],
        [[13,0,-6],[13,1.2,-6],0.05],
        [[13,0,-3],[13,1.2,-3],0.05],
        [[13,0,0],[13,1.2,0],0.05],
        [[13,0,3],[13,1.2,3],0.05],
        [[13,0,6],[13,1.2,6],0.05],
        [[13,0,9],[13,1.2,9],0.05],
        [[13,0,12],[13,1.2,12],0.05],
        [[13,1.1,-12],[13,1.1,12],0.03],
        [[13,0.6,-12],[13,0.6,12],0.02]
      ]
    }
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
