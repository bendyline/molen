// Fredrikstad Fortress: The Vollporten gate in the curtain rampart of the old town of Fredrikstad, a bastioned fortress of the 1660s. A stone gateway with a pediment opens a vaulted passage through grassed earth banks, under a guard room with a red tiled roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fredrikstad_fortress',
  title: 'Fredrikstad Fortress',
  anchor: [10.95642,59.2032],
  heading: 110,
  description: 'The Vollporten gate in the curtain rampart of the old town of Fredrikstad, a bastioned fortress of the 1660s. A stone gateway with a pediment opens a vaulted passage through grassed earth banks, under a guard room with a red tiled roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[3.68,7.02],[5.18,-7.19],[-2.71,-7.89],[-4.25,6.66]]}], parts: [] };

const design = {
  ground: false,
  bury: 3.2,
  tone: {
    wall: 'aa9c86',
    wall2: 'e3d6ba',
    roof: 'a5573d',
    roof2: '7d9152',
    trim: 'd0c6b2',
    base: '8f8470',
    glass: '39434a',
    door: '4d3b2c',
    gold: 'd0a040'
  },
  mat: {
    wall: 'stone_drywall',
    wall2: 'plaster_lime',
    roof: 'tile_ceramic',
    roof2: 'thatch',
    trim: 'stone_granite',
    base: 'stone_granite'
  },
  masses: [
    {
      of: 'plan',
      y: 5,
      h: 2.7,
      floors: 1,
      slot: 'wall2',
      face: { style: 'georgian', bay: 3.4, w: 0.95, h: 0.52, surround: 'flat' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 43, over: 0.45 }
    }
  ],
  parts: [
    {
      t: 'gate',
      at: [-0.24,6.45],
      deg: 6,
      w: 8.02,
      h: 5,
      thick: 0.6,
      arches: [{"w":3.3,"h":3.7}],
      head: 'round',
      color: 'wall',
      slot: 'wall',
      cornice: 'none'
    },
    {
      t: 'gate',
      at: [1.18,-7.15],
      deg: 186,
      w: 8.02,
      h: 5,
      thick: 0.6,
      arches: [{"w":3.3,"h":3.7}],
      head: 'round',
      color: 'wall',
      slot: 'wall',
      cornice: 'none'
    },
    {
      t: 'boxes',
      slot: 'wall',
      color: 'wall',
      at: [[3.34,-2,-0.05,2.1999999999999997,6.96,13.08,6],[-2.4,-2,-0.65,2.1999999999999997,6.96,13.08,6],[0.47,3.76,-0.35,3.5,1.18,13.08,6]]
    },
    {
      t: 'gate',
      at: [1.23,-7.62],
      deg: 186,
      w: 5.6,
      h: 4.55,
      thick: 0.55,
      arches: [{"w":3.1,"h":3.55}],
      slot: 'trim',
      color: 'c9bea8',
      cornice: 'classical',
      roof: { type: 'gable', dir: 276, rise: 1.35, over: 0.12, color: 'c9bea8', slot: 'trim', verge: 'none' }
    },
    {
      t: 'gate',
      at: [-0.29,6.92],
      deg: 6,
      w: 5.6,
      h: 4.55,
      thick: 0.55,
      arches: [{"w":3.1,"h":3.55}],
      slot: 'trim',
      color: 'c9bea8',
      cornice: 'classical',
      roof: { type: 'gable', dir: 96, rise: 1.35, over: 0.12, color: 'c9bea8', slot: 'trim', verge: 'none' }
    },
    { t: 'sheet', slot: 'roof2', color: '73884a', faces: [[[6.54,-5,-17],[5.42,5.1,-6.4],[38,5.1,-6.4],[38,-5,-17]]] },
    { t: 'sheet', slot: 'roof2', color: '879a5b', faces: [[[5.42,5.1,-6.4],[4.48,5.1,2.6],[38,5.1,2.6],[38,5.1,-6.4]]] },
    {
      t: 'sheet',
      slot: 'roof2',
      color: '7d9152',
      faces: [[[4.48,5.1,2.6],[3.64,-1.6,10.6],[38,-1.6,10.6],[38,5.1,2.6]]]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: '9d907b',
      faces: [[[6.54,-5,-17],[5.42,5.1,-6.4],[4.48,5.1,2.6],[3.64,-1.6,10.6]]]
    },
    {
      t: 'sheet',
      slot: 'roof2',
      color: '73884a',
      faces: [
        [[38,-5,-17],[38,5.1,-6.4],[48.4,-5,-5]],
        [[38,5.1,-6.4],[38,5.1,2.6],[48.4,-5,2.6],[48.4,-5,-5]],
        [[38,5.1,2.6],[38,-1.6,10.6],[48.4,-5,2.6]]
      ]
    },
    {
      t: 'sheet',
      slot: 'roof2',
      color: '73884a',
      faces: [[[-2.07,-5,-17],[-3.18,5.1,-6.4],[-38,5.1,-6.4],[-38,-5,-17]]]
    },
    {
      t: 'sheet',
      slot: 'roof2',
      color: '879a5b',
      faces: [[[-3.18,5.1,-6.4],[-4.12,5.1,2.6],[-38,5.1,2.6],[-38,5.1,-6.4]]]
    },
    {
      t: 'sheet',
      slot: 'roof2',
      color: '7d9152',
      faces: [[[-4.12,5.1,2.6],[-4.96,-1.6,10.6],[-38,-1.6,10.6],[-38,5.1,2.6]]]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: '9d907b',
      faces: [[[-2.07,-5,-17],[-3.18,5.1,-6.4],[-4.12,5.1,2.6],[-4.96,-1.6,10.6]]]
    },
    {
      t: 'sheet',
      slot: 'roof2',
      color: '73884a',
      faces: [
        [[-38,-5,-17],[-38,5.1,-6.4],[-48.4,-5,-5]],
        [[-38,5.1,-6.4],[-38,5.1,2.6],[-48.4,-5,2.6],[-48.4,-5,-5]],
        [[-38,5.1,2.6],[-38,-1.6,10.6],[-48.4,-5,2.6]]
      ]
    },
    { t: 'chimneys', at: [[0.4,1.2,12.4,0.9,0.8,6]], from: 8, color: 'a5674e' }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
