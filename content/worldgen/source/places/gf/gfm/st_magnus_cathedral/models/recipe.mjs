// St Magnus Cathedral: St Magnus Cathedral in Kirkwall: red sandstone with yellow courses, a gabled west front with three pointed doorways and slim turrets, a long nave with aisles, transepts with round windows and a central tower with a tall spire.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_magnus_cathedral',
  title: 'St Magnus Cathedral',
  anchor: [-2.9596037,58.9814359],
  heading: 93,
  description: 'St Magnus Cathedral in Kirkwall: red sandstone with yellow courses, a gabled west front with three pointed doorways and slim turrets, a long nave with aisles, transepts with round windows and a central tower with a tall spire.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -20.5,
    z: -39.4,
    step: 6,
    nx: 8,
    h: [0.5,0.6,0.7,0.9,1.1,1.3,1.4,1.6,0.3,0.5,0.6,0.8,1,1.2,1.3,1.4,0.1,0.3,0.5,0.7,0.8,1,1.1,1.3,0,0.2,0.4,0.5,0.6,0.8,1,1.1,-0.1,0.1,0.2,0.4,0.5,0.6,0.8,1,-0.3,-0.1,0.1,0.2,0.4,0.4,0.6,0.8,-0.4,-0.3,-0.1,0,0.2,0.3,0.4,0.6,-0.5,-0.4,-0.3,-0.2,0,0.1,0.2,0.4,-0.7,-0.6,-0.5,-0.4,-0.2,-0.1,0,0.2,-1,-0.8,-0.7,-0.5,-0.4,-0.3,-0.2,-0.1,-1.3,-1.1,-0.9,-0.7,-0.6,-0.5,-0.4,-0.3,-1.5,-1.3,-1.2,-1,-0.9,-0.8,-0.7,-0.5,-1.7,-1.5,-1.5,-1.3,-1.2,-1.1,-1,-0.8,-2,-1.8,-1.8,-1.6,-1.4,-1.4,-1.3,-1.2,-2.3,-2.2,-2.1,-1.9,-1.8,-1.7,-1.6,-1.5]
  }
};

const design = {
  front: 6,
  tone: { wall: '9b5a48', trim: 'c49a70', roof: '6f645a', base: '7c493c', glass: '353c48', door: '4a3226', roof2: '50565c' },
  mat: { wall: 'stone_sandstone', roof: 'slate', roof2: 'slate' },
  masses: [
    {
      of: { rect: [-0.3,0,9,69,0] },
      h: 14.5,
      floors: [8,6.5],
      face: { style: 'romanesque', bay: 4.3, w: 1.2, h: 0.55, rows: { "0": 'blank' } },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 46, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [-6.7,0,3.9,69.2,0] },
      h: 7.2,
      floors: 1,
      face: { style: 'romanesque', bay: 4.3, w: 1.3, h: 0.55 },
      base: { h: 1.1, out: 0.18 },
      courses: false,
      cornice: 'corbel',
      roof: { type: 'shed', down: 180, pitch: 28 }
    },
    {
      of: { rect: [6,0,3.9,69.2,0] },
      h: 7.2,
      floors: 1,
      face: { style: 'romanesque', bay: 4.3, w: 1.3, h: 0.55 },
      base: { h: 1.1, out: 0.18 },
      courses: false,
      cornice: 'corbel',
      roof: { type: 'shed', down: 0, pitch: 28 }
    },
    {
      of: { rect: [-0.3,-3,32,9,0] },
      h: 14.4,
      floors: [7.6,6.8],
      face: { style: 'romanesque', bay: 4.2, w: 1.4, h: 0.56 },
      base: { h: 1.1, out: 0.18 },
      roof: { type: 'gable', pitch: 46, dir: 0, verge: 'coped' },
      y: 0.02
    },
    {
      of: { rect: [-11.6,-10,5.4,4.4,0] },
      h: 7,
      floors: 1,
      face: { style: 'romanesque', bay: 2.6, w: 1, h: 0.5 },
      roof: { type: 'hip', pitch: 35 }
    },
    {
      of: { rect: [11.2,-10,5.4,4.4,0] },
      h: 7,
      floors: 1,
      face: { style: 'romanesque', bay: 2.6, w: 1, h: 0.5 },
      roof: { type: 'hip', pitch: 35 }
    },
    {
      of: { rect: [-0.6,34.6,17.6,1.9,0] },
      h: 12,
      floors: 1,
      face: 'blank',
      base: { h: 0.9, out: 0.2 },
      roof: { type: 'flat' },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 6,
      edge: 0,
      shape: [[0,1],[0.5,0.55],[0.52,0.4],[0.98,0.08],[1,0.08]],
      h: 12,
      thick: 1,
      out: 0.06,
      finial: 'cross'
    },
    { t: 'bands', mass: 6, ys: [3.1,8.3,9.1,14.4], h: 0.4, d: 0.1, edges: [0], color: 'c79f68' },
    { t: 'bands', mass: 1, ys: [2.6,5.6], h: 0.35, d: 0.08, color: 'c08f62' },
    { t: 'bands', mass: 2, ys: [2.6,5.6], h: 0.35, d: 0.08, color: 'c08f62' },
    { t: 'door', mass: 6, edge: 0, w: 3.5, h: 7, head: 'pointed', surround: 'arch', color: '4a3226' },
    {
      t: 'door',
      mass: 6,
      edge: 0,
      x: 3.200000000000001,
      w: 2.1,
      h: 5,
      head: 'pointed',
      surround: 'arch',
      color: '4a3226'
    },
    { t: 'door', mass: 6, edge: 0, x: 14.4, w: 2.1, h: 5, head: 'pointed', surround: 'arch', color: '4a3226' },
    { t: 'window', at: [-0.6,35.6], deg: 0, y: 11, w: 3.9, h: 6.6, head: 'pointed', lights: [4,4], surround: 'arch' },
    { t: 'window', at: [-0.6,35.6], deg: 0, y: 19, w: 1, h: 1.9, head: 'pointed' },
    {
      t: 'tower',
      at: [-9.2,35.5],
      w: 1.5,
      n: 8,
      h: 19,
      stages: [1.4,1,1],
      belfry: false,
      top: 'spire',
      topH: 3,
      topColor: 'b08060',
      deg: 0
    },
    {
      t: 'tower',
      at: [-5,35.5],
      w: 1.5,
      n: 8,
      h: 23,
      stages: [1.4,1,1],
      belfry: false,
      top: 'spire',
      topH: 3,
      topColor: 'b08060',
      deg: 0
    },
    {
      t: 'tower',
      at: [3.8,35.5],
      w: 1.5,
      n: 8,
      h: 23,
      stages: [1.4,1,1],
      belfry: false,
      top: 'spire',
      topH: 3,
      topColor: 'b08060',
      deg: 0
    },
    {
      t: 'tower',
      at: [8,35.5],
      w: 1.5,
      n: 8,
      h: 19,
      stages: [1.4,1,1],
      belfry: false,
      top: 'spire',
      topH: 3,
      topColor: 'b08060',
      deg: 0
    },
    {
      t: 'tower',
      at: [-0.3,-3],
      w: 8.6,
      h: 33,
      stages: [2.4,0.8,1],
      belfry: { n: 2, w: 1.4, h: 0.66, head: 'pointed' },
      clock: { r: 1.1 },
      pinnacles: 2,
      top: 'spire',
      topH: 17,
      topColor: '50565c',
      buttress: 0.6,
      deg: 0,
      y: 0.02
    },
    { t: 'rose', at: [15.75,-3], deg: -90, y: 12.4, r: 2.1, petals: 12 },
    { t: 'rose', at: [-16.35,-3], deg: 90, y: 12.4, r: 2.1, petals: 12 },
    { t: 'window', at: [15.75,-4.8], deg: -90, y: 3, w: 1.3, h: 4.6, head: 'round' },
    { t: 'window', at: [15.75,-1.2], deg: -90, y: 3, w: 1.3, h: 4.6, head: 'round' },
    { t: 'window', at: [-16.35,-4.8], deg: 90, y: 3, w: 1.3, h: 4.6, head: 'round' },
    { t: 'window', at: [-16.35,-1.2], deg: 90, y: 3, w: 1.3, h: 4.6, head: 'round' },
    { t: 'window', at: [-0.3,-34.55], deg: 180, y: 5, w: 5.4, h: 9.5, head: 'pointed', lights: [4,4], surround: 'arch' },
    { t: 'rose', at: [-0.3,-34.55], deg: 180, y: 15, r: 1.6, petals: 10 },
    { t: 'buttresses', mass: 1, edges: 'all', bay: 8.6, w: 0.9, d: 0.7, h: 6.4 },
    { t: 'buttresses', mass: 2, edges: 'all', bay: 8.6, w: 0.9, d: 0.7, h: 6.4 }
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
