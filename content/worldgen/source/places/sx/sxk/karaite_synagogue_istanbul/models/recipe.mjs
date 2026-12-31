// Karaite Synagogue (Istanbul): A sunken, weathered house of prayer behind high walls of mixed stone and brick with tiled copings, a small door in a white stone frame and ivy on the corner.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'karaite_synagogue_istanbul',
  title: 'Karaite Synagogue (Istanbul)',
  anchor: [28.95293316,41.0399323],
  heading: 145.0079798,
  description: 'A sunken, weathered house of prayer behind high walls of mixed stone and brick with tiled copings, a small door in a white stone frame and ivy on the corner.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[8.41,-11.28],[-0.06,-12.53],[-7.22,-5.45],[-8.2,12.84],[8.92,12.73]]}],
  parts: [],
  ground: {
    x: -12.6,
    z: -16.8,
    step: 6,
    nx: 6,
    h: [0.5,0,-0.5,-0.9,-1.4,-1.9,0.8,0.2,-0.3,-0.8,-1.3,-1.8,1.1,0.5,-0.1,-0.7,-1.2,-1.6,1.3,0.7,0.1,-0.5,-1,-1.5,1.8,1,0.3,-0.3,-0.8,-1.5,2.2,1.4,0.6,-0.1,-0.7,-1.4,2.5,1.8,1,0.2,-0.6,-1.4,2.9,2.1,1.3,0.5,-0.4,-1.3]
  }
};

const design = {
  front: 3,
  tone: { wall: '9a7c62', wall2: 'b08a6c', trim: 'd8d3c6', roof: 'a0604a', base: '807262', door: '6a3a28', glass: '2e2c2a' },
  mat: { wall: 'stone_drywall', wall2: 'brick', roof: 'tile_ceramic', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      grow: -2.2,
      h: 5.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 4, w: 1, h: 0.4, sillAt: 0.45 },
      faces: { "3": 'blank' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 22, over: 0.5 }
    },
    {
      of: { rect: [2,10.3,9,4.4,0] },
      h: 4.6,
      face: 'blank',
      cornice: 'simple',
      corniceColor: 'a0604a',
      y: 0.02,
      roof: { type: 'shed', pitch: 14, down: 90, over: 0.35 }
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 0, w: 1.2, h: 2.4, color: '6a3a28', surround: 'flat' },
    { t: 'box', at: [1.99,0,12.55], size: [1.75,2.75,0.06], color: 'dcd8cc', deg: 0 },
    { t: 'box', at: [1.99,0,12.62], size: [1.15,2.35,0.05], color: '6a3a28', deg: 0 },
    { t: 'wall', path: [[-8.4,12.7],[-2.6,12.7]], h: 4.2, thick: 0.5, color: '9a7c62' },
    { t: 'box', at: [-5.5,4.2,12.7], size: [6,0.22,0.8], color: 'a0604a', deg: 0 },
    { t: 'wall', path: [[8.6,12.6],[8.4,-11.3],[-0.1,-12.5],[-7.2,-5.5],[-8.3,12.6]], h: 3.6, thick: 0.5 },
    { t: 'wall', path: [[-7,15],[-1,15]], h: [1.4,0.8], thick: 0.5, ragged: 0.4, step: 0.7 },
    { t: 'wall', path: [[-1,15],[-1,13.2]], h: 0.9, thick: 0.45 },
    { t: 'box', at: [-2.7,1.3,12.95], size: [1.2,3.2,0.1], color: '4f6a34', deg: 0 },
    { t: 'box', at: [-3.7,2.6,13], size: [0.9,1.9,0.1], color: '5c7a3c', deg: 0 },
    { t: 'box', at: [-1.9,3.4,13.02], size: [0.7,1.1,0.08], color: '466030', deg: 0 },
    {
      t: 'rods',
      color: '3c4042',
      lines: [
        [[-8,4.4,12.6],[-8,5.9,12.6],0.04],
        [[-7.3,4.4,12.6],[-7.3,5.9,12.6],0.04],
        [[-6.6,4.4,12.6],[-6.6,5.9,12.6],0.04],
        [[-5.9,4.4,12.6],[-5.9,5.9,12.6],0.04],
        [[-5.2,4.4,12.6],[-5.2,5.9,12.6],0.04],
        [[-4.5,4.4,12.6],[-4.5,5.9,12.6],0.04],
        [[-3.8000000000000007,4.4,12.6],[-3.8000000000000007,5.9,12.6],0.04],
        [[-3.1000000000000005,4.4,12.6],[-3.1000000000000005,5.9,12.6],0.04],
        [[-2.4000000000000004,4.4,12.6],[-2.4000000000000004,5.9,12.6],0.04],
        [[-8,5.7,12.6],[-2.4,5.7,12.6],0.05]
      ]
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
