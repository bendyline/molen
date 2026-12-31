// Tower of Refuge: Small toy-like refuge castle on Conister Rock: two round turrets flanking a gate, a larger round keep and a slim square stair turret with a flag.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tower_of_refuge',
  title: 'Tower of Refuge',
  anchor: [-4.46873068,54.15040898],
  heading: -6,
  description: 'Small toy-like refuge castle on Conister Rock: two round turrets flanking a gate, a larger round keep and a slim square stair turret with a flag.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'a99a78', trim: 'b9a86a', roof: '6e6654', base: '5d574a', glass: '2a2622', door: '2a2622' },
  mat: { wall: 'stone_drywall', base: 'stone_drywall', trim: 'stone_sandstone' },
  masses: [
    {
      of: { ring: [[-0.4,-5],[-5.6,1.4],[-0.8,4],[3,5],[5,1],[3,-2]] },
      h: 0.8,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: '7a725c' }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [-6.2,2],
      slot: 'wall',
      color: 'a99a78',
      n: 12,
      layers: [[-0.8,2.0124999999999997],[1.4,1.75],[6.2,1.6624999999999999],[6.6000000000000005,1.9949999999999999],[7.4,1.9949999999999999]]
    },
    {
      t: 'turned',
      at: [-6.2,2],
      slot: 'trim',
      color: 'b9a86a',
      near: 1,
      n: 12,
      layers: [[6.6000000000000005,2.0475],[6.9,2.0475]]
    },
    { near: 1, t: 'boxes', slot: 'wall', color: 'b9a86a', at: [[-4.538,7.4,2,1.19,0.65,0.42,90]] },
    { near: 1, t: 'boxes', slot: 'wall', color: 'b9a86a', at: [[-5.686,7.4,3.581,1.19,0.65,0.42,162]] },
    { near: 1, t: 'boxes', slot: 'wall', color: 'b9a86a', at: [[-7.545,7.4,2.977,1.19,0.65,0.42,234]] },
    { near: 1, t: 'boxes', slot: 'wall', color: 'b9a86a', at: [[-7.545,7.4,1.023,1.19,0.65,0.42,306]] },
    { near: 1, t: 'boxes', slot: 'wall', color: 'b9a86a', at: [[-5.686,7.4,0.419,1.19,0.65,0.42,378]] },
    {
      t: 'turned',
      at: [-0.7,-5.4],
      slot: 'wall',
      color: 'a99a78',
      n: 12,
      layers: [[-0.8,1.8974999999999997],[1.4,1.65],[6,1.5675],[6.4,1.8809999999999998],[7.2,1.8809999999999998]]
    },
    {
      t: 'turned',
      at: [-0.7,-5.4],
      slot: 'trim',
      color: 'b9a86a',
      near: 1,
      n: 12,
      layers: [[6.4,1.9304999999999999],[6.7,1.9304999999999999]]
    },
    { near: 1, t: 'boxes', slot: 'wall', color: 'b9a86a', at: [[0.867,7.2,-5.4,1.122,0.65,0.42,90]] },
    { near: 1, t: 'boxes', slot: 'wall', color: 'b9a86a', at: [[-0.216,7.2,-3.909,1.122,0.65,0.42,162]] },
    { near: 1, t: 'boxes', slot: 'wall', color: 'b9a86a', at: [[-1.968,7.2,-4.479,1.122,0.65,0.42,234]] },
    { near: 1, t: 'boxes', slot: 'wall', color: 'b9a86a', at: [[-1.968,7.2,-6.321,1.122,0.65,0.42,306]] },
    { near: 1, t: 'boxes', slot: 'wall', color: 'b9a86a', at: [[-0.216,7.2,-6.891,1.122,0.65,0.42,378]] },
    {
      t: 'turned',
      at: [3,2.6],
      slot: 'wall',
      color: 'a99a78',
      n: 12,
      layers: [[-0.8,4.0249999999999995],[1.4,3.5],[10.200000000000001,3.3249999999999997],[10.6,3.9899999999999998],[11.4,3.9899999999999998]]
    },
    { t: 'turned', at: [3,2.6], slot: 'trim', color: 'b9a86a', near: 1, n: 12, layers: [[10.6,4.095],[10.9,4.095]] },
    { near: 1, t: 'boxes', slot: 'wall', color: 'b9a86a', at: [[6.325,11.4,2.6,1.082,0.65,0.42,90]] },
    { near: 1, t: 'boxes', slot: 'wall', color: 'b9a86a', at: [[5.797,11.4,4.398,1.082,0.65,0.42,122.727]] },
    { near: 1, t: 'boxes', slot: 'wall', color: 'b9a86a', at: [[4.381,11.4,5.625,1.082,0.65,0.42,155.455]] },
    { near: 1, t: 'boxes', slot: 'wall', color: 'b9a86a', at: [[2.527,11.4,5.891,1.082,0.65,0.42,188.182]] },
    { near: 1, t: 'boxes', slot: 'wall', color: 'b9a86a', at: [[0.823,11.4,5.113,1.082,0.65,0.42,220.909]] },
    { near: 1, t: 'boxes', slot: 'wall', color: 'b9a86a', at: [[-0.19,11.4,3.537,1.082,0.65,0.42,253.636]] },
    { near: 1, t: 'boxes', slot: 'wall', color: 'b9a86a', at: [[-0.19,11.4,1.663,1.082,0.65,0.42,286.364]] },
    { near: 1, t: 'boxes', slot: 'wall', color: 'b9a86a', at: [[0.823,11.4,0.087,1.082,0.65,0.42,319.091]] },
    { near: 1, t: 'boxes', slot: 'wall', color: 'b9a86a', at: [[2.527,11.4,-0.691,1.082,0.65,0.42,351.818]] },
    { near: 1, t: 'boxes', slot: 'wall', color: 'b9a86a', at: [[4.381,11.4,-0.425,1.082,0.65,0.42,384.545]] },
    { near: 1, t: 'boxes', slot: 'wall', color: 'b9a86a', at: [[5.797,11.4,0.802,1.082,0.65,0.42,417.273]] },
    {
      t: 'tower',
      at: [1.6,-0.8],
      w: 2.4,
      h: 15.4,
      deg: 45,
      stages: [1],
      belfry: false,
      faces: [{"bay":99,"w":0.4,"h":0.1}],
      top: 'crenel',
      crenel: { w: 0.55, gap: 0.45 },
      parapet: 1.2,
      cornice: 'corbel'
    },
    { t: 'flag', at: [1.6,15.4,-0.8], h: 4, color: 'e8e4dc' },
    {
      t: 'gate',
      at: [-3.4,-1.9],
      deg: 127,
      w: 7.2,
      h: 5,
      thick: 1,
      crenel: { w: 0.7, gap: 0.55, h: 0.6 },
      arches: [{"w":2.2,"h":3.4}]
    },
    { t: 'wall', path: [[-5.2,2.8],[0,4]], h: 4.4, thick: 1, slot: 'wall', crenel: { w: 0.7, gap: 0.55, h: 0.6 } },
    { t: 'wall', path: [[0.4,-5],[3.4,-0.4]], h: 4.4, thick: 1, slot: 'wall', crenel: { w: 0.7, gap: 0.55, h: 0.6 } },
    {
      t: 'sheet',
      slot: 'door',
      color: '2a2622',
      faces: [
        [[-2.498,0,-2.598],[-3.822,0,-0.841],[-3.822,2.3,-0.841],[-3.657,3.028,-1.061],[-3.491,3.253,-1.28],[-3.326,3.365,-1.5],[-3.16,3.4,-1.719],[-2.995,3.365,-1.939],[-2.829,3.253,-2.159],[-2.664,3.028,-2.378],[-2.498,2.3,-2.598]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'b9a86a',
      faces: [
        [[-3.185,2.3,-3.116],[-2.914,2.3,-3.475],[-3.101,3.23,-3.227],[-3.318,2.96,-2.94]],
        [[-3.318,2.96,-2.94],[-3.101,3.23,-3.227],[-3.288,3.54,-2.98],[-3.45,3.18,-2.764]],
        [[-3.45,3.18,-2.764],[-3.288,3.54,-2.98],[-3.474,3.721,-2.732],[-3.582,3.308,-2.588]],
        [[-3.582,3.308,-2.588],[-3.474,3.721,-2.732],[-3.661,3.819,-2.485],[-3.715,3.378,-2.413]],
        [[-3.715,3.378,-2.413],[-3.661,3.819,-2.485],[-3.847,3.85,-2.237],[-3.847,3.4,-2.237]],
        [[-3.847,3.4,-2.237],[-3.847,3.85,-2.237],[-4.034,3.819,-1.989],[-3.98,3.378,-2.061]],
        [[-3.98,3.378,-2.061],[-4.034,3.819,-1.989],[-4.22,3.721,-1.742],[-4.112,3.308,-1.886]],
        [[-4.112,3.308,-1.886],[-4.22,3.721,-1.742],[-4.407,3.54,-1.494],[-4.244,3.18,-1.71]],
        [[-4.244,3.18,-1.71],[-4.407,3.54,-1.494],[-4.593,3.23,-1.247],[-4.377,2.96,-1.534]],
        [[-4.377,2.96,-1.534],[-4.593,3.23,-1.247],[-4.78,2.3,-0.999],[-4.509,2.3,-1.359]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '2a2622',
      faces: [[[3.18,6.2,-0.83],[2.82,6.2,-0.83],[2.82,7.4,-0.83],[3.18,7.4,-0.83]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '2a2622',
      faces: [[[6.43,6.2,2.78],[6.43,6.2,2.42],[6.43,7.4,2.42],[6.43,7.4,2.78]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '2a2622',
      faces: [[[-7.93,4.4,1.82],[-7.93,4.4,2.18],[-7.93,5.6,2.18],[-7.93,5.6,1.82]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '2a2622',
      faces: [[[-6.02,4.4,0.27],[-6.38,4.4,0.27],[-6.38,5.6,0.27],[-6.02,5.6,0.27]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '2a2622',
      faces: [[[0.93,4.4,-5.22],[0.93,4.4,-5.58],[0.93,5.6,-5.58],[0.93,5.6,-5.22]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '2a2622',
      faces: [[[-0.52,4.4,-7.03],[-0.88,4.4,-7.03],[-0.88,5.6,-7.03],[-0.52,5.6,-7.03]]]
    },
    {
      t: 'turned',
      at: [0,0],
      slot: 'base',
      color: '57503f',
      n: 6,
      deg: 0,
      layers: [[-0.8,10,8],[0.42,8.6,6.88],[0.7,5.5,4.4]]
    },
    {
      t: 'turned',
      at: [-7,-5],
      slot: 'base',
      color: '57503f',
      n: 6,
      deg: -49,
      layers: [[-0.8,4,3],[0.66,3.44,2.58],[1.1,2.2,1.6500000000000001]]
    },
    {
      t: 'turned',
      at: [7,5],
      slot: 'base',
      color: '57503f',
      n: 6,
      deg: 49,
      layers: [[-0.8,4.6,3.6],[0.6,3.9559999999999995,3.096],[1,2.53,1.9800000000000002]]
    },
    {
      t: 'turned',
      at: [8,-5],
      slot: 'base',
      color: '57503f',
      n: 6,
      deg: 56,
      layers: [[-0.8,3.2,2.6],[0.48,2.7520000000000002,2.236],[0.8,1.7600000000000002,1.4300000000000002]]
    },
    {
      t: 'turned',
      at: [-9,6],
      slot: 'base',
      color: '57503f',
      n: 6,
      deg: -63,
      layers: [[-0.8,3,2],[0.42,2.58,1.72],[0.7,1.6500000000000001,1.1]]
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
