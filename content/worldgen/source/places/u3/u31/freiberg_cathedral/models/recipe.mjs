// Freiberg Cathedral: Freiberg Cathedral: a white late-Gothic hall church under a very high steep slate roof with a tall gable and a green ridge turret over the east end, before it the many-sided burial chapel with tall windows, a curved green copper roof and lantern spire, two towers at the west and the carved Golden Portal on the south side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'freiberg_cathedral',
  title: 'Freiberg Cathedral',
  anchor: [13.3438178,50.9201251],
  heading: 83,
  description: 'Freiberg Cathedral: a white late-Gothic hall church under a very high steep slate roof with a tall gable and a green ridge turret over the east end, before it the many-sided burial chapel with tall windows, a curved green copper roof and lantern spire, two towers at the west and the carved Golden Portal on the south side.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -20.9,
    z: -40.9,
    step: 6,
    nx: 9,
    h: [-1.6,-1.5,-1.4,-1.3,-1.2,-1.1,-1,-0.9,-0.8,-1.3,-1.3,-1.2,-1.1,-1,-0.8,-0.7,-0.7,-0.6,-1.1,-1,-1,-0.9,-0.7,-0.6,-0.5,-0.4,-0.4,-0.9,-0.8,-0.7,-0.7,-0.6,-0.4,-0.3,-0.2,-0.1,-0.8,-0.7,-0.6,-0.5,-0.4,-0.3,-0.1,0,0.1,-0.8,-0.6,-0.5,-0.4,-0.2,-0.1,0,0.1,0.2,-0.6,-0.5,-0.3,-0.2,-0.1,0.1,0.2,0.2,0.3,-0.4,-0.3,-0.2,0,0.1,0.2,0.3,0.4,0.5,-0.3,-0.2,0,0.1,0.2,0.3,0.4,0.5,0.6,-0.2,-0.1,0.1,0.2,0.3,0.3,0.5,0.6,0.7,-0.2,0,0.1,0.3,0.3,0.4,0.6,0.7,0.8,-0.2,0,0.1,0.3,0.4,0.5,0.7,0.8,0.9,-0.2,0,0.1,0.3,0.4,0.6,0.8,0.9,1,-0.2,0,0.2,0.3,0.5,0.6,0.8,0.9,1,-0.2,0,0.1,0.3,0.5,0.6,0.8,0.9,1.1]
  }
};

const design = {
  front: 0,
  tone: { wall: 'd8d4c8', trim: 'a8a196', roof: '4a4d52', base: '8a857a', glass: '2e2826', door: '5a2a20', gold: 'c9a33c' },
  mat: { wall: 'plaster_lime', roof: 'slate', trim: 'stone_sandstone', base: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-3,12,24,52,0] },
      h: 17,
      floors: 1,
      face: { style: 'gothic', bay: 6.6, w: 2.3, h: 0.72, sillAt: 0.16, trim: 'a8a196' },
      faces: { "0": 'blank', "2": 'blank' },
      cornice: 'simple',
      roof: { type: 'gable', rise: 17, over: 0.35, verge: 'coped', dir: 90, gableColor: 'd8d4c8' }
    },
    {
      of: { rect: [-3,-20,22,12,0] },
      h: 10,
      floors: 1,
      face: { style: 'gothic', bay: 5, w: 1.6, h: 0.72, sillAt: 0.16, trim: 'a8a196' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 48, over: 0.3 }
    },
    {
      of: { ring: [[-9,-26],[-9,-32],[-5.6,-36],[-0.4,-36],[3,-32],[3,-26]] },
      h: 14,
      floors: 1,
      face: { style: 'gothic', bay: 3.6, w: 1.9, h: 0.68, sillAt: 0.18, trim: 'a8a196' },
      cornice: 'classical',
      roof: { type: 'bell', rise: 6.4, over: 0.4, color: '6f9c8a' }
    },
    {
      of: { rect: [12,32.5,10.6,11,0] },
      h: 25,
      floors: [9,8,8],
      face: { style: 'gothic', bay: 4, w: 1.4, h: 0.55, trim: 'a8a196' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 52, over: 0.3 }
    },
    {
      of: { rect: [-11.4,32.5,10,11,0] },
      h: 23,
      floors: [9,7,7],
      face: { style: 'gothic', bay: 4, w: 1.4, h: 0.55, trim: 'a8a196' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 52, over: 0.3 }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [-3,-30],
      layers: [[19.6,1.5],[22.8,1.5],[23,2],[23.6,1.5],[25,0.8],[30.5,0.05]],
      color: '4f6a60',
      n: 8
    },
    { t: 'box', at: [-9,0,-26], size: [0.9,14.6,0.9], color: 'd8d4c8', deg: 0 },
    { t: 'box', at: [-9,14.6,-26], size: [0.714,1.62,0.714], color: 'd8d4c8', deg: 0, near: 1 },
    {
      t: 'turned',
      at: [-9,-26],
      layers: [[16.22,0.525],[16.58,0.39899999999999997],[18.2,0.02]],
      color: '6a6c6a',
      n: 4,
      near: 1
    },
    { t: 'box', at: [-9,0,-32], size: [0.9,14.6,0.9], color: 'd8d4c8', deg: 0 },
    { t: 'box', at: [-9,14.6,-32], size: [0.714,1.62,0.714], color: 'd8d4c8', deg: 0, near: 1 },
    {
      t: 'turned',
      at: [-9,-32],
      layers: [[16.22,0.525],[16.58,0.39899999999999997],[18.2,0.02]],
      color: '6a6c6a',
      n: 4,
      near: 1
    },
    { t: 'box', at: [-5.6,0,-36], size: [0.9,14.6,0.9], color: 'd8d4c8', deg: 0 },
    { t: 'box', at: [-5.6,14.6,-36], size: [0.714,1.62,0.714], color: 'd8d4c8', deg: 0, near: 1 },
    {
      t: 'turned',
      at: [-5.6,-36],
      layers: [[16.22,0.525],[16.58,0.39899999999999997],[18.2,0.02]],
      color: '6a6c6a',
      n: 4,
      near: 1
    },
    { t: 'box', at: [-0.4,0,-36], size: [0.9,14.6,0.9], color: 'd8d4c8', deg: 0 },
    { t: 'box', at: [-0.4,14.6,-36], size: [0.714,1.62,0.714], color: 'd8d4c8', deg: 0, near: 1 },
    {
      t: 'turned',
      at: [-0.4,-36],
      layers: [[16.22,0.525],[16.58,0.39899999999999997],[18.2,0.02]],
      color: '6a6c6a',
      n: 4,
      near: 1
    },
    { t: 'box', at: [3,0,-32], size: [0.9,14.6,0.9], color: 'd8d4c8', deg: 0 },
    { t: 'box', at: [3,14.6,-32], size: [0.714,1.62,0.714], color: 'd8d4c8', deg: 0, near: 1 },
    {
      t: 'turned',
      at: [3,-32],
      layers: [[16.22,0.525],[16.58,0.39899999999999997],[18.2,0.02]],
      color: '6a6c6a',
      n: 4,
      near: 1
    },
    { t: 'box', at: [3,0,-26], size: [0.9,14.6,0.9], color: 'd8d4c8', deg: 0 },
    { t: 'box', at: [3,14.6,-26], size: [0.714,1.62,0.714], color: 'd8d4c8', deg: 0, near: 1 },
    {
      t: 'turned',
      at: [3,-26],
      layers: [[16.22,0.525],[16.58,0.39899999999999997],[18.2,0.02]],
      color: '6a6c6a',
      n: 4,
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'b4ad9e',
      faces: [
        [[5.05,18.4,-14.1],[3.75,18.4,-14.1],[3.75,20.912499999999998,-14.1],[3.848,21.159499999999998,-14.1],[4.107,21.315499999999997,-14.1],[4.4,21.432499999999997,-14.1],[4.693,21.315499999999997,-14.1],[4.953,21.159499999999998,-14.1],[5.05,20.912499999999998,-14.1]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'b4ad9e',
      faces: [
        [[2.55,18.4,-14.1],[1.25,18.4,-14.1],[1.25,23.312499999999996,-14.1],[1.348,23.559499999999996,-14.1],[1.607,23.715499999999995,-14.1],[1.9,23.832499999999996,-14.1],[2.193,23.715499999999995,-14.1],[2.453,23.559499999999996,-14.1],[2.55,23.312499999999996,-14.1]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'b4ad9e',
      faces: [
        [[0.05,18.4,-14.1],[-1.25,18.4,-14.1],[-1.25,25.5125,-14.1],[-1.153,25.7595,-14.1],[-0.893,25.915499999999998,-14.1],[-0.6,26.0325,-14.1],[-0.308,25.915499999999998,-14.1],[-0.048,25.7595,-14.1],[0.05,25.5125,-14.1]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'b4ad9e',
      faces: [
        [[-4.75,18.4,-14.1],[-6.05,18.4,-14.1],[-6.05,25.5125,-14.1],[-5.952,25.7595,-14.1],[-5.692,25.915499999999998,-14.1],[-5.4,26.0325,-14.1],[-5.107,25.915499999999998,-14.1],[-4.848,25.7595,-14.1],[-4.75,25.5125,-14.1]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'b4ad9e',
      faces: [
        [[-7.25,18.4,-14.1],[-8.55,18.4,-14.1],[-8.55,23.312499999999996,-14.1],[-8.453,23.559499999999996,-14.1],[-8.193,23.715499999999995,-14.1],[-7.9,23.832499999999996,-14.1],[-7.607,23.715499999999995,-14.1],[-7.348,23.559499999999996,-14.1],[-7.25,23.312499999999996,-14.1]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'b4ad9e',
      faces: [
        [[-9.75,18.4,-14.1],[-11.05,18.4,-14.1],[-11.05,20.912499999999998,-14.1],[-10.953,21.159499999999998,-14.1],[-10.693,21.315499999999997,-14.1],[-10.4,21.432499999999997,-14.1],[-10.107,21.315499999999997,-14.1],[-9.848,21.159499999999998,-14.1],[-9.75,20.912499999999998,-14.1]]
      ],
      near: 1
    },
    { t: 'clock', at: [-3,-14.16], y: 27.4, r: 1.3, deg: 180 },
    {
      t: 'turned',
      at: [-3,-12.6],
      layers: [[32,1.3],[36.4,1.3],[36.6,1.7],[38.4,1.2],[39.2,0.7],[41,0.8],[46,0.05]],
      color: '6f9c8a',
      n: 8
    },
    { t: 'box', at: [9.25,0,17], size: [9,9.6,0.5], color: 'c5ab7a', deg: -90 },
    {
      t: 'sheet',
      slot: 'trim',
      color: '8f7a52',
      faces: [
        [[9.53,0,20.4],[9.53,0,13.6],[9.53,3.4,13.6],[9.53,4.701123670041305,13.859],[9.53,5.804163056034261,14.596],[9.53,6.541190410538375,15.699],[9.53,6.8,17],[9.53,6.541190410538375,18.301],[9.53,5.804163056034262,19.404],[9.53,4.701123670041305,20.141],[9.53,3.4000000000000004,20.4]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'd8c08c',
      faces: [
        [[9.58,0,19.8],[9.58,0,14.2],[9.58,3.3999999999999995,14.2],[9.58,4.471513610622251,14.413],[9.58,5.379898987322332,15.02],[9.58,5.986862691031602,15.928],[9.58,6.199999999999999,17],[9.58,5.986862691031602,18.072],[9.58,5.379898987322333,18.98],[9.58,4.471513610622251,19.587],[9.58,3.4,19.8]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'a48c5c',
      faces: [
        [[9.63,0,19.2],[9.63,0,14.8],[9.63,3.3999999999999995,14.8],[9.63,4.2419035512031975,14.967],[9.63,4.955634918610404,15.444],[9.63,5.432534971524831,16.158],[9.63,5.6,17],[9.63,5.432534971524831,17.842],[9.63,4.9556349186104045,18.556],[9.63,4.2419035512031975,19.033],[9.63,3.4,19.2]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'e0cc9c',
      faces: [
        [[9.68,0,18.6],[9.68,0,15.4],[9.68,3.4,15.4],[9.68,4.012293491784144,15.522],[9.68,4.531370849898476,15.869],[9.68,4.878207252018059,16.388],[9.68,5,17],[9.68,4.878207252018059,17.612],[9.68,4.531370849898476,18.131],[9.68,4.012293491784144,18.478],[9.68,3.4,18.6]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '2c2a28',
      faces: [
        [[9.74,0,18.1],[9.74,0,15.9],[9.74,3.1,15.9],[9.74,3.520951775601599,15.984],[9.74,3.877817459305202,16.222],[9.74,4.116267485762416,16.579],[9.74,4.2,17],[9.74,4.116267485762416,17.421],[9.74,3.8778174593052026,17.778],[9.74,3.520951775601599,18.016],[9.74,3.1,18.1]]
      ],
      near: 1
    },
    { t: 'box', at: [9.3,9.6,17], size: [9.4,0.4,0.7], color: '8a857a', deg: -90 },
    { t: 'buttresses', mass: 0, edges: [1,3], bay: 6.6, w: 0.9, d: 1.2, h: 14 },
    { t: 'box', at: [-3,34,38], size: [0.14,1.4,0.14], color: '6a655a', deg: 0, near: 1 },
    { t: 'box', at: [-3,34.868,38], size: [0.77,0.14,0.14], color: '6a655a', deg: 0, near: 1 }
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
