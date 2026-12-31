// San José Charterhouse: San José Charterhouse, the Carthusian monastery near Deán Funes: low cream ranges with red tile roofs round their courts, the church of red brick with a bell gable on its end, and a slim square brick tower with arched openings.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'san_jose_charterhouse',
  title: 'San José Charterhouse',
  anchor: [-64.28783,-30.4535462],
  heading: 81,
  description: 'San José Charterhouse, the Carthusian monastery near Deán Funes: low cream ranges with red tile roofs round their courts, the church of red brick with a bell gable on its end, and a slim square brick tower with arched openings.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[0.29,-18.78],[0.79,-46.58],[-8.86,-46.55],[-9.57,-19.03]] },
    { ring: [[33.6,7.87],[33.87,-0.43],[21.42,-0.84],[21.19,7.2]] },
    { ring: [[32.37,-9.01],[33.03,-21.41],[26.04,-21.73],[25.38,-9.32]] }
  ],
  parts: [],
  ground: {
    x: -50,
    z: -51.1,
    step: 6,
    nx: 17,
    h: [4.7,4.1,3.7,3.4,3.1,2.8,2.5,2.2,2.1,2,2,2.1,2.3,2.4,2.6,2.8,2.8,3.9,3.3,2.9,2.6,2.3,2.2,2,1.8,1.9,1.9,2,2.3,2.6,2.7,2.7,2.8,2.7,3.1,2.5,2.1,1.8,1.6,1.5,1.5,1.4,1.5,1.5,1.8,2.2,2.6,2.7,2.8,2.8,2.6,2.4,1.8,1.4,1.1,0.9,0.9,1,1,1.1,1.2,1.4,1.9,2.3,2.4,2.4,2.5,2.2,1.8,1.3,1,0.7,0.5,0.5,0.6,0.7,0.8,0.9,1.2,1.6,2,2.1,2.1,2.1,1.8,1.2,0.9,0.6,0.2,0.1,0.1,0.2,0.4,0.7,0.9,1.1,1.4,1.7,1.8,1.9,1.8,1.4,0.8,0.4,0.1,-0.2,-0.3,-0.2,-0.2,0.2,0.6,0.9,1,1.1,1.3,1.6,1.8,1.8,1.4,0.3,0,-0.3,-0.6,-0.6,-0.6,-0.5,-0.1,0.3,0.7,0.8,0.9,1,1.5,1.8,1.7,1.3,-0.1,-0.4,-0.7,-1,-0.9,-0.9,-0.8,-0.4,0,0.4,0.6,0.8,1,1.3,1.6,1.5,1.2,-0.5,-0.7,-0.9,-1.1,-1.1,-1.1,-1,-0.7,-0.3,0.1,0.5,0.8,1,1.1,1.3,1.2,1,-0.9,-0.9,-1,-1.1,-1.1,-1.1,-1,-0.6,-0.3,0,0.3,0.7,0.8,0.9,0.9,0.9,0.9,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-0.9,-0.6,-0.2,-0.1,0.1,0.3,0.4,0.5,0.5,0.6,0.6,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-0.8,-0.5,-0.2,-0.2,-0.1,0,0,0.1,0.1,0.2,0.3,-1.1,-1.1,-1.1,-1.1,-1.1,-1.1,-0.8,-0.5,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,-0.1,-1.3,-1.2,-1.1,-1.1,-1.1,-1.1,-0.7,-0.4,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,-0.3,-0.4,-0.5,-1.5,-1.3,-1.1,-1.1,-1.1,-1,-0.8,-0.5,-0.3,-0.2,-0.2,-0.2,-0.2,-0.2,-0.4,-0.6,-0.8,-1.7,-1.4,-1.1,-1.1,-1.1,-1.1,-0.9,-0.7,-0.5,-0.3,-0.2,-0.2,-0.2,-0.2,-0.5,-0.9,-1.1,-1.7,-1.4,-1.1,-1.1,-1.1,-1.1,-1.1,-1,-0.7,-0.4,-0.2,-0.2,-0.2,-0.3,-0.6,-0.9,-1.1]
  }
};

const design = {
  front: 0,
  tone: { wall: 'bfae8a', wall2: '8f5747', roof: '9a5f4a', trim: 'a39884', base: '8a8070', glass: '3a3430', door: '5a3a28' },
  mat: { wall: 'stucco', wall2: 'brick', roof: 'tile_ceramic', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [-14.6,0,9.8,40.6,0] },
      h: 4.4,
      floors: 1,
      face: { style: 'georgian', bay: 4.2, w: 1.1, h: 0.42, sillAt: 0.3, frame: '5c4434' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 24, dir: 90, over: 0.6, gableColor: 'bfae8a' }
    },
    {
      of: { rect: [13.6,-3,11.6,34.6,0] },
      h: 4.6,
      floors: 1,
      face: { style: 'georgian', bay: 4.2, w: 1.1, h: 0.42, sillAt: 0.3, frame: '5c4434' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 24, dir: 90, over: 0.6, gableColor: 'bfae8a' }
    },
    {
      of: { rect: [0,10.6,17.4,9.4,0] },
      h: 4.2,
      floors: 1,
      face: { style: 'georgian', bay: 4.2, w: 1.1, h: 0.42, sillAt: 0.3, frame: '5c4434' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 24, dir: 0, over: 0.6, gableColor: 'bfae8a' }
    },
    {
      of: { rect: [-4.4,-12,10.6,6.2,0] },
      h: 4,
      floors: 1,
      face: { style: 'georgian', bay: 4.2, w: 1.1, h: 0.42, sillAt: 0.3, frame: '5c4434' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 24, dir: 0, over: 0.6, gableColor: 'bfae8a' }
    },
    {
      of: { rect: [2,25,37,10.4,0] },
      y: 0.03,
      h: 8.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 6, w: 1, h: 2, sillAt: 0.55, frame: 'd6cbb2' },
      faces: { "3": 'blank' },
      base: { h: 0.8, out: 0.25 },
      cornice: 'simple',
      corniceColor: 'd6cbb2',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.5, gableColor: '8f5747' }
    },
    {
      of: { rect: [2,32.4,30,4.8,0] },
      h: 4,
      floors: 1,
      face: { style: 'georgian', bay: 4.2, w: 1.1, h: 0.42, sillAt: 0.3, frame: '5c4434' },
      cornice: 'none',
      roof: { type: 'shed', down: 90, pitch: 20, over: 0.5 },
      y: 0.02
    },
    {
      of: 'plan',
      h: 4,
      floors: 1,
      face: { style: 'georgian', bay: 4.2, w: 1.1, h: 0.42, sillAt: 0.3, frame: '5c4434' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 24, dir: 90, over: 0.6, gableColor: 'bfae8a' }
    },
    {
      of: { rect: [-37.6,7.6,8.4,31,0] },
      h: 3.6,
      floors: 1,
      face: { style: 'georgian', bay: 4.2, w: 1.1, h: 0.42, sillAt: 0.3, frame: '5c4434' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 24, dir: 90, over: 0.6, gableColor: 'bfae8a' }
    },
    {
      of: { rect: [-25.5,-5.6,16,5,0] },
      h: 3.6,
      floors: 1,
      face: { style: 'georgian', bay: 4.2, w: 1.1, h: 0.42, sillAt: 0.3, frame: '5c4434' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 24, dir: 0, over: 0.6, gableColor: 'bfae8a' }
    },
    {
      of: { rect: [-25.5,20.4,16,5,0] },
      h: 3.6,
      floors: 1,
      face: { style: 'georgian', bay: 4.2, w: 1.1, h: 0.42, sillAt: 0.3, frame: '5c4434' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 24, dir: 0, over: 0.6, gableColor: 'bfae8a' }
    },
    {
      of: 'plan:1',
      h: 3.8,
      floors: 1,
      face: { style: 'georgian', bay: 4.2, w: 1.1, h: 0.42, sillAt: 0.3, frame: '5c4434' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 24, dir: 0, over: 0.6, gableColor: 'bfae8a' }
    },
    {
      of: 'plan:2',
      h: 3.8,
      floors: 1,
      face: { style: 'georgian', bay: 4.2, w: 1.1, h: 0.42, sillAt: 0.3, frame: '5c4434' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 24, dir: 90, over: 0.6, gableColor: 'bfae8a' }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 4,
      edge: 3,
      shape: [[0,1],[0.16,1],[0.2,0.72],[1,0.1],[1,0]],
      h: 4.6,
      w: 10.4,
      thick: 0.5,
      color: '8f5747'
    },
    { t: 'finial', at: [-16.3,25], y: 13, h: 1.6, kind: 'cross', color: 'ccc4b0' },
    { t: 'door', mass: 4, edge: 3, w: 2, h: 3.2, head: 'round', hood: true },
    { t: 'window', mass: 4, edge: 3, y: 5, w: 1.6, h: 2.2, head: 'round' },
    {
      t: 'tower',
      at: [14.5,33],
      w: 4.6,
      d: 4.6,
      h: 19.5,
      stages: [2.6,1],
      shrink: 0.98,
      belfry: { n: 1, w: 1.7, h: 2.8 },
      top: 'pyramid',
      topH: 1.1,
      topColor: '9a5f4a',
      color: '8f5747'
    },
    { t: 'turned', at: [12.6,31.1], layers: [[19.4,0.34],[20.6,0.26],[21.3,0.05]], color: 'd6cbb2', n: 6 },
    { t: 'turned', at: [12.6,34.9], layers: [[19.4,0.34],[20.6,0.26],[21.3,0.05]], color: 'd6cbb2', n: 6 },
    { t: 'turned', at: [16.4,31.1], layers: [[19.4,0.34],[20.6,0.26],[21.3,0.05]], color: 'd6cbb2', n: 6 },
    { t: 'turned', at: [16.4,34.9], layers: [[19.4,0.34],[20.6,0.26],[21.3,0.05]], color: 'd6cbb2', n: 6 },
    { t: 'finial', at: [14.5,33], y: 20.4, h: 1.5, kind: 'cross', color: '4a4440' },
    { t: 'wall', path: [[-46,40],[-18,42],[-3,41]], thick: 0.8, h: 2, color: 'a39884' },
    { t: 'wall', path: [[5,41],[24,42],[40,30]], thick: 0.8, h: 2, color: 'a39884' }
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
