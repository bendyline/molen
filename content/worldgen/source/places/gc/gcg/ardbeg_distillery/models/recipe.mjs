// Ardbeg distillery: Ardbeg Distillery on Islay: whitewashed ranges with black windows and slate roofs, and the old kiln with its two tall pyramid roofs side by side, each topped by a black pagoda vent.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ardbeg_distillery',
  title: 'Ardbeg distillery',
  anchor: [-6.1082902,55.6406258],
  heading: 63.435,
  description: 'Ardbeg Distillery on Islay: whitewashed ranges with black windows and slate roofs, and the old kiln with its two tall pyramid roofs side by side, each topped by a black pagoda vent.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[16.31,6.52],[16.3,-6.66],[-16.25,-6.74],[-16.25,6.45]] },
    { ring: [[16.3,-6.66],[16.31,-20.23],[-16.26,-20.3],[-16.25,-6.74]] }
  ],
  parts: []
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'dcdbd5', trim: '202224', roof: '474b50', base: '3a3c3e', glass: '222a32', door: '1e2a24' },
  mat: { wall: 'plaster_lime', roof: 'slate', trim: 'wood_painted_lap' },
  masses: [
    {
      of: 'plan',
      h: 6.4,
      floors: 2,
      face: { style: 'cottage', bay: 3.8, w: 0.95, h: 0.4, sillAt: 0.34, frame: '202224' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 34, dir: 0, over: 0.2, verge: 'board', color: '474b50' }
    },
    {
      of: 'plan:1',
      h: 6.8,
      floors: 2,
      y: 0.02,
      face: { style: 'cottage', bay: 3.8, w: 0.95, h: 0.4, sillAt: 0.34, frame: '202224' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 34, dir: 0, over: 0.2, verge: 'board', color: '474b50' }
    },
    {
      of: { rect: [-23.5,20.299999999999997,17,12.2,0] },
      h: 6,
      floors: 2,
      y: 0.04,
      face: { style: 'cottage', bay: 3.8, w: 0.95, h: 0.4, sillAt: 0.34, frame: '202224' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 34, dir: 0, over: 0.2, verge: 'board', color: '474b50' }
    },
    {
      of: { rect: [-2.8,21,24.4,12,0] },
      h: 7.6,
      floors: 2,
      y: 0.06,
      face: { style: 'cottage', bay: 3.8, w: 0.95, h: 0.4, sillAt: 0.34, frame: '202224' },
      faces: { "0": { style: 'cottage', bay: 4.4, w: 0.95, h: 0.4, sillAt: 0.34, frame: '202224', rows: { "0": 'blank' } } },
      cornice: 'eaves',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [14.1,24.4,9.8,17.2,0] },
      h: 5.4,
      floors: 2,
      y: 0.08,
      face: { style: 'cottage', bay: 3.8, w: 0.95, h: 0.4, sillAt: 0.34, frame: '202224' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 34, dir: 90, over: 0.2, verge: 'board', color: '474b50' }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [-8.9,21],
      layers: [[7.6,8.555992052357226],[10.93,5.17538524218246],[15,1.9091883092036785]],
      color: '474b50',
      slot: 'roof',
      n: 4,
      deg: 45
    },
    {
      t: 'turned',
      at: [-8.9,21],
      layers: [[15,1.7564532444673844],[16.95,1.7564532444673844]],
      color: '1c1d1f',
      slot: 'trim',
      n: 4,
      deg: 45
    },
    {
      t: 'rods',
      color: '6a6c6c',
      lines: [
        [[-10.182500000000001,15.455,19.7175],[-7.617500000000001,15.455,19.7175],0.05],
        [[-7.617500000000001,15.455,19.7175],[-7.617500000000001,15.455,22.2825],0.05],
        [[-7.617500000000001,15.455,22.2825],[-10.182500000000001,15.455,22.2825],0.05],
        [[-10.182500000000001,15.455,22.2825],[-10.182500000000001,15.455,19.7175],0.05],
        [[-10.182500000000001,15.975,19.7175],[-7.617500000000001,15.975,19.7175],0.05],
        [[-7.617500000000001,15.975,19.7175],[-7.617500000000001,15.975,22.2825],0.05],
        [[-7.617500000000001,15.975,22.2825],[-10.182500000000001,15.975,22.2825],0.05],
        [[-10.182500000000001,15.975,22.2825],[-10.182500000000001,15.975,19.7175],0.05],
        [[-10.182500000000001,16.495,19.7175],[-7.617500000000001,16.495,19.7175],0.05],
        [[-7.617500000000001,16.495,19.7175],[-7.617500000000001,16.495,22.2825],0.05],
        [[-7.617500000000001,16.495,22.2825],[-10.182500000000001,16.495,22.2825],0.05],
        [[-10.182500000000001,16.495,22.2825],[-10.182500000000001,16.495,19.7175],0.05]
      ],
      near: 2
    },
    {
      t: 'turned',
      at: [-8.9,21],
      layers: [[17.21,2.959241879265702],[17.795,1.5273506473629428],[18.64,0.53457272657703],[18.9,0.1]],
      color: '1c1d1f',
      slot: 'trim',
      n: 4,
      deg: 45
    },
    { t: 'rods', color: '1c1d1f', lines: [[[-8.9,18.77,21],[-8.9,20.33,21],0.07]] },
    {
      t: 'turned',
      at: [-8.9,21],
      layers: [[19.42,0.06],[19.68,0.2],[19.939999999999998,0.06]],
      color: '1c1d1f',
      slot: 'trim',
      n: 6,
      near: 1
    },
    {
      t: 'turned',
      at: [3.3,21],
      layers: [[7.6,8.555992052357226],[10.93,5.17538524218246],[15,1.9091883092036785]],
      color: '474b50',
      slot: 'roof',
      n: 4,
      deg: 45
    },
    {
      t: 'turned',
      at: [3.3,21],
      layers: [[15,1.7564532444673844],[16.95,1.7564532444673844]],
      color: '1c1d1f',
      slot: 'trim',
      n: 4,
      deg: 45
    },
    {
      t: 'rods',
      color: '6a6c6c',
      lines: [
        [[2.0175,15.455,19.7175],[4.5825,15.455,19.7175],0.05],
        [[4.5825,15.455,19.7175],[4.5825,15.455,22.2825],0.05],
        [[4.5825,15.455,22.2825],[2.0175,15.455,22.2825],0.05],
        [[2.0175,15.455,22.2825],[2.0175,15.455,19.7175],0.05],
        [[2.0175,15.975,19.7175],[4.5825,15.975,19.7175],0.05],
        [[4.5825,15.975,19.7175],[4.5825,15.975,22.2825],0.05],
        [[4.5825,15.975,22.2825],[2.0175,15.975,22.2825],0.05],
        [[2.0175,15.975,22.2825],[2.0175,15.975,19.7175],0.05],
        [[2.0175,16.495,19.7175],[4.5825,16.495,19.7175],0.05],
        [[4.5825,16.495,19.7175],[4.5825,16.495,22.2825],0.05],
        [[4.5825,16.495,22.2825],[2.0175,16.495,22.2825],0.05],
        [[2.0175,16.495,22.2825],[2.0175,16.495,19.7175],0.05]
      ],
      near: 2
    },
    {
      t: 'turned',
      at: [3.3,21],
      layers: [[17.21,2.959241879265702],[17.795,1.5273506473629428],[18.64,0.53457272657703],[18.9,0.1]],
      color: '1c1d1f',
      slot: 'trim',
      n: 4,
      deg: 45
    },
    { t: 'rods', color: '1c1d1f', lines: [[[3.3,18.77,21],[3.3,20.33,21],0.07]] },
    {
      t: 'turned',
      at: [3.3,21],
      layers: [[19.42,0.06],[19.68,0.2],[19.939999999999998,0.06]],
      color: '1c1d1f',
      slot: 'trim',
      n: 6,
      near: 1
    },
    { t: 'sign', mass: 3, edge: 0, text: 'ARDBEG', h: 1.1, y: 2.3, color: 'e8e4d0', board: '17221c' },
    { t: 'turned', at: [-8,27.9], layers: [[0,0.46],[0.5,0.56],[1.05,0.46]], color: '26221e', slot: 'trim', n: 8 },
    { t: 'turned', at: [-6.5,27.9], layers: [[0,0.46],[0.5,0.56],[1.05,0.46]], color: '26221e', slot: 'trim', n: 8 },
    { t: 'turned', at: [-5,27.9], layers: [[0,0.46],[0.5,0.56],[1.05,0.46]], color: '26221e', slot: 'trim', n: 8 },
    { t: 'turned', at: [-3.5,27.9], layers: [[0,0.46],[0.5,0.56],[1.05,0.46]], color: '26221e', slot: 'trim', n: 8 },
    { t: 'turned', at: [-2,27.9], layers: [[0,0.46],[0.5,0.56],[1.05,0.46]], color: '26221e', slot: 'trim', n: 8 },
    { t: 'turned', at: [-0.5,27.9], layers: [[0,0.46],[0.5,0.56],[1.05,0.46]], color: '26221e', slot: 'trim', n: 8 },
    { t: 'door', mass: 4, edge: 0, w: 1.4, h: 2.4 }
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
