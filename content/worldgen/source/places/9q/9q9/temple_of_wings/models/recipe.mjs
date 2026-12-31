// Temple of Wings: Maybeck's Temple of Wings: two pavilions joined by a curving open colonnade of tall fluted Corinthian columns under a pale pink entablature, above stone terraces and stairs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'temple_of_wings',
  title: 'Temple of Wings',
  anchor: [-122.2561328,37.8807371],
  heading: 54,
  description: 'Maybeck\'s Temple of Wings: two pavilions joined by a curving open colonnade of tall fluted Corinthian columns under a pale pink entablature, above stone terraces and stairs.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -19.6,
    z: -11.1,
    step: 6,
    nx: 8,
    h: [2.9,3.7,4.3,4.7,5,5.2,5.2,5.3,0.6,1.3,2,2.1,2.1,2.1,2.3,2.5,-1.2,-0.7,-0.5,-0.4,-0.3,-0.4,-0.5,-0.3,-2.8,-2.5,-2.7,-2.7,-2.7,-2.8,-2.9,-2.9,-4.5,-4.6,-4.8,-4.9,-5.2,-5.3,-5.4,-5.2,-6.8,-6.9,-6.9,-7.3,-7.6,-7.8,-8,-7.8]
  }
};

const design = {
  front: 4,
  tone: { wall: 'c9ab88', trim: 'd8c0a6', roof: '9a8a7a', base: '8f887c', glass: '34404a', door: '6a3c30' },
  mat: { wall: 'stucco', roof: 'membrane', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [-11.4,-0.3999999999999999,6,9.2,0] },
      h: 7.2,
      floors: 2,
      color: 'c9ab88',
      face: { style: 'classical', bay: 3, w: 1.4, h: 0.6, surround: 'none', frame: '6a4436' },
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [11.100000000000001,-1.7,5.4,10.6,0] },
      h: 7.2,
      floors: 2,
      color: 'c9ab88',
      face: { style: 'classical', bay: 3, w: 1.4, h: 0.6, surround: 'none', frame: '6a4436' },
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [0,-3.6,17,3.6,0] },
      h: 7.2,
      floors: 2,
      color: 'c9ab88',
      face: { style: 'classical', bay: 3, w: 1.5, h: 0.6, surround: 'none' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.2 }
    },
    {
      of: { rect: [-11.2,1.3,7.6,11.4,0] },
      y: 7.2,
      h: 1.1,
      color: 'd8c0a6',
      face: 'blank',
      cornice: 'classical',
      corniceColor: 'd8c0a6',
      roof: { type: 'flat', parapet: 0.25 }
    },
    {
      of: { rect: [10.9,0.4,6.8,11.8,0] },
      y: 7.2,
      h: 1.1,
      color: 'd8c0a6',
      face: 'blank',
      cornice: 'classical',
      corniceColor: 'd8c0a6',
      roof: { type: 'flat', parapet: 0.25 }
    },
    {
      of: {
        ring: [[-7.4,6.55],[-4.949999999999999,4.898876329958695],[-3.3,3.795836943965739],[-1.6500000000000004,3.0588095894616254],[0,2.8000000000000003],[1.6500000000000004,3.0588095894616254],[3.299999999999999,3.7958369439657385],[4.949999999999999,4.898876329958695],[7.5,6.55],[7.5,5.05],[4.949999999999999,3.3988763299586946],[3.299999999999999,2.2958369439657385],[1.6500000000000004,1.5588095894616254],[0,1.3000000000000003],[-1.6500000000000004,1.5588095894616254],[-3.3,2.295836943965739],[-4.949999999999999,3.3988763299586946],[-7.4,5.05]]
      },
      y: 7.23,
      h: 1.04,
      color: 'd8c0a6',
      face: 'blank',
      cornice: 'band',
      corniceColor: 'd8c0a6',
      roof: { type: 'flat', parapet: 0.2 }
    }
  ],
  parts: [
    { t: 'column', at: [-6.6,5.6000000000000005], h: 7.2, r: 0.38, order: 'corinthian', color: 'ddd3bd' },
    { t: 'column', at: [-4.949999999999999,4.298876329958695], h: 7.2, r: 0.38, order: 'corinthian', color: 'ddd3bd' },
    { t: 'column', at: [-3.3,3.195836943965739], h: 7.2, r: 0.38, order: 'corinthian', color: 'ddd3bd' },
    { t: 'column', at: [-1.6500000000000004,2.4588095894616253], h: 7.2, r: 0.38, order: 'corinthian', color: 'ddd3bd' },
    { t: 'column', at: [0,2.2], h: 7.2, r: 0.38, order: 'corinthian', color: 'ddd3bd' },
    { t: 'column', at: [1.6500000000000004,2.4588095894616253], h: 7.2, r: 0.38, order: 'corinthian', color: 'ddd3bd' },
    { t: 'column', at: [3.299999999999999,3.1958369439657384], h: 7.2, r: 0.38, order: 'corinthian', color: 'ddd3bd' },
    { t: 'column', at: [4.949999999999999,4.298876329958695], h: 7.2, r: 0.38, order: 'corinthian', color: 'ddd3bd' },
    { t: 'column', at: [6.6,5.6000000000000005], h: 7.2, r: 0.38, order: 'corinthian', color: 'ddd3bd' },
    { t: 'column', at: [-13.9,6.2], h: 7.2, r: 0.42, order: 'corinthian', color: 'ddd3bd' },
    { t: 'column', at: [-11.4,6.2], h: 7.2, r: 0.42, order: 'corinthian', color: 'ddd3bd' },
    { t: 'column', at: [-9,6.2], h: 7.2, r: 0.42, order: 'corinthian', color: 'ddd3bd' },
    { t: 'column', at: [9,5.6], h: 7.2, r: 0.42, order: 'corinthian', color: 'ddd3bd' },
    { t: 'column', at: [11.2,5.6], h: 7.2, r: 0.42, order: 'corinthian', color: 'ddd3bd' },
    { t: 'column', at: [13.4,5.6], h: 7.2, r: 0.42, order: 'corinthian', color: 'ddd3bd' },
    { t: 'wall', path: [[-5.4,7.6],[5.4,7.6]], h: 1.3, thick: 0.6, color: '9a9284' },
    { t: 'wall', path: [[-14.6,9.6],[14,9.6]], h: 0.6, thick: 0.6, color: '8f887c' },
    { t: 'box', at: [-7.4,0,9], size: [2.6,0.24,0.55], color: 'b4ad9f', deg: 0 },
    { t: 'box', at: [-7.4,0,8.45], size: [2.6,0.48,0.55], color: 'b4ad9f', deg: 0 },
    { t: 'box', at: [-7.4,0,7.9], size: [2.6,0.72,0.55], color: 'b4ad9f', deg: 0 },
    { t: 'box', at: [-7.4,0,7.35], size: [2.6,0.96,0.55], color: 'b4ad9f', deg: 0 },
    { t: 'box', at: [-7.4,0,6.8], size: [2.6,1.2,0.55], color: 'b4ad9f', deg: 0 },
    { t: 'box', at: [7.4,0,9], size: [2.6,0.24,0.55], color: 'b4ad9f', deg: 0 },
    { t: 'box', at: [7.4,0,8.45], size: [2.6,0.48,0.55], color: 'b4ad9f', deg: 0 },
    { t: 'box', at: [7.4,0,7.9], size: [2.6,0.72,0.55], color: 'b4ad9f', deg: 0 },
    { t: 'box', at: [7.4,0,7.35], size: [2.6,0.96,0.55], color: 'b4ad9f', deg: 0 },
    { t: 'box', at: [7.4,0,6.8], size: [2.6,1.2,0.55], color: 'b4ad9f', deg: 0 },
    { t: 'door', mass: 2, edge: 0, w: 2.2, h: 3, color: '6a3c30' }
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
