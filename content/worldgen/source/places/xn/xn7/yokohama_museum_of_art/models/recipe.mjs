// Yokohama Museum of Art: The Yokohama Museum of Art by Kenzo Tange: a long symmetrical front of pale granite with a colonnade and square panels, a glass pyramid on tall columns over the entrance, and a stepped central tower with a curved gallery behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'yokohama_museum_of_art',
  title: 'Yokohama Museum of Art',
  anchor: [139.63056701,35.4570706],
  heading: 56.575,
  description: 'The Yokohama Museum of Art by Kenzo Tange: a long symmetrical front of pale granite with a colonnade and square panels, a glass pyramid on tall columns over the entrance, and a stepped central tower with a curved gallery behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-89.09,-33.01],[-89.29,26.02],[-73.1,26.21],[-73.19,21.49],[-57,21.69],[-56.98,26.06],[-15.15,26.28],[-12.38,29.57],[-8.58,31.78],[-4.6,33.24],[0.06,33.7],[4.71,33.27],[12.86,29.32],[16.28,26.33],[56.14,26.42],[56.12,22.04],[73.13,21.89],[73.21,26.61],[89.54,26.6],[89.66,-32.76],[73.47,-32.95],[73.2,9.41],[54.25,9.43],[58.15,7.93],[60.17,5.77],[61.77,3.33],[62.36,0.22],[61.94,-2.68],[60.65,-5.57],[58.48,-7.59],[55.91,-8.99],[55.91,-23.56],[5.86,-23.67],[5.76,-29.27],[-5.3,-29.28],[-5.4,-23.82],[-56.13,-23.78],[-56.12,-7.46],[-63.11,-0.41],[-56.26,6.43],[-56.25,8.19],[-73.25,8.34],[-73.31,-33.08]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'cfc6b6', trim: 'e2dccf', roof: '77787a', base: '9a9288', glass: '3b4c5a', door: '2a3c6a', wall2: 'c2a898' },
  mat: { wall: 'stone_granite', wall2: 'stone_granite', roof: 'membrane', trim: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 15,
      floors: [6,9],
      face: 'blank',
      courses: [1],
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [0,-12,44,18,0] },
      y: 0.02,
      h: 30,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [-16,-12,13,19,0] },
      y: 30,
      h: 5.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [16,-12,13,19,0] },
      y: 30,
      h: 5.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    }
  ],
  parts: [
    { t: 'box', at: [-18,0,27.6], size: [1.2,5.6,1.2], slot: 'trim' },
    { t: 'box', at: [-20.2,0,26.5], size: [3,4.4,0.16], slot: 'glass', color: '3a3f44', near: 1 },
    { t: 'box', at: [-22.4,0,27.6], size: [1.2,5.6,1.2], slot: 'trim' },
    { t: 'box', at: [-24.599999999999998,0,26.5], size: [3,4.4,0.16], slot: 'glass', color: '3a3f44', near: 1 },
    { t: 'box', at: [-26.8,0,27.6], size: [1.2,5.6,1.2], slot: 'trim' },
    { t: 'box', at: [-29,0,26.5], size: [3,4.4,0.16], slot: 'glass', color: '3a3f44', near: 1 },
    { t: 'box', at: [-31.200000000000003,0,27.6], size: [1.2,5.6,1.2], slot: 'trim' },
    { t: 'box', at: [-33.400000000000006,0,26.5], size: [3,4.4,0.16], slot: 'glass', color: '3a3f44', near: 1 },
    { t: 'box', at: [-35.6,0,27.6], size: [1.2,5.6,1.2], slot: 'trim' },
    { t: 'box', at: [-37.800000000000004,0,26.5], size: [3,4.4,0.16], slot: 'glass', color: '3a3f44', near: 1 },
    { t: 'box', at: [-40,0,27.6], size: [1.2,5.6,1.2], slot: 'trim' },
    { t: 'box', at: [-42.2,0,26.5], size: [3,4.4,0.16], slot: 'glass', color: '3a3f44', near: 1 },
    { t: 'box', at: [-44.400000000000006,0,27.6], size: [1.2,5.6,1.2], slot: 'trim' },
    { t: 'box', at: [-46.60000000000001,0,26.5], size: [3,4.4,0.16], slot: 'glass', color: '3a3f44', near: 1 },
    { t: 'box', at: [-48.800000000000004,0,27.6], size: [1.2,5.6,1.2], slot: 'trim' },
    { t: 'box', at: [-51.00000000000001,0,26.5], size: [3,4.4,0.16], slot: 'glass', color: '3a3f44', near: 1 },
    { t: 'box', at: [-53.2,0,27.6], size: [1.2,5.6,1.2], slot: 'trim' },
    { t: 'box', at: [-55.400000000000006,0,26.5], size: [3,4.4,0.16], slot: 'glass', color: '3a3f44', near: 1 },
    { t: 'box', at: [18,0,27.6], size: [1.2,5.6,1.2], slot: 'trim' },
    { t: 'box', at: [20.2,0,26.5], size: [3,4.4,0.16], slot: 'glass', color: '3a3f44', near: 1 },
    { t: 'box', at: [22.4,0,27.6], size: [1.2,5.6,1.2], slot: 'trim' },
    { t: 'box', at: [24.599999999999998,0,26.5], size: [3,4.4,0.16], slot: 'glass', color: '3a3f44', near: 1 },
    { t: 'box', at: [26.8,0,27.6], size: [1.2,5.6,1.2], slot: 'trim' },
    { t: 'box', at: [29,0,26.5], size: [3,4.4,0.16], slot: 'glass', color: '3a3f44', near: 1 },
    { t: 'box', at: [31.200000000000003,0,27.6], size: [1.2,5.6,1.2], slot: 'trim' },
    { t: 'box', at: [33.400000000000006,0,26.5], size: [3,4.4,0.16], slot: 'glass', color: '3a3f44', near: 1 },
    { t: 'box', at: [35.6,0,27.6], size: [1.2,5.6,1.2], slot: 'trim' },
    { t: 'box', at: [37.800000000000004,0,26.5], size: [3,4.4,0.16], slot: 'glass', color: '3a3f44', near: 1 },
    { t: 'box', at: [40,0,27.6], size: [1.2,5.6,1.2], slot: 'trim' },
    { t: 'box', at: [42.2,0,26.5], size: [3,4.4,0.16], slot: 'glass', color: '3a3f44', near: 1 },
    { t: 'box', at: [44.400000000000006,0,27.6], size: [1.2,5.6,1.2], slot: 'trim' },
    { t: 'box', at: [46.60000000000001,0,26.5], size: [3,4.4,0.16], slot: 'glass', color: '3a3f44', near: 1 },
    { t: 'box', at: [48.800000000000004,0,27.6], size: [1.2,5.6,1.2], slot: 'trim' },
    { t: 'box', at: [51.00000000000001,0,26.5], size: [3,4.4,0.16], slot: 'glass', color: '3a3f44', near: 1 },
    { t: 'box', at: [53.2,0,27.6], size: [1.2,5.6,1.2], slot: 'trim' },
    { t: 'box', at: [55.400000000000006,0,26.5], size: [3,4.4,0.16], slot: 'glass', color: '3a3f44', near: 1 },
    { t: 'box', at: [-35.6,5.6,27.3], size: [38,1,2.2], slot: 'trim' },
    { t: 'box', at: [35.6,5.6,27.3], size: [38,1,2.2], slot: 'trim' },
    { t: 'box', at: [-20,8.6,26.45], size: [3.2,3.2,0.18], color: 'b4a48e', near: 1 },
    { t: 'box', at: [-20,9.5,26.6], size: [1.4,1.4,0.14], color: '8e7e6c', near: 2 },
    { t: 'box', at: [-26.4,8.6,26.45], size: [3.2,3.2,0.18], color: 'b4a48e', near: 1 },
    { t: 'box', at: [-26.4,9.5,26.6], size: [1.4,1.4,0.14], color: '8e7e6c', near: 2 },
    { t: 'box', at: [-32.8,8.6,26.45], size: [3.2,3.2,0.18], color: 'b4a48e', near: 1 },
    { t: 'box', at: [-32.8,9.5,26.6], size: [1.4,1.4,0.14], color: '8e7e6c', near: 2 },
    { t: 'box', at: [-39.2,8.6,26.45], size: [3.2,3.2,0.18], color: 'b4a48e', near: 1 },
    { t: 'box', at: [-39.2,9.5,26.6], size: [1.4,1.4,0.14], color: '8e7e6c', near: 2 },
    { t: 'box', at: [-45.6,8.6,26.45], size: [3.2,3.2,0.18], color: 'b4a48e', near: 1 },
    { t: 'box', at: [-45.6,9.5,26.6], size: [1.4,1.4,0.14], color: '8e7e6c', near: 2 },
    { t: 'box', at: [-52,8.6,26.45], size: [3.2,3.2,0.18], color: 'b4a48e', near: 1 },
    { t: 'box', at: [-52,9.5,26.6], size: [1.4,1.4,0.14], color: '8e7e6c', near: 2 },
    { t: 'box', at: [20,8.6,26.45], size: [3.2,3.2,0.18], color: 'b4a48e', near: 1 },
    { t: 'box', at: [20,9.5,26.6], size: [1.4,1.4,0.14], color: '8e7e6c', near: 2 },
    { t: 'box', at: [26.4,8.6,26.45], size: [3.2,3.2,0.18], color: 'b4a48e', near: 1 },
    { t: 'box', at: [26.4,9.5,26.6], size: [1.4,1.4,0.14], color: '8e7e6c', near: 2 },
    { t: 'box', at: [32.8,8.6,26.45], size: [3.2,3.2,0.18], color: 'b4a48e', near: 1 },
    { t: 'box', at: [32.8,9.5,26.6], size: [1.4,1.4,0.14], color: '8e7e6c', near: 2 },
    { t: 'box', at: [39.2,8.6,26.45], size: [3.2,3.2,0.18], color: 'b4a48e', near: 1 },
    { t: 'box', at: [39.2,9.5,26.6], size: [1.4,1.4,0.14], color: '8e7e6c', near: 2 },
    { t: 'box', at: [45.6,8.6,26.45], size: [3.2,3.2,0.18], color: 'b4a48e', near: 1 },
    { t: 'box', at: [45.6,9.5,26.6], size: [1.4,1.4,0.14], color: '8e7e6c', near: 2 },
    { t: 'box', at: [52,8.6,26.45], size: [3.2,3.2,0.18], color: 'b4a48e', near: 1 },
    { t: 'box', at: [52,9.5,26.6], size: [1.4,1.4,0.14], color: '8e7e6c', near: 2 },
    { t: 'turned', at: [-5.5,36], layers: [[0,0.95],[17,0.95]], color: 'c2a898' },
    { t: 'turned', at: [5.5,36], layers: [[0,0.95],[17,0.95]], color: 'c2a898' },
    { t: 'turned', at: [-5.5,44], layers: [[0,0.95],[17,0.95]], color: 'c2a898' },
    { t: 'turned', at: [5.5,44], layers: [[0,0.95],[17,0.95]], color: 'c2a898' },
    { t: 'boxes', slot: 'trim', at: [[0,17,40,13.4,1.2,10.6]] },
    { t: 'prism', of: { rect: [0,40,14,11,0] }, h: 6.2, y: 18.2, inset: 5.3, slot: 'glass', top: '8ea8b4' },
    {
      t: 'rods',
      color: 'dfe4e4',
      lines: [
        [[-7,18.3,45.5],[-1.7,24.5,40.2],0.14],
        [[7,18.3,45.5],[1.7,24.5,40.2],0.14],
        [[0,18.3,45.6],[0,24.5,40.3],0.1],
        [[-7,18.3,34.5],[-1.7,24.5,39.8],0.14],
        [[7,18.3,34.5],[1.7,24.5,39.8],0.14]
      ]
    },
    { t: 'box', at: [0,6,33.8], size: [8,10,0.3], slot: 'glass' },
    { t: 'box', at: [0,0,33.6], size: [6,5,0.4], slot: 'door' },
    { t: 'turned', at: [0,-3.4], layers: [[19,4],[22,7.4],[26,7.4],[27,6]], color: 'bfc4c4' },
    { t: 'turned', at: [0,-3.4], layers: [[23,7.5],[25,7.5]], color: '3b4c5a' },
    { t: 'relief', mass: 1, edge: 0, x: 6, y: 19, w: 2.6, h: 8, d: 0.12, slot: 'glass' },
    { t: 'relief', mass: 1, edge: 0, x: 38, y: 19, w: 2.6, h: 8, d: 0.12, slot: 'glass' }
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
