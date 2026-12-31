// Abney Park Chapel: Abney Park Chapel in Stoke Newington: a small cross-shaped Gothic cemetery chapel of yellow-grey stock brick, with a front of two battlemented octagonal turrets around a round window and a pointed portal, and a slim pale stone spire on an octagonal lantern over the crossing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'abney_park_chapel',
  title: 'Abney Park Chapel',
  anchor: [-0.07734986,51.56440166],
  heading: 5.71059314,
  description: 'Abney Park Chapel in Stoke Newington: a small cross-shaped Gothic cemetery chapel of yellow-grey stock brick, with a front of two battlemented octagonal turrets around a round window and a pointed portal, and a slim pale stone spire on an octagonal lantern over the crossing.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '877a62', trim: 'c9bda0', roof: '54545a', base: '6c6252', glass: '22262a', door: '1f1c1a' },
  mat: { wall: 'brick', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [0.65,3.2,6.6,15.4,0] },
      h: 9.4,
      floors: 1,
      face: { style: 'gothic', bay: 4, w: 1.5, h: 0.56, sillAt: 0.22, lights: [2,3] },
      base: { h: 0.6, out: 0.12 },
      roof: { type: 'gable', pitch: 46, over: 0.1, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [0.1,-2.6,14.3,7,0] },
      h: 7.6,
      floors: 1,
      face: { style: 'gothic', bay: 4, w: 1.5, h: 0.56, sillAt: 0.22, lights: [2,3] },
      base: { h: 0.6, out: 0.12 },
      roof: { type: 'gable', pitch: 46, over: 0.1, dir: 0, verge: 'coped' }
    },
    {
      of: { ring: [[-2.8,-5],[4.1,-5],[4.1,-9.2],[1.7,-11.3],[-0.9,-11.4],[-3,-9.2]] },
      h: 7.4,
      floors: 1,
      face: { style: 'gothic', bay: 2.6, w: 0.9, h: 0.56, sillAt: 0.22, lights: [2,3] },
      roof: { type: 'hip', pitch: 44, over: 0.15 }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [-2.6,11],
      layers: [[0,1.3],[12.6,1.3],[12.7,1.55],[13.2,1.55]],
      n: 8,
      color: '877a62',
      deg: 22.5
    },
    { t: 'box', at: [-1.35,13.2,11], size: [0.5,0.6,0.5], color: '877a62', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-1.7161165235168157,13.2,11.883883476483184],
      size: [0.5,0.6,0.5],
      color: '877a62',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-2.6,13.2,12.25], size: [0.5,0.6,0.5], color: '877a62', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-3.4838834764831845,13.2,11.883883476483184],
      size: [0.5,0.6,0.5],
      color: '877a62',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-3.85,13.2,11], size: [0.5,0.6,0.5], color: '877a62', deg: 0, near: 1 },
    { t: 'box', at: [-3.483883476483185,13.2,10.116116523516816], size: [0.5,0.6,0.5], color: '877a62', deg: 0, near: 1 },
    { t: 'box', at: [-2.6000000000000005,13.2,9.75], size: [0.5,0.6,0.5], color: '877a62', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-1.7161165235168159,13.2,10.116116523516816],
      size: [0.5,0.6,0.5],
      color: '877a62',
      deg: 0,
      near: 1
    },
    { t: 'box', at: [-2.6,10.2,12.25], size: [0.25,1.2,0.1], color: '22262a', deg: 0, near: 1 },
    { t: 'turned', at: [-2.6,11], layers: [[6.2,1.38],[6.5,1.38]], n: 8, color: 'c9bda0', deg: 22.5, near: 1 },
    { t: 'turned', at: [3.9,11], layers: [[0,1.3],[12.6,1.3],[12.7,1.55],[13.2,1.55]], n: 8, color: '877a62', deg: 22.5 },
    { t: 'box', at: [5.15,13.2,11], size: [0.5,0.6,0.5], color: '877a62', deg: 0, near: 1 },
    { t: 'box', at: [4.783883476483185,13.2,11.883883476483184], size: [0.5,0.6,0.5], color: '877a62', deg: 0, near: 1 },
    { t: 'box', at: [3.9,13.2,12.25], size: [0.5,0.6,0.5], color: '877a62', deg: 0, near: 1 },
    { t: 'box', at: [3.0161165235168155,13.2,11.883883476483184], size: [0.5,0.6,0.5], color: '877a62', deg: 0, near: 1 },
    { t: 'box', at: [2.65,13.2,11], size: [0.5,0.6,0.5], color: '877a62', deg: 0, near: 1 },
    { t: 'box', at: [3.016116523516815,13.2,10.116116523516816], size: [0.5,0.6,0.5], color: '877a62', deg: 0, near: 1 },
    { t: 'box', at: [3.8999999999999995,13.2,9.75], size: [0.5,0.6,0.5], color: '877a62', deg: 0, near: 1 },
    { t: 'box', at: [4.783883476483184,13.2,10.116116523516816], size: [0.5,0.6,0.5], color: '877a62', deg: 0, near: 1 },
    { t: 'box', at: [3.9,10.2,12.25], size: [0.25,1.2,0.1], color: '22262a', deg: 0, near: 1 },
    { t: 'turned', at: [3.9,11], layers: [[6.2,1.38],[6.5,1.38]], n: 8, color: 'c9bda0', deg: 22.5, near: 1 },
    { t: 'turned', at: [-4.3,10.3], layers: [[0,0.55],[8.6,0.55],[8.7,0.66],[9.1,0.66]], n: 4, color: '877a62', near: 1 },
    { t: 'turned', at: [-4.3,10.3], layers: [[9.1,0.55],[10.4,0.05]], n: 4, color: 'c9bda0', near: 1 },
    { t: 'turned', at: [5.6,10.3], layers: [[0,0.55],[8.6,0.55],[8.7,0.66],[9.1,0.66]], n: 4, color: '877a62', near: 1 },
    { t: 'turned', at: [5.6,10.3], layers: [[9.1,0.55],[10.4,0.05]], n: 4, color: 'c9bda0', near: 1 },
    { t: 'rose', mass: 0, edge: 0, y: 9.3, r: 1.45, petals: 8 },
    { t: 'door', mass: 0, edge: 0, w: 2, h: 4.4, head: 'pointed', hood: 'pediment' },
    {
      t: 'tower',
      at: [0.6,-3],
      n: 8,
      r: 2.6,
      y: 8,
      h: 9.4,
      stages: [1],
      belfry: { n: 1, w: 0.9, h: 0.55 },
      top: 'flat',
      color: '877a62'
    },
    {
      t: 'turned',
      at: [3.0020867845293457,-2.0050230758507666],
      layers: [[15,0.25],[18,0.25],[18.1,0.3],[18.5,0.3]],
      n: 4,
      color: 'c9bda0',
      near: 1
    },
    {
      t: 'turned',
      at: [3.0020867845293457,-2.0050230758507666],
      layers: [[18.5,0.25],[20.4,0.05]],
      n: 4,
      color: 'c9bda0',
      near: 1
    },
    {
      t: 'turned',
      at: [1.5949769241492335,-0.5979132154706543],
      layers: [[15,0.25],[18,0.25],[18.1,0.3],[18.5,0.3]],
      n: 4,
      color: 'c9bda0',
      near: 1
    },
    {
      t: 'turned',
      at: [1.5949769241492335,-0.5979132154706543],
      layers: [[18.5,0.25],[20.4,0.05]],
      n: 4,
      color: 'c9bda0',
      near: 1
    },
    {
      t: 'turned',
      at: [-0.39497692414923335,-0.5979132154706543],
      layers: [[15,0.25],[18,0.25],[18.1,0.3],[18.5,0.3]],
      n: 4,
      color: 'c9bda0',
      near: 1
    },
    {
      t: 'turned',
      at: [-0.39497692414923335,-0.5979132154706543],
      layers: [[18.5,0.25],[20.4,0.05]],
      n: 4,
      color: 'c9bda0',
      near: 1
    },
    {
      t: 'turned',
      at: [-1.8020867845293456,-2.005023075850766],
      layers: [[15,0.25],[18,0.25],[18.1,0.3],[18.5,0.3]],
      n: 4,
      color: 'c9bda0',
      near: 1
    },
    {
      t: 'turned',
      at: [-1.8020867845293456,-2.005023075850766],
      layers: [[18.5,0.25],[20.4,0.05]],
      n: 4,
      color: 'c9bda0',
      near: 1
    },
    {
      t: 'turned',
      at: [-1.802086784529346,-3.994976924149233],
      layers: [[15,0.25],[18,0.25],[18.1,0.3],[18.5,0.3]],
      n: 4,
      color: 'c9bda0',
      near: 1
    },
    {
      t: 'turned',
      at: [-1.802086784529346,-3.994976924149233],
      layers: [[18.5,0.25],[20.4,0.05]],
      n: 4,
      color: 'c9bda0',
      near: 1
    },
    {
      t: 'turned',
      at: [-0.3949769241492349,-5.402086784529345],
      layers: [[15,0.25],[18,0.25],[18.1,0.3],[18.5,0.3]],
      n: 4,
      color: 'c9bda0',
      near: 1
    },
    {
      t: 'turned',
      at: [-0.3949769241492349,-5.402086784529345],
      layers: [[18.5,0.25],[20.4,0.05]],
      n: 4,
      color: 'c9bda0',
      near: 1
    },
    {
      t: 'turned',
      at: [1.594976924149234,-5.402086784529345],
      layers: [[15,0.25],[18,0.25],[18.1,0.3],[18.5,0.3]],
      n: 4,
      color: 'c9bda0',
      near: 1
    },
    {
      t: 'turned',
      at: [1.594976924149234,-5.402086784529345],
      layers: [[18.5,0.25],[20.4,0.05]],
      n: 4,
      color: 'c9bda0',
      near: 1
    },
    {
      t: 'turned',
      at: [3.0020867845293453,-3.994976924149235],
      layers: [[15,0.25],[18,0.25],[18.1,0.3],[18.5,0.3]],
      n: 4,
      color: 'c9bda0',
      near: 1
    },
    {
      t: 'turned',
      at: [3.0020867845293453,-3.994976924149235],
      layers: [[18.5,0.25],[20.4,0.05]],
      n: 4,
      color: 'c9bda0',
      near: 1
    },
    { t: 'turned', at: [0.6,-3], layers: [[17.2,2.1],[30,0.12]], n: 8, color: 'd2cab4' },
    {
      t: 'rods',
      color: '45413c',
      lines: [[[0.6,29.8,-3],[0.6,31.1,-3],0.12],[[0.23599999999999993,30.684,-3],[0.964,30.684,-3],0.11]]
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
