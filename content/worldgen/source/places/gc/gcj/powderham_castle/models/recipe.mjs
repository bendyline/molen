// Powderham Castle: Grey-brown crenellated castle with a tall clock tower, an arched ground-floor loggia, a gabled chapel and an ivy-covered wing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'powderham_castle',
  title: 'Powderham Castle',
  anchor: [-3.46065769,50.64293836],
  heading: -8.13,
  description: 'Grey-brown crenellated castle with a tall clock tower, an arched ground-floor loggia, a gabled chapel and an ivy-covered wing.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -43.2,
    z: -37.1,
    step: 6,
    nx: 16,
    h: [0.7,0.9,1.1,1.3,1.4,1.4,1.4,1.5,1.6,1.5,1.5,1.6,1.6,1.5,1.4,1.2,0,0.3,0.5,0.7,0.8,0.9,1,1.1,1.1,1.2,1.2,1.2,1.2,1.2,1.1,0.9,-0.4,-0.1,0,0.2,0.3,0.5,0.6,0.7,0.8,0.9,0.9,1,1,1,0.9,0.7,-0.9,-0.6,-0.4,-0.2,0,0.2,0.3,0.4,0.6,0.7,0.8,0.8,0.8,0.8,0.7,0.5,-1.2,-0.9,-0.7,-0.5,-0.3,-0.1,0.1,0.2,0.4,0.6,0.7,0.8,0.8,0.7,0.6,0.4,-1.6,-1.3,-1,-0.7,-0.5,-0.3,-0.1,0.1,0.3,0.5,0.6,0.8,0.7,0.7,0.5,0.4,-1.9,-1.6,-1.3,-0.9,-0.6,-0.4,-0.2,0,0.2,0.4,0.5,0.6,0.6,0.6,0.4,0.3,-2.3,-2,-1.7,-1.3,-1,-0.7,-0.5,-0.3,0,0.2,0.4,0.5,0.5,0.5,0.3,0.2,-2.8,-2.4,-2.1,-1.8,-1.4,-1,-0.8,-0.5,-0.3,-0.1,0,0.2,0.2,0.2,0.1,-0.1,-3.4,-3.1,-2.7,-2.3,-1.9,-1.6,-1.3,-1,-0.8,-0.5,-0.3,-0.2,-0.1,-0.1,-0.2,-0.4,-4.1,-3.7,-3.3,-2.9,-2.5,-2.2,-1.8,-1.6,-1.3,-1.1,-0.9,-0.8,-0.7,-0.7,-0.7,-0.8,-4.7,-4.3,-3.9,-3.6,-3.2,-2.9,-2.5,-2.2,-1.9,-1.7,-1.5,-1.4,-1.3,-1.3,-1.3,-1.4,-5.3,-4.9,-4.6,-4.2,-3.9,-3.6,-3.2,-2.9,-2.6,-2.4,-2.2,-2.1,-2,-2,-1.9,-2,-5.9,-5.6,-5.3,-5,-4.6,-4.3,-4,-3.7,-3.4,-3.2,-3,-2.9,-2.8,-2.7,-2.7,-2.8]
  }
};

const design = {
  front: 3,
  tone: { wall: '8f8074', wall2: '4c5e38', trim: 'b4aa9a', base: '74685e', roof: '67625c', glass: '34404a', door: '3c2c20' },
  mat: { wall: 'stone_drywall', wall2: 'stone_drywall', roof: 'membrane' },
  masses: [
    {
      of: { ring: [[13.5,-27],[-5.6,-27],[-5.6,22],[13.5,22]] },
      h: 12,
      floors: 3,
      face: { style: 'georgian', bay: 3.6, w: 1.3, h: 0.55, trim: 'd8d2c4', frame: 'e8e4d8', surround: 'flat' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 0.8, gap: 0.7, h: 0.8 } }
    },
    {
      of: { ring: [[37.6,-33],[13,-33],[13,-16.8],[37.6,-16.8]] },
      h: 12.5,
      floors: 3,
      y: 0.02,
      slot: 'wall2',
      face: { style: 'georgian', bay: 3.6, w: 1.3, h: 0.55, trim: 'd8d2c4', frame: 'e8e4d8', surround: 'flat' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 0.8, gap: 0.7, h: 0.8 } }
    },
    {
      of: { ring: [[19.6,20.6],[2.4,20.6],[2.4,34],[19.6,34]] },
      h: 9,
      floors: 2,
      y: 0.03,
      face: { style: 'gothic', bay: 4, w: 1.6, h: 0.6 },
      cornice: 'band',
      roof: { type: 'gable', pitch: 34, dir: 0, verge: 'coped' }
    },
    {
      of: { ring: [[37,18],[13,18],[13,27.4],[37,27.4]] },
      h: 9,
      floors: 2,
      y: 0.04,
      face: { style: 'georgian', bay: 3.6, w: 1.3, h: 0.55, trim: 'd8d2c4', frame: 'e8e4d8', surround: 'flat' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 0.8, gap: 0.7, h: 0.8 } }
    },
    {
      of: { ring: [[-5,10.4],[-37.8,10.4],[-37.8,17.4],[-5,17.4]] },
      h: 7,
      floors: 2,
      y: 0.05,
      face: { style: 'georgian', bay: 3.6, w: 1.3, h: 0.55, trim: 'd8d2c4', frame: 'e8e4d8', surround: 'flat' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 0.8, gap: 0.7, h: 0.8 } }
    },
    {
      of: { ring: [[23.5,-12],[13,-12],[13,13],[23.5,13]] },
      h: 5,
      floors: 1,
      y: 0.06,
      face: { style: 'arched', bay: 2.7, w: 1.7, h: 0.72, frame: 'f0ece0', glass: '54646e' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6, crenel: { w: 0.8, gap: 0.7, h: 0.8 } }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [14.5,0.8],
      w: 7,
      d: 7,
      h: 21,
      stages: [1],
      shrink: 0,
      belfry: false,
      top: 'crenel',
      color: '8f8074',
      y: 0,
      clock: { r: 0.9 },
      windows: true
    },
    { t: 'window', mass: 5, edge: 3, u: 0.5, y: 0.8, w: 2.4, h: 3.2, head: 'round', surround: 'arch', lights: [3,4] },
    { t: 'boxes', slot: 'trim', color: 'd8d2c4', at: [[18.15,7,0.8,0.18,3,2.6]] },
    { t: 'boxes', slot: 'glass', color: '34404a', at: [[18.28,7.3,0.8,0.12,2.4,2]], near: 1 },
    { t: 'boxes', slot: 'glass', color: '34404a', at: [[18.15,12,0.8,0.18,2.2,1.6]] },
    { t: 'turned', at: [18.2,0.8], n: 8, slot: 'trim', color: 'e8e4d8', layers: [[21,0.1],[25,0.08]] },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'd8a828',
      faces: [[[18.2,25,0.8],[18.2,23.6,0.8],[18.2,23.9,-1.6],[18.2,25,-1.4]]]
    },
    {
      t: 'tower',
      at: [-36,14],
      w: 6,
      d: 6,
      h: 13,
      stages: [1],
      shrink: 0,
      belfry: false,
      top: 'crenel',
      color: '8f8074',
      y: 0
    },
    {
      t: 'tower',
      at: [11,-30],
      w: 5.5,
      d: 5.5,
      h: 15.5,
      stages: [1],
      shrink: 0,
      belfry: false,
      top: 'crenel',
      color: '8f8074',
      y: 0
    },
    {
      t: 'tower',
      at: [-3,-24],
      w: 4.5,
      d: 4.5,
      h: 15,
      stages: [1],
      shrink: 0,
      belfry: false,
      top: 'crenel',
      color: '8f8074',
      y: 0
    },
    {
      t: 'tower',
      at: [34,23],
      w: 5,
      d: 5,
      h: 11.5,
      stages: [1],
      shrink: 0,
      belfry: false,
      top: 'crenel',
      color: '8f8074',
      y: 0
    },
    {
      t: 'tower',
      at: [11,10],
      w: 4,
      d: 4,
      h: 16,
      stages: [1],
      shrink: 0,
      belfry: false,
      top: 'crenel',
      color: '8f8074',
      y: 0
    },
    { t: 'chimneys', at: [[2,-8,15,1.2,1.2],[2,8,15,1.2,1.2]] }
  ],
  bury: 0.93
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
