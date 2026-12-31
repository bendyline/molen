// Brevard Museum of History & Natural Science: The Brevard Museum of History and Natural Science in Cocoa: single-storey yellow wings under dark red-brown hip roofs, a dark blue wave painted along the front wall beside the museum name, and a dark blue curved awning over the glass entrance.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'brevard_museum_of_history_natural_science',
  title: 'Brevard Museum of History & Natural Science',
  anchor: [-80.76326496,28.38693983],
  heading: -22.751,
  description: 'The Brevard Museum of History and Natural Science in Cocoa: single-storey yellow wings under dark red-brown hip roofs, a dark blue wave painted along the front wall beside the museum name, and a dark blue curved awning over the glass entrance.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'cdaa52', trim: 'e6dfc8', roof: '6e403a', base: '8a7a5a', glass: '2a3a42', door: '2a3440' },
  mat: { wall: 'stucco', roof: 'shingle_asphalt' },
  masses: [
    {
      of: { ring: [[-0.6,0.8],[-0.6,18.2],[31.2,15.6],[31.3,-0.9],[-0.6,-0.9]] },
      h: 4.3,
      floors: 1,
      face: 'blank',
      faces: { "2": { style: 'modern', bay: 6, w: 1.4, h: 1.2, sillAt: 0.3 } },
      base: { h: 0.25 },
      cornice: 'eaves',
      corniceColor: '5a6a80',
      roof: { type: 'hip', pitch: 24, over: 0.7 }
    },
    {
      of: { rect: [-14.5,-8.450000000000001,34,18.7,0] },
      h: 3.8,
      floors: 1,
      face: { style: 'modern', bay: 5, w: 1.4, h: 1.3, sillAt: 0.28 },
      base: { h: 0.25 },
      cornice: 'eaves',
      corniceColor: '5a6a80',
      roof: { type: 'hip', pitch: 22, over: 0.7, color: '8a4c40' }
    },
    {
      of: { rect: [10.7,-5.1,17.4,9,0] },
      h: 3.8,
      floors: 1,
      face: 'blank',
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 20, over: 0.5 },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'sheet',
      color: '243a5e',
      faces: [
        [[1.6,1.6500000000000001,18.093207547169808],[4.4,2.05,17.855471698113206],[4.4,3.1,17.855471698113206],[1.6,2.7,18.093207547169808]]
      ]
    },
    {
      t: 'sheet',
      color: '243a5e',
      faces: [
        [[4.4,2.05,17.855471698113206],[6.6,1.15,17.668679245283016],[6.6,2.2,17.668679245283016],[4.4,3.1,17.855471698113206]]
      ]
    },
    {
      t: 'sheet',
      color: '243a5e',
      faces: [
        [[6.6,1.15,17.668679245283016],[9,1.7499999999999998,17.464905660377354],[9,2.8,17.464905660377354],[6.6,2.2,17.668679245283016]]
      ]
    },
    {
      t: 'sheet',
      color: '243a5e',
      faces: [
        [[9,1.7499999999999998,17.464905660377354],[11.6,2.55,17.244150943396225],[11.6,3.6,17.244150943396225],[9,2.8,17.464905660377354]]
      ]
    },
    {
      t: 'sheet',
      color: '243a5e',
      faces: [
        [[11.6,2.55,17.244150943396225],[14.4,1.95,17.00641509433962],[14.4,3,17.00641509433962],[11.6,3.6,17.244150943396225]]
      ]
    },
    {
      t: 'sheet',
      color: '243a5e',
      faces: [
        [[14.4,1.95,17.00641509433962],[16.6,2.1500000000000004,16.819622641509433],[16.6,3.2,16.819622641509433],[14.4,3,17.00641509433962]]
      ]
    },
    {
      t: 'sign',
      at: [23.4,16.252264150943397],
      deg: -4.7,
      y: 2.25,
      h: 0.9,
      text: 'BREVARD MUSEUM',
      color: '243a5e',
      w: 11.5
    },
    {
      t: 'sign',
      at: [23.4,16.252264150943397],
      deg: -4.7,
      y: 1.55,
      h: 0.42,
      text: 'OF HISTORY & NATURAL SCIENCE',
      color: '243a5e',
      w: 11
    },
    { t: 'box', at: [9,2,17.504905660377357], size: [1.8,1.4,0.08], color: 'd8e0e4' },
    { t: 'door', at: [-0.68,6.5], deg: -90, w: 3, h: 2.7, lights: [3,1] },
    {
      t: 'sheet',
      color: '243a5e',
      faces: [
        [[-0.7,2.7,3],[-5.4,2.7,3],[-5.4,3.5,4.6],[-0.7,3.5,4.6]],
        [[-0.7,3.5,4.6],[-5.4,3.5,4.6],[-5.4,2.7,3],[-0.7,2.7,3]],
        [[-0.7,3.5,4.6],[-5.4,3.5,4.6],[-5.4,3.8,6.4],[-0.7,3.8,6.4]],
        [[-0.7,3.8,6.4],[-5.4,3.8,6.4],[-5.4,3.5,4.6],[-0.7,3.5,4.6]],
        [[-0.7,3.8,6.4],[-5.4,3.8,6.4],[-5.4,3.5,8.2],[-0.7,3.5,8.2]],
        [[-0.7,3.5,8.2],[-5.4,3.5,8.2],[-5.4,3.8,6.4],[-0.7,3.8,6.4]],
        [[-0.7,3.5,8.2],[-5.4,3.5,8.2],[-5.4,2.7,9.8],[-0.7,2.7,9.8]],
        [[-0.7,2.7,9.8],[-5.4,2.7,9.8],[-5.4,3.5,8.2],[-0.7,3.5,8.2]]
      ]
    },
    { t: 'box', at: [-5.3,0,3.05], size: [0.14,2.75,0.14], color: '2a2e36' },
    { t: 'box', at: [-5.3,0,9.7], size: [0.14,2.75,0.14], color: '2a2e36' },
    { t: 'flag', at: [-9,13], h: 8.5 }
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
