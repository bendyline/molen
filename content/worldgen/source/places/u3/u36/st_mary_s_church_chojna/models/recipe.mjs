// St. Mary's Church, Chojna: St. Mary's Church in Chojna: a very large brick Gothic hall church under one huge steep red roof dotted with small dormers, with a tall brick west tower ending in pinnacles and a dark needle spire about 100 m high.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_mary_s_church_chojna',
  title: 'St. Mary\'s Church, Chojna',
  anchor: [14.42988605,52.96261678],
  heading: 90,
  description: 'St. Mary\'s Church in Chojna: a very large brick Gothic hall church under one huge steep red roof dotted with small dormers, with a tall brick west tower ending in pinnacles and a dark needle spire about 100 m high.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -21.8,
    z: -40,
    step: 6,
    nx: 9,
    h: [-0.5,-0.3,-0.2,-0.1,0,0,-0.1,-0.1,-0.2,-0.2,-0.1,0,0,0.1,0.1,0.1,0.1,0.1,-0.2,-0.1,0.1,0.1,0.2,0.2,0.2,0.2,0.2,-0.2,0,0.1,0.1,0.2,0.2,0.3,0.3,0.3,-0.2,0,0.1,0.1,0.2,0.2,0.3,0.3,0.3,-0.2,-0.1,0,0.1,0.2,0.2,0.3,0.3,0.3,-0.3,-0.2,-0.1,0,0.1,0.2,0.2,0.2,0.2,-0.5,-0.3,-0.2,-0.1,0,0.1,0.2,0.2,0.2,-0.6,-0.4,-0.3,-0.2,-0.2,-0.1,0,0,0.1,-0.6,-0.6,-0.5,-0.4,-0.3,-0.2,-0.2,-0.1,0,-0.8,-0.7,-0.6,-0.6,-0.5,-0.4,-0.3,-0.3,-0.3,-1,-0.9,-0.8,-0.7,-0.6,-0.6,-0.5,-0.5,-0.5,-1.1,-1,-1,-0.9,-0.8,-0.8,-0.7,-0.7,-0.7,-1.2,-1.2,-1.1,-1,-1,-1,-1,-1,-1]
  }
};

const design = {
  front: 0,
  tone: { wall: '96604a', trim: 'b9836a', roof: '8c3c2e', base: '6e4a3c', glass: '2c3036', door: '46342a' },
  mat: { wall: 'brick', roof: 'tile_ceramic', trim: 'brick' },
  masses: [
    {
      of: { ring: [[-16.3,18.5],[13.5,18.5],[15,10],[15.6,-19],[9,-31],[1,-34.5],[-6,-34.5],[-13,-29],[-16.3,-19]] },
      h: 19,
      floors: 1,
      face: { style: 'gothic', bay: 7, w: 3, h: 0.78, sillAt: 0.12, lights: [3,5] },
      faces: { "0": 'blank' },
      base: { h: 1.6, out: 0.3 },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 56, over: 0.4 }
    },
    {
      of: { rect: [-0.6,24,12.4,12.4,0] },
      y: 0,
      h: 60,
      floors: [17,17,13,13],
      face: 'blank',
      faces: {
        "0": {
          style: 'gothic',
          bay: 3.6,
          w: 1.6,
          h: 0.72,
          n: 2,
          sillAt: 0.14,
          lights: [2,4],
          rows: { "0": { n: 1, w: 3, h: 0.5 }, "1": { n: 1, w: 3.4 } }
        },
        "1": {
          style: 'gothic',
          bay: 3.6,
          w: 1.6,
          h: 0.72,
          n: 2,
          sillAt: 0.14,
          lights: [2,4],
          rows: { "0": 'blank', "1": { n: 1, w: 2.4 } }
        },
        "2": {
          style: 'gothic',
          bay: 3.6,
          w: 1.6,
          h: 0.72,
          n: 2,
          sillAt: 0.14,
          lights: [2,4],
          rows: { "0": 'blank', "1": 'blank', "2": 'blank' }
        },
        "3": {
          style: 'gothic',
          bay: 3.6,
          w: 1.6,
          h: 0.72,
          n: 2,
          sillAt: 0.14,
          lights: [2,4],
          rows: { "0": 'blank', "1": { n: 1, w: 2.4 } }
        }
      },
      courses: [1,2,3],
      base: { h: 1.6, out: 0.3 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1, coping: 'b9836a' }
    },
    {
      of: { rect: [-9.6,21.6,6,7,0] },
      h: 13,
      floors: 1,
      face: { style: 'gothic', bay: 4, w: 1.6, h: 0.78, sillAt: 0.12, lights: [3,5] },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 50 }
    },
    {
      of: { rect: [8.4,21.6,6,7,0] },
      h: 13,
      floors: 1,
      face: { style: 'gothic', bay: 4, w: 1.6, h: 0.78, sillAt: 0.12, lights: [3,5] },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 50 }
    }
  ],
  parts: [
    { t: 'buttresses', mass: 0, edges: [1,2,3,4,5,6,7,8], n: 3, w: 1.3, d: 1.5, h: 17, pinnacle: 1.4 },
    { t: 'buttresses', mass: 1, edges: [0,1,2,3], n: 2, w: 1.6, d: 1.3, h: 52, pinnacle: 4 },
    { t: 'door', mass: 1, edge: 0, w: 3.6, h: 6, head: 'pointed', hood: 'pediment' },
    { t: 'box', at: [-14.239220191051508,22.5,-16], size: [0.7,0.8,0.9], color: '5c3228', deg: 0, near: 1 },
    { t: 'box', at: [-14.239220191051508,22.5,-10], size: [0.7,0.8,0.9], color: '5c3228', deg: 0, near: 1 },
    { t: 'box', at: [-14.239220191051508,22.5,-4], size: [0.7,0.8,0.9], color: '5c3228', deg: 0, near: 1 },
    { t: 'box', at: [-14.239220191051508,22.5,2], size: [0.7,0.8,0.9], color: '5c3228', deg: 0, near: 1 },
    { t: 'box', at: [-14.239220191051508,22.5,8], size: [0.7,0.8,0.9], color: '5c3228', deg: 0, near: 1 },
    { t: 'box', at: [-14.239220191051508,22.5,14], size: [0.7,0.8,0.9], color: '5c3228', deg: 0, near: 1 },
    { t: 'box', at: [-11.20393186526059,27,-16], size: [0.7,0.8,0.9], color: '5c3228', deg: 0, near: 1 },
    { t: 'box', at: [-11.20393186526059,27,-8.5], size: [0.7,0.8,0.9], color: '5c3228', deg: 0, near: 1 },
    { t: 'box', at: [-11.20393186526059,27,-1], size: [0.7,0.8,0.9], color: '5c3228', deg: 0, near: 1 },
    { t: 'box', at: [-11.20393186526059,27,6.5], size: [0.7,0.8,0.9], color: '5c3228', deg: 0, near: 1 },
    { t: 'box', at: [-11.20393186526059,27,14], size: [0.7,0.8,0.9], color: '5c3228', deg: 0, near: 1 },
    { t: 'box', at: [12.739220191051507,22.5,-16], size: [0.7,0.8,0.9], color: '5c3228', deg: 0, near: 1 },
    { t: 'box', at: [12.739220191051507,22.5,-10], size: [0.7,0.8,0.9], color: '5c3228', deg: 0, near: 1 },
    { t: 'box', at: [12.739220191051507,22.5,-4], size: [0.7,0.8,0.9], color: '5c3228', deg: 0, near: 1 },
    { t: 'box', at: [12.739220191051507,22.5,2], size: [0.7,0.8,0.9], color: '5c3228', deg: 0, near: 1 },
    { t: 'box', at: [12.739220191051507,22.5,8], size: [0.7,0.8,0.9], color: '5c3228', deg: 0, near: 1 },
    { t: 'box', at: [12.739220191051507,22.5,14], size: [0.7,0.8,0.9], color: '5c3228', deg: 0, near: 1 },
    { t: 'box', at: [9.703931865260586,27,-16], size: [0.7,0.8,0.9], color: '5c3228', deg: 0, near: 1 },
    { t: 'box', at: [9.703931865260586,27,-8.5], size: [0.7,0.8,0.9], color: '5c3228', deg: 0, near: 1 },
    { t: 'box', at: [9.703931865260586,27,-1], size: [0.7,0.8,0.9], color: '5c3228', deg: 0, near: 1 },
    { t: 'box', at: [9.703931865260586,27,6.5], size: [0.7,0.8,0.9], color: '5c3228', deg: 0, near: 1 },
    { t: 'box', at: [9.703931865260586,27,14], size: [0.7,0.8,0.9], color: '5c3228', deg: 0, near: 1 },
    {
      t: 'sheet',
      color: '7e503e',
      faces: [[[-4.6,60,30.25],[3.4,60,30.25],[-0.6,69,30.25]],[[3.4,60,30.25],[-4.6,60,30.25],[-0.6,69,30.25]]]
    },
    {
      t: 'sheet',
      color: '7e503e',
      faces: [[[5.65,60,28],[5.65,60,20],[5.65,69,24]],[[5.65,60,20],[5.65,60,28],[5.65,69,24]]]
    },
    {
      t: 'sheet',
      color: '7e503e',
      faces: [[[3.4,60,17.75],[-4.6,60,17.75],[-0.6,69,17.75]],[[-4.6,60,17.75],[3.4,60,17.75],[-0.6,69,17.75]]]
    },
    {
      t: 'sheet',
      color: '7e503e',
      faces: [[[-6.85,60,20],[-6.85,60,28],[-6.85,69,24]],[[-6.85,60,28],[-6.85,60,20],[-6.85,69,24]]]
    },
    { t: 'turned', at: [-5.8999999999999995,18.7], layers: [[60,1.25],[67,1.1],[67.2,1.4]], n: 8, color: '96604a' },
    { t: 'turned', at: [-5.8999999999999995,18.7], layers: [[67.2,1.15],[74.5,0.06]], n: 8, color: '45474a' },
    { t: 'turned', at: [4.7,18.7], layers: [[60,1.25],[67,1.1],[67.2,1.4]], n: 8, color: '96604a' },
    { t: 'turned', at: [4.7,18.7], layers: [[67.2,1.15],[74.5,0.06]], n: 8, color: '45474a' },
    { t: 'turned', at: [4.7,29.3], layers: [[60,1.25],[67,1.1],[67.2,1.4]], n: 8, color: '96604a' },
    { t: 'turned', at: [4.7,29.3], layers: [[67.2,1.15],[74.5,0.06]], n: 8, color: '45474a' },
    { t: 'turned', at: [-5.8999999999999995,29.3], layers: [[60,1.25],[67,1.1],[67.2,1.4]], n: 8, color: '96604a' },
    { t: 'turned', at: [-5.8999999999999995,29.3], layers: [[67.2,1.15],[74.5,0.06]], n: 8, color: '45474a' },
    { t: 'turned', at: [-0.6,24], layers: [[60,4.8],[72,4.6],[72.4,5]], n: 8, deg: 22.5, color: '96604a' },
    { t: 'turned', at: [-0.6,24], layers: [[64,4.85],[70,4.75]], n: 4, color: '2c3036' },
    { t: 'turned', at: [-0.6,24], layers: [[72.4,4.7],[99,0.2]], n: 8, deg: 22.5, color: '45474a' },
    { t: 'finial', at: [-0.6,24], y: 98.6, h: 3.4, kind: 'cross' }
  ],
  bury: 1.1
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
