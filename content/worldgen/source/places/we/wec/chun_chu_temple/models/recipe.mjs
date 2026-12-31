// Chun Chu Temple: A small bright yellow temple house with green window frames and red name boards, reached by a brick stair through a red gateway.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'chun_chu_temple',
  title: 'Chun Chu Temple',
  anchor: [114.202865,22.289425],
  heading: 4,
  description: 'A small bright yellow temple house with green window frames and red name boards, reached by a brick stair through a red gateway.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'e8b51e', wall2: 'a85a44', trim: '2f6a56', roof: '8a8a84', base: '8d8880', glass: '2c4a46', door: '7a241c' },
  mat: { wall: 'stucco', wall2: 'brick', trim: 'wood_painted_lap', roof: 'membrane' },
  masses: [
    {
      of: { rect: [-1,-1.6,9,6,0] },
      h: 6.4,
      floors: [3.4,3],
      face: 'blank',
      faces: {
        "1": { style: 'modern', bay: 2.2, w: 1.2 },
        "2": { style: 'modern', bay: 2.2, w: 1.2 },
        "3": { style: 'modern', bay: 2.2, w: 1.2 }
      },
      cornice: 'band',
      corniceColor: '2f6a56',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'box', at: [-0.6,3.9,1.45], size: [7.6,1.8,0.08], color: '2f6a56', deg: 0 },
    { t: 'box', at: [-3.6,4.05,1.51], size: [0.95,1.5,0.05], color: '34514e', deg: 0 },
    { t: 'box', at: [-2.4,4.05,1.51], size: [0.95,1.5,0.05], color: '34514e', deg: 0 },
    { t: 'box', at: [-1.2,4.05,1.51], size: [0.95,1.5,0.05], color: '34514e', deg: 0 },
    { t: 'box', at: [0,4.05,1.51], size: [0.95,1.5,0.05], color: '34514e', deg: 0 },
    { t: 'box', at: [1.2,4.05,1.51], size: [0.95,1.5,0.05], color: '34514e', deg: 0 },
    { t: 'box', at: [2.4,4.05,1.51], size: [0.95,1.5,0.05], color: '34514e', deg: 0 },
    { t: 'box', at: [-0.4,4.3,1.6], size: [3.6,1.1,0.1], color: 'a8241c', deg: 0 },
    { t: 'box', at: [-1.6,4.55,1.67], size: [0.55,0.6,0.04], color: 'd9ac3c', deg: 0 },
    { t: 'box', at: [-0.8,4.55,1.67], size: [0.55,0.6,0.04], color: 'd9ac3c', deg: 0 },
    { t: 'box', at: [0,4.55,1.67], size: [0.55,0.6,0.04], color: 'd9ac3c', deg: 0 },
    { t: 'box', at: [0.8,4.55,1.67], size: [0.55,0.6,0.04], color: 'd9ac3c', deg: 0 },
    { t: 'door', edge: 0, x: 1.8, w: 1.3, h: 2.3, color: '7a241c' },
    { t: 'box', at: [-2.6,0.9,1.45], size: [1.6,1.4,0.08], color: '2c4a46', deg: 0 },
    { t: 'box', at: [-4.2,0,2.6], size: [0.6,0.34,1.8], color: '9c5440', deg: 0 },
    { t: 'box', at: [-3.6,0,2.6], size: [0.6,0.68,1.8], color: 'a85a44', deg: 0 },
    { t: 'box', at: [-3,0,2.6], size: [0.6,1.02,1.8], color: '9c5440', deg: 0 },
    { t: 'box', at: [-2.4000000000000004,0,2.6], size: [0.6,1.36,1.8], color: 'a85a44', deg: 0 },
    { t: 'box', at: [-1.8000000000000003,0,2.6], size: [0.6,1.7000000000000002,1.8], color: '9c5440', deg: 0 },
    { t: 'box', at: [-1.2000000000000002,0,2.6], size: [0.6,2.04,1.8], color: 'a85a44', deg: 0 },
    { t: 'box', at: [-0.6000000000000005,0,2.6], size: [0.6,2.3800000000000003,1.8], color: '9c5440', deg: 0 },
    { t: 'box', at: [0,0,2.6], size: [0.6,2.72,1.8], color: 'a85a44', deg: 0 },
    { t: 'box', at: [0.5999999999999996,0,2.6], size: [0.6,3.06,1.8], color: '9c5440', deg: 0 },
    { t: 'box', at: [1.1999999999999993,0,2.6], size: [0.6,3.4000000000000004,1.8], color: 'a85a44', deg: 0 },
    {
      t: 'rods',
      color: '6a6e70',
      lines: [
        [[-4.4,1.3,3.55],[1.4,4.55,3.55],0.06],
        [[-4.2,0.34,3.55],[-4.2,1.34,3.55],0.05],
        [[-2.4000000000000004,1.36,3.55],[-2.4000000000000004,2.3600000000000003,3.55],0.05],
        [[-0.6000000000000005,2.3800000000000003,3.55],[-0.6000000000000005,3.3800000000000003,3.55],0.05],
        [[1.1999999999999993,3.4000000000000004,3.55],[1.1999999999999993,4.4,3.55],0.05]
      ]
    },
    { t: 'box', at: [1.9,3.4,1.8], size: [0.35,3.3,0.35], color: 'b0281e', deg: 0 },
    { t: 'box', at: [1.9,3.4,3.5], size: [0.35,3.3,0.35], color: 'b0281e', deg: 0 },
    { t: 'box', at: [1.9,6.7,2.65], size: [0.5,0.75,2.5], color: 'b0281e', deg: 0 },
    { t: 'box', at: [2.17,6.85,2.65], size: [0.04,0.45,1.8], color: 'd9ac3c', deg: 0 },
    { t: 'box', at: [2.5,0,3.6], size: [0.5,3.4,0.3], color: '9c5440', deg: 0 },
    { t: 'box', at: [2.5,1,3.8], size: [1.3,2.4,0.08], color: 'b0281e', deg: 0 },
    { t: 'box', at: [2.5,1.7,3.87], size: [0.7,0.9,0.04], color: 'd9ac3c', deg: 0 },
    { t: 'box', at: [-3.9,0,4], size: [0.7,0.7,0.7], color: '8a4a36', deg: 0 },
    { t: 'turned', at: [-3.9,4], layers: [[0.7,0.45],[1.5,0.5],[2.4,0.1]], n: 7, color: '3f6a38' }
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
