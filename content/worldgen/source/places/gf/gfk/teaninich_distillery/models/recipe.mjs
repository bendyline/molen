// Teaninich Distillery: Teaninich Distillery at Alness: white gabled production buildings with grey roofs, a still house with a tall wall of windows beside a dark stone panel, and a slim black-topped chimney.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'teaninich_distillery',
  title: 'Teaninich Distillery',
  anchor: [-4.2604884,57.6913231],
  heading: 75.964,
  description: 'Teaninich Distillery at Alness: white gabled production buildings with grey roofs, a still house with a tall wall of windows beside a dark stone panel, and a slim black-topped chimney.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -53.8,
    z: -36.2,
    step: 6,
    nx: 19,
    h: [-0.9,-1,-1,-1,-1,-1,-1,-1,-1,-0.9,-0.9,-0.8,-0.7,-0.6,-0.5,-0.4,-0.4,-0.4,-0.4,-0.9,-0.9,-1,-1,-1,-0.9,-0.9,-0.9,-0.9,-0.8,-0.7,-0.7,-0.6,-0.5,-0.4,-0.3,-0.2,-0.2,-0.2,-0.9,-0.9,-0.9,-0.9,-0.9,-0.8,-0.8,-0.8,-0.8,-0.7,-0.6,-0.5,-0.5,-0.4,-0.2,-0.2,-0.1,-0.1,-0.1,-0.8,-0.8,-0.8,-0.8,-0.8,-0.7,-0.7,-0.6,-0.6,-0.5,-0.4,-0.3,-0.3,-0.2,-0.1,-0.1,0,0.1,0.1,-0.7,-0.7,-0.7,-0.6,-0.6,-0.6,-0.5,-0.5,-0.4,-0.3,-0.3,-0.2,-0.1,0,0,0.1,0.1,0.2,0.2,-0.6,-0.6,-0.5,-0.5,-0.5,-0.5,-0.4,-0.4,-0.3,-0.2,-0.1,-0.1,0,0.2,0.2,0.3,0.3,0.3,0.4,-0.5,-0.5,-0.4,-0.4,-0.4,-0.4,-0.3,-0.2,-0.1,0,0.1,0.1,0.3,0.4,0.4,0.5,0.5,0.5,0.6,-0.4,-0.4,-0.3,-0.3,-0.3,-0.2,-0.2,0,0.1,0.1,0.2,0.3,0.5,0.6,0.6,0.7,0.7,0.7,0.8,-0.3,-0.3,-0.2,-0.1,-0.1,0,0,0.1,0.2,0.3,0.4,0.6,0.7,0.8,0.8,0.9,0.9,0.9,1,-0.2,-0.2,-0.1,0,0,0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.8,0.9,1,1.1,1.2,1.2,1.2,-0.1,-0.1,0,0.1,0.1,0.2,0.3,0.4,0.5,0.7,0.8,0.9,1,1.1,1.2,1.4,1.4,1.4,1.4,0,0,0.1,0.2,0.3,0.4,0.5,0.6,0.7,0.8,1,1.1,1.2,1.3,1.4,1.6,1.6,1.6,1.6,0.1,0.2,0.3,0.4,0.5,0.6,0.6,0.8,0.9,1,1.1,1.3,1.4,1.5,1.6,1.7,1.8,1.8,1.8,0.3,0.3,0.5,0.5,0.6,0.7,0.8,0.9,1.1,1.2,1.4,1.5,1.6,1.7,1.8,1.9,2,2,2]
  }
};

const design = {
  front: 9,
  tone: { wall: 'e2ddd0', trim: 'c9c5ba', roof: '626a72', base: '7c766c', glass: '33404a', wall2: '6d6a66' },
  mat: { wall: 'stucco', wall2: 'stone_drywall', roof: 'slate' },
  masses: [
    {
      of: { rect: [-10.3,-21.8,56.4,20.2,0] },
      h: 10,
      floors: 2,
      face: { style: 'mill', bay: 3.6, w: 1.3, h: 0.5, surround: 'flat', trim: 'd8d5cc' },
      roof: { type: 'gable', pitch: 24, dir: 0, over: 0.35, maxGable: 24 }
    },
    {
      of: { rect: [-31.5,-3.4,36,16.4,0] },
      h: 7.4,
      floors: 2,
      face: { style: 'mill', bay: 3.6, w: 1.3, h: 0.5, surround: 'flat', trim: 'd8d5cc' },
      roof: { type: 'gable', pitch: 26, dir: 0, over: 0.35, maxGable: 24 }
    },
    {
      of: { rect: [19,-1.9,52,12.6,0] },
      h: 6.6,
      floors: 2,
      face: { style: 'mill', bay: 3.6, w: 1.3, h: 0.5, surround: 'flat', trim: 'd8d5cc' },
      roof: { type: 'gable', pitch: 26, dir: 0, over: 0.35, maxGable: 24 }
    },
    {
      of: { rect: [-33,14,32.6,18,0] },
      y: 0.02,
      h: 8,
      floors: 2,
      face: { style: 'mill', bay: 3.6, w: 1.3, h: 0.5, surround: 'flat', trim: 'd8d5cc' },
      roof: { type: 'gable', pitch: 24, dir: 0, over: 0.35, maxGable: 24 }
    },
    {
      of: { rect: [-3.4,16.6,9.6,30,0] },
      y: 0.03,
      h: 12.4,
      floors: 1,
      face: 'blank',
      roof: { type: 'gable', pitch: 24, dir: 90, over: 0.35, maxGable: 24 },
      faces: { "0": { style: 'curtain', bay: 1.3, glass: '3a4852', frame: 'e8e5da' } }
    },
    {
      of: { rect: [4.4,17,6.2,22,0] },
      y: 0.04,
      h: 11.2,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'turned', at: [-44,-20], n: 10, color: 'd6d3cc', layers: [[0,1.3],[32,0.95],[32,0.05]] },
    { t: 'turned', at: [-44,-20], n: 10, color: '26282a', layers: [[32,1.05],[37,1],[37,0.05]] },
    { t: 'dormers', mass: 2, edge: 0, n: 7, w: 2, h: 0.9, roof: 'shed' },
    { t: 'door', mass: 3, edge: 0, w: 3.4, h: 3.6, color: '4a5258' }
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
