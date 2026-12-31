// Kinnitty Castle: Kinnitty Castle: a gothic revival house of gray limestone in the Slieve Bloom hills. Its front has three gabled bays with finials and recessed bays with stone-framed windows between them, a big eight-sided battlemented tower at the south corner and long rows of tall chimneys; lower ranges enclose the yard behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kinnitty_castle',
  title: 'Kinnitty Castle',
  anchor: [-7.6971424,53.1022997],
  heading: 0,
  description: 'Kinnitty Castle: a gothic revival house of gray limestone in the Slieve Bloom hills. Its front has three gabled bays with finials and recessed bays with stone-framed windows between them, a big eight-sided battlemented tower at the south corner and long rows of tall chimneys; lower ranges enclose the yard behind.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -58.2,
    z: -49.1,
    step: 6,
    nx: 16,
    h: [-2.3,-2.1,-1.9,-1.7,-1.4,-1.2,-1.1,-0.9,-0.7,-0.5,-0.4,-0.1,0.1,0.4,0.7,1,-2,-1.9,-1.7,-1.5,-1.3,-1.1,-0.9,-0.8,-0.6,-0.4,-0.3,0,0.2,0.4,0.7,1.1,-1.8,-1.6,-1.5,-1.3,-1.1,-1,-0.8,-0.7,-0.5,-0.4,-0.2,0,0.2,0.5,0.7,1.1,-1.6,-1.4,-1.2,-1.1,-0.9,-0.8,-0.8,-0.6,-0.4,-0.3,-0.1,0,0.2,0.5,0.7,1.1,-1.4,-1.2,-1.1,-1,-0.8,-0.7,-0.6,-0.5,-0.4,-0.2,0,0.1,0.2,0.5,0.7,1.1,-1.2,-1.1,-0.9,-0.8,-0.7,-0.6,-0.4,-0.4,-0.3,-0.1,0,0.1,0.2,0.5,0.7,1.1,-1.1,-1,-0.8,-0.7,-0.6,-0.5,-0.4,-0.3,-0.2,-0.1,0,0.1,0.2,0.5,0.7,1.1,-0.9,-0.8,-0.7,-0.6,-0.5,-0.4,-0.3,-0.2,-0.1,-0.1,0,0.1,0.2,0.4,0.7,1,-0.7,-0.7,-0.6,-0.5,-0.4,-0.3,-0.3,-0.2,-0.1,-0.1,0,0.1,0.2,0.4,0.6,0.9,-0.6,-0.5,-0.4,-0.4,-0.3,-0.3,-0.3,-0.2,-0.1,-0.1,0,0.1,0.2,0.3,0.5,0.9,-0.4,-0.4,-0.3,-0.3,-0.2,-0.2,-0.2,-0.2,-0.1,-0.1,-0.1,0,0.1,0.2,0.4,0.7,-0.2,-0.2,-0.2,-0.2,-0.1,-0.1,-0.1,-0.1,-0.1,-0.2,-0.2,-0.1,0,0.1,0.2,0.6,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.2,-0.2,-0.2,-0.2,0,0.2,0.5,0.1,0.1,0.1,0,-0.1,-0.1,-0.1,-0.2,-0.2,-0.2,-0.3,-0.3,-0.3,-0.2,0,0.4]
  }
};

const design = {
  tone: {
    wall: '9d9e9c',
    wall2: '8f9190',
    trim: 'b8b8b3',
    base: '868887',
    roof: '4d525a',
    glass: '3a4247',
    door: '4a3b30',
    gold: 'b8b8b3'
  },
  mat: { wall: 'stone_limestone', wall2: 'stone_drywall', trim: 'stone_limestone', base: 'stone_ashlar', roof: 'slate' },
  masses: [
    {
      of: { rect: [-34.48,-28.33,28.5,14.6,130.3] },
      h: 12.6,
      floors: [4.6,4.2,3.8],
      face: {
        style: 'tudor',
        bay: 3.2,
        w: 1.7,
        h: 0.6,
        lights: [2,3],
        surround: 'hood',
        frame: 'eceeea',
        trim: 'b8b8b3',
        glass: '3a4247',
        stoneBars: false
      },
      courses: [1,2],
      cornice: 'simple',
      roof: { type: 'gable', dir: 130.3, pitch: 40, over: 0.05, verge: 'coped', maxGable: 20 }
    },
    {
      of: { rect: [-19.46,-22.54,18,13.6,130.3] },
      h: 10.4,
      floors: 3,
      face: {
        style: 'tudor',
        bay: 3.2,
        w: 1.3,
        h: 0.6,
        lights: [2,3],
        surround: 'hood',
        frame: 'eceeea',
        trim: 'b8b8b3',
        glass: '3a4247',
        stoneBars: false
      },
      cornice: 'simple',
      roof: { type: 'gable', dir: 220.3, pitch: 36, over: 0.05, verge: 'coped', maxGable: 24 }
    },
    {
      of: { rect: [-30.51,-39.66,6.2,9,130.3] },
      y: 0.02,
      h: 12.9,
      floors: [4.6,4.2,3.8],
      face: {
        style: 'tudor',
        bay: 99,
        w: 2.4,
        h: 0.6,
        lights: [3,3],
        surround: 'hood',
        frame: 'eceeea',
        trim: 'b8b8b3',
        glass: '3a4247',
        stoneBars: false,
        n: 1
      },
      courses: [1,2],
      quoins: 'b8b8b3',
      cornice: 'none',
      roof: { type: 'gable', dir: 220.3, rise: 4.6, over: 0.05, verge: 'coped' }
    },
    {
      of: { rect: [-37.73,-31.61,5,9.6,130.3] },
      y: 0.02,
      h: 12.9,
      floors: [4.6,4.2,3.8],
      face: {
        style: 'tudor',
        bay: 99,
        w: 2.4,
        h: 0.6,
        lights: [3,3],
        surround: 'hood',
        frame: 'eceeea',
        trim: 'b8b8b3',
        glass: '3a4247',
        stoneBars: false,
        n: 1
      },
      courses: [1,2],
      quoins: 'b8b8b3',
      cornice: 'none',
      roof: { type: 'gable', dir: 220.3, rise: 4.4, over: 0.05, verge: 'coped' }
    },
    {
      of: { rect: [-44.22,-23.49,5.6,9,130.3] },
      y: 0.02,
      h: 12.9,
      floors: [4.6,4.2,3.8],
      face: {
        style: 'tudor',
        bay: 99,
        w: 2.4,
        h: 0.6,
        lights: [3,3],
        surround: 'hood',
        frame: 'eceeea',
        trim: 'b8b8b3',
        glass: '3a4247',
        stoneBars: false,
        n: 1
      },
      courses: [1,2],
      quoins: 'b8b8b3',
      cornice: 'none',
      roof: { type: 'gable', dir: 220.3, rise: 4.4, over: 0.05, verge: 'coped' }
    },
    {
      of: { rect: [-34.97,-36.1,3.4,5.2,130.3] },
      y: 0.02,
      h: 12.9,
      floors: [4.6,4.2,3.8],
      face: {
        style: 'tudor',
        bay: 99,
        w: 2,
        h: 0.6,
        lights: [3,3],
        surround: 'hood',
        frame: 'eceeea',
        trim: 'b8b8b3',
        glass: '3a4247',
        stoneBars: false,
        n: 1
      },
      courses: [1,2],
      quoins: 'b8b8b3',
      cornice: 'none',
      roof: { type: 'gable', dir: 220.3, rise: 2.7, over: 0.05, verge: 'coped' }
    },
    {
      of: { rect: [-41.7,-28.17,3.4,5.2,130.3] },
      y: 0.02,
      h: 12.9,
      floors: [4.6,4.2,3.8],
      face: {
        style: 'tudor',
        bay: 99,
        w: 2,
        h: 0.6,
        lights: [3,3],
        surround: 'hood',
        frame: 'eceeea',
        trim: 'b8b8b3',
        glass: '3a4247',
        stoneBars: false,
        n: 1
      },
      courses: [1,2],
      quoins: 'b8b8b3',
      cornice: 'none',
      roof: { type: 'gable', dir: 220.3, rise: 2.7, over: 0.05, verge: 'coped' }
    },
    {
      of: { rect: [-43.47,-18.65,5.6,6,130.3] },
      y: 0.02,
      h: 12.9,
      floors: [4.6,4.2,3.8],
      face: {
        style: 'tudor',
        bay: 99,
        w: 2.2,
        h: 0.6,
        lights: [2,3],
        surround: 'hood',
        frame: 'eceeea',
        trim: 'b8b8b3',
        glass: '3a4247',
        stoneBars: false,
        n: 1
      },
      courses: [1,2],
      quoins: 'b8b8b3',
      cornice: 'none',
      roof: { type: 'gable', dir: 130.3, rise: 4.4, over: 0.05, verge: 'coped' }
    },
    {
      of: { rect: [-38.33,-13.9,4.6,4.6,130.3] },
      y: 0.02,
      h: 15.8,
      floors: 4,
      face: {
        style: 'tudor',
        bay: 99,
        w: 1.2,
        h: 0.6,
        lights: [2,2],
        surround: 'hood',
        frame: 'eceeea',
        trim: 'b8b8b3',
        glass: '3a4247',
        stoneBars: false,
        n: 1
      },
      courses: [1,2,3],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.8, gap: 0.6, h: 0.8 }, thick: 0.4 }
    },
    {
      of: { circle: [-49.98,-21.81,4.1,8,152.8] },
      y: 0.02,
      h: 17,
      floors: [4.6,4.2,4,4.2],
      face: {
        style: 'tudor',
        bay: 99,
        w: 1.5,
        h: 0.6,
        lights: [2,3],
        surround: 'hood',
        frame: 'eceeea',
        trim: 'b8b8b3',
        glass: '3a4247',
        stoneBars: false,
        n: 1
      },
      courses: [1,2,3],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.9, gap: 0.6, h: 0.8 }, thick: 0.45 }
    },
    {
      of: { rect: [-42.15,-35.36,3.4,2.4,130.3] },
      y: 0.02,
      h: 4.4,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', dir: 220.3, rise: 1.6, over: 0.05, verge: 'coped' }
    },
    {
      of: { ring: [[-13.5,-19.09],[3.35,-12.82],[2.81,-20.71],[-8.66,-25.19]] },
      y: 0.01,
      h: 5.4,
      floors: 2,
      face: { style: 'cottage', bay: 3.6, w: 1.1, frame: 'eceeea' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 38, over: 0.2, maxGable: 12 }
    },
    {
      of: { ring: [[2.6,-13],[16.61,-11.74],[23.96,-18.2],[2.4,-20.8]] },
      y: 0.01,
      h: 5.4,
      floors: 2,
      face: { style: 'cottage', bay: 3.6, w: 1.1, frame: 'eceeea' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 38, over: 0.2, maxGable: 12 }
    },
    {
      of: { ring: [[16.5,-14],[16.26,24.65],[24.14,24.29],[23.96,-18.2]] },
      y: 0.01,
      h: 5.4,
      floors: 2,
      face: { style: 'cottage', bay: 3.6, w: 1.1, frame: 'eceeea' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 38, over: 0.2, maxGable: 12 }
    },
    {
      of: { ring: [[-21.03,11.92],[17.2,13.17],[17.4,5.4],[-20.85,4.03]] },
      y: 0.01,
      h: 5.4,
      floors: 2,
      face: { style: 'cottage', bay: 3.6, w: 1.1, frame: 'eceeea' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 38, over: 0.2, maxGable: 12 }
    },
    {
      of: { ring: [[-0.2,10],[-0.77,19.45],[9.98,19.99],[10.34,10]] },
      y: 0.01,
      h: 5.4,
      floors: 2,
      face: { style: 'cottage', bay: 3.6, w: 1.1, frame: 'eceeea' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 38, over: 0.2, maxGable: 12 },
      near: 1
    },
    {
      of: { circle: [8.8,2.8,2.6,8,0] },
      near: 1,
      y: 0.02,
      h: 7,
      floors: 2,
      face: 'cottage',
      base: false,
      cornice: 'none',
      roof: { type: 'cone', rise: 3, over: 0.2 }
    }
  ],
  parts: [
    { t: 'door', mass: 10, edge: 0, w: 1.9, h: 3, head: 'pointed', surround: 'arch', steps: 2 },
    {
      t: 'chimneys',
      at: [[-25.66,-38.42,19.6,1.1,3,130.3],[-30.19,-33.08,20.4,3,1.1,130.3],[-35.75,-26.53,20.4,3,1.1,130.3],[-39.11,-22.56,20.4,2.6,1.1,130.3],[-40.04,-18.37,19.4,1.1,2.6,130.3],[-19.46,-22.54,16.6,1.1,3,130.3]],
      color: '8f9190'
    },
    { t: 'chimneys', near: 1, at: [[20.3,-6,10.4,1,1.6,0],[20.2,10,10.4,1,1.6,0],[-9,8,10.4,1.6,1,0]], color: '8f9190' },
    {
      t: 'turned',
      at: [-33.79,-42.44],
      near: 1,
      slot: 'trim',
      n: 4,
      deg: 175.3,
      layers: [[17,0.36],[18.1,0.3],[18.144,0.42],[18.32,0.42],[19.2,0.03]]
    },
    {
      t: 'turned',
      at: [-41.24,-34.59],
      near: 1,
      slot: 'trim',
      n: 4,
      deg: 175.3,
      layers: [[16.8,0.36],[17.900000000000002,0.3],[17.944000000000003,0.42],[18.12,0.42],[19,0.03]]
    },
    {
      t: 'turned',
      at: [-47.5,-26.27],
      near: 1,
      slot: 'trim',
      n: 4,
      deg: 175.3,
      layers: [[16.8,0.36],[17.900000000000002,0.3],[17.944000000000003,0.42],[18.12,0.42],[19,0.03]]
    },
    {
      t: 'turned',
      at: [-31.92,-44.65],
      near: 1,
      slot: 'trim',
      n: 4,
      deg: 175.3,
      layers: [[12.4,0.36],[13.35,0.3],[13.388,0.42],[13.540000000000001,0.42],[14.3,0.03]]
    },
    {
      t: 'turned',
      at: [-35.67,-40.23],
      near: 1,
      slot: 'trim',
      n: 4,
      deg: 175.3,
      layers: [[12.4,0.36],[13.35,0.3],[13.388,0.42],[13.540000000000001,0.42],[14.3,0.03]]
    },
    {
      t: 'turned',
      at: [-39.23,-36.03],
      near: 1,
      slot: 'trim',
      n: 4,
      deg: 175.3,
      layers: [[12.4,0.36],[13.35,0.3],[13.388,0.42],[13.540000000000001,0.42],[14.3,0.03]]
    },
    {
      t: 'turned',
      at: [-42.33,-32.37],
      near: 1,
      slot: 'trim',
      n: 4,
      deg: 175.3,
      layers: [[12.4,0.36],[13.35,0.3],[13.388,0.42],[13.540000000000001,0.42],[14.3,0.03]]
    },
    {
      t: 'turned',
      at: [-45.82,-28.25],
      near: 1,
      slot: 'trim',
      n: 4,
      deg: 175.3,
      layers: [[12.4,0.36],[13.35,0.3],[13.388,0.42],[13.540000000000001,0.42],[14.3,0.03]]
    },
    {
      t: 'turned',
      at: [-36.8,-37.65],
      near: 1,
      slot: 'trim',
      n: 4,
      deg: 175.3,
      layers: [[15.3,0.36],[16.05,0.3],[16.080000000000002,0.42],[16.2,0.42],[16.8,0.03]]
    },
    {
      t: 'turned',
      at: [-43.53,-29.72],
      near: 1,
      slot: 'trim',
      n: 4,
      deg: 175.3,
      layers: [[15.3,0.36],[16.05,0.3],[16.080000000000002,0.42],[16.2,0.42],[16.8,0.03]]
    },
    {
      t: 'turned',
      at: [-53.27,-20.12],
      near: 1,
      slot: 'trim',
      n: 4,
      deg: 175.3,
      layers: [[17.4,0.36],[18.849999999999998,0.3],[18.907999999999998,0.42],[19.139999999999997,0.42],[20.299999999999997,0.03]]
    },
    {
      t: 'turned',
      at: [-53.5,-22.94],
      near: 1,
      slot: 'trim',
      n: 4,
      deg: 175.3,
      layers: [[17.4,0.36],[18.849999999999998,0.3],[18.907999999999998,0.42],[19.139999999999997,0.42],[20.299999999999997,0.03]]
    },
    {
      t: 'turned',
      at: [-51.67,-25.1],
      near: 1,
      slot: 'trim',
      n: 4,
      deg: 175.3,
      layers: [[17.4,0.36],[18.849999999999998,0.3],[18.907999999999998,0.42],[19.139999999999997,0.42],[20.299999999999997,0.03]]
    },
    {
      t: 'turned',
      at: [-48.84,-25.33],
      near: 1,
      slot: 'trim',
      n: 4,
      deg: 175.3,
      layers: [[17.4,0.36],[18.849999999999998,0.3],[18.907999999999998,0.42],[19.139999999999997,0.42],[20.299999999999997,0.03]]
    },
    {
      t: 'turned',
      at: [-46.68,-23.5],
      near: 1,
      slot: 'trim',
      n: 4,
      deg: 175.3,
      layers: [[17.4,0.36],[18.849999999999998,0.3],[18.907999999999998,0.42],[19.139999999999997,0.42],[20.299999999999997,0.03]]
    },
    {
      t: 'turned',
      at: [-46.45,-20.68],
      near: 1,
      slot: 'trim',
      n: 4,
      deg: 175.3,
      layers: [[17.4,0.36],[18.849999999999998,0.3],[18.907999999999998,0.42],[19.139999999999997,0.42],[20.299999999999997,0.03]]
    },
    {
      t: 'turned',
      at: [-48.28,-18.52],
      near: 1,
      slot: 'trim',
      n: 4,
      deg: 175.3,
      layers: [[17.4,0.36],[18.849999999999998,0.3],[18.907999999999998,0.42],[19.139999999999997,0.42],[20.299999999999997,0.03]]
    },
    {
      t: 'turned',
      at: [-51.11,-18.29],
      near: 1,
      slot: 'trim',
      n: 4,
      deg: 175.3,
      layers: [[17.4,0.36],[18.849999999999998,0.3],[18.907999999999998,0.42],[19.139999999999997,0.42],[20.299999999999997,0.03]]
    },
    { t: 'window', mass: 2, edge: 0, y: 13, w: 0.9, h: 1.7, head: 'flat', lights: [2,2], frame: 'eceeea', near: 1 },
    { t: 'window', mass: 3, edge: 0, y: 13, w: 0.9, h: 1.7, head: 'flat', lights: [2,2], frame: 'eceeea', near: 1 },
    { t: 'window', mass: 4, edge: 0, y: 13, w: 0.9, h: 1.7, head: 'flat', lights: [2,2], frame: 'eceeea', near: 1 }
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
