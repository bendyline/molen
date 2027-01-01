// Castle Leod: Tower house of the Mackenzies near Strathpeffer, built about 1600 of red-pink rubble: a plain block with a slate roof, small dormers and a round corner turret, joined to a second one with a rounded, corbelled parapet and a crow-stepped cap-house; lower later wings behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'castle_leod',
  title: 'Castle Leod',
  anchor: [-4.5349596,57.5984922],
  heading: 0.478008,
  description: 'Tower house of the Mackenzies near Strathpeffer, built about 1600 of red-pink rubble: a plain block with a slate roof, small dormers and a round corner turret, joined to a second one with a rounded, corbelled parapet and a crow-stepped cap-house; lower later wings behind.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -18.2,
    z: -25.9,
    step: 6,
    nx: 7,
    h: [6.6,5.4,4.2,3.1,2.1,1.1,0.3,5.7,4.6,3.4,2.3,1.4,0.5,-0.2,4.9,3.8,2.7,1.6,0.7,-0.1,-0.8,4,3,1.9,1,0,-0.7,-1.3,3.2,2.1,1.2,0.3,-0.5,-1.2,-1.8,2.4,1.3,0.5,-0.4,-1.1,-1.8,-2.4,1.6,0.6,-0.3,-1,-1.8,-2.4,-2.9,0.9,-0.1,-1,-1.7,-2.3,-2.9,-3.4,0.2,-0.8,-1.5,-2.2,-2.8,-3.4,-3.9,-0.6,-1.4,-2.1,-2.8,-3.4,-3.9,-4.3]
  }
};

const design = {
  front: 10,
  tone: { wall: 'b69984', wall2: 'cdbb9f', roof: '625f5a', trim: 'a0604f', base: 'a07b69', glass: '333c42', door: '5a3a28' },
  mat: { wall: 'stone_sandstone', wall2: 'plaster_lime', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-8.3,11.2,9.3,15.4,0] },
      h: 13.2,
      floors: [3.4,3.1,2.9,2.2,1.9],
      face: {
        style: 'cottage',
        bay: 3.6,
        w: 0.95,
        h: 0.46,
        lights: [2,3],
        surround: 'flat',
        rows: { "0": { w: 0.5, h: 0.3 }, "4": { w: 0.6, h: 0.3 } }
      },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' },
      quoins: 'a0604f'
    },
    {
      of: { ring: [[-3.7,21.6],[6,21.6],[6,14.9],[8,14.9],[8,3],[-3.7,3]] },
      h: 13.9,
      floors: [3.4,3.1,2.9,2.4,2.1],
      face: {
        style: 'cottage',
        bay: 3.8,
        w: 1.05,
        h: 0.46,
        lights: [2,3],
        surround: 'flat',
        rows: { "0": { w: 0.5, h: 0.3 }, "4": { w: 0.6, h: 0.3 } }
      },
      base: false,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9 },
      quoins: 'a0604f'
    },
    {
      of: { rect: [-8.2,14.35,9.3,9,0] },
      y: 13.15,
      h: 0.5,
      floors: 1,
      face: 'blank',
      roof: { type: 'gable', dir: 0, pitch: 41, over: 0.12, verge: 'stepped' }
    },
    {
      of: { rect: [1.6,10.8,7,13.5,0] },
      y: 13.8,
      h: 1.1,
      floors: 1,
      face: 'blank',
      roof: { type: 'gable', dir: 90, pitch: 47, over: 0.08, verge: 'stepped' }
    },
    {
      of: { ring: [[-5.9,5],[8,5],[8,-21.5],[-6,-21.6],[-5.9,-13.8],[-4,-13.7],[-4,-6.1],[-5.6,-6.1]] },
      h: 8.4,
      floors: 3,
      slot: 'wall2',
      face: { style: 'cottage', bay: 3.6, w: 1.1, h: 0.5, lights: [2,3], surround: 'flat' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 38, over: 0.15, verge: 'coped', maxGable: 18 }
    }
  ],
  parts: [
    { t: 'turret', at: [-12.6,18.6], y: 10.4, w: 2.8, h: 3.6, corbel: true, stages: 1, top: 'cone', topH: 1.9 },
    { t: 'turret', at: [-3.3,21.2], y: 11, w: 3.3, h: 3.9, corbel: true, stages: 1, top: 'flat', parapet: 0.8 },
    { t: 'turret', at: [5.6,21.2], y: 11, w: 3.3, h: 3.9, corbel: true, stages: 1, top: 'flat', parapet: 0.8 },
    { t: 'turret', at: [7.6,3.6], y: 10.8, w: 2.6, h: 4, corbel: true, stages: 1, top: 'cone', topH: 2.2 },
    { t: 'dormers', mass: 2, edges: [0], n: 3, w: 1.05, h: 1.1, in: 0.05, roof: 'gable' },
    { t: 'dormers', mass: 4, edges: [1,3], n: 2, w: 1.3, h: 1.3, in: 0.5 },
    {
      t: 'chimneys',
      at: [[-12.3,14.3,18.6,0.8,1.6],[3.9,16.6,19.9,1.3,1],[1.2,4.3,20.2,2.2,0.9],[1.1,-21,14.6,2,0.8],[1.1,-8,14.4,1.8,0.8]],
      color: 'b07a66'
    },
    { t: 'door', mass: 0, edge: 0, u: 0.84, w: 1.4, h: 2.4, head: 'round', steps: 4, surround: 'flat' }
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
