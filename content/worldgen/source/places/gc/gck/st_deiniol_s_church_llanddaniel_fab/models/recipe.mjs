// St Deiniol's Church, Llanddaniel Fab: St Deiniol's Church at Llanddaniel Fab: a small Victorian church of brown-grey rubble with pale stone dressings and slate roofs, a gabled bellcote with a cross on the west gable, a south porch, a slightly lower chancel and a vestry with a chimney on the north.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_deiniol_s_church_llanddaniel_fab',
  title: 'St Deiniol\'s Church, Llanddaniel Fab',
  anchor: [-4.25402176,53.20986369],
  heading: 75.96375653,
  description: 'St Deiniol\'s Church at Llanddaniel Fab: a small Victorian church of brown-grey rubble with pale stone dressings and slate roofs, a gabled bellcote with a cross on the west gable, a south porch, a slightly lower chancel and a vestry with a chimney on the north.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  tone: { wall: '877b6a', trim: 'bfb49c', roof: '5b5861', base: '746a5b', glass: '303740', door: '3f6472' },
  mat: { wall: 'stone_drywall', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [0,2.9,6.7,16.8,3.4] },
      h: 4,
      floors: 1,
      face: 'blank',
      faces: {
        "1": {
          style: 'gothic',
          n: 3,
          w: 0.75,
          h: 0.6,
          sillAt: 0.24,
          head: 'pointed',
          surround: 'arch',
          trim: 'bfb49c',
          edge: 1.4
        },
        "3": {
          style: 'gothic',
          n: 3,
          w: 0.75,
          h: 0.6,
          sillAt: 0.24,
          head: 'pointed',
          surround: 'arch',
          trim: 'bfb49c',
          edge: 1.4
        }
      },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 46, dir: 93.4, over: 0.2, gableColor: '877b6a', verge: 'coped' }
    },
    {
      of: { rect: [0.95,-8.6,6.2,6.8,3.4] },
      h: 3.6,
      floors: 1,
      face: 'blank',
      faces: {
        "1": {
          style: 'gothic',
          n: 1,
          w: 0.75,
          h: 0.6,
          sillAt: 0.24,
          head: 'pointed',
          surround: 'arch',
          trim: 'bfb49c',
          edge: 1.4
        }
      },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 46, dir: 93.4, over: 0.2, gableColor: '877b6a', verge: 'coped' }
    },
    {
      of: { rect: [4,6.7,2.8,2.7,3.4] },
      y: 0.02,
      h: 2.3,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 50, dir: 3.4, over: 0.2, gableColor: '877b6a', verge: 'coped' }
    },
    {
      of: { rect: [-2.6,-7.6,3.8,4.4,3.4] },
      y: 0.03,
      h: 3,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 45, dir: 3.4, over: 0.2, gableColor: '877b6a', verge: 'coped' }
    }
  ],
  parts: [
    { t: 'door', mass: 2, edge: 1, w: 1.3, h: 2.2, head: 'pointed', color: '4a3a2a' },
    { t: 'door', mass: 3, edge: 3, w: 1, h: 2.1, head: 'pointed' },
    { t: 'window', mass: 0, edge: 0, y: 1.5, w: 1.2, h: 2.2, head: 'pointed' },
    { t: 'window', mass: 1, edge: 2, y: 1.4, w: 2, h: 2.6, head: 'pointed', lights: [3,2] },
    { t: 'chimneys', at: [[-4.2,-8,7.4,0.6,0.6]] },
    { t: 'box', at: [-0.45,6.9,10.9], size: [1.15,0.7,0.63], color: '9b8d72' },
    { t: 'box', at: [-0.875,7.5600000000000005,10.9], size: [0.3,1.08,0.55], color: '9b8d72' },
    { t: 'box', at: [-0.024999999999999856,7.5600000000000005,10.9], size: [0.3,1.08,0.55], color: '9b8d72' },
    { t: 'box', at: [-0.45,8.600000000000001,10.9], size: [1.27,0.28,0.67], color: '9b8d72' },
    {
      t: 'sheet',
      color: '9b8d72',
      faces: [
        [[-1.105,8.860000000000001,11.205],[0.2049999999999999,8.860000000000001,11.205],[-0.45,9.760000000000002,11.205]],
        [[0.2049999999999999,8.860000000000001,10.595],[-1.105,8.860000000000001,10.595],[-0.45,9.760000000000002,10.595]],
        [[-1.105,8.860000000000001,10.595],[-1.105,8.860000000000001,11.205],[-0.45,9.760000000000002,11.205],[-0.45,9.760000000000002,10.595]],
        [[0.2049999999999999,8.860000000000001,11.205],[0.2049999999999999,8.860000000000001,10.595],[-0.45,9.760000000000002,10.595],[-0.45,9.760000000000002,11.205]]
      ]
    },
    {
      t: 'turned',
      at: [-0.44999999999999996,10.9],
      layers: [[7.8500000000000005,0.165],[8.1,0.11000000000000001],[8.3,0.05]],
      color: '3f4038',
      n: 6
    },
    {
      t: 'rods',
      lines: [[[-0.44999999999999996,8.280000000000001,10.9],[-0.44999999999999996,8.650000000000002,10.9],0.04]],
      color: '3f4038'
    },
    { t: 'finial', at: [-0.45,10.9], y: 9.8, kind: 'cross', h: 0.8, color: '6c6658' }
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
