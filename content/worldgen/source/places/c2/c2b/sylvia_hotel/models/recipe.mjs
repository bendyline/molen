// Sylvia Hotel: An eight-storey brick apartment hotel on English Bay, its long side covered in ivy, on a two-storey pale stone base with blue awnings.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sylvia_hotel',
  title: 'Sylvia Hotel',
  anchor: [-123.14244072,49.28866856],
  heading: -43.995,
  description: 'An eight-storey brick apartment hotel on English Bay, its long side covered in ivy, on a two-storey pale stone base with blue awnings.',
  estimates: ["Outline and wall positions follow the mapped building and 3 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    { ring: [[-20.07,9.43],[20.28,8.86],[20.09,-9.46],[-20.25,-8.89]] },
    {
      ring: [[11.82,13.41],[11.87,8.87],[-14.57,9.33],[-14.48,14.02],[-15.71,14.17],[-15.48,19.82],[-16.72,20.25],[-18.47,21.8],[-18.87,23.04],[-18.27,25.5],[-16.46,26.99],[-15.22,27.11],[-15.13,32.34],[-12.37,32.29],[-6.8,19.8],[-7.05,13.88]]
    },
    { ring: [[-0.18,-3.04],[-0.2,3.71],[6.13,3.6],[6.15,-3.15]] }
  ]
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: '8a6f61', wall2: '5f6b4a', trim: 'd8d0bd', roof: '5c5852', base: 'b9b2a2', glass: '2f383e', door: '33302c' },
  mat: { wall: 'brick', wall2: 'brick', roof: 'membrane', trim: 'stone_limestone' },
  masses: [
    {
      of: { ring: [[-20.2,9.25],[-7,9.25],[-7,-9.1],[-20.2,-9.1]] },
      y: 7.4,
      h: 20.8,
      floors: 6,
      slot: 'wall2',
      color: '586445',
      face: { bay: 2.9, w: 1.25, h: 0.58, lights: [1,2], surround: 'lintel', trim: 'd8d0bd' },
      base: false,
      cornice: 'classical',
      corniceScale: 1.3,
      dentils: true,
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { ring: [[-7,9.25],[2.8,9.25],[2.8,-9.1],[-7,-9.1]] },
      y: 7.4,
      h: 13.866666666666667,
      floors: 4,
      slot: 'wall2',
      color: '586445',
      face: { bay: 2.9, w: 1.25, h: 0.58, lights: [1,2], surround: 'lintel', trim: 'd8d0bd' },
      base: false,
      roof: { type: 'none' }
    },
    {
      of: { ring: [[-7,9.25],[2.8,9.25],[2.8,-9.1],[-7,-9.1]] },
      y: 21.266666666666666,
      h: 6.933333333333334,
      floors: 2,
      face: { bay: 2.9, w: 1.25, h: 0.58, lights: [1,2], surround: 'lintel', trim: 'd8d0bd' },
      base: false,
      cornice: 'classical',
      corniceScale: 1.3,
      dentils: true,
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { ring: [[2.8,9.25],[12,9.25],[12,-9.1],[2.8,-9.1]] },
      y: 7.4,
      h: 17.333333333333336,
      floors: 5,
      slot: 'wall2',
      color: '66704f',
      face: { bay: 2.9, w: 1.25, h: 0.58, lights: [1,2], surround: 'lintel', trim: 'd8d0bd' },
      base: false,
      roof: { type: 'none' }
    },
    {
      of: { ring: [[2.8,9.25],[12,9.25],[12,-9.1],[2.8,-9.1]] },
      y: 24.733333333333334,
      h: 3.466666666666667,
      floors: 1,
      face: { bay: 2.9, w: 1.25, h: 0.58, lights: [1,2], surround: 'lintel', trim: 'd8d0bd' },
      base: false,
      cornice: 'classical',
      corniceScale: 1.3,
      dentils: true,
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: { ring: [[12,9.2],[20.2,9.2],[20.2,-9.3],[12,-9.3]] },
      y: 7.4,
      h: 20.82,
      floors: 6,
      face: { bay: 2.9, w: 1.25, h: 0.58, lights: [1,2], surround: 'lintel', trim: 'd8d0bd' },
      base: false,
      cornice: 'classical',
      corniceScale: 1.3,
      dentils: true,
      quoins: 'bfb29c',
      roof: { type: 'flat', parapet: 0.9 }
    },
    {
      of: 'part:0',
      grow: 0.15,
      h: 7.4,
      floors: [4,3.4],
      color: 'c4bcaa',
      face: { bay: 2.9, w: 1.3, h: 0.55, surround: 'lintel', rows: { "0": { style: 'shop', bay: 4, w: 2.8 } } },
      courses: [1,2],
      cornice: 'simple',
      roof: { type: 'none' }
    },
    {
      of: 'part:1',
      h: 4.2,
      floors: 1,
      color: 'b9b2a2',
      face: { bay: 3, w: 2, h: 0.6 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: 'part:2',
      y: 28.2,
      h: 3.6,
      floors: 1,
      face: { bay: 2.2, w: 1 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    { t: 'relief', mass: 6, edge: 0, x: 0.6, w: 0.84, y: 0, h: 13, d: 0.08, slot: 'wall2', color: '637848' },
    { t: 'relief', mass: 6, edge: 0, x: 1.45, w: 0.72, y: 0, h: 6, d: 0.08, slot: 'wall2', color: '637848' },
    { t: 'box', at: [20.95,3.1,-5], size: [1.3,0.35,2.8], slot: 'trim', color: '2d4f8e' },
    { t: 'box', at: [20.95,3.1,0], size: [1.3,0.35,2.8], slot: 'trim', color: '2d4f8e' },
    { t: 'box', at: [20.95,3.1,4.6], size: [1.3,0.35,2.8], slot: 'trim', color: '2d4f8e' },
    { t: 'box', at: [16,3.1,10.2], size: [4.6,0.4,1.8], slot: 'trim', color: '2d4f8e' }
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
