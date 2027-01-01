// Shung Ye Museum of Formosan Aborigines: The Shung Ye Museum of Formosan Aborigines in Taipei: a narrow grey granite front with a splayed stone cheek and a heavy top frame around a tall blue glass wall, one tall carved pale column standing before it, and a carved band over the door.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'shung_ye_museum_of_formosan_aborigines',
  title: 'Shung Ye Museum of Formosan Aborigines',
  anchor: [121.55205997,25.10097779],
  heading: 57.995,
  description: 'The Shung Ye Museum of Formosan Aborigines in Taipei: a narrow grey granite front with a splayed stone cheek and a heavy top frame around a tall blue glass wall, one tall carved pale column standing before it, and a carved band over the door.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[6.59,5.89],[6.42,2.6],[12.12,2.66],[12.01,-3.79],[6.9,-3.8],[6.93,-5.37],[-12.64,-5.17],[-12.47,5.78]] }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'b4b1aa', trim: 'cfccc4', roof: '77756f', base: '55534f', glass: '3f6a9a', door: '2a2f33', wall2: '55534f' },
  mat: { wall: 'stone_granite', wall2: 'stone_granite', roof: 'membrane', trim: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 14,
      floors: 4,
      face: { style: 'modern', bay: 3.2, w: 1.4 },
      faces: { "6": 'blank' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    { t: 'relief', mass: 0, edge: 6, u: 0.56, y: 4, w: 7.4, h: 9.4, d: 0.12, slot: 'glass', color: '3f6a9a' },
    {
      t: 'rods',
      color: 'd8d6cf',
      lines: [
        [[-12.72,4,-3.6],[-12.72,13.4,-3.6],0.05],
        [[-12.72,4,-2],[-12.72,13.4,-2],0.05],
        [[-12.72,4,-0.4],[-12.72,13.4,-0.4],0.05],
        [[-12.72,4,1.2],[-12.72,13.4,1.2],0.05],
        [[-12.72,4,2.8],[-12.72,13.4,2.8],0.05],
        [[-12.72,5.6,-3.6],[-12.72,5.6,2.9],0.05],
        [[-12.72,7.2,-3.6],[-12.72,7.2,2.9],0.05],
        [[-12.72,8.8,-3.6],[-12.72,8.8,2.9],0.05],
        [[-12.72,10.4,-3.6],[-12.72,10.4,2.9],0.05],
        [[-12.72,12,-3.6],[-12.72,12,2.9],0.05],
        [[-12.72,13.4,-3.6],[-12.72,13.4,2.9],0.05]
      ]
    },
    {
      t: 'sheet',
      color: 'aaa7a0',
      faces: [
        [[-13.9,0,-5],[-13.9,0,-2.2],[-12.75,12.6,-3.6],[-12.75,12.6,-5]],
        [[-13.9,0,-2.2],[-12.6,0,-2.2],[-12.6,12.6,-3.6],[-12.75,12.6,-3.6]],
        [[-12.6,0,-5],[-13.9,0,-5],[-12.75,12.6,-5],[-12.6,12.6,-5]]
      ]
    },
    { t: 'box', at: [-13.3,12.9,0.3], size: [1.8,1.5,11.4], slot: 'trim' },
    { t: 'box', at: [-13,4,4.9], size: [1,9,1.4], slot: 'trim' },
    { t: 'turned', at: [-14.2,1.3], layers: [[0,0.75],[0.6,0.62],[13,0.55],[13.2,0.75]], color: 'd6d3c9' },
    { t: 'box', at: [-13.5,3,0.4], size: [1.6,1.6,9.6], color: '8f9296' },
    { t: 'box', at: [-14.36,3.35,-3.4], size: [0.1,0.9,0.9], color: 'c4c6c6' },
    { t: 'box', at: [-14.36,3.35,-1.6], size: [0.1,0.9,0.9], color: 'c4c6c6' },
    { t: 'box', at: [-14.36,3.35,2.6], size: [0.1,0.9,0.9], color: 'c4c6c6' },
    { t: 'relief', mass: 0, edge: 6, u: 0.45, y: 0.1, w: 6, h: 2.9, d: 0.1, slot: 'door' },
    { t: 'box', at: [-12.95,0,4.4], size: [0.3,4.4,2], color: '3a5f8e' }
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
