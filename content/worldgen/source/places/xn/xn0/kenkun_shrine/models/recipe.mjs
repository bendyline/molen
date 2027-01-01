// Kenkun Shrine: The open worship pavilion of Kenkun Shrine on Funaoka hill: dark timber posts on a stone base under a brown bark-shingled hip-and-gable roof, with a vermilion fence around it and the sanctuary behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kenkun_shrine',
  title: 'Kenkun Shrine',
  anchor: [135.74322663,35.03868512],
  heading: 7.12501635,
  description: 'The open worship pavilion of Kenkun Shrine on Funaoka hill: dark timber posts on a stone base under a brown bark-shingled hip-and-gable roof, with a vermilion fence around it and the sanctuary behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '56392a', trim: '56392a', roof: '695446', base: '9a958a', glass: '2a221e' },
  mat: { wall: 'wood_vertical', roof: 'shingle_cedar' },
  masses: [
    {
      of: { rect: [-1.8,0.3,6.9,5.1,0] },
      y: 3.55,
      h: 0.45,
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'irimoya', pitch: 36, dir: 0, over: 1.25, gableColor: '7a5640' }
    },
    {
      of: { rect: [8.5,0.9,4.3,5.4,0] },
      y: 0.5,
      h: 2.9,
      face: { style: 'shoji', bay: 1.8, w: 1.2, h: 0.6 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 36, dir: 90, over: 0.7 }
    },
    {
      of: { rect: [4,0.2,3.4,2.4,0] },
      y: 0.4,
      h: 2.3,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 28, dir: 0, over: 0.3 }
    }
  ],
  parts: [
    { t: 'box', at: [-1.8,0,0.3], size: [7.6,0.8,5.8], color: '9a958a', deg: 0 },
    {
      t: 'boxes',
      slot: 'trim',
      color: '56392a',
      at: [[-5.1,0.8,-2.1,0.26,2.9,0.26,0],[-5.1,0.8,0.3,0.26,2.9,0.26,0],[-5.1,0.8,2.7,0.26,2.9,0.26,0],[-2.9,0.8,-2.1,0.26,2.9,0.26,0],[-2.9,0.8,2.7,0.26,2.9,0.26,0],[-0.7,0.8,-2.1,0.26,2.9,0.26,0],[-0.7,0.8,2.7,0.26,2.9,0.26,0],[1.5,0.8,-2.1,0.26,2.9,0.26,0],[1.5,0.8,0.3,0.26,2.9,0.26,0],[1.5,0.8,2.7,0.26,2.9,0.26,0]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'c04a2e',
      at: [[-6.6,0,-3.5,0.09,1.05,0.09,0],[-6.158,0,-3.5,0.09,1.05,0.09,0],[-5.716,0,-3.5,0.09,1.05,0.09,0],[-5.274,0,-3.5,0.09,1.05,0.09,0],[-4.832,0,-3.5,0.09,1.05,0.09,0],[-4.389,0,-3.5,0.09,1.05,0.09,0],[-3.947,0,-3.5,0.09,1.05,0.09,0],[-3.505,0,-3.5,0.09,1.05,0.09,0],[-3.063,0,-3.5,0.09,1.05,0.09,0],[-2.621,0,-3.5,0.09,1.05,0.09,0],[-2.179,0,-3.5,0.09,1.05,0.09,0],[-1.737,0,-3.5,0.09,1.05,0.09,0],[-1.295,0,-3.5,0.09,1.05,0.09,0],[-0.853,0,-3.5,0.09,1.05,0.09,0],[-0.411,0,-3.5,0.09,1.05,0.09,0],[0.032,0,-3.5,0.09,1.05,0.09,0],[0.474,0,-3.5,0.09,1.05,0.09,0],[0.916,0,-3.5,0.09,1.05,0.09,0],[1.358,0,-3.5,0.09,1.05,0.09,0],[1.8,0,-3.5,0.09,1.05,0.09,0],[-2.4,0.45,-3.5,8.4,0.11,0.12,0],[-2.4,0.88,-3.5,8.4,0.11,0.12,0],[-6.6,0,3.9,0.09,1.05,0.09,0],[-6.158,0,3.9,0.09,1.05,0.09,0],[-5.716,0,3.9,0.09,1.05,0.09,0],[-5.274,0,3.9,0.09,1.05,0.09,0],[-4.832,0,3.9,0.09,1.05,0.09,0],[-4.389,0,3.9,0.09,1.05,0.09,0],[-3.947,0,3.9,0.09,1.05,0.09,0],[-3.505,0,3.9,0.09,1.05,0.09,0],[-3.063,0,3.9,0.09,1.05,0.09,0],[-2.621,0,3.9,0.09,1.05,0.09,0],[-2.179,0,3.9,0.09,1.05,0.09,0],[-1.737,0,3.9,0.09,1.05,0.09,0],[-1.295,0,3.9,0.09,1.05,0.09,0],[-0.853,0,3.9,0.09,1.05,0.09,0],[-0.411,0,3.9,0.09,1.05,0.09,0],[0.032,0,3.9,0.09,1.05,0.09,0],[0.474,0,3.9,0.09,1.05,0.09,0],[0.916,0,3.9,0.09,1.05,0.09,0],[1.358,0,3.9,0.09,1.05,0.09,0],[1.8,0,3.9,0.09,1.05,0.09,0],[-2.4,0.45,3.9,8.4,0.11,0.12,0],[-2.4,0.88,3.9,8.4,0.11,0.12,0],[-6.6,0,-3.5,0.09,1.05,0.09,0],[-6.6,0,-3.067,0.09,1.05,0.09,0],[-6.6,0,-2.633,0.09,1.05,0.09,0],[-6.6,0,-2.2,0.09,1.05,0.09,0],[-6.6,0,-1.767,0.09,1.05,0.09,0],[-6.6,0,-1.333,0.09,1.05,0.09,0],[-6.6,0,-0.9,0.09,1.05,0.09,0],[-6.6,0.45,-2.2,2.6,0.11,0.12,90],[-6.6,0.88,-2.2,2.6,0.11,0.12,90],[-6.6,0,1.5,0.09,1.05,0.09,0],[-6.6,0,1.98,0.09,1.05,0.09,0],[-6.6,0,2.46,0.09,1.05,0.09,0],[-6.6,0,2.94,0.09,1.05,0.09,0],[-6.6,0,3.42,0.09,1.05,0.09,0],[-6.6,0,3.9,0.09,1.05,0.09,0],[-6.6,0.45,2.7,2.4,0.11,0.12,90],[-6.6,0.88,2.7,2.4,0.11,0.12,90]]
    },
    { t: 'rods', color: 'e8e4d4', lines: [[[-5.3,3.2,-1.9],[-5.3,3.2,2.5],0.07]] },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'f2f0e8',
      faces: [
        [[-5.4,2.5,-1],[-5.4,2.5,-0.7],[-5.4,3.15,-0.7],[-5.4,3.15,-1]],
        [[-5.4,2.5,0.15],[-5.4,2.5,0.45],[-5.4,3.15,0.45],[-5.4,3.15,0.15]],
        [[-5.4,2.5,1.3],[-5.4,2.5,1.6],[-5.4,3.15,1.6],[-5.4,3.15,1.3]]
      ]
    },
    { t: 'finial', at: [-4.8,6.35,0.3], h: 0.6, kind: 'ball', color: 'c0b89a' }
  ],
  eastern: 'jp',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
