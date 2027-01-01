// Marsden Grotto: The Marsden Grotto, the pub built into the foot of the cliff: a low rendered range with a round fronted bay on the beach, a castellated sea wall, and the tall square lift shaft with its bridge to the cliff top.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'marsden_grotto',
  title: 'Marsden Grotto',
  anchor: [-1.37754138,54.97704584],
  heading: 210.9638,
  description: 'The Marsden Grotto, the pub built into the foot of the cliff: a low rendered range with a round fronted bay on the beach, a castellated sea wall, and the tall square lift shaft with its bridge to the cliff top.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  bury: 4,
  tone: { wall: 'c9c6bd', wall2: '6d665d', trim: 'eeede7', roof: '575b60', base: 'a59a84', glass: '303b42', door: '4a3b34' },
  mat: { wall: 'plaster_lime', wall2: 'concrete_plain', roof: 'slate', base: 'stone_drywall' },
  masses: [
    {
      of: {
        ring: [[25.7,0.7],[21.6,3.8],[16.4,-3.1],[11,-0.8],[11.9,2.4],[8.3,0.8],[2.8,1.9],[-3.9,3.3],[-13.3,2],[-13.2,0.5],[-25.4,-1.2],[-25.1,-3.3],[-14.9,-6.3],[-5,-5.4],[-1.7,-5],[5.9,-6.3],[16.6,-4],[21.1,-5.3]]
      },
      h: 5.6,
      floors: 2,
      face: { style: 'victorian', bay: 2.7, w: 1.1, h: 0.55, head: 'flat', frame: 'f2f1ea' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.35 }
    },
    {
      of: { circle: [-1,2.4,4.2,14] },
      y: 0.02,
      h: 8.2,
      floors: 3,
      face: { style: 'victorian', bay: 1.8, w: 0.95, h: 0.55, head: 'flat', frame: 'f2f1ea' },
      cornice: 'band',
      roof: { type: 'spire', rise: 2 }
    },
    {
      of: { rect: [-19,-2.8,9,5,0] },
      y: 0.02,
      h: 7.2,
      face: { style: 'victorian', bay: 2.6 },
      roof: { type: 'gable', pitch: 30 }
    },
    {
      of: { rect: [-3.4,-7.6,5,5,0] },
      y: 0.02,
      h: 26,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.2 }
    },
    {
      of: { rect: [-3.4,-7.6,5.3,5.3,0] },
      y: 26,
      h: 2.4,
      slot: 'trim',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.2 }
    }
  ],
  parts: [
    { t: 'boxes', at: [[-3.4,22.6,-16.4,2.4,2.6,13.2]], color: 'e4e2da' },
    {
      t: 'boxes',
      at: [[-2.17,23.4,-11.2,0.08,1,1.3],[-2.17,23.4,-13.299999999999999,0.08,1,1.3],[-2.17,23.4,-15.399999999999999,0.08,1,1.3],[-2.17,23.4,-17.5,0.08,1,1.3],[-2.17,23.4,-19.6,0.08,1,1.3],[-2.17,23.4,-21.7,0.08,1,1.3],[-4.63,23.4,-11.2,0.08,1,1.3],[-4.63,23.4,-13.299999999999999,0.08,1,1.3],[-4.63,23.4,-15.399999999999999,0.08,1,1.3],[-4.63,23.4,-17.5,0.08,1,1.3],[-4.63,23.4,-19.6,0.08,1,1.3],[-4.63,23.4,-21.7,0.08,1,1.3]],
      color: '303b42',
      slot: 'paint',
      near: 1
    },
    {
      t: 'boxes',
      at: [[-3.4,28.5,-7.6,5.4,0.12,0.12],[-3.4,29.2,-5.1,5.2,0.1,0.1],[-3.4,29.2,-10.1,5.2,0.1,0.1]],
      color: '4c4a46',
      slot: 'paint',
      near: 2
    },
    {
      t: 'boxes',
      at: [[-3.4,3,-5.07,0.5,1.4,0.06],[-3.4,7.6,-5.07,0.5,1.4,0.06],[-3.4,12.2,-5.07,0.5,1.4,0.06],[-3.4,16.799999999999997,-5.07,0.5,1.4,0.06],[-3.4,21.4,-5.07,0.5,1.4,0.06]],
      color: '2b3236',
      slot: 'paint',
      near: 1
    },
    {
      t: 'wall',
      path: [[-27,3.5],[-15,9],[-2,12],[12,10],[27,6]],
      h: 1.9,
      thick: 0.6,
      slot: 'base',
      color: 'a59a84',
      crenel: { w: 0.8, gap: 0.6, h: 0.5 }
    },
    { t: 'boxes', at: [[-9,0,9,5,1.9,4]], color: 'a59a84', slot: 'paint' },
    {
      t: 'rods',
      lines: [
        [[-7.1,1.9,9],[-7.1,4.3,9],0.09],
        [[-8.05,1.9,10.385640646055101],[-8.05,4.3,10.385640646055101],0.09],
        [[-9.95,1.9,10.385640646055101],[-9.95,4.3,10.385640646055101],0.09],
        [[-10.9,1.9,9],[-10.9,4.3,9],0.09],
        [[-9.950000000000001,1.9,7.614359353944899],[-9.950000000000001,4.3,7.614359353944899],0.09],
        [[-8.05,1.9,7.614359353944899],[-8.05,4.3,7.614359353944899],0.09]
      ],
      color: '3c3a36',
      slot: 'paint'
    },
    { t: 'turned', at: [-9,9], layers: [[4.2,2.6],[4.4,2.6],[5.6,0.1]], color: '4a4d52', slot: 'paint', n: 8 },
    { t: 'door', mass: 1, edge: 0, w: 1.1, h: 2.3 },
    { t: 'chimneys', at: [[-19,-3.5,10,0.9,0.6],[14,-2,8.4,0.9,0.6]] }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
