// Taiyuan Asian Puppet Theatre Museum: A narrow Dadaocheng shophouse in beige tile: a pillared walkway with green doors at street level, green-framed windows above and a tall yellow museum banner on the corner.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'taiyuan_asian_puppet_theatre_museum',
  title: 'Taiyuan Asian Puppet Theatre Museum',
  anchor: [121.50921625,25.05596359],
  heading: 2.49,
  description: 'A narrow Dadaocheng shophouse in beige tile: a pillared walkway with green doors at street level, green-framed windows above and a tall yellow museum banner on the corner.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[11.43,9.22],[11.47,-8.65],[-11.27,-8.47],[-11.3,9.4]]}], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'c5ad87', wall2: 'b49b78', trim: 'd6c6a6', roof: '6e6a64', base: '8a7c68', glass: '31443e', door: '2f6b5a' },
  mat: { wall: 'brick', wall2: 'brick', roof: 'membrane', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [1.45,0.45,19.9,17.85,0] },
      h: 3.9,
      floors: 1,
      slot: 'wall2',
      face: { style: 'cottage', bay: 4.4, w: 1.5, h: 0.45, frame: '2f6b5a', glass: '31443e' },
      roof: { type: 'none' }
    },
    {
      of: 'plan',
      y: 3.9,
      h: 9,
      floors: 3,
      face: { style: 'classical', bay: 3.4, w: 2, h: 0.6, sillAt: 0.22, surround: 'flat', frame: '2f6b5a', lights: [3,2] },
      faces: { "1": 'blank' },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1.1 }
    }
  ],
  parts: [
    { t: 'box', at: [-10.85,0,-8.1], size: [0.9,3.95,0.9], color: 'c5ad87', deg: 0 },
    { t: 'box', at: [-10.85,0,-2.2], size: [0.9,3.95,0.9], color: 'c5ad87', deg: 0 },
    { t: 'box', at: [-10.85,0,3.8], size: [0.9,3.95,0.9], color: 'c5ad87', deg: 0 },
    { t: 'box', at: [-10.85,0,9.1], size: [0.9,3.95,0.9], color: 'c5ad87', deg: 0 },
    { t: 'box', at: [-8.62,0,-0.6], size: [0.14,2.9,2.2], color: '2f6b5a', deg: 0, near: 1 },
    { t: 'box', at: [-8.72,0,-0.6], size: [0.06,2.9,0.08], color: '1e463a', deg: 0, near: 1 },
    { t: 'box', at: [-8.62,0,4.4], size: [0.14,2.7,1.3], color: '6a3a2a', deg: 0, near: 1 },
    { t: 'box', at: [-12.05,3.4,8.9], size: [0.1,6.2,1], color: 'e8c22c', deg: 0 },
    { t: 'box', at: [-12.13,3.9,8.9], size: [0.05,0.4,0.55], color: '2a2620', deg: 0, near: 2 },
    { t: 'box', at: [-12.13,4.5,8.9], size: [0.05,0.4,0.55], color: '2a2620', deg: 0, near: 2 },
    { t: 'box', at: [-12.13,5.1,8.9], size: [0.05,0.4,0.55], color: '2a2620', deg: 0, near: 2 },
    { t: 'box', at: [-12.13,5.699999999999999,8.9], size: [0.05,0.4,0.55], color: '2a2620', deg: 0, near: 2 },
    { t: 'box', at: [-12.13,6.3,8.9], size: [0.05,0.4,0.55], color: '2a2620', deg: 0, near: 2 },
    { t: 'box', at: [-12.13,6.9,8.9], size: [0.05,0.4,0.55], color: '2a2620', deg: 0, near: 2 },
    { t: 'box', at: [-12.13,7.5,8.9], size: [0.05,0.4,0.55], color: '2a2620', deg: 0, near: 2 },
    { t: 'box', at: [-12.13,8.1,8.9], size: [0.05,0.4,0.55], color: '2a2620', deg: 0, near: 2 },
    { t: 'box', at: [-12.13,8.7,8.9], size: [0.05,0.4,0.55], color: '2a2620', deg: 0, near: 2 },
    {
      t: 'rods',
      color: '5a5248',
      lines: [[[-11.3,9.6,8.9],[-12.05,9.6,8.9],0.05],[[-11.3,3.6,8.9],[-12.05,3.6,8.9],0.05]],
      slot: 'trim',
      near: 2
    },
    { t: 'box', at: [-11.55,4.2,9.1], size: [0.1,0.65,0.6], color: '587a44', deg: 0, near: 1 },
    { t: 'box', at: [-11.58,8.6496,7.9835176], size: [0.1,0.65,0.6], color: '45663a', deg: 0, near: 1 },
    { t: 'box', at: [-11.610000000000001,5.8992,7.6820704], size: [0.1,0.65,0.6], color: '587a44', deg: 0, near: 1 },
    { t: 'box', at: [-11.55,10.3488,8.5864584], size: [0.1,0.65,0.6], color: '45663a', deg: 0, near: 1 },
    { t: 'box', at: [-11.58,7.5984,7.7786816], size: [0.1,0.65,0.6], color: '587a44', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-11.610000000000001,4.847999999999999,7.78594],
      size: [0.1,0.65,0.6],
      color: '45663a',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-11.55,9.297600000000003,8.1898336], size: [0.1,0.65,0.6], color: '587a44', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-11.58,6.5471999999999975,7.6907624000000006],
      size: [0.1,0.65,0.6],
      color: '45663a',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-11.610000000000001,10.9968,8.9155264], size: [0.1,0.65,0.6], color: '587a44', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-11.55,8.246400000000001,7.910125599999999],
      size: [0.1,0.65,0.6],
      color: '45663a',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-11.58,5.495999999999999,7.71976], size: [0.1,0.65,0.6], color: '587a44', deg: 0, near: 1 },
    { t: 'box', at: [-11.610000000000001,9.9456,8.4440296], size: [0.1,0.65,0.6], color: '45663a', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-11.55,7.195200000000003,7.747334399999999],
      size: [0.1,0.65,0.6],
      color: '587a44',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-11.58,4.444800000000005,7.865674399999998],
      size: [0.1,0.65,0.6],
      color: '45663a',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-11.610000000000001,8.894399999999994,8.089449600000002],
      size: [0.1,0.65,0.6],
      color: '587a44',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-11.55,6.1439999999999975,7.701460000000001],
      size: [0.1,0.65,0.6],
      color: '45663a',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-11.58,10.593599999999999,8.7461056], size: [0.1,0.65,0.6], color: '587a44', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-11.610000000000001,7.843200000000001,7.851786399999998],
      size: [0.1,0.65,0.6],
      color: '45663a',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-11.55,5.092800000000004,7.772502399999998],
      size: [0.1,0.65,0.6],
      color: '587a44',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-11.58,9.542399999999994,8.3166536], size: [0.1,0.65,0.6], color: '45663a', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-11.610000000000001,6.791999999999996,7.73104],
      size: [0.1,0.65,0.6],
      color: '587a44',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-11.55,11.241599999999998,9.096061600000002],
      size: [0.1,0.65,0.6],
      color: '45663a',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-11.58,8.491200000000001,8.004118400000001],
      size: [0.1,0.65,0.6],
      color: '587a44',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-11.610000000000001,5.740800000000004,7.727210399999999],
      size: [0.1,0.65,0.6],
      color: '45663a',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-11.55,10.190400000000006,8.591737599999998],
      size: [0.1,0.65,0.6],
      color: '587a44',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-11.58,7.439999999999995,7.8084999999999996],
      size: [0.1,0.65,0.6],
      color: '45663a',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-11.610000000000001,4.68960000000001,7.840297599999995],
      size: [0.1,0.65,0.6],
      color: '587a44',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-11.55,9.139199999999999,8.204330399999996],
      size: [0.1,0.65,0.6],
      color: '45663a',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-11.58,6.388799999999989,7.7297984000000035],
      size: [0.1,0.65,0.6],
      color: '587a44',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-11.610000000000001,10.838400000000004,8.9147016],
      size: [0.1,0.65,0.6],
      color: '45663a',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-11.55,8.087999999999994,7.933840000000002],
      size: [0.1,0.65,0.6],
      color: '587a44',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-11.58,5.337600000000009,7.768013599999997],
      size: [0.1,0.65,0.6],
      color: '45663a',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-11.610000000000001,9.787199999999999,8.4524224],
      size: [0.1,0.65,0.6],
      color: '587a44',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-11.55,7.036799999999989,7.780266400000001],
      size: [0.1,0.65,0.6],
      color: '45663a',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-11.58,4.286400000000003,7.923145599999998],
      size: [0.1,0.65,0.6],
      color: '587a44',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-11.610000000000001,8.735999999999994,8.107059999999999],
      size: [0.1,0.65,0.6],
      color: '45663a',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-11.55,5.985600000000009,7.743609599999996],
      size: [0.1,0.65,0.6],
      color: '587a44',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-11.58,10.435199999999998,8.748394400000002],
      size: [0.1,0.65,0.6],
      color: '45663a',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-11.610000000000001,7.684799999999987,7.878614400000003],
      size: [0.1,0.65,0.6],
      color: '587a44',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-11.55,4.934400000000003,7.823869599999999],
      size: [0.1,0.65,0.6],
      color: '45663a',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-11.58,9.383999999999993,8.32816], size: [0.1,0.65,0.6], color: '587a44', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-11.610000000000001,6.633600000000007,7.767085599999997],
      size: [0.1,0.65,0.6],
      color: '45663a',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-11.55,11.083199999999998,9.092246400000004],
      size: [0.1,0.65,0.6],
      color: '587a44',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-11.58,8.332799999999986,8.024842400000004],
      size: [0.1,0.65,0.6],
      color: '45663a',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-11.610000000000001,5.582400000000002,7.7724736000000005],
      size: [0.1,0.65,0.6],
      color: '587a44',
      deg: 0,
      near: 1
    },
    {
      t: 'box',
      at: [-11.55,10.031999999999991,8.597140000000001],
      size: [0.1,0.65,0.6],
      color: '45663a',
      deg: 0,
      near: 1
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
