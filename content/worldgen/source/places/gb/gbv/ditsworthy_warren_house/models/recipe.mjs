// Ditsworthy Warren House: Ditsworthy Warren House on Dartmoor, the old warrener's house: a plain two-storey granite house under a grey slate roof with stout chimneys at the ridge, a small gabled porch, ruined stone walls joined to one end and drystone enclosures around it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ditsworthy_warren_house',
  title: 'Ditsworthy Warren House',
  anchor: [-3.99696872,50.4791629],
  heading: 30.256,
  description: 'Ditsworthy Warren House on Dartmoor, the old warrener\'s house: a plain two-storey granite house under a grey slate roof with stout chimneys at the ridge, a small gabled porch, ruined stone walls joined to one end and drystone enclosures around it.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -17.4,
    z: -16.4,
    step: 6,
    nx: 7,
    h: [2.8,2.5,2.1,1.7,1.3,0.9,0.5,2.1,1.8,1.4,1,0.6,0.3,-0.1,1.4,1.1,0.7,0.4,0,-0.3,-0.7,0.8,0.5,0.1,-0.2,-0.5,-0.8,-1.2,0.2,-0.1,-0.4,-0.7,-1,-1.3,-1.6,-0.3,-0.6,-0.9,-1.2,-1.5,-1.8,-2.1]
  }
};

const design = {
  front: 0,
  tone: { wall: '8b8880', roof: '666a6e', trim: 'a19d94', base: '6d6a62', glass: '262a2c', door: '3a342c' },
  mat: { wall: 'stone_drywall', roof: 'slate' },
  masses: [
    {
      of: { rect: [0,1.2,13.8,6.4,0] },
      h: 5.2,
      floors: 2,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 36, dir: 0, over: 0.2, gableColor: '8b8880', verge: 'coped' }
    },
    {
      of: { rect: [-1.75,-2.9,3.3,2.2,0] },
      y: 0.02,
      h: 2.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 36, dir: 90, over: 0.2, gableColor: '8b8880' }
    }
  ],
  parts: [
    {
      t: 'window',
      at: [4.8,-2.05],
      deg: 178.75,
      y: 3.2,
      w: 1,
      h: 1.25,
      head: 'flat',
      surround: 'lintel',
      lights: [2,2],
      frame: '4a4a46',
      trim: 'a8a49a',
      glass: '262a2c'
    },
    {
      t: 'window',
      at: [1.6,-1.98],
      deg: 178.75,
      y: 3.2,
      w: 1,
      h: 1.25,
      head: 'flat',
      surround: 'lintel',
      lights: [2,2],
      frame: '4a4a46',
      trim: 'a8a49a',
      glass: '262a2c'
    },
    {
      t: 'window',
      at: [-4.8,-1.85],
      deg: 178.75,
      y: 3.2,
      w: 1,
      h: 1.25,
      head: 'flat',
      surround: 'lintel',
      lights: [2,2],
      frame: '4a4a46',
      trim: 'a8a49a',
      glass: '262a2c'
    },
    {
      t: 'window',
      at: [4.8,-2.05],
      deg: 178.75,
      y: 0.85,
      w: 1,
      h: 1.4,
      head: 'flat',
      surround: 'lintel',
      lights: [2,2],
      frame: '4a4a46',
      trim: 'a8a49a',
      glass: '262a2c'
    },
    {
      t: 'window',
      at: [1.6,-1.98],
      deg: 178.75,
      y: 0.85,
      w: 1,
      h: 1.4,
      head: 'flat',
      surround: 'lintel',
      lights: [2,2],
      frame: '4a4a46',
      trim: 'a8a49a',
      glass: '262a2c'
    },
    {
      t: 'window',
      at: [-4.8,-1.85],
      deg: 178.75,
      y: 0.85,
      w: 1,
      h: 1.4,
      head: 'flat',
      surround: 'lintel',
      lights: [2,2],
      frame: '4a4a46',
      trim: 'a8a49a',
      glass: '262a2c'
    },
    { t: 'door', at: [-1.75,-4.03], deg: 180, y: 0, w: 1, h: 2.1, color: '3a342c' },
    {
      t: 'window',
      at: [-4.4,4.38],
      deg: -0.42,
      y: 3.2,
      w: 0.9,
      h: 1.1,
      head: 'flat',
      surround: 'lintel',
      lights: [2,2],
      frame: '4a4a46',
      trim: 'a8a49a',
      glass: '262a2c'
    },
    {
      t: 'window',
      at: [0.1,4.35],
      deg: -0.42,
      y: 3.2,
      w: 0.9,
      h: 1.1,
      head: 'flat',
      surround: 'lintel',
      lights: [2,2],
      frame: '4a4a46',
      trim: 'a8a49a',
      glass: '262a2c'
    },
    {
      t: 'window',
      at: [4.4,4.32],
      deg: -0.42,
      y: 3.2,
      w: 0.9,
      h: 1.1,
      head: 'flat',
      surround: 'lintel',
      lights: [2,2],
      frame: '4a4a46',
      trim: 'a8a49a',
      glass: '262a2c'
    },
    {
      t: 'window',
      at: [-2.4,4.37],
      deg: -0.42,
      y: 0.9,
      w: 0.9,
      h: 1.2,
      head: 'flat',
      surround: 'lintel',
      lights: [2,2],
      frame: '4a4a46',
      trim: 'a8a49a',
      glass: '262a2c'
    },
    {
      t: 'window',
      at: [2.6,4.33],
      deg: -0.42,
      y: 0.9,
      w: 0.9,
      h: 1.2,
      head: 'flat',
      surround: 'lintel',
      lights: [2,2],
      frame: '4a4a46',
      trim: 'a8a49a',
      glass: '262a2c'
    },
    {
      t: 'chimneys',
      at: [[-6.4,1.2,9,0.7,1.1,0],[1.2,1.2,8.9,1.2,0.8,0],[6.4,1.2,9,0.7,1.1,0]],
      color: '7f7c74',
      pots: false
    },
    {
      t: 'wall',
      path: [[-7,-1.8],[-11.8,-1.8],[-11.8,3.6],[-7,3.6]],
      thick: 0.55,
      h: [3.4,2.6,2.2,3],
      ragged: 0.25,
      step: 0.9,
      holes: [{"edge":0,"at":2.4,"w":1,"h":1.9,"sill":0,"head":"flat"}]
    },
    { t: 'wall', path: [[-11.8,-1.8],[-13,-11],[-3.4,-12]], thick: 0.7, h: 1.25, ragged: 0.3, step: 0.7 },
    { t: 'wall', path: [[0.2,-12],[10.5,-11.2],[10.2,1.4],[7.1,1.4]], thick: 0.7, h: 1.25, ragged: 0.3, step: 0.7 }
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
