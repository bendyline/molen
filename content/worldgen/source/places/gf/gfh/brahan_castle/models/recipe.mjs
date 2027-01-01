// Brahan Castle: Brahan Castle near Dingwall, seat of the Mackenzie earls of Seaforth, as a photograph shows it about 1900: a tall plain house of three storeys under slate roofs, with an ivy-covered middle block, a hipped pavilion with a columned porch and a long wing with dormers. It was taken down in the 1950s and only traces remain, so this model is a view of the past; its plan is an estimate.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'brahan_castle',
  title: 'Brahan Castle',
  anchor: [-4.4892347,57.5567517],
  heading: -0.12217304763960307,
  description: 'Brahan Castle near Dingwall, seat of the Mackenzie earls of Seaforth, as a photograph shows it about 1900: a tall plain house of three storeys under slate roofs, with an ivy-covered middle block, a hipped pavilion with a columned porch and a long wing with dormers. It was taken down in the 1950s and only traces remain, so this model is a view of the past; its plan is an estimate.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  stack: false,
  tone: {
    wall: 'a59b88',
    trim: 'c4bba6',
    roof: '5b6167',
    base: '8d8473',
    glass: '333c42',
    door: '4a3b2e',
    wall2: '55603c',
    metal: '3b3e40'
  },
  mat: { wall: 'stone_ashlar', roof: 'slate', trim: 'stone_sandstone', base: 'stone_ashlar' },
  masses: [
    {
      of: { rect: [0,1.6,13,17.4,0] },
      h: 12.6,
      floors: [4,4.4,4.2],
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1.15,
        h: 0.5,
        sillAt: 0.27,
        lights: [2,4],
        surround: 'flat',
        sill: true,
        frame: 'e6e1d4'
      },
      base: { h: 0.6 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'hip', pitch: 33, over: 0.35 }
    },
    {
      of: { rect: [-17.4,1.2,8.4,10.6,0] },
      y: 0.01,
      h: 11.2,
      floors: [3.9,3.8,3.5],
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 1.15,
        h: 0.5,
        sillAt: 0.27,
        lights: [2,4],
        surround: 'flat',
        sill: true,
        frame: 'e6e1d4'
      },
      base: { h: 0.6 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'hip', pitch: 32, over: 0.3 }
    },
    {
      of: { rect: [-9.8,-1.6,7.6,8.8,0] },
      y: 0.02,
      h: 10.6,
      floors: [3.8,3.5,3.3],
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 1.15,
        h: 0.5,
        sillAt: 0.27,
        lights: [2,4],
        surround: 'flat',
        sill: true,
        frame: 'e6e1d4'
      },
      base: { h: 0.6 },
      cornice: 'simple',
      roof: { type: 'gable', dir: 0, pitch: 32, over: 0.2 }
    },
    {
      of: { rect: [16.3,-2.6,20,9,0] },
      y: 0.03,
      h: 8.4,
      floors: [4.3,4.1],
      face: {
        style: 'georgian',
        bay: 3.1,
        w: 1.15,
        h: 0.5,
        sillAt: 0.27,
        lights: [2,4],
        surround: 'flat',
        sill: true,
        frame: 'e6e1d4'
      },
      base: { h: 0.6 },
      cornice: 'simple',
      roof: { type: 'gable', dir: 0, pitch: 40, over: 0.25, gables: [1,3] }
    }
  ],
  parts: [
    { t: 'portico', mass: 2, edge: 0, w: 6.4, depth: 2.6, h: 3.6, n: 4, r: 0.2, order: 'doric', ped: 0, color: 'c4bba6' },
    {
      t: 'sheet',
      slot: 'wall2',
      color: '55603c',
      faces: [
        [[-6.4,0,10.36],[-4.75,0,10.36],[-4.75,10.799999999999999,10.36],[-5.575,11.2,10.36],[-6.4,11,10.36]],
        [[-3.1,0,10.36],[-0.75,0,10.36],[-0.75,9.799999999999999,10.36],[-1.925,10.2,10.36],[-3.1,10,10.36]],
        [[0.85,0,10.36],[3.1,0,10.36],[3.1,11.2,10.36],[1.975,11.6,10.36],[0.85,11.4,10.36]],
        [[4.75,0,10.36],[6.4,0,10.36],[6.4,11.7,10.36],[5.575,12.1,10.36],[4.75,11.9,10.36]],
        [[-6.4,3.05,10.36],[6.4,3.05,10.36],[6.4,5,10.36],[0,5.4,10.36],[-6.4,5.2,10.36]],
        [[-6.4,7.3,10.36],[6.4,7.3,10.36],[6.4,9.2,10.36],[0,9.6,10.36],[-6.4,9.4,10.36]],
        [[-6.56,0,8.6],[-6.56,0,10.2],[-6.56,11.1,10.2],[-6.56,11.6,9.399999999999999],[-6.56,11.299999999999999,8.6]],
        [[6.56,11.299999999999999,8.6],[6.56,11.6,9.399999999999999],[6.56,11.1,10.2],[6.56,0,10.2],[6.56,0,8.6]],
        [[6.56,9.5,4.4],[6.56,9.8,5.5],[6.56,9.3,6.6],[6.56,2.2,6.6],[6.56,2.2,4.4]]
      ]
    },
    { t: 'dormers', mass: 3, edge: 0, n: 5, w: 1.3, h: 1.6, roof: 'gable' },
    { t: 'door', mass: 2, edge: 0, u: 0.5, w: 1.5, h: 2.7, surround: 'flat', color: '4a3b2e' },
    {
      t: 'chimneys',
      slot: 'wall',
      color: 'a59b88',
      at: [[-4.6,-3,17.6,1.9,0.9],[4.6,-3,17.6,1.9,0.9],[-9.8,-1.6,14.9,1.8,0.9],[-17.4,1.2,14.6,1.7,0.9],[11,-2.6,13.8,1.6,0.9],[18,-2.6,13.8,1.6,0.9],[25.6,-2.6,13.8,1.6,0.9]],
      pots: 3
    },
    { t: 'rods', slot: 'metal', color: 'd8d5cc', lines: [[[0,15.5,1.6],[0,22.4,1.6],0.07]] },
    {
      t: 'sheet',
      slot: 'metal',
      color: '9c3b34',
      near: 1,
      faces: [
        [[0.05,20.9,1.6],[2.1,20.75,1.75],[2.1,22,1.75],[0.05,22.15,1.6]],
        [[0.05,20.9,1.6],[0.05,22.15,1.6],[2.1,22,1.75],[2.1,20.75,1.75]]
      ]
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
