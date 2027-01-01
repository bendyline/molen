// Mast General Store: White clapboard country store of 1882 with green trim: a tall central gable between curved parapets, rows of shop windows under a store sign, a red gas pump, an Esso sign and a flag.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mast_general_store',
  title: 'Mast General Store',
  anchor: [-81.781548,36.2103283],
  heading: -0.500968,
  description: 'White clapboard country store of 1882 with green trim: a tall central gable between curved parapets, rows of shop windows under a store sign, a red gas pump, an Esso sign and a flag.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[12.87,10.94],[12.79,-14.27],[7.5,-14.4],[7.57,-9.77],[-14.55,-10.02],[-14.63,10.9]]}],
  parts: [],
  ground: {
    x: -21.8,
    z: -18.5,
    step: 6,
    nx: 8,
    h: [-1.3,-1.2,-1.1,-0.9,-0.7,-0.5,-0.5,-0.5,-1.1,-1,-0.8,-0.6,-0.5,-0.3,-0.2,-0.2,-1,-0.8,-0.6,-0.4,-0.2,-0.1,0,0,-0.7,-0.6,-0.4,-0.2,0,0.2,0.2,0.3,-0.5,-0.3,0,0.2,0.4,0.5,0.5,0.6,-0.1,0.3,0.6,0.8,0.8,0.8,0.9,0.9,0.6,0.9,1.3,1.4,1.5,1.5,1.4,1.4]
  }
};

const design = {
  front: 4,
  tone: { wall: 'ecebe4', wall2: 'e4e2da', trim: '39604c', roof: '43504e', base: '8a857c', glass: '2a343a', door: 'd8d6cc' },
  mat: { wall: 'wood_painted_lap', roof: 'metal_standing_seam', trim: 'wood_painted_lap' },
  masses: [
    {
      of: 'plan',
      h: 6.4,
      floors: [3.6,2.8],
      face: { style: 'georgian', bay: 3.6, w: 1.1, h: 0.6, trim: '39604c', frame: '39604c', surround: 'flat' },
      faces: { "4": 'blank' },
      base: false,
      cornice: 'eaves',
      corniceColor: 'ecebe4',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [-1.1,2.7,27,9.8,0] },
      y: 0.02,
      h: 6.6,
      floors: [3.6,3],
      face: { style: 'blank' },
      roof: { type: 'gable', pitch: 42, dir: 0, over: 0.3, verge: 'board', gableColor: 'ecebe4' }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 0,
      edge: 4,
      u: 0.2,
      shape: [[0,1],[0.35,0.95],[0.6,0.6],[0.8,0.45],[1,0.45]],
      w: 8.2,
      h: 2.1,
      y: 6.4,
      thick: 0.35,
      out: 0.08,
      trim: '39604c'
    },
    {
      t: 'front',
      mass: 0,
      edge: 4,
      u: 0.915,
      shape: [[0,1],[0.35,0.95],[0.6,0.6],[0.8,0.45],[1,0.45]],
      w: 3.6,
      h: 1.6,
      y: 6.4,
      thick: 0.35,
      out: 0.08,
      trim: '39604c'
    },
    { t: 'boxes', slot: 'trim', at: [[-14.66,0.55,-7.6,0.14,2.55,2,0]] },
    { t: 'boxes', slot: 'trim', at: [[-14.66,0.55,-5.4,0.14,2.55,2,0]] },
    { t: 'boxes', slot: 'trim', at: [[-14.66,0.55,1.5,0.14,2.55,2,0]] },
    { t: 'boxes', slot: 'trim', at: [[-14.66,0.55,4,0.14,2.55,2,0]] },
    { t: 'boxes', slot: 'trim', at: [[-14.66,0.55,8.4,0.14,2.55,2,0]] },
    {
      t: 'boxes',
      slot: 'glass',
      at: [[-14.75,0.75,-8.049999999999999,0.08,2.15,0.75,0],[-14.75,0.75,-7.1499999999999995,0.08,2.15,0.75,0]]
    },
    {
      t: 'boxes',
      slot: 'glass',
      at: [[-14.75,0.75,-5.8500000000000005,0.08,2.15,0.75,0],[-14.75,0.75,-4.95,0.08,2.15,0.75,0]]
    },
    { t: 'boxes', slot: 'glass', at: [[-14.75,0.75,1.05,0.08,2.15,0.75,0],[-14.75,0.75,1.95,0.08,2.15,0.75,0]] },
    { t: 'boxes', slot: 'glass', at: [[-14.75,0.75,3.55,0.08,2.15,0.75,0],[-14.75,0.75,4.45,0.08,2.15,0.75,0]] },
    { t: 'boxes', slot: 'glass', at: [[-14.75,0.75,7.95,0.08,2.15,0.75,0],[-14.75,0.75,8.85,0.08,2.15,0.75,0]] },
    { t: 'boxes', slot: 'trim', at: [[-14.7,0,-2.2,0.14,3,1.6,0],[-14.7,3.3,-3.4,0.2,0.25,12,0]] },
    { t: 'boxes', slot: 'glass', at: [[-14.8,0.1,-2.2,0.08,2.7,1.2,0]] },
    { t: 'boxes', slot: 'trim', at: [[-14.72,3.9,0.4,0.14,2.2,1.3,0]] },
    { t: 'boxes', slot: 'trim', at: [[-14.72,3.9,2.7,0.14,2.2,1.3,0]] },
    { t: 'boxes', slot: 'trim', at: [[-14.72,3.9,5,0.14,2.2,1.3,0]] },
    { t: 'boxes', slot: 'glass', at: [[-14.82,4.05,0.4,0.08,1.9,1,0]] },
    { t: 'boxes', slot: 'glass', at: [[-14.82,4.05,2.7,0.08,1.9,1,0]] },
    { t: 'boxes', slot: 'glass', at: [[-14.82,4.05,5,0.08,1.9,1,0]] },
    { t: 'boxes', slot: 'trim', at: [[-14.72,7.3,2.7,0.14,1.7,1.1,0],[-14.7,4.3,-5.8,0.14,1.5,3.8,0]] },
    { t: 'boxes', slot: 'glass', at: [[-14.82,7.45,2.7,0.08,1.4,0.8,0]] },
    { t: 'boxes', slot: 'wall', color: 'e8e0c8', at: [[-14.8,4.45,-5.8,0.08,1.2,3.5,0]] },
    { t: 'boxes', slot: 'wall', at: [[-16.1,0,-9.3,2.4,2.7,2.6,0]] },
    { t: 'boxes', slot: 'roof', color: '8a6a58', at: [[-16.3,2.7,-8.6,3,0.2,4.4,0]] },
    { t: 'turned', at: [-16.4,-5.4], color: 'b02a24', layers: [[0,0.35],[1.9,0.28],[2.2,0.4],[2.6,0.1]] },
    { t: 'turned', at: [-16.6,-3.8], color: '6a4a30', layers: [[0,0.34],[0.5,0.45],[1,0.34]] },
    { t: 'turned', at: [-16.8,4.6], color: '6a4a30', layers: [[0,0.34],[0.5,0.45],[1,0.34]] },
    { t: 'turned', at: [-16.8,9.2], color: '6a4a30', layers: [[0,0.34],[0.5,0.45],[1,0.34]] },
    { t: 'rods', color: '4a4a4a', lines: [[[-17,0,-10.6],[-17,6.8,-10.6],0.1],[[-14.8,8,-9.6],[-14.8,12.5,-9.6],0.07]] },
    { t: 'boxes', slot: 'wall', color: 'e8e6e0', at: [[-17,5.2,-9.4,0.16,1.5,2.2,0]] },
    { t: 'boxes', slot: 'trim', color: 'b02a24', at: [[-17.1,5.6,-9.4,0.06,0.6,1.7,0]] },
    { t: 'boxes', slot: 'trim', color: 'b03a34', at: [[-14.8,11,-8.6,0.06,1.4,2,0]] },
    { t: 'chimneys', at: [[8,-7,10,0.8,0.8,0]] }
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
