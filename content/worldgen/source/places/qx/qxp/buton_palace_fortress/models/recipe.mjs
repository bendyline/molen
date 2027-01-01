// The Fortress That Swallowed a Hilltop: Royal mosque of the Buton sultanate citadel, with a fragment of the rough coral-stone rampart: a gate under a small gabled timber pavilion between battered round bastion blocks.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'buton_palace_fortress',
  title: 'The Fortress That Swallowed a Hilltop',
  anchor: [122.602061,-5.4738147],
  heading: 8,
  description: 'Royal mosque of the Buton sultanate citadel, with a fragment of the rough coral-stone rampart: a gate under a small gabled timber pavilion between battered round bastion blocks.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -34.2,
    z: -14.2,
    step: 6,
    nx: 15,
    h: [1.6,2.2,2.8,3.2,2.2,1.2,0.3,-0.6,-1.3,-2.1,-2.3,-2.3,-2.3,-2,-1.6,1.3,1.8,2.2,2.7,1.8,0.9,0.1,-0.6,-1.2,-1.7,-1.9,-1.7,-1.4,-1.1,-0.7,0.9,1.3,1.6,2,1.4,0.6,-0.1,-0.7,-1.1,-1.5,-1.5,-1.1,-0.6,-0.1,0.4,0.4,0.8,1.1,1.3,1,0.3,-0.2,-0.5,-0.7,-0.8,-0.7,-0.1,0.5,1.1,1.7,0,0.4,0.6,0.7,0.6,0.2,0,-0.2,-0.1,0,0.3,0.9,1.6,2.3,3,-0.3,0,0.1,0.1,0.1,0,0.1,0.2,0.4,0.8,1.1,1.9,2.6,3.4,4.2,-0.6,-0.4,-0.4,-0.4,-0.4,-0.2,0.1,0.4,0.7,1.2,1.6,2.4,3.3,4.2,5.1,-0.8,-0.6,-0.6,-0.6,-0.5,-0.3,0,0.3,0.8,1.3,1.8,2.7,3.8,4.9,6,-0.8,-0.6,-0.6,-0.6,-0.6,-0.3,0,0.3,0.8,1.4,2.1,3,4.3,5.6,6.9,-0.9,-0.6,-0.6,-0.6,-0.6,-0.3,0,0.2,0.7,1.5,2.3,3.4,4.9,6.3,7.6]
  }
};

const design = {
  front: 0,
  tone: {
    wall: '7d766a',
    wall2: 'ece8dc',
    trim: '6d5138',
    roof: '7a4a38',
    roof2: '7a4a38',
    base: '7d766a',
    glass: '2c3034',
    door: '4a3424'
  },
  mat: { wall: 'stone_drywall', wall2: 'plaster_lime', roof: 'metal_painted', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [0,0,18,18,0] },
      h: 4.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 3, w: 1.4 },
      base: { h: 0.9, out: 0.6 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 26, over: 1.2, top: 2.4 }
    },
    {
      of: { rect: [0,0,9,9,0] },
      y: 7,
      h: 2,
      floors: 1,
      slot: 'wall2',
      face: { style: 'slits', bay: 2.4 },
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 32, over: 1.2 }
    }
  ],
  parts: [
    { t: 'wall', path: [[-30,27],[-14,24],[-3.4,24]], h: 2.8, thick: 2 },
    { t: 'wall', path: [[3.4,24],[15,24],[34,30],[42,22]], h: 2.8, thick: 2 },
    { t: 'turned', at: [-9,24.4], color: '756e62', n: 12, layers: [[0,2.3],[3.9,1.75],[4,1.8],[4.5,1.8]] },
    { t: 'turned', at: [-4.4,24.4], color: '756e62', n: 12, layers: [[0,2.3],[3.9,1.75],[4,1.8],[4.5,1.8]] },
    { t: 'turned', at: [4.4,24.4], color: '756e62', n: 12, layers: [[0,2.3],[3.9,1.75],[4,1.8],[4.5,1.8]] },
    { t: 'turned', at: [9,24.4], color: '756e62', n: 12, layers: [[0,2.3],[3.9,1.75],[4,1.8],[4.5,1.8]] },
    { t: 'boxes', color: '756e62', at: [[-26,2.8,25.6,2.4,1.1,1.8,0]] },
    { t: 'boxes', color: '756e62', at: [[-21,2.8,25.6,2.4,1.1,1.8,0]] },
    { t: 'boxes', color: '756e62', at: [[-16,2.8,24.3,2.4,1.1,1.8,0]] },
    { t: 'boxes', color: '756e62', at: [[15,2.8,24.3,2.4,1.1,1.8,0]] },
    { t: 'boxes', color: '756e62', at: [[20,2.8,25.3,2.4,1.1,1.8,0]] },
    { t: 'boxes', color: '756e62', at: [[26,2.8,25.3,2.4,1.1,1.8,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '6d5138',
      at: [[-1.8,0,23.4,0.3,6,0.3,0],[1.8,0,23.4,0.3,6,0.3,0],[-1.8,0,25.6,0.3,6,0.3,0],[1.8,0,25.6,0.3,6,0.3,0]]
    },
    { t: 'boxes', slot: 'trim', at: [[0,3.2,24.5,4,0.3,2.8,0]] },
    { t: 'rods', color: '6d5138', lines: [[[-1.8,4.1,25.6],[1.8,4.1,25.6],0.08],[[-1.8,4.5,25.6],[1.8,4.5,25.6],0.08]] },
    {
      t: 'sheet',
      slot: 'roof',
      color: '4f6a52',
      faces: [
        [[-2.8,5.8,26.4],[2.8,5.8,26.4],[0,8.2,26.4]],
        [[2.8,5.8,22.6],[-2.8,5.8,22.6],[0,8.2,22.6]],
        [[-2.8,5.8,22.6],[-2.8,5.8,26.4],[0,8.2,26.4],[0,8.2,22.6]],
        [[2.8,5.8,26.4],[2.8,5.8,22.6],[0,8.2,22.6],[0,8.2,26.4]]
      ]
    },
    { t: 'finial', at: [0,8.2,24.5], h: 0.9, kind: 'spire' }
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
