// Kongsvinger Fortress: Star-shaped hill fortress of the 1680s above the Glomma. Rough grey stone curtains topped with turf surround plastered garrison buildings, and a plain round-headed gateway leads in from the south-west.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kongsvinger_fortress',
  title: 'Kongsvinger Fortress',
  anchor: [12.011389,60.1990058],
  heading: 4,
  description: 'Star-shaped hill fortress of the 1680s above the Glomma. Rough grey stone curtains topped with turf surround plastered garrison buildings, and a plain round-headed gateway leads in from the south-west.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -51.3,
    z: -106.4,
    step: 7,
    nx: 25,
    h: [-1.2,-0.8,-0.4,-0.1,0,0.1,0,0,-0.1,-0.1,-0.2,-0.4,-0.9,-1.7,-2.8,-4.4,-6.4,-8.8,-11.5,-14.6,-17.9,-21.3,-24.6,-27.7,-30.4,-0.6,-0.1,0.3,0.6,0.9,1,1.1,1.2,1.3,1.4,1.4,1.2,0.7,0,-1,-2.5,-4.4,-6.7,-9.3,-12.6,-16.2,-19.9,-23.5,-26.7,-29.6,0.3,0.8,1.2,1.5,1.9,2.1,2.2,2.4,2.6,2.8,3,2.7,2.3,1.7,0.7,-0.7,-2.5,-4.7,-7.4,-10.8,-14.5,-18.4,-22.2,-25.6,-28.7,1.3,1.8,2.3,2.7,2.9,3.2,3.4,3.6,3.8,4,4.1,4,3.6,3,2.2,1,-0.7,-2.9,-5.6,-9.1,-12.9,-17,-20.9,-24.4,-27.7,2.4,3.1,3.6,3.9,4.1,4.4,4.6,4.8,5,5.1,5.1,4.9,4.6,4,3.3,2.2,0.6,-1.5,-4.3,-7.7,-11.5,-15.6,-19.6,-23.3,-26.7,3.5,4.3,4.8,5.1,5.3,5.5,5.7,5.9,6,6,5.9,5.7,5.3,4.8,4.1,3,1.5,-0.6,-3.5,-6.8,-10.5,-14.4,-18.3,-22,-25.6,4.3,5.2,5.8,6.2,6.5,6.6,6.8,6.8,6.7,6.5,6.3,6.1,5.7,5.2,4.6,3.5,2,0,-2.8,-6,-9.5,-13.4,-17.2,-20.8,-24.3,4.6,5.7,6.5,7,7.2,7.4,7.4,7.3,7.1,6.8,6.5,6.2,5.8,5.4,4.7,3.7,2.3,0.4,-2.3,-5.3,-8.6,-12.3,-16,-19.6,-23.1,4.2,5.6,6.7,7.2,7.6,7.8,7.7,7.5,7.2,6.8,6.4,6.1,5.7,5.3,4.7,3.7,2.4,0.6,-1.9,-4.7,-7.7,-11.2,-14.7,-18.2,-21.8,2.9,4.4,5.6,6.5,7.2,7.6,7.5,7.3,6.9,6.5,6.2,5.9,5.5,5.2,4.6,3.7,2.5,0.8,-1.4,-3.9,-6.7,-9.9,-13.3,-16.8,-20.5,1.4,2.8,4.1,5.2,6.1,6.6,6.7,6.6,6.3,6,5.7,5.5,5.3,5,4.5,3.7,2.6,1.1,-0.8,-3,-5.6,-8.5,-11.8,-15.3,-19,-0.3,1,2.4,3.6,4.6,5.2,5.5,5.5,5.4,5.2,5.1,5,4.9,4.6,4.2,3.6,2.8,1.5,-0.1,-2,-4.4,-7.1,-10.2,-13.7,-17.4,-1.7,-0.5,0.6,1.7,2.8,3.6,4,4.2,4.3,4.3,4.3,4.3,4.3,4.1,3.8,3.4,2.7,1.8,0.6,-1,-3,-5.6,-8.6,-11.9,-15.8,-2.6,-1.7,-0.8,0.1,1,1.9,2.5,2.8,2.9,3.1,3.2,3.3,3.3,3.3,3.2,2.9,2.6,2,1.1,-0.1,-1.8,-4.2,-7,-10.2,-14,-3.3,-2.6,-1.9,-1.1,-0.3,0.5,1.1,1.4,1.6,1.7,1.8,1.8,1.9,2.1,2.1,2.1,2.1,1.8,1.2,0.4,-1,-3.1,-5.7,-8.7,-12.4,-3.8,-3.2,-2.7,-2,-1.3,-0.6,-0.1,0.2,0.3,0.3,0.3,0.2,0.3,0.4,0.6,0.8,1,1.1,1,0.5,-0.7,-2.4,-4.7,-7.6,-11.1,-4.1,-3.7,-3.2,-2.6,-2,-1.5,-1.1,-0.9,-0.9,-1,-1.2,-1.4,-1.5,-1.4,-1.2,-0.9,-0.5,-0.3,-0.2,-0.3,-1.1,-2.3,-4.2,-6.9,-10.2,-4.8,-4.3,-3.8,-3.3,-2.7,-2.2,-1.8,-1.7,-2,-2.3,-2.7,-3.1,-3.3,-3.2,-3,-2.7,-2.3,-2,-1.7,-1.7,-2.1,-3.1,-4.6,-7,-10,-5.5,-5.1,-4.6,-4,-3.4,-2.8,-2.5,-2.5,-2.8,-3.3,-3.9,-4.5,-4.8,-4.9,-4.7,-4.4,-4,-3.7,-3.5,-3.4,-3.7,-4.4,-5.6,-7.7,-10.5,-6.4,-6,-5.5,-4.9,-4.1,-3.5,-3.2,-3.2,-3.7,-4.3,-4.9,-5.6,-5.9,-6,-5.9,-5.7,-5.5,-5.4,-5.4,-5.3,-5.6,-6.2,-7.2,-9,-11.4]
  }
};

const design = {
  bury: 3,
  front: 0,
  tone: { wall: 'a39c8e', wall2: 'e8dfc4', roof: 'a65a42', trim: 'd8d2c4', base: '8d877b', glass: '39434d', door: '4a3a2c' },
  mat: {
    wall: 'stone_drywall',
    wall2: 'plaster_lime',
    roof: 'tile_ceramic',
    roof2: 'thatch',
    trim: 'stone_granite',
    base: 'stone_drywall'
  },
  masses: [
    {
      of: {
        ring: [[-12.6,-22.4],[-20,-31],[-42,-30],[-47,-45],[-34,-56],[-34,-74],[-46,-90],[-28,-101],[-12,-90],[44,-90],[60,-102],[77,-92],[71,-74],[73,-42],[88,-36],[111,-22],[112,2],[94,20],[76,5],[36,-6],[27,8],[8,12],[-3.6,-6.6],[1.83,-9.99],[11.06,4.82],[23.06,2.29],[33.16,-13.42],[79.03,-0.8],[93.61,11.34],[105.49,-0.54],[104.75,-18.31],[85.13,-30.26],[66.86,-37.56],[64.53,-74.84],[69.29,-89.11],[60.43,-94.32],[46.13,-83.6],[-13.99,-83.6],[-28.2,-93.37],[-36.66,-88.21],[-27.6,-76.13],[-27.6,-53.03],[-39.56,-42.91],[-37.46,-36.61],[-17.18,-37.53],[-7.75,-26.57]]
      },
      h: 6.2,
      floors: 1,
      face: 'blank',
      base: { h: 0.9, out: 0.3 },
      cornice: 'none',
      roof: { type: 'flat', slot: 'roof2', color: '8a9468' }
    },
    {
      of: {
        ring: [[-12.6,-22.4],[-20,-31],[-42,-30],[-47,-45],[-34,-56],[-34,-74],[-46,-90],[-28,-101],[-12,-90],[44,-90],[60,-102],[77,-92],[71,-74],[73,-42],[88,-36],[111,-22],[112,2],[94,20],[76,5],[36,-6],[27,8],[8,12],[-3.6,-6.6],[-2.24,-7.45],[8.77,10.2],[26.02,6.57],[35.29,-7.85],[76.76,3.55],[93.9,17.84],[110.37,1.37],[109.44,-21.08],[87.28,-34.56],[71.47,-40.89],[69.38,-74.21],[75.07,-91.28],[60.11,-100.08],[44.53,-88.4],[-12.5,-88.4],[-28.05,-99.09],[-43.66,-89.55],[-32.4,-74.53],[-32.4,-55.26],[-45.14,-44.48],[-40.86,-31.65],[-19.29,-32.63],[-11.39,-23.44]]
      },
      y: 6.2,
      h: 0.95,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', slot: 'roof2', color: '8a9468' }
    },
    {
      of: { ring: [[-28,-80.6],[13.7,-80],[13.5,-64.6],[-28.1,-65.2]] },
      h: 9.4,
      floors: 3,
      slot: 'wall2',
      face: { style: 'georgian', bay: 3.2, surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 36, over: 0.5 }
    },
    {
      of: { ring: [[19.1,-79.8],[61.3,-79.9],[61.6,-64.8],[19.6,-64.8]] },
      h: 9.4,
      floors: 3,
      slot: 'wall2',
      face: { style: 'georgian', bay: 3.2, surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 36, over: 0.5 }
    },
    {
      of: { rect: [-12.6,-48.6,14,26.4,16] },
      h: 6.4,
      floors: 2,
      slot: 'wall2',
      face: { style: 'georgian', bay: 3.2, surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'halfhip', pitch: 40, over: 0.4 }
    },
    {
      of: { ring: [[-3.1,-26.6],[3.6,-20],[14.4,-31.2],[7.7,-37.7]] },
      h: 6.2,
      floors: 2,
      slot: 'wall2',
      color: 'dcb46a',
      face: { style: 'georgian', bay: 3, surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 38, over: 0.5 }
    },
    {
      of: { ring: [[53.2,-8.2],[58.8,-22],[47.7,-20.9],[28.1,-28.6],[24.6,-19.6]] },
      h: 7.4,
      floors: 2,
      slot: 'wall2',
      face: { style: 'georgian', bay: 3.4, surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 38, over: 0.5 }
    },
    {
      of: { ring: [[93.6,7.1],[98.4,-3],[90.2,-6.9],[65.7,-17.5],[61.1,-7.8]] },
      h: 7.4,
      floors: 2,
      slot: 'wall2',
      face: { style: 'georgian', bay: 3.4, surround: 'flat' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 38, over: 0.5 }
    },
    {
      of: { rect: [64.6,-41.8,7.4,29.6,-4] },
      h: 4.6,
      floors: 1,
      slot: 'wall2',
      color: 'dcb46a',
      face: { style: 'cottage', bay: 3.6 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 38, over: 0.4 }
    }
  ],
  parts: [
    {
      t: 'gate',
      at: [-4.29,-14.5],
      deg: -119,
      w: 19.4,
      h: 6.8,
      thick: 0.6,
      arches: [{"w":3.2,"h":4.1}],
      head: 'round',
      color: 'wall',
      slot: 'wall',
      cornice: 'none'
    },
    {
      t: 'gate',
      at: [-9.71,-11.5],
      deg: 61,
      w: 19.4,
      h: 6.8,
      thick: 0.6,
      arches: [{"w":3.2,"h":4.1}],
      head: 'round',
      color: 'wall',
      slot: 'wall',
      cornice: 'none'
    },
    {
      t: 'boxes',
      slot: 'wall',
      color: 'wall',
      at: [[-9.77,-2,-17.99,7.9399999999999995,8.76,5.6,-119],[-4.23,-2,-8.01,7.9399999999999995,8.76,5.6,-119],[-7,4.16,-13,3.4000000000000004,2.58,5.6,-119]]
    },
    { t: 'flag', at: [-3,6.8,-19], h: 9, color: 'ba2f3a' },
    { t: 'chimneys', at: [[2,-72.4,17,1.2,1],[32,-72.4,17,1.2,1]], from: 12, color: 'c9b9a0', pots: 0 }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
