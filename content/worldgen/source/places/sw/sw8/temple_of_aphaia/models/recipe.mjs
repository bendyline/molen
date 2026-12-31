// Temple of Aphaia: The Doric Temple of Aphaia on Aegina, about 500 BC: tapered limestone columns on a stepped platform, most still carrying their beams, round the low walls and two-tiered inner columns of the cella.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'temple_of_aphaia',
  title: 'Temple of Aphaia',
  anchor: [23.533197,37.7543227],
  heading: -21,
  description: 'The Doric Temple of Aphaia on Aegina, about 500 BC: tapered limestone columns on a stepped platform, most still carrying their beams, round the low walls and two-tiered inner columns of the cella.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  deg: 0,
  tone: { wall: 'c9b695', trim: 'cdbb9b', roof: 'b8a685', base: 'b9a88a' },
  mat: { wall: 'stone_limestone', trim: 'stone_limestone', base: 'stone_limestone', roof: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-0.05,0.25,30.2,14.6,0] },
      h: 0.4,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      roof: { type: 'flat', slot: 'base' }
    },
    {
      of: { rect: [-0.05,0.25,29.5,13.9,0] },
      h: 0.78,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      roof: { type: 'flat', slot: 'base' }
    },
    {
      of: { rect: [-0.05,0.25,28.9,13.3,0] },
      h: 1.15,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      roof: { type: 'flat', slot: 'base' }
    }
  ],
  parts: [
    { t: 'column', at: [-13.9,-5.95], y: 1.15, h: 5.25, r: 0.5, order: 'doric', color: 'cdbb9b' },
    { t: 'column', at: [-13.9,-3.47], y: 1.15, h: 5.25, r: 0.5, order: 'doric', color: 'cdbb9b' },
    { t: 'column', at: [-13.9,3.97], y: 1.15, h: 5.25, r: 0.5, order: 'doric', color: 'cdbb9b' },
    { t: 'column', at: [-13.9,6.45], y: 1.15, h: 5.25, r: 0.5, order: 'doric', color: 'cdbb9b' },
    { t: 'column', at: [-11.38,-5.95], y: 1.15, h: 5.25, r: 0.5, order: 'doric', color: 'cdbb9b' },
    { t: 'column', at: [-8.86,-5.95], y: 1.15, h: 5.25, r: 0.5, order: 'doric', color: 'cdbb9b' },
    { t: 'column', at: [-6.35,-5.95], y: 1.15, h: 5.25, r: 0.5, order: 'doric', color: 'cdbb9b' },
    { t: 'column', at: [-3.83,-5.95], y: 1.15, h: 5.25, r: 0.5, order: 'doric', color: 'cdbb9b' },
    { t: 'column', at: [-1.31,6.45], y: 1.15, h: 5.25, r: 0.5, order: 'doric', color: 'cdbb9b' },
    { t: 'column', at: [1.21,-5.95], y: 1.15, h: 5.25, r: 0.5, order: 'doric', color: 'cdbb9b' },
    { t: 'column', at: [1.21,6.45], y: 1.15, h: 5.25, r: 0.5, order: 'doric', color: 'cdbb9b' },
    { t: 'column', at: [3.73,-5.95], y: 1.15, h: 5.25, r: 0.5, order: 'doric', color: 'cdbb9b' },
    { t: 'column', at: [3.73,6.45], y: 1.15, h: 5.25, r: 0.5, order: 'doric', color: 'cdbb9b' },
    { t: 'column', at: [6.24,-5.95], y: 1.15, h: 5.25, r: 0.5, order: 'doric', color: 'cdbb9b' },
    { t: 'column', at: [6.24,6.45], y: 1.15, h: 5.25, r: 0.5, order: 'doric', color: 'cdbb9b' },
    { t: 'column', at: [8.76,-5.95], y: 1.15, h: 5.25, r: 0.5, order: 'doric', color: 'cdbb9b' },
    { t: 'column', at: [8.76,6.45], y: 1.15, h: 5.25, r: 0.5, order: 'doric', color: 'cdbb9b' },
    { t: 'column', at: [11.28,-5.95], y: 1.15, h: 5.25, r: 0.5, order: 'doric', color: 'cdbb9b' },
    { t: 'column', at: [11.28,6.45], y: 1.15, h: 5.25, r: 0.5, order: 'doric', color: 'cdbb9b' },
    { t: 'column', at: [13.8,-5.95], y: 1.15, h: 5.25, r: 0.5, order: 'doric', color: 'cdbb9b' },
    { t: 'column', at: [13.8,-3.47], y: 1.15, h: 5.25, r: 0.5, order: 'doric', color: 'cdbb9b' },
    { t: 'column', at: [13.8,-0.99], y: 1.15, h: 5.25, r: 0.5, order: 'doric', color: 'cdbb9b' },
    { t: 'column', at: [13.8,1.49], y: 1.15, h: 5.25, r: 0.5, order: 'doric', color: 'cdbb9b' },
    { t: 'column', at: [13.8,3.97], y: 1.15, h: 5.25, r: 0.5, order: 'doric', color: 'cdbb9b' },
    { t: 'column', at: [13.8,6.45], y: 1.15, h: 5.25, r: 0.5, order: 'doric', color: 'cdbb9b' },
    {
      t: 'boxes',
      slot: 'wall',
      color: 'c9b695',
      at: [[13.8,6.4,0.25,0.9,0.86,13.3],[7.05,6.4,-5.95,12.57,0.86,0.9],[-8.86,6.4,-5.95,10.97,0.86,0.9],[5.79,6.4,6.45,15.09,0.86,0.9],[-13.9,6.4,-4.25,0.9,0.86,2.46],[-13.9,6.4,5.21,0.9,0.86,3.38]]
    },
    {
      t: 'boxes',
      slot: 'wall',
      color: 'c2ae8c',
      at: [[13.8,7.260000000000001,-3.27,0.82,0.82,6.26],[9.57,7.260000000000001,-5.95,7.56,0.82,0.82],[6.25,7.260000000000001,6.45,5.93,0.82,0.82],[13.8,7.260000000000001,5.21,0.82,0.82,3.38]]
    },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: 'd0bf9f',
      at: [[14.27,7.32,-5.95,0.12,0.7,0.52],[14.27,7.32,-4.71,0.12,0.7,0.52],[14.27,7.32,-3.47,0.12,0.7,0.52],[14.27,7.32,-2.23,0.12,0.7,0.52],[14.27,7.32,-0.99,0.12,0.7,0.52],[6.24,7.32,-6.42,0.52,0.7,0.12],[7.5,7.32,-6.42,0.52,0.7,0.12],[8.76,7.32,-6.42,0.52,0.7,0.12],[10.02,7.32,-6.42,0.52,0.7,0.12],[11.28,7.32,-6.42,0.52,0.7,0.12],[12.54,7.32,-6.42,0.52,0.7,0.12]]
    },
    { t: 'column', at: [8.15,-1.05], y: 1.27, h: 4.95, r: 0.42, order: 'doric', color: 'cdbb9b' },
    { t: 'column', at: [8.15,1.45], y: 1.27, h: 4.95, r: 0.42, order: 'doric', color: 'cdbb9b' },
    { t: 'column', at: [-8.45,-1.05], y: 1.27, h: 4.95, r: 0.42, order: 'doric', color: 'cdbb9b' },
    { t: 'column', at: [-8.45,1.45], y: 1.27, h: 4.95, r: 0.42, order: 'doric', color: 'cdbb9b' },
    {
      t: 'boxes',
      slot: 'wall',
      color: 'c9b695',
      at: [[8.15,6.220000000000001,0.2,0.74,0.74,7.3],[-8.45,6.220000000000001,1.3,0.74,0.74,4.4]]
    },
    {
      t: 'boxes',
      slot: 'wall',
      color: 'c4b18f',
      at: [[8.15,1.15,3.5,0.8,5.07,0.8],[8.15,1.15,-3.1,0.8,5.07,0.8],[-8.45,1.15,3.6,0.8,5.07,0.8],[-8.45,1.15,-3.1,0.8,2.2,0.8],[6.9,1.15,3.5,1.7,3.1,0.78],[5.4,1.15,3.5,1.3,1.9,0.78],[-2.1,1.15,3.5,13.6,0.95,0.78],[-6.4,1.15,3.5,3.2,1.5,0.76],[6.6,1.15,-3.1,2.3,2.3,0.78],[-1.6,1.15,-3.1,14,1.05,0.78],[-6.9,1.15,-3.1,2.2,1.9,0.76],[5.2,1.15,2.6,0.8,1.2,1.6],[5.2,1.15,-2.1,0.8,1.2,1.6],[-6.6,1.15,0.2,0.78,0.9,6.2]]
    },
    { t: 'column', at: [-5.6,1.75], y: 1.2, h: 3.1, r: 0.32, order: 'doric', color: 'cdbb9b' },
    { t: 'column', at: [-3.1,1.75], y: 1.2, h: 3.1, r: 0.32, order: 'doric', color: 'cdbb9b' },
    { t: 'column', at: [-0.6,1.75], y: 1.2, h: 3.1, r: 0.32, order: 'doric', color: 'cdbb9b' },
    { t: 'column', at: [1.9,1.75], y: 1.2, h: 3.1, r: 0.32, order: 'doric', color: 'cdbb9b' },
    { t: 'column', at: [4.4,1.75], y: 1.2, h: 3.1, r: 0.32, order: 'doric', color: 'cdbb9b' },
    { t: 'boxes', slot: 'wall', color: 'c9b695', at: [[-0.6,4.3,1.75,10.8,0.5,0.56]] },
    { t: 'column', at: [-3.1,1.75], y: 4.8, h: 1.85, r: 0.23, order: 'doric', color: 'cdbb9b' },
    { t: 'column', at: [-0.6,1.75], y: 4.8, h: 1.85, r: 0.23, order: 'doric', color: 'cdbb9b' },
    { t: 'column', at: [1.9,1.75], y: 4.8, h: 1.85, r: 0.23, order: 'doric', color: 'cdbb9b' },
    { t: 'column', at: [4.4,1.75], y: 4.8, h: 1.85, r: 0.23, order: 'doric', color: 'cdbb9b' },
    { t: 'column', at: [-5.6,-1.35], y: 1.2, h: 3.1, r: 0.32, order: 'doric', color: 'cdbb9b' },
    { t: 'column', at: [-3.1,-1.35], y: 1.2, h: 3.1, r: 0.32, order: 'doric', color: 'cdbb9b' },
    { t: 'column', at: [-0.6,-1.35], y: 1.2, h: 3.1, r: 0.32, order: 'doric', color: 'cdbb9b' },
    { t: 'column', at: [1.9,-1.35], y: 1.2, h: 3.1, r: 0.32, order: 'doric', color: 'cdbb9b' },
    { t: 'column', at: [4.4,-1.35], y: 1.2, h: 3.1, r: 0.32, order: 'doric', color: 'cdbb9b' },
    { t: 'boxes', slot: 'wall', color: 'c9b695', at: [[0.65,4.3,-1.35,8.2,0.5,0.56]] },
    { t: 'column', at: [-0.6,-1.35], y: 4.8, h: 1.85, r: 0.23, order: 'doric', color: 'cdbb9b' },
    { t: 'column', at: [1.9,-1.35], y: 4.8, h: 1.85, r: 0.23, order: 'doric', color: 'cdbb9b' },
    { t: 'column', at: [4.4,-1.35], y: 4.8, h: 1.85, r: 0.23, order: 'doric', color: 'cdbb9b' },
    { t: 'boxes', slot: 'wall', color: 'c9b695', at: [[0.65,6.65,1.75,8.2,0.4,0.46]] },
    {
      t: 'boxes',
      near: 1,
      slot: 'base',
      color: 'b7a688',
      at: [[17.2,0,0.2,4,0.42,3.4],[15.9,0,0.2,1.6,0.84,3.4],[-17.4,0,6.2,1.7,0.7,1,24],[-18.6,0,3.4,1.2,0.6,0.9,-12],[4.4,0,9.6,1.8,0.7,0.9,8],[-6,0,9.9,1.4,0.6,0.9,-20],[-1.8,0,10.4,1,0.9,1,30]]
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
