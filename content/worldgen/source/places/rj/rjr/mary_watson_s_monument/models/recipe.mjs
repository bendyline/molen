// Mary Watson's Monument: Cooktown's white memorial drinking fountain to Mary Watson: a stepped base, a gabled pedestal with a bowl and a poem, and a tall slender eight-sided shaft with a carved finial.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mary_watson_s_monument',
  title: 'Mary Watson\'s Monument',
  anchor: [145.2496,-15.4662],
  heading: -77,
  description: 'Cooktown\'s white memorial drinking fountain to Mary Watson: a stepped base, a gabled pedestal with a bowl and a poem, and a tall slender eight-sided shaft with a carved finial.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  masses: [],
  parts: [
    { t: 'turned', at: [0,0], layers: [[0,1.55562],[0.3,1.55562]], color: 'cbc5b3', slot: 'trim', n: 4, deg: 45 },
    { t: 'turned', at: [0,0], layers: [[0.3,1.308135],[0.7,1.308135]], color: 'e4dfce', slot: 'trim', n: 4, deg: 45 },
    {
      t: 'turned',
      at: [0,0],
      layers: [[0.7,1.0606499999999999],[1,0.9899399999999998]],
      color: 'e4dfce',
      slot: 'trim',
      n: 4,
      deg: 45
    },
    {
      t: 'turned',
      at: [0,0],
      layers: [[1,0.834378],[2.7,0.8202359999999999]],
      color: 'e4dfce',
      slot: 'trim',
      n: 4,
      deg: 45
    },
    {
      t: 'rods',
      lines: [
        [[-0.42,1.15,0.6],[-0.42,2,0.6],0.045],
        [[-0.42,2,0.6],[-0.3,2.3,0.6],0.045],
        [[-0.3,2.3,0.6],[0,2.52,0.6],0.045],
        [[0,2.52,0.6],[0.3,2.3,0.6],0.045],
        [[0.3,2.3,0.6],[0.42,2,0.6],0.045],
        [[0.42,2,0.6],[0.42,1.15,0.6],0.045]
      ],
      color: 'cbc5b3'
    },
    { t: 'sheet', faces: [[[-0.74,2.72,0.72],[0.74,2.72,0.72],[0,3.32,0.66]]], color: 'e4dfce', slot: 'trim' },
    {
      t: 'rods',
      lines: [[[-0.74,2.72,0.73],[0,3.34,0.67],0.055],[[0,3.34,0.67],[0.74,2.72,0.73],0.055]],
      color: 'cbc5b3'
    },
    { t: 'turned', at: [0.68,0.68], layers: [[2.7,0.1],[2.95,0.13],[3.2,0.03]], color: 'e4dfce', slot: 'trim', n: 6 },
    {
      t: 'rods',
      lines: [
        [[-0.6,1.15,-0.41999999999999993],[-0.6,2,-0.41999999999999993],0.045],
        [[-0.6,2,-0.41999999999999993],[-0.6,2.3,-0.29999999999999993],0.045],
        [[-0.6,2.3,-0.29999999999999993],[-0.6,2.52,3.6739403974420595e-17],0.045],
        [[-0.6,2.52,3.6739403974420595e-17],[-0.6,2.3,0.30000000000000004],0.045],
        [[-0.6,2.3,0.30000000000000004],[-0.6,2,0.42000000000000004],0.045],
        [[-0.6,2,0.42000000000000004],[-0.6,1.15,0.42000000000000004],0.045]
      ],
      color: 'cbc5b3'
    },
    {
      t: 'sheet',
      faces: [[[-0.72,2.72,-0.74],[-0.72,2.72,0.74],[-0.66,3.32,4.041334437186266e-17]]],
      color: 'e4dfce',
      slot: 'trim'
    },
    {
      t: 'rods',
      lines: [
        [[-0.73,2.72,-0.74],[-0.67,3.34,4.1025667771436334e-17],0.055],
        [[-0.67,3.34,4.1025667771436334e-17],[-0.73,2.72,0.74],0.055]
      ],
      color: 'cbc5b3'
    },
    { t: 'turned', at: [-0.68,0.68], layers: [[2.7,0.1],[2.95,0.13],[3.2,0.03]], color: 'e4dfce', slot: 'trim', n: 6 },
    {
      t: 'rods',
      lines: [
        [[0.41999999999999993,1.15,-0.6],[0.41999999999999993,2,-0.6],0.045],
        [[0.41999999999999993,2,-0.6],[0.29999999999999993,2.3,-0.6],0.045],
        [[0.29999999999999993,2.3,-0.6],[-7.347880794884119e-17,2.52,-0.6],0.045],
        [[-7.347880794884119e-17,2.52,-0.6],[-0.30000000000000004,2.3,-0.6],0.045],
        [[-0.30000000000000004,2.3,-0.6],[-0.42000000000000004,2,-0.6],0.045],
        [[-0.42000000000000004,2,-0.6],[-0.42000000000000004,1.15,-0.6],0.045]
      ],
      color: 'cbc5b3'
    },
    {
      t: 'sheet',
      faces: [
        [[0.7399999999999999,2.72,-0.7200000000000001],[-0.7400000000000001,2.72,-0.7199999999999999],[-8.082668874372532e-17,3.32,-0.66]]
      ],
      color: 'e4dfce',
      slot: 'trim'
    },
    {
      t: 'rods',
      lines: [
        [[0.7399999999999999,2.72,-0.7300000000000001],[-8.205133554287267e-17,3.34,-0.67],0.055],
        [[-8.205133554287267e-17,3.34,-0.67],[-0.7400000000000001,2.72,-0.7299999999999999],0.055]
      ],
      color: 'cbc5b3'
    },
    {
      t: 'turned',
      at: [-0.6800000000000002,-0.6799999999999999],
      layers: [[2.7,0.1],[2.95,0.13],[3.2,0.03]],
      color: 'e4dfce',
      slot: 'trim',
      n: 6
    },
    {
      t: 'rods',
      lines: [
        [[0.6000000000000001,1.15,0.4199999999999999],[0.6000000000000001,2,0.4199999999999999],0.045],
        [[0.6000000000000001,2,0.4199999999999999],[0.6,2.3,0.2999999999999999],0.045],
        [[0.6,2.3,0.2999999999999999],[0.6,2.52,-1.1021821192326178e-16],0.045],
        [[0.6,2.52,-1.1021821192326178e-16],[0.6,2.3,-0.3000000000000001],0.045],
        [[0.6,2.3,-0.3000000000000001],[0.5999999999999999,2,-0.4200000000000001],0.045],
        [[0.5999999999999999,2,-0.4200000000000001],[0.5999999999999999,1.15,-0.4200000000000001],0.045]
      ],
      color: 'cbc5b3'
    },
    {
      t: 'sheet',
      faces: [
        [[0.7200000000000001,2.72,0.7399999999999999],[0.7199999999999999,2.72,-0.7400000000000001],[0.66,3.32,-1.2124003311558797e-16]]
      ],
      color: 'e4dfce',
      slot: 'trim'
    },
    {
      t: 'rods',
      lines: [
        [[0.7300000000000001,2.72,0.7399999999999999],[0.67,3.34,-1.23077003314309e-16],0.055],
        [[0.67,3.34,-1.23077003314309e-16],[0.7299999999999999,2.72,-0.7400000000000001],0.055]
      ],
      color: 'cbc5b3'
    },
    {
      t: 'turned',
      at: [0.6799999999999999,-0.6800000000000002],
      layers: [[2.7,0.1],[2.95,0.13],[3.2,0.03]],
      color: 'e4dfce',
      slot: 'trim',
      n: 6
    },
    {
      t: 'turned',
      at: [0,0],
      layers: [[2.7,0.954585],[2.86,1.0252949999999998]],
      color: 'e4dfce',
      slot: 'trim',
      n: 4,
      deg: 45
    },
    {
      t: 'turned',
      at: [0,0],
      layers: [[2.86,0.742455],[3.45,0.5091119999999999]],
      color: 'e4dfce',
      slot: 'trim',
      n: 4,
      deg: 45
    },
    { t: 'turned', at: [0,0], layers: [[3.45,0.38],[5.35,0.21]], color: 'e4dfce', slot: 'trim', n: 8 },
    {
      t: 'turned',
      at: [0,0],
      layers: [[5.35,0.24],[5.45,0.4],[5.7,0.32],[5.82,0.2],[6,0.24],[6.12,0.08],[6.35,0.03]],
      color: 'e4dfce',
      slot: 'trim',
      n: 8
    },
    { t: 'box', at: [0.34,5.45,0], size: [0.14,0.26,0.14], color: 'e4dfce', slot: 'trim', deg: 0 },
    {
      t: 'box',
      at: [0.2404163056034262,5.45,0.24041630560342617],
      size: [0.14,0.26,0.14],
      color: 'e4dfce',
      slot: 'trim',
      deg: 45
    },
    { t: 'box', at: [2.0818995585505005e-17,5.45,0.34], size: [0.14,0.26,0.14], color: 'e4dfce', slot: 'trim', deg: 90 },
    {
      t: 'box',
      at: [-0.24041630560342617,5.45,0.2404163056034262],
      size: [0.14,0.26,0.14],
      color: 'e4dfce',
      slot: 'trim',
      deg: 135
    },
    { t: 'box', at: [-0.34,5.45,4.163799117101001e-17], size: [0.14,0.26,0.14], color: 'e4dfce', slot: 'trim', deg: 180 },
    {
      t: 'box',
      at: [-0.24041630560342622,5.45,-0.24041630560342617],
      size: [0.14,0.26,0.14],
      color: 'e4dfce',
      slot: 'trim',
      deg: 225
    },
    {
      t: 'box',
      at: [-6.245698675651501e-17,5.45,-0.34],
      size: [0.14,0.26,0.14],
      color: 'e4dfce',
      slot: 'trim',
      deg: 270
    },
    {
      t: 'box',
      at: [0.2404163056034261,5.45,-0.24041630560342622],
      size: [0.14,0.26,0.14],
      color: 'e4dfce',
      slot: 'trim',
      deg: 315
    },
    {
      t: 'turned',
      at: [0,0.72],
      layers: [[1.05,0.12,0.1],[1.25,0.16,0.13],[1.45,0.62,0.36],[1.62,0.68,0.4]],
      color: 'e4dfce',
      slot: 'trim',
      n: 12
    },
    { t: 'turned', at: [0,0.72], layers: [[1.625,0.55,0.3],[1.64,0.55,0.3]], color: '8a8878', slot: 'trim', n: 12 },
    { t: 'box', at: [0,1.95,0.6], size: [0.12,0.2,0.12], color: '7d6a48', slot: 'trim' },
    {
      t: 'sign',
      at: [0,-0.6],
      deg: 180,
      y: 1.95,
      text: 'FIVE FEARFUL DAYS\nBENEATH THE\nSCORCHING GLARE\nHER BABE SHE NURSED',
      h: 0.055,
      w: 0.76,
      color: '4c4a42'
    }
  ],
  tone: { wall: 'e4dfce', trim: 'e4dfce', base: 'cbc5b3' },
  mat: { wall: 'stone_limestone', trim: 'stone_marble', base: 'stone_limestone' },
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
