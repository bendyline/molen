// Fort Sumter: Fort Sumter: the low brick remains of a five-sided island fort in Charleston Harbor. The outer walls stand only one storey high, with gun openings framed in pale stone and arched gun rooms behind them, a dark concrete battery of 1898 fills the middle, a tall flagpole stands in front of it and gray boulders protect the shore.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_sumter',
  title: 'Fort Sumter',
  anchor: [-79.87476556,32.75252907],
  heading: -18.43494882,
  description: 'Fort Sumter: the low brick remains of a five-sided island fort in Charleston Harbor. The outer walls stand only one storey high, with gun openings framed in pale stone and arched gun rooms behind them, a dark concrete battery of 1898 fills the middle, a tall flagpole stands in front of it and gray boulders protect the shore.',
  estimates: ["Outline and wall positions follow the mapped building and 1 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    {
      ring: [[6.02,13.69],[12.14,20.75],[16.9,16.79],[19.92,17.27],[23.26,13.61],[22.94,11.39],[26.99,4],[20.24,-4.34],[6.82,6.54]]
    }
  ]
};

const design = {
  front: 0,
  tone: {
    wall: '9c6552',
    wall2: '55524f',
    trim: 'b0a698',
    base: '8e877d',
    roof: '6a6661',
    roof2: 'a59a80',
    glass: '2a2523',
    door: '3b3a3a',
    gold: 'cfa54b'
  },
  mat: {
    wall: 'brick',
    wall2: 'concrete_plain',
    trim: 'stone_granite',
    base: 'stone_granite',
    roof: 'concrete_plain',
    roof2: 'gravel'
  },
  masses: [
    {
      of: {
        ring: [[-58.1,9.2],[-54,14.4],[-46.9,10.4],[-48.9,7.8],[-48.9,1.5],[-19.9,-19.8],[-26.7,-28.2],[-56,-4.3],[-58.9,3.7]]
      },
      h: 5.4,
      floors: 1,
      face: { bay: 6, w: 1.5, h: 1.2, sillAt: 0.24, lights: [1,1], surround: 'flat', trim: 'b0a698', glass: '2a2523', edge: 1.6 },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', slot: 'roof2' },
      faces: {
        "4": {
          bay: 5.4,
          w: 3.9,
          h: 0.68,
          sillAt: 0.02,
          head: 'segment',
          lights: [1,1],
          surround: 'arch',
          trim: '86523f',
          glass: '33292a'
        }
      }
    },
    {
      of: { ring: [[-19.9,-19.8],[-13.7,-24.9],[-15,-26.4],[-11,-29.8],[-13.4,-35.2],[-15.3,-37.4],[-26.6,-28.2]] },
      h: 6.2,
      floors: 1,
      face: { bay: 6, w: 1.5, h: 1.2, sillAt: 0.24, lights: [1,1], surround: 'flat', trim: 'b0a698', glass: '2a2523', edge: 1.6 },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', slot: 'roof2' }
    },
    {
      of: { ring: [[-13.4,-35.2],[-7.7,-36.4],[38.1,-18.2],[40.8,-20],[-7.8,-38.6],[-15.3,-37.4]] },
      h: 4.4,
      floors: 1,
      face: {
        bay: 6.4,
        w: 1.5,
        h: 1.2,
        sillAt: 0.24,
        lights: [1,1],
        surround: 'flat',
        trim: 'b0a698',
        glass: '2a2523',
        edge: 1.6
      },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', slot: 'roof2' }
    },
    {
      of: { ring: [[43.5,-7.4],[48.4,39.2],[59.1,37.2],[51.9,-11.2],[46.7,-17.8],[40.6,-19.3],[38.1,-18.2],[36,-12.6]] },
      h: 5.6,
      floors: 1,
      face: { bay: 6, w: 1.5, h: 1.2, sillAt: 0.24, lights: [1,1], surround: 'flat', trim: 'b0a698', glass: '2a2523', edge: 1.6 },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', slot: 'roof2' },
      faces: {
        "0": {
          bay: 6,
          w: 3.9,
          h: 0.68,
          sillAt: 0.02,
          head: 'segment',
          lights: [1,1],
          surround: 'arch',
          trim: '86523f',
          glass: '33292a'
        }
      }
    },
    {
      of: { ring: [[7.1,86.6],[10.2,87.6],[17.5,86.6],[58.4,53.4],[61,46.6],[60.6,44.6],[58.4,44.7]] },
      h: 5.8,
      floors: 1,
      face: { bay: 6, w: 1.5, h: 1.2, sillAt: 0.24, lights: [1,1], surround: 'flat', trim: 'b0a698', glass: '2a2523', edge: 1.6 },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', slot: 'roof2' },
      faces: {
        "6": {
          bay: 5.4,
          w: 3.9,
          h: 0.68,
          sillAt: 0.02,
          head: 'segment',
          lights: [1,1],
          surround: 'arch',
          trim: '86523f',
          glass: '33292a'
        }
      }
    },
    {
      of: { ring: [[-36.6,35.2],[-35.5,34.3],[-54,14.4],[-58.1,9.2]] },
      h: 3.2,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', slot: 'roof2' }
    },
    {
      of: {
        ring: [[32.8,-12.6],[25.6,-14.2],[20.2,-4.3],[6,6.3],[4.3,11],[-1.3,10.2],[-11,18.6],[-21.9,22.8],[-36.6,35.2],[-24.2,50.2],[-15.9,46.9],[-8,47.9],[-2.9,43],[-0.9,38.4],[10.7,29],[12.6,24.9],[23.7,22.5],[28.4,17.2],[42.9,5.6],[43.1,0.1]]
      },
      h: 5.6,
      floors: 1,
      face: { bay: 9, w: 1.5, h: 0.42, sillAt: 0.02, lights: [1,1], surround: 'none', glass: '3b3a3a' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', slot: 'roof' },
      slot: 'wall2',
      faces: {  }
    },
    {
      of: 'part:0',
      y: 5.5,
      h: 3.2,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat', slot: 'roof' }
    },
    {
      of: { ring: [[-21.9,30],[-28.2,35.4],[-21.5,43.1],[-13.7,40.2],[-14.3,35],[-8.1,35.4],[-3.7,27.9],[-10.3,20.4]] },
      y: 5.5,
      h: 1.7,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat', slot: 'roof' }
    },
    {
      of: { rect: [-2.6,18.4,9.6,8,-40] },
      y: 5.5,
      h: 3.4,
      floors: 1,
      slot: 'wall2',
      face: { bay: 3, w: 1.6, h: 0.3, sillAt: 0.5, lights: [1,1], surround: 'none', glass: '2f3336' },
      cornice: 'none',
      roof: { type: 'flat', slot: 'roof' }
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[-36.4,35.4],[-14,63],[6.4,87]],
      h: [2.6,1.4,2.6],
      thick: 1.8,
      ragged: 0.4,
      step: 2.4,
      color: '9c6552'
    },
    {
      t: 'wall',
      near: 1,
      path: [[-46.4,10.6],[-44.4,13.6],[-39.4,13.6],[-38,18.8],[-46,20.6]],
      h: 2.4,
      thick: 0.9,
      ragged: 0.45,
      step: 1.6,
      color: '9c6552'
    },
    {
      t: 'rampart',
      path: [[-63.4,3],[-60,-7],[-17.4,-42],[-6.8,-43.2],[49.6,-21.6],[56.6,-13],[64.4,38],[65.4,48],[62,56.4],[19.6,90.8],[10,92.2],[3.4,90.2],[-62.4,11.4]],
      h: 0.9,
      batter: 1.6,
      walk: 1.2,
      slope: 0.6,
      parapet: { t: 0.6, h: 0.25 },
      slot: 'base',
      color: 'a39c91',
      top: 'a39c91',
      topSlot: 'base'
    },
    { t: 'rods', slot: 'trim', color: 'e6e6e2', lines: [[[10,0,31.4],[10,27,31.4],0.16]] },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'f0ede6',
      faces: [[[10.2,26.6,31.4],[15.6,26.2,32],[15.6,23.2,32],[10.2,23.6,31.4]]]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '2c3a63',
      faces: [
        [[10.2,26.64,31.34],[12.4,26.48,31.58],[12.4,24.96,31.58],[10.2,25.12,31.34]],
        [[10.2,26.64,31.46],[12.4,26.48,31.7],[12.4,24.96,31.7],[10.2,25.12,31.46]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'a8323a',
      faces: [
        [[12.45,25.933333333333334,31.599999999999998],[15.6,25.700000000000003,31.95],[15.6,25.3,31.95],[12.45,25.533333333333335,31.599999999999998]],
        [[12.45,25.933333333333334,31.7],[15.6,25.700000000000003,32.05],[15.6,25.3,32.05],[12.45,25.533333333333335,31.7]],
        [[12.45,25.153333333333332,31.599999999999998],[15.6,24.92,31.95],[15.6,24.52,31.95],[12.45,24.753333333333334,31.599999999999998]],
        [[12.45,25.153333333333332,31.7],[15.6,24.92,32.05],[15.6,24.52,32.05],[12.45,24.753333333333334,31.7]],
        [[10.2,24.540000000000003,31.349999999999998],[15.6,24.140000000000004,31.95],[15.6,23.740000000000002,31.95],[10.2,24.140000000000004,31.349999999999998]],
        [[10.2,24.540000000000003,31.45],[15.6,24.140000000000004,32.05],[15.6,23.740000000000002,32.05],[10.2,24.140000000000004,31.45]],
        [[10.2,23.76,31.349999999999998],[15.6,23.360000000000003,31.95],[15.6,22.96,31.95],[10.2,23.360000000000003,31.349999999999998]],
        [[10.2,23.76,31.45],[15.6,23.360000000000003,32.05],[15.6,22.96,32.05],[10.2,23.360000000000003,31.45]]
      ]
    },
    { near: 1, t: 'flag', at: [2,5.6,24], h: 8, color: 'b8433e' },
    { near: 1, t: 'flag', at: [5,0,28], h: 13, color: 'f0ede6' },
    { near: 1, t: 'flag', at: [14,0,35], h: 13, color: '3b5a94' },
    { near: 1, t: 'flag', at: [18,0,38], h: 13, color: 'f0ede6' },
    { near: 2, t: 'rods', slot: 'wall2', color: '2f2f31', lines: [[[-29,1.5,-12],[-26.81,1.9,-9.4],0.4]] },
    { near: 2, t: 'rods', slot: 'wall2', color: '2f2f31', lines: [[[-3,1.5,-21],[-6.19,1.9,-22.16],0.4]] },
    { near: 2, t: 'rods', slot: 'wall2', color: '2f2f31', lines: [[[3,1.5,-19],[-0.19,1.9,-20.16],0.4]] },
    { near: 2, t: 'rods', slot: 'wall2', color: '2f2f31', lines: [[[13,1.5,-14],[9.81,1.9,-15.16],0.4]] },
    { near: 2, t: 'rods', slot: 'wall2', color: '2f2f31', lines: [[[26,1.5,27],[23.4,1.9,29.19],0.4]] },
    {
      near: 2,
      t: 'boxes',
      slot: 'base',
      color: '6e6a65',
      at: [[-29,0,-12,2.2,1.1,1.2,50],[-3,0,-21,2.2,1.1,1.2,20],[3,0,-19,2.2,1.1,1.2,20],[13,0,-14,2.2,1.1,1.2,20],[26,0,27,2.2,1.1,1.2,140]]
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
