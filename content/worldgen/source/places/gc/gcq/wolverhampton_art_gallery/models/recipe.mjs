// Wolverhampton Art Gallery: Wolverhampton Art Gallery: a two-storey Italian-style pale stone building with arched ground floor windows, paired columns on the upper floor, carved relief panels, a balustraded parapet and a columned entrance on Lichfield Street.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'wolverhampton_art_gallery',
  title: 'Wolverhampton Art Gallery',
  anchor: [-2.12692889,52.58688873],
  heading: 70.942,
  description: 'Wolverhampton Art Gallery: a two-storey Italian-style pale stone building with arched ground floor windows, paired columns on the upper floor, carved relief panels, a balustraded parapet and a columned entrance on Lichfield Street.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-30.93,19.15],[-30.24,19.96],[-28.99,20.2],[28.79,19.63],[31.29,16.27],[29.71,-6.93],[8.65,-5.95],[8.96,-19.08],[4.49,-20.05],[4.13,-17.3],[-16.63,-7.78],[-14.18,-6.54],[-17.17,-0.66],[-18.93,-1.66],[-31.08,17.94]]
    }
  ],
  parts: []
};

const design = {
  front: 4,
  ground: false,
  tone: { wall: 'd9c49c', trim: 'e6d8b8', roof: '6a6e72', base: 'a8967a', glass: '333a42', door: '3a2c22' },
  mat: { wall: 'stone_sandstone', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 12.4,
      floors: [6,6.4],
      face: { style: 'arched', bay: 4.4, w: 1.7, h: 0.62, sillAt: 0.2, surround: 'arch', rows: { "1": { style: 'blank' } } },
      base: { h: 1.2, out: 0.2 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.3,
      dentils: true,
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: 'plan',
      grow: -4,
      y: 12.4,
      h: 0.4,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'hip', pitch: 20, top: 15 }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 0, edges: [2,3,4], kind: 'stone', y: 12.6, d: -0.1 },
    {
      t: 'box',
      at: [-27.21388888888889,6.5,20.216604444444446],
      size: [0.6,5,0.6],
      slot: 'trim',
      color: 'b89878',
      deg: 0
    },
    {
      t: 'box',
      at: [-24.363888888888887,6.5,20.216604444444446],
      size: [0.6,5,0.6],
      slot: 'trim',
      color: 'b89878',
      deg: 0
    },
    {
      t: 'box',
      at: [-20.791666666666668,6.5,20.149813333333334],
      size: [0.6,5,0.6],
      slot: 'trim',
      color: 'b89878',
      deg: 0
    },
    {
      t: 'box',
      at: [-17.941666666666666,6.5,20.149813333333334],
      size: [0.6,5,0.6],
      slot: 'trim',
      color: 'b89878',
      deg: 0
    },
    {
      t: 'box',
      at: [-14.369444444444444,6.5,20.083022222222223],
      size: [0.6,5,0.6],
      slot: 'trim',
      color: 'b89878',
      deg: 0
    },
    {
      t: 'box',
      at: [-11.519444444444442,6.5,20.083022222222223],
      size: [0.6,5,0.6],
      slot: 'trim',
      color: 'b89878',
      deg: 0
    },
    {
      t: 'box',
      at: [-7.9472222222222255,6.5,20.01623111111111],
      size: [0.6,5,0.6],
      slot: 'trim',
      color: 'b89878',
      deg: 0
    },
    {
      t: 'box',
      at: [-5.097222222222226,6.5,20.01623111111111],
      size: [0.6,5,0.6],
      slot: 'trim',
      color: 'b89878',
      deg: 0
    },
    { t: 'box', at: [-1.5250000000000048,6.5,19.94944], size: [0.6,5,0.6], slot: 'trim', color: 'b89878', deg: 0 },
    { t: 'box', at: [1.3249999999999948,6.5,19.94944], size: [0.6,5,0.6], slot: 'trim', color: 'b89878', deg: 0 },
    {
      t: 'box',
      at: [4.897222222222223,6.5,19.882648888888887],
      size: [0.6,5,0.6],
      slot: 'trim',
      color: 'b89878',
      deg: 0
    },
    {
      t: 'box',
      at: [7.747222222222223,6.5,19.882648888888887],
      size: [0.6,5,0.6],
      slot: 'trim',
      color: 'b89878',
      deg: 0
    },
    { t: 'box', at: [11.31944444444444,6.5,19.81585777777778], size: [0.6,5,0.6], slot: 'trim', color: 'b89878', deg: 0 },
    { t: 'box', at: [14.16944444444444,6.5,19.81585777777778], size: [0.6,5,0.6], slot: 'trim', color: 'b89878', deg: 0 },
    {
      t: 'box',
      at: [17.741666666666664,6.5,19.749066666666668],
      size: [0.6,5,0.6],
      slot: 'trim',
      color: 'b89878',
      deg: 0
    },
    {
      t: 'box',
      at: [20.591666666666665,6.5,19.749066666666668],
      size: [0.6,5,0.6],
      slot: 'trim',
      color: 'b89878',
      deg: 0
    },
    {
      t: 'box',
      at: [24.16388888888888,6.5,19.682275555555556],
      size: [0.6,5,0.6],
      slot: 'trim',
      color: 'b89878',
      deg: 0
    },
    {
      t: 'box',
      at: [27.013888888888882,6.5,19.682275555555556],
      size: [0.6,5,0.6],
      slot: 'trim',
      color: 'b89878',
      deg: 0
    },
    { t: 'box', at: [31.195875,6.5,14.8125], size: [0.6,5,0.6], slot: 'trim', color: 'b89878', deg: 0 },
    { t: 'box', at: [30.996375,6.5,11.9625], size: [0.6,5,0.6], slot: 'trim', color: 'b89878', deg: 0 },
    { t: 'box', at: [30.788125,6.5,8.9875], size: [0.6,5,0.6], slot: 'trim', color: 'b89878', deg: 0 },
    { t: 'box', at: [30.588625,6.5,6.137499999999999], size: [0.6,5,0.6], slot: 'trim', color: 'b89878', deg: 0 },
    { t: 'box', at: [30.380375,6.5,3.1625000000000014], size: [0.6,5,0.6], slot: 'trim', color: 'b89878', deg: 0 },
    { t: 'box', at: [30.180875,6.5,0.3125], size: [0.6,5,0.6], slot: 'trim', color: 'b89878', deg: 0 },
    { t: 'box', at: [29.972625,6.5,-2.662499999999998], size: [0.6,5,0.6], slot: 'trim', color: 'b89878', deg: 0 },
    { t: 'box', at: [29.773125,6.5,-5.512499999999999], size: [0.6,5,0.6], slot: 'trim', color: 'b89878', deg: 0 },
    {
      t: 'relief',
      mass: 0,
      edge: 2,
      x: 3.211111111111111,
      w: 4.022222222222222,
      y: 8.4,
      h: 2.4,
      d: 0.14,
      slot: 'trim',
      color: 'cdbb98'
    },
    {
      t: 'relief',
      mass: 0,
      edge: 2,
      x: 9.633333333333333,
      w: 4.022222222222222,
      y: 8.4,
      h: 2.4,
      d: 0.14,
      slot: 'trim',
      color: 'cdbb98'
    },
    {
      t: 'relief',
      mass: 0,
      edge: 2,
      x: 16.055555555555557,
      w: 4.022222222222222,
      y: 8.4,
      h: 2.4,
      d: 0.14,
      slot: 'trim',
      color: 'cdbb98'
    },
    {
      t: 'relief',
      mass: 0,
      edge: 2,
      x: 22.477777777777774,
      w: 4.022222222222222,
      y: 8.4,
      h: 2.4,
      d: 0.14,
      slot: 'trim',
      color: 'cdbb98'
    },
    {
      t: 'relief',
      mass: 0,
      edge: 2,
      x: 28.899999999999995,
      w: 4.022222222222222,
      y: 8.4,
      h: 2.4,
      d: 0.14,
      slot: 'trim',
      color: 'cdbb98'
    },
    {
      t: 'relief',
      mass: 0,
      edge: 2,
      x: 35.32222222222222,
      w: 4.022222222222222,
      y: 8.4,
      h: 2.4,
      d: 0.14,
      slot: 'trim',
      color: 'cdbb98'
    },
    {
      t: 'relief',
      mass: 0,
      edge: 2,
      x: 41.74444444444444,
      w: 4.022222222222222,
      y: 8.4,
      h: 2.4,
      d: 0.14,
      slot: 'trim',
      color: 'cdbb98'
    },
    {
      t: 'relief',
      mass: 0,
      edge: 2,
      x: 48.166666666666664,
      w: 4.022222222222222,
      y: 8.4,
      h: 2.4,
      d: 0.14,
      slot: 'trim',
      color: 'cdbb98'
    },
    {
      t: 'relief',
      mass: 0,
      edge: 2,
      x: 54.58888888888888,
      w: 4.022222222222222,
      y: 8.4,
      h: 2.4,
      d: 0.14,
      slot: 'trim',
      color: 'cdbb98'
    },
    {
      t: 'relief',
      mass: 0,
      edge: 4,
      x: 2.9125,
      w: 3.4250000000000003,
      y: 8.4,
      h: 2.4,
      d: 0.14,
      slot: 'trim',
      color: 'cdbb98'
    },
    {
      t: 'relief',
      mass: 0,
      edge: 4,
      x: 8.7375,
      w: 3.4250000000000003,
      y: 8.4,
      h: 2.4,
      d: 0.14,
      slot: 'trim',
      color: 'cdbb98'
    },
    {
      t: 'relief',
      mass: 0,
      edge: 4,
      x: 14.5625,
      w: 3.4250000000000003,
      y: 8.4,
      h: 2.4,
      d: 0.14,
      slot: 'trim',
      color: 'cdbb98'
    },
    {
      t: 'relief',
      mass: 0,
      edge: 4,
      x: 20.3875,
      w: 3.4250000000000003,
      y: 8.4,
      h: 2.4,
      d: 0.14,
      slot: 'trim',
      color: 'cdbb98'
    },
    {
      t: 'portico',
      mass: 0,
      edge: 4,
      x: 16,
      w: 8,
      depth: 2.2,
      h: 11,
      n: 4,
      r: 0.42,
      order: 'corinthian',
      ped: 2.2,
      y: 1.2
    },
    { t: 'door', mass: 0, edge: 4, x: 16, y: 1.2, w: 2.4, h: 4, head: 'round' },
    { t: 'flag', at: [31.2,0], y: 12.6, h: 5 }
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
