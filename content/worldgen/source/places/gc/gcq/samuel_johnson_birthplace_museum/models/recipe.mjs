// Samuel Johnson Birthplace Museum: The house on the corner of Breadmarket Street in Lichfield where Samuel Johnson was born in 1709: cream plastered walls, two upper floors with five and two sash windows that stand forward over the pavement on columns, and a steep dark tiled roof with a tall chimney.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'samuel_johnson_birthplace_museum',
  title: 'Samuel Johnson Birthplace Museum',
  anchor: [-1.82799373,52.68347305],
  heading: 45,
  description: 'The house on the corner of Breadmarket Street in Lichfield where Samuel Johnson was born in 1709: cream plastered walls, two upper floors with five and two sash windows that stand forward over the pavement on columns, and a steep dark tiled roof with a tall chimney.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  tone: { wall: 'f0ebdf', trim: 'ece6d8', roof: '4f423b', base: '6b665e', glass: '34404a', door: '3c2f28', wall2: 'eee8da' },
  mat: { wall: 'stucco', roof: 'tile_flat', trim: 'stone_sandstone', wall2: 'stucco' },
  masses: [
    {
      of: { ring: [[-4.24,-2.7],[5.2,-1.57],[4.6,4.7],[-4.37,3.65]] },
      h: 3.5,
      floors: 1,
      face: { style: 'georgian', bay: 2.5, w: 1.25, h: 0.52, sillAt: 0.28, lights: [4,4], surround: 'flat' },
      faces: { "0": 'blank', "1": 'blank', "2": 'blank' },
      base: { h: 0.7, color: '6b665e' }
    },
    {
      of: { ring: [[-4.34,-4.2],[5.3,-3.05],[4.6,4.75],[-4.37,3.7]] },
      y: 3.5,
      h: 6.3,
      floors: [3.15,3.15],
      face: { style: 'georgian', bay: 99, w: 1.05, h: 0.62, lights: [4,5], surround: 'none', sill: true, frame: 'f4f1e8', n: 5 },
      faces: {
        "0": 'blank',
        "1": 'blank',
        "3": { style: 'georgian', bay: 99, w: 1.05, h: 0.62, lights: [4,5], surround: 'none', sill: true, frame: 'f4f1e8', n: 2 }
      },
      base: false,
      cornice: 'classical',
      corniceScale: 0.9,
      dentils: 0.55,
      roof: { type: 'hip', pitch: 47, over: 0.35 }
    }
  ],
  parts: [
    { t: 'boxes', slot: 'trim', at: [[-3.95,-0.4,-3.8,0.78,1.2,0.78,6.8]], color: '77716a' },
    { t: 'column', at: [-3.95,-3.8], y: 0.8, h: 2.7, r: 0.27, order: 'doric', color: 'e9e3d4' },
    { t: 'boxes', slot: 'trim', at: [[0.55,-0.4,-3.27,0.78,1.2,0.78,6.8]], color: '77716a' },
    { t: 'column', at: [0.55,-3.27], y: 0.8, h: 2.7, r: 0.27, order: 'doric', color: 'e9e3d4' },
    { t: 'boxes', slot: 'trim', at: [[4.85,-0.4,-2.76,0.78,1.2,0.78,6.8]], color: '77716a' },
    { t: 'column', at: [4.85,-2.76], y: 0.8, h: 2.7, r: 0.27, order: 'doric', color: 'e9e3d4' },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 1.7,
      y: 0.95,
      w: 1.35,
      h: 1.85,
      head: 'flat',
      lights: [5,6],
      surround: 'flat',
      frame: 'f4f1e8'
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 7.9,
      y: 0.95,
      w: 1.5,
      h: 1.85,
      head: 'flat',
      lights: [5,6],
      surround: 'flat',
      frame: 'f4f1e8'
    },
    { t: 'door', mass: 0, edge: 2, x: 4.2, w: 0.95, h: 2.15, steps: 2, surround: 'flat', color: '23262a' },
    { t: 'door', mass: 0, edge: 2, x: 5.9, w: 0.95, h: 2.15, steps: 2, surround: 'flat', color: '23262a' },
    {
      t: 'rods',
      slot: 'paint',
      color: '26282b',
      near: 1,
      lines: [
        [[-2.1,0,-4.55],[-2.1,1.15,-4.55],0.03],
        [[-2.1,1.1,-4.55],[-2,1.1,-3.25],0.03],
        [[-2.1,0.6,-4.55],[-2,0.6,-3.25],0.02],
        [[2.4,0,-4],[2.4,1.15,-4],0.03],
        [[2.4,1.1,-4],[2.5,1.1,-2.7],0.03],
        [[2.4,0.6,-4],[2.5,0.6,-2.7],0.02]
      ]
    },
    { t: 'dormers', mass: 1, edges: [3], n: 2, w: 1.15, h: 1.15, in: 0.55, roof: 'hip' },
    { t: 'chimneys', at: [[0.3,0.1,16.5,1.05,1.5,6.8],[-2.5,1.6,14.5,1.4,0.8,6.8]], color: '54443c', pots: 0 }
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
