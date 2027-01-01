// Essen Minster: Essen Minster: an ochre sandstone hall church with a row of steep pale-green copper cross gables over tall tracery windows, an eight-sided west tower with a green pyramid roof between two small stair turrets, and a slender green spire over the choir end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'essen_minster',
  title: 'Essen Minster',
  anchor: [7.0138703,51.4559731],
  heading: 81,
  description: 'Essen Minster: an ochre sandstone hall church with a row of steep pale-green copper cross gables over tall tracery windows, an eight-sided west tower with a green pyramid roof between two small stair turrets, and a slender green spire over the choir end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'a8966f', trim: 'c0b294', roof: '55585c', base: '8a7b5c', glass: '2e2826', door: '5a2a20', gold: 'c9a33c' },
  mat: { wall: 'stone_sandstone', roof: 'slate', trim: 'stone_limestone', base: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [0,8,21.6,24,0] },
      h: 12.4,
      floors: 1,
      face: { style: 'gothic', bay: 5.9, w: 2.3, h: 0.66, sillAt: 0.2, trim: 'c0b294' },
      cornice: 'simple',
      base: false,
      roof: { type: 'hip', pitch: 30, color: '55585c' }
    },
    {
      of: { rect: [0.3,-1,22.6,5.94,0] },
      h: 12.4,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      base: false,
      roof: { type: 'gable', rise: 5.4, over: 0.2, verge: 'none', dir: 0, color: '8cc4ac', cap: '6aa08a', gableColor: '8cc4ac' },
      y: 0.02
    },
    {
      of: { rect: [0.3,5,22.6,5.94,0] },
      h: 12.4,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      base: false,
      roof: { type: 'gable', rise: 5.4, over: 0.2, verge: 'none', dir: 0, color: '8cc4ac', cap: '6aa08a', gableColor: '8cc4ac' },
      y: 0.02
    },
    {
      of: { rect: [0.3,11,22.6,5.94,0] },
      h: 12.4,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      base: false,
      roof: { type: 'gable', rise: 5.4, over: 0.2, verge: 'none', dir: 0, color: '8cc4ac', cap: '6aa08a', gableColor: '8cc4ac' },
      y: 0.02
    },
    {
      of: { rect: [0.3,17,22.6,5.94,0] },
      h: 12.4,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      base: false,
      roof: { type: 'gable', rise: 5.4, over: 0.2, verge: 'none', dir: 0, color: '8cc4ac', cap: '6aa08a', gableColor: '8cc4ac' },
      y: 0.02
    },
    {
      of: { rect: [-1.5,-11,26.4,13.6,0] },
      h: 13,
      floors: 1,
      face: { style: 'gothic', bay: 6, w: 2.2, h: 0.55, trim: 'c0b294' },
      cornice: 'simple',
      base: false,
      roof: { type: 'gable', rise: 6.5, over: 0.35, verge: 'coped', dir: 0, gableColor: 'a8966f' }
    },
    {
      of: { rect: [0,-23,15.6,11,0] },
      h: 12.6,
      floors: 1,
      face: { style: 'gothic', bay: 5.9, w: 2.3, h: 0.66, sillAt: 0.2, trim: 'c0b294' },
      cornice: 'simple',
      base: false,
      roof: { type: 'gable', rise: 6, over: 0.35, verge: 'coped', dir: 90, gableColor: 'a8966f' }
    },
    {
      of: { apse: [0,-28.4,5.6,-90,5] },
      h: 11.6,
      floors: 1,
      face: { style: 'gothic', bay: 3.4, w: 1.6, h: 0.66, trim: 'c0b294' },
      cornice: 'simple',
      base: false,
      roof: { type: 'cone', rise: 5.4, over: 0.2 }
    },
    {
      of: { rect: [19,-10,14,8,0] },
      h: 8,
      floors: 1,
      face: { style: 'romanesque', bay: 3.6, w: 1.1, h: 0.45, trim: 'c0b294' },
      cornice: 'simple',
      base: false,
      roof: { type: 'gable', rise: 3.4, over: 0.35, verge: 'coped', dir: 0, gableColor: 'a8966f' }
    },
    {
      of: { rect: [0,24,20,8,0] },
      h: 14.5,
      floors: 1,
      face: { style: 'romanesque', bay: 4.4, w: 1.2, h: 0.25, sillAt: 0.55, trim: 'c0b294' },
      cornice: 'simple',
      base: false,
      roof: { type: 'hip', pitch: 26 },
      y: 0.04
    },
    {
      of: { circle: [0,24,5.4,8,22.5] },
      y: 14.5,
      h: 7,
      floors: 1,
      face: { style: 'romanesque', bay: 3.6, w: 2, h: 0.62, n: 1, edge: 0.3, trim: 'c0b294', glass: '26241f' },
      cornice: 'band',
      base: false,
      roof: { type: 'pyramid', rise: 0.1, over: 0.35, color: '8cc4ac' }
    },
    {
      of: { circle: [0,24,5,8,22.5] },
      y: 21.5,
      h: 7.6,
      floors: 1,
      face: { style: 'romanesque', bay: 3.6, w: 2, h: 0.62, n: 1, edge: 0.3, trim: 'c0b294', glass: '26241f' },
      cornice: 'band',
      base: false,
      roof: { type: 'pyramid', rise: 7.4, over: 0.35, color: '8cc4ac' }
    },
    {
      of: { circle: [-6.6,26.5,2.3,8,22.5] },
      y: 0,
      h: 23,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      base: false,
      roof: { type: 'pyramid', rise: 4.6, over: 0.35, color: '8cc4ac' }
    },
    {
      of: { circle: [6.6,26.5,2.3,8,22.5] },
      y: 0,
      h: 23,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      base: false,
      roof: { type: 'pyramid', rise: 4.6, over: 0.35, color: '8cc4ac' }
    }
  ],
  parts: [
    { t: 'box', at: [-11.6,0,-4], size: [1.3,10,0.9], color: 'a8966f', deg: 0 },
    { t: 'box', at: [-11.3,10,-4], size: [0.8,2,0.7], color: 'c0b294', deg: 0, near: 1 },
    { t: 'box', at: [11.6,0,-4], size: [1.3,10,0.9], color: 'a8966f', deg: 0 },
    { t: 'box', at: [11.3,10,-4], size: [0.8,2,0.7], color: 'c0b294', deg: 0, near: 1 },
    { t: 'box', at: [-11.6,0,2], size: [1.3,10,0.9], color: 'a8966f', deg: 0 },
    { t: 'box', at: [-11.3,10,2], size: [0.8,2,0.7], color: 'c0b294', deg: 0, near: 1 },
    { t: 'box', at: [11.6,0,2], size: [1.3,10,0.9], color: 'a8966f', deg: 0 },
    { t: 'box', at: [11.3,10,2], size: [0.8,2,0.7], color: 'c0b294', deg: 0, near: 1 },
    { t: 'box', at: [-11.6,0,8], size: [1.3,10,0.9], color: 'a8966f', deg: 0 },
    { t: 'box', at: [-11.3,10,8], size: [0.8,2,0.7], color: 'c0b294', deg: 0, near: 1 },
    { t: 'box', at: [11.6,0,8], size: [1.3,10,0.9], color: 'a8966f', deg: 0 },
    { t: 'box', at: [11.3,10,8], size: [0.8,2,0.7], color: 'c0b294', deg: 0, near: 1 },
    { t: 'box', at: [-11.6,0,14], size: [1.3,10,0.9], color: 'a8966f', deg: 0 },
    { t: 'box', at: [-11.3,10,14], size: [0.8,2,0.7], color: 'c0b294', deg: 0, near: 1 },
    { t: 'box', at: [11.6,0,14], size: [1.3,10,0.9], color: 'a8966f', deg: 0 },
    { t: 'box', at: [11.3,10,14], size: [0.8,2,0.7], color: 'c0b294', deg: 0, near: 1 },
    { t: 'box', at: [-11.6,0,20], size: [1.3,10,0.9], color: 'a8966f', deg: 0 },
    { t: 'box', at: [-11.3,10,20], size: [0.8,2,0.7], color: 'c0b294', deg: 0, near: 1 },
    { t: 'box', at: [11.6,0,20], size: [1.3,10,0.9], color: 'a8966f', deg: 0 },
    { t: 'box', at: [11.3,10,20], size: [0.8,2,0.7], color: 'c0b294', deg: 0, near: 1 },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'c0b294',
      faces: [
        [[-7.23,18.35,29.23],[-5.97,18.35,29.23],[-5.97,20.250000000000004,29.23],[-6.018,20.49109056239001,29.23],[-6.155,20.695477272147528,29.23],[-6.359,20.832044105482115,29.23],[-6.6,20.880000000000003,29.23],[-6.841,20.832044105482115,29.23],[-7.045,20.695477272147528,29.23],[-7.182,20.49109056239001,29.23],[-7.23,20.250000000000004,29.23]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'glass',
      color: '2a2a2c',
      faces: [
        [[-7.05,18.5,29.28],[-6.15,18.5,29.28],[-6.15,20.25,29.28],[-6.184,20.42220754456429,29.28],[-6.282,20.568198051533948,29.28],[-6.428,20.66574578963008,29.28],[-6.6,20.7,29.28],[-6.772,20.66574578963008,29.28],[-6.918,20.568198051533948,29.28],[-7.016,20.42220754456429,29.28],[-7.05,20.25,29.28]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'c0b294',
      faces: [
        [[-9.33,18.35,25.87],[-9.33,18.35,27.13],[-9.33,20.250000000000004,27.13],[-9.33,20.49109056239001,27.082],[-9.33,20.695477272147528,26.945],[-9.33,20.832044105482115,26.741],[-9.33,20.880000000000003,26.5],[-9.33,20.832044105482115,26.259],[-9.33,20.695477272147528,26.055],[-9.33,20.49109056239001,25.918],[-9.33,20.250000000000004,25.87]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'glass',
      color: '2a2a2c',
      faces: [
        [[-9.38,18.5,26.05],[-9.38,18.5,26.95],[-9.38,20.25,26.95],[-9.38,20.42220754456429,26.916],[-9.38,20.568198051533948,26.818],[-9.38,20.66574578963008,26.672],[-9.38,20.7,26.5],[-9.38,20.66574578963008,26.328],[-9.38,20.568198051533948,26.182],[-9.38,20.42220754456429,26.084],[-9.38,20.25,26.05]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'c0b294',
      faces: [
        [[-3.87,18.35,27.13],[-3.87,18.35,25.87],[-3.87,20.250000000000004,25.87],[-3.87,20.49109056239001,25.918],[-3.87,20.695477272147528,26.055],[-3.87,20.832044105482115,26.259],[-3.87,20.880000000000003,26.5],[-3.87,20.832044105482115,26.741],[-3.87,20.695477272147528,26.945],[-3.87,20.49109056239001,27.082],[-3.87,20.250000000000004,27.13]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'glass',
      color: '2a2a2c',
      faces: [
        [[-3.82,18.5,26.95],[-3.82,18.5,26.05],[-3.82,20.25,26.05],[-3.82,20.42220754456429,26.084],[-3.82,20.568198051533948,26.182],[-3.82,20.66574578963008,26.328],[-3.82,20.7,26.5],[-3.82,20.66574578963008,26.672],[-3.82,20.568198051533948,26.818],[-3.82,20.42220754456429,26.916],[-3.82,20.25,26.95]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'c0b294',
      faces: [
        [[5.97,18.35,29.23],[7.23,18.35,29.23],[7.23,20.250000000000004,29.23],[7.182,20.49109056239001,29.23],[7.045,20.695477272147528,29.23],[6.841,20.832044105482115,29.23],[6.6,20.880000000000003,29.23],[6.359,20.832044105482115,29.23],[6.155,20.695477272147528,29.23],[6.018,20.49109056239001,29.23],[5.97,20.250000000000004,29.23]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'glass',
      color: '2a2a2c',
      faces: [
        [[6.15,18.5,29.28],[7.05,18.5,29.28],[7.05,20.25,29.28],[7.016,20.42220754456429,29.28],[6.918,20.568198051533948,29.28],[6.772,20.66574578963008,29.28],[6.6,20.7,29.28],[6.428,20.66574578963008,29.28],[6.282,20.568198051533948,29.28],[6.184,20.42220754456429,29.28],[6.15,20.25,29.28]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'c0b294',
      faces: [
        [[3.87,18.35,25.87],[3.87,18.35,27.13],[3.87,20.250000000000004,27.13],[3.87,20.49109056239001,27.082],[3.87,20.695477272147528,26.945],[3.87,20.832044105482115,26.741],[3.87,20.880000000000003,26.5],[3.87,20.832044105482115,26.259],[3.87,20.695477272147528,26.055],[3.87,20.49109056239001,25.918],[3.87,20.250000000000004,25.87]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'glass',
      color: '2a2a2c',
      faces: [
        [[3.82,18.5,26.05],[3.82,18.5,26.95],[3.82,20.25,26.95],[3.82,20.42220754456429,26.916],[3.82,20.568198051533948,26.818],[3.82,20.66574578963008,26.672],[3.82,20.7,26.5],[3.82,20.66574578963008,26.328],[3.82,20.568198051533948,26.182],[3.82,20.42220754456429,26.084],[3.82,20.25,26.05]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'c0b294',
      faces: [
        [[9.33,18.35,27.13],[9.33,18.35,25.87],[9.33,20.250000000000004,25.87],[9.33,20.49109056239001,25.918],[9.33,20.695477272147528,26.055],[9.33,20.832044105482115,26.259],[9.33,20.880000000000003,26.5],[9.33,20.832044105482115,26.741],[9.33,20.695477272147528,26.945],[9.33,20.49109056239001,27.082],[9.33,20.250000000000004,27.13]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'glass',
      color: '2a2a2c',
      faces: [
        [[9.38,18.5,26.95],[9.38,18.5,26.05],[9.38,20.25,26.05],[9.38,20.42220754456429,26.084],[9.38,20.568198051533948,26.182],[9.38,20.66574578963008,26.328],[9.38,20.7,26.5],[9.38,20.66574578963008,26.672],[9.38,20.568198051533948,26.818],[9.38,20.42220754456429,26.916],[9.38,20.25,26.95]]
      ],
      near: 1
    },
    { t: 'turned', at: [0,-15], layers: [[17,1.5],[22,1.5]], color: '8cc4ac', n: 8 },
    { t: 'box', at: [1.062,22,-14.56], size: [0.28,5,0.28], color: '8cc4ac', deg: 0 },
    { t: 'box', at: [0.44,22,-13.938], size: [0.28,5,0.28], color: '8cc4ac', deg: 0 },
    { t: 'box', at: [-0.44,22,-13.938], size: [0.28,5,0.28], color: '8cc4ac', deg: 0 },
    { t: 'box', at: [-1.062,22,-14.56], size: [0.28,5,0.28], color: '8cc4ac', deg: 0 },
    { t: 'box', at: [-1.062,22,-15.44], size: [0.28,5,0.28], color: '8cc4ac', deg: 0 },
    { t: 'box', at: [-0.44,22,-16.062], size: [0.28,5,0.28], color: '8cc4ac', deg: 0 },
    { t: 'box', at: [0.44,22,-16.062], size: [0.28,5,0.28], color: '8cc4ac', deg: 0 },
    { t: 'box', at: [1.062,22,-15.44], size: [0.28,5,0.28], color: '8cc4ac', deg: 0 },
    { t: 'turned', at: [0,-15], layers: [[27,1.6],[27.6,1.45],[30,0.95],[39,0.06]], color: '8cc4ac', n: 8 },
    { t: 'box', at: [0,39,-15], size: [0.14,1.4,0.14], color: '5a5a52', deg: 0, near: 1 },
    { t: 'box', at: [0,39.868,-15], size: [0.77,0.14,0.14], color: '5a5a52', deg: 0, near: 1 },
    { t: 'box', at: [0,36.4,24], size: [0.14,1.6,0.14], color: '5a5a52', deg: 0, near: 1 },
    { t: 'box', at: [0,37.391999999999996,24], size: [0.8800000000000001,0.14,0.14], color: '5a5a52', deg: 0, near: 1 },
    { t: 'door', mass: 10, edge: 0, w: 3, h: 4.4, head: 'round' }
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
