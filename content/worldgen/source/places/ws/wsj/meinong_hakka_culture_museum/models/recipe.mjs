// Meinong Hakka Culture Museum: The Hakka museum: grey wings with grey metal roofs round a lawn court, a two-storey block with an upper balcony and a raised roof light, and verandas on red columns.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'meinong_hakka_culture_museum',
  title: 'Meinong Hakka Culture Museum',
  anchor: [120.55745926,22.91120345],
  heading: 79.38,
  description: 'The Hakka museum: grey wings with grey metal roofs round a lawn court, a two-storey block with an upper balcony and a raised roof light, and verandas on red columns.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -31.6,
    z: -21,
    step: 6,
    nx: 12,
    h: [1.1,1.1,0.9,0.6,0.3,0.2,0.2,0.1,0,0,0,0,1.1,1.1,0.8,0.4,0.1,0,0,0,0,0,0,0,1.1,1.1,0.7,0.4,0,0,0,0,-0.1,-0.1,-0.1,0,1.1,1,0.7,0.3,0,0,0,0,-0.2,-0.3,-0.4,-0.3,1.2,1,0.6,0.2,0,0,0,-0.1,-0.4,-0.6,-0.7,-0.6,1.2,0.9,0.5,0.2,-0.1,-0.2,-0.3,-0.4,-0.7,-0.9,-1,-1,1.2,0.8,0.5,0.1,-0.2,-0.4,-0.6,-0.8,-1.1,-1.4,-1.4,-1.3,1.1,0.8,0.4,0,-0.3,-0.6,-0.9,-1.2,-1.5,-1.8,-1.7,-1.7]
  }
};

const design = {
  front: 6,
  tone: { wall: 'bdbab0', wall2: 'd6d2c6', trim: 'e4e0d4', roof: '6f7678', base: '8f877c', glass: '34424a', door: '4a2a24' },
  mat: { wall: 'concrete_plain', wall2: 'stucco', roof: 'metal_standing_seam', trim: 'stucco' },
  masses: [
    {
      of: { ring: [[-26.6,-15.9],[17.9,-11.9],[17.8,-3.2],[-26.55,-3.2]] },
      h: 7,
      floors: 2,
      face: { bay: 3.4, w: 2, h: 0.6, lights: [2,2], surround: 'flat' },
      courses: [1],
      cornice: 'eaves',
      corniceScale: 0.7,
      roof: { type: 'hip', pitch: 20, over: 1 }
    },
    {
      of: { ring: [[-26.55,-3.2],[-15,-3.2],[-15,15.1],[-26.5,16.2]] },
      h: 3.9,
      floors: 1,
      slot: 'wall2',
      face: { bay: 3.6, w: 1.8, h: 0.58, lights: [2,2] },
      cornice: 'eaves',
      corniceScale: 0.6,
      roof: { type: 'gable', pitch: 22, over: 0.9, dir: 90 }
    },
    {
      of: { ring: [[5.5,-3.2],[17.7,-3.2],[15.7,12.1],[5.5,13]] },
      h: 4.2,
      floors: 1,
      slot: 'wall2',
      face: { bay: 3.6, w: 1.8, h: 0.58, lights: [2,2] },
      cornice: 'eaves',
      corniceScale: 0.6,
      roof: { type: 'gable', pitch: 22, over: 0.9, dir: 90 }
    },
    {
      of: { ring: [[17.7,-3.2],[25.8,-2.9],[25.8,1.6],[17.1,2.8]] },
      h: 3.6,
      floors: 1,
      face: { bay: 3, w: 1.4 },
      roof: { type: 'hip', pitch: 20, over: 0.6 }
    },
    {
      of: { rect: [-6,-9.3,13,4.6,-5] },
      y: 7.6,
      h: 2.2,
      floors: 1,
      face: { bay: 1.6, w: 1.2, h: 0.6 },
      roof: { type: 'gable', pitch: 20, over: 0.8 }
    }
  ],
  parts: [
    { t: 'box', at: [-4.7,3.25,-1.9], size: [20.4,0.18,2.9], color: '6f7678' },
    { t: 'box', at: [-4.7,3.43,-2.25], size: [20.4,0.16,2.1], color: '7b8284' },
    { t: 'column', at: [-13.9,-0.75], h: 3.25, r: 0.24, color: '8e3034' },
    { t: 'column', at: [-10.8,-0.75], h: 3.25, r: 0.24, color: '8e3034' },
    { t: 'column', at: [-7.7,-0.75], h: 3.25, r: 0.24, color: '8e3034' },
    { t: 'column', at: [-4.6,-0.75], h: 3.25, r: 0.24, color: '8e3034' },
    { t: 'column', at: [-1.5,-0.75], h: 3.25, r: 0.24, color: '8e3034' },
    { t: 'column', at: [1.5999999999999996,-0.75], h: 3.25, r: 0.24, color: '8e3034' },
    { t: 'column', at: [4.700000000000001,-0.75], h: 3.25, r: 0.24, color: '8e3034' },
    { t: 'box', at: [-13.6,3,6], size: [2.8,0.18,18.4], color: '6f7678' },
    { t: 'column', at: [-12.45,-0.3], h: 3, r: 0.24, color: '8e3034' },
    { t: 'column', at: [-12.45,2.6], h: 3, r: 0.24, color: '8e3034' },
    { t: 'column', at: [-12.45,5.5], h: 3, r: 0.24, color: '8e3034' },
    { t: 'column', at: [-12.45,8.399999999999999], h: 3, r: 0.24, color: '8e3034' },
    { t: 'column', at: [-12.45,11.299999999999999], h: 3, r: 0.24, color: '8e3034' },
    { t: 'column', at: [-12.45,14.2], h: 3, r: 0.24, color: '8e3034' },
    { t: 'box', at: [-4.7,3.6,-2.75], size: [20.4,0.2,1], color: 'e4e0d4' },
    { t: 'box', at: [-4.7,4.75,-2.35], size: [20.4,0.09,0.09], color: 'd6d2c6' },
    { t: 'box', at: [-14.8,3.8,-2.35], size: [0.08,0.97,0.08], color: 'd6d2c6', near: 2 },
    { t: 'box', at: [-13.790000000000001,3.8,-2.35], size: [0.08,0.97,0.08], color: 'd6d2c6', near: 2 },
    { t: 'box', at: [-12.780000000000001,3.8,-2.35], size: [0.08,0.97,0.08], color: 'd6d2c6', near: 2 },
    { t: 'box', at: [-11.77,3.8,-2.35], size: [0.08,0.97,0.08], color: 'd6d2c6', near: 2 },
    { t: 'box', at: [-10.760000000000002,3.8,-2.35], size: [0.08,0.97,0.08], color: 'd6d2c6', near: 2 },
    { t: 'box', at: [-9.75,3.8,-2.35], size: [0.08,0.97,0.08], color: 'd6d2c6', near: 2 },
    { t: 'box', at: [-8.74,3.8,-2.35], size: [0.08,0.97,0.08], color: 'd6d2c6', near: 2 },
    { t: 'box', at: [-7.73,3.8,-2.35], size: [0.08,0.97,0.08], color: 'd6d2c6', near: 2 },
    { t: 'box', at: [-6.720000000000001,3.8,-2.35], size: [0.08,0.97,0.08], color: 'd6d2c6', near: 2 },
    { t: 'box', at: [-5.710000000000001,3.8,-2.35], size: [0.08,0.97,0.08], color: 'd6d2c6', near: 2 },
    { t: 'box', at: [-4.700000000000001,3.8,-2.35], size: [0.08,0.97,0.08], color: 'd6d2c6', near: 2 },
    { t: 'box', at: [-3.6900000000000013,3.8,-2.35], size: [0.08,0.97,0.08], color: 'd6d2c6', near: 2 },
    { t: 'box', at: [-2.6799999999999997,3.8,-2.35], size: [0.08,0.97,0.08], color: 'd6d2c6', near: 2 },
    { t: 'box', at: [-1.67,3.8,-2.35], size: [0.08,0.97,0.08], color: 'd6d2c6', near: 2 },
    { t: 'box', at: [-0.6600000000000001,3.8,-2.35], size: [0.08,0.97,0.08], color: 'd6d2c6', near: 2 },
    { t: 'box', at: [0.34999999999999964,3.8,-2.35], size: [0.08,0.97,0.08], color: 'd6d2c6', near: 2 },
    { t: 'box', at: [1.3599999999999994,3.8,-2.35], size: [0.08,0.97,0.08], color: 'd6d2c6', near: 2 },
    { t: 'box', at: [2.370000000000001,3.8,-2.35], size: [0.08,0.97,0.08], color: 'd6d2c6', near: 2 },
    { t: 'box', at: [3.379999999999999,3.8,-2.35], size: [0.08,0.97,0.08], color: 'd6d2c6', near: 2 },
    { t: 'box', at: [4.390000000000001,3.8,-2.35], size: [0.08,0.97,0.08], color: 'd6d2c6', near: 2 },
    { t: 'box', at: [5.399999999999999,3.8,-2.35], size: [0.08,0.97,0.08], color: 'd6d2c6', near: 2 },
    { t: 'door', at: [-11,-3.12], w: 1.6, h: 2.5, color: '4a2a24' },
    { t: 'door', at: [-6,-3.12], w: 1.6, h: 2.5, color: '4a2a24' },
    { t: 'door', at: [-1,-3.12], w: 1.6, h: 2.5, color: '4a2a24' },
    { t: 'door', at: [4,-3.12], w: 1.6, h: 2.5, color: '4a2a24' },
    { t: 'box', at: [5.1,0.05,-1.9], size: [0.3,7,0.3], color: '8e3034' }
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
