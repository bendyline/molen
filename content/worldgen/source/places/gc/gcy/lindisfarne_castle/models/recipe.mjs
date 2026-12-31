// Lindisfarne Castle: Lindisfarne Castle on its crag of dark whinstone at the southeastern corner of Holy Island: a small Tudor fort with two gun batteries that Edwin Lutyens turned into a holiday house in 1903. The walls grow out of the rock and step up to a tower with the flag; a ramp along the south side is the only way in.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lindisfarne_castle',
  title: 'Lindisfarne Castle',
  anchor: [-1.78471814,55.66906551],
  heading: 0,
  description: 'Lindisfarne Castle on its crag of dark whinstone at the southeastern corner of Holy Island: a small Tudor fort with two gun batteries that Edwin Lutyens turned into a holiday house in 1903. The walls grow out of the rock and step up to a tower with the flag; a ramp along the south side is the only way in.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[43.3,1.14],[42.46,-3.58],[41.11,-4.42],[39.93,-3.91],[38.92,0.97]] },
    { ring: [[48.69,1.14],[48.52,-1.39],[47.68,-3.58],[45.66,-3.58],[44.82,-2.23],[44.31,1.14]] },
    { ring: [[33.03,3.5],[37.58,2.15],[35.72,-4.08],[31.18,-2.57]] }
  ],
  parts: [],
  ground: {
    x: -47.9,
    z: -30.6,
    step: 6,
    nx: 19,
    h: [-0.5,0,0.3,0.5,0.7,0.7,0.6,0.5,0.3,0,-0.3,-0.5,-0.8,-1,-1.2,-1.5,-1.7,-1.9,-2.1,1.6,2.2,2.6,2.8,2.9,2.9,2.8,2.7,2.6,2.3,2,1.8,1.5,1.2,0.9,0.6,0.2,-0.1,-0.4,1.6,2.1,2.5,2.7,2.8,2.8,2.8,2.8,2.7,2.5,2.3,2.1,1.9,1.6,1.3,1.3,1.6,1.5,1.1,-0.4,-0.1,0.1,0.2,0.4,0.5,0.6,0.6,0.6,0.7,0.6,0.5,0.4,0.4,0.2,0.7,2.5,3,2.4,-1,-0.9,-0.7,-0.5,-0.4,-0.2,-0.1,0,0,0.1,0.1,0,0,0,-0.1,0.6,3,3.7,3,-1.1,-0.9,-0.8,-0.6,-0.4,-0.3,-0.1,0,0,0,0,0,0,0,-0.1,0.7,3.3,4.1,3.3,-0.6,-1,-0.8,-0.6,-0.4,-0.3,-0.2,-0.1,-0.1,0,0,0,0,0.1,1.4,2.6,3.5,3.4,2.6,0,-0.8,-0.7,-0.5,-0.3,-0.2,-0.2,-0.1,0,0.1,0.1,0.2,0.1,0.4,2.8,4.3,3.4,2.6,1.7,0.4,0.2,0.4,0.5,0.7,0.8,0.9,0.9,1.1,1.3,1.4,1.5,1.4,1.4,2.1,2.4,1.7,1,0.3,-0.3,-0.1,0.1,0.2,0.4,0.5,0.6,0.7,0.8,1.1,1.3,1.4,1.3,1.2,0.8,0.3,-0.3,-0.9,-1.4,-3.2,-3.1,-3,-2.8,-2.7,-2.6,-2.5,-2.4,-2.2,-2,-1.8,-1.6,-1.6,-1.7,-2,-2.3,-2.8,-3.2,-3.6]
  }
};

const design = {
  front: 11,
  deg: 0,
  tone: {
    wall: 'a8987c',
    wall2: '9c8d73',
    trim: 'c0b090',
    roof: '7e4d39',
    roof2: '2f3133',
    base: '6f6a60',
    glass: '2f3438',
    door: '4f3a2a',
    metal: '3d3d3d'
  },
  mat: {
    wall: 'stone_drywall',
    wall2: 'stone_drywall',
    trim: 'stone_ashlar',
    roof: 'tile_flat',
    roof2: 'wood_painted_lap',
    base: 'stone_granite'
  },
  masses: [
    {
      of: {
        ring: [[4.6,-11.7],[-12.6,-11.7],[-13.1,-7.1],[-27.1,-7.1],[-32,-3.4],[-29.3,2.8],[-27.6,5.5],[-22.9,8.4],[-17.3,8.6],[-17.3,10.4],[4.6,10.9],[5.6,12.3],[12.2,12.4],[23.9,11.8],[29.3,9.4],[31.4,7.7],[31.9,4.2],[30.8,1],[19.6,-10.1],[13.7,-10.5]]
      },
      h: 13.6,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat', parapet: 1.5, color: '8d8474' }
    },
    {
      of: { ring: [[-12.6,-7.3],[-27,-6.9],[-31.8,-3.4],[-29.1,2.7],[-27.4,5.3],[-22.8,8.2],[-12.6,8.4]] },
      h: 17.6,
      floors: [13,4.6],
      face: { style: 'slits', bay: 9, w: 0.5, rows: { "0": 'blank' } },
      cornice: 'none',
      roof: { type: 'flat', parapet: 1.4, color: '8d8474' }
    },
    {
      of: { ring: [[-3.4,-11.9],[-10.4,-11.9],[-13.4,-9.4],[-14.4,-5],[-14.2,1.5],[-3.4,1.7]] },
      h: 25.4,
      floors: [13.6,4,4,3.8],
      face: { style: 'cottage', bay: 4.2, w: 1, h: 0.42, lights: [2,2], surround: 'flat', rows: { "0": 'blank' } },
      cornice: 'none',
      roof: { type: 'flat', parapet: 1.2, color: '8d8474' }
    },
    {
      of: { rect: [4.4,-6.6,16.4,9.8,0] },
      h: 20.6,
      floors: [13.6,3.6,3.4],
      face: {
        style: 'cottage',
        bay: 3.5,
        w: 1.15,
        h: 0.56,
        lights: [2,3],
        surround: 'flat',
        rows: { "0": { style: 'slits', bay: 6 } }
      },
      cornice: 'none',
      roof: { type: 'hip', pitch: 42, over: 0.25 }
    },
    {
      of: { rect: [-6.6,6.4,21,8.4,1] },
      h: 19.6,
      floors: [13.6,3.2,2.8],
      face: {
        style: 'cottage',
        bay: 5,
        w: 1.1,
        h: 0.55,
        lights: [2,2],
        surround: 'flat',
        rows: { "0": { style: 'slits', bay: 7 } }
      },
      cornice: 'none',
      roof: { type: 'gable', dir: 1, pitch: 40, over: 0.15, verge: 'coped' }
    },
    {
      of: { rect: [8.4,4.8,9,14.8,0] },
      h: 21.4,
      floors: [13.6,4,3.8],
      face: {
        style: 'cottage',
        bay: 3.4,
        w: 1.2,
        h: 0.52,
        lights: [2,3],
        surround: 'flat',
        rows: { "0": { style: 'slits', bay: 6 } }
      },
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 40, over: 0.15, verge: 'coped' }
    },
    {
      of: 'plan',
      h: 0.9,
      floors: 1,
      near: 1,
      face: 'blank',
      color: '2f3133',
      slot: 'roof2',
      base: false,
      cornice: 'none',
      roof: { type: 'vault', dir: 90, rise: 1.9, slot: 'roof2', color: '2f3133', over: 0, caps: false }
    },
    {
      of: 'plan:1',
      h: 0.9,
      floors: 1,
      near: 1,
      face: 'blank',
      color: '2f3133',
      slot: 'roof2',
      base: false,
      cornice: 'none',
      roof: { type: 'vault', dir: 90, rise: 1.9, slot: 'roof2', color: '2f3133', over: 0, caps: false }
    },
    {
      of: { rect: [52.6,-1.6,4,5.2,0] },
      h: 0.9,
      floors: 1,
      near: 1,
      face: 'blank',
      color: '2f3133',
      slot: 'roof2',
      base: false,
      cornice: 'none',
      roof: { type: 'vault', dir: 90, rise: 1.9, slot: 'roof2', color: '2f3133', over: 0, caps: false }
    },
    {
      of: 'plan:2',
      near: 1,
      h: 2.7,
      floors: 1,
      face: { style: 'cottage', bay: 3 },
      color: '4a4c4d',
      cornice: 'none',
      roof: { type: 'gable', pitch: 22, over: 0.3, color: '4a4c4d' }
    }
  ],
  parts: [
    {
      t: 'rock',
      at: [-28,-4.5],
      w: 29,
      d: 25,
      h: 11.4,
      seed: 5,
      rough: 0.085,
      shape: [[0,1.02],[0.2,0.98],[0.42,0.9],[0.62,0.84],[0.82,0.75],[0.95,0.68],[1,0.6]],
      color: '716b60'
    },
    {
      t: 'rock',
      at: [-14,-9],
      w: 28,
      d: 27,
      h: 12,
      seed: 9,
      rough: 0.085,
      shape: [[0,1.02],[0.2,0.98],[0.42,0.9],[0.62,0.84],[0.82,0.75],[0.95,0.68],[1,0.6]],
      color: '716b60'
    },
    {
      t: 'rock',
      at: [2,-10],
      w: 28,
      d: 27,
      h: 11.6,
      seed: 14,
      rough: 0.085,
      shape: [[0,1.02],[0.2,0.98],[0.42,0.9],[0.62,0.84],[0.82,0.75],[0.95,0.68],[1,0.6]],
      color: '716b60'
    },
    {
      t: 'rock',
      at: [17,-7.5],
      w: 26,
      d: 25,
      h: 10.6,
      seed: 21,
      rough: 0.085,
      shape: [[0,1.02],[0.2,0.98],[0.42,0.9],[0.62,0.84],[0.82,0.75],[0.95,0.68],[1,0.6]],
      color: '716b60'
    },
    {
      t: 'rock',
      at: [-24,5.5],
      w: 27,
      d: 23,
      h: 10.8,
      seed: 26,
      rough: 0.085,
      shape: [[0,1.02],[0.2,0.98],[0.42,0.9],[0.62,0.84],[0.82,0.75],[0.95,0.68],[1,0.6]],
      color: '716b60'
    },
    {
      t: 'rock',
      at: [-7,6.5],
      w: 27,
      d: 22,
      h: 11.4,
      seed: 31,
      rough: 0.085,
      shape: [[0,1.02],[0.2,0.98],[0.42,0.9],[0.62,0.84],[0.82,0.75],[0.95,0.68],[1,0.6]],
      color: '716b60'
    },
    {
      t: 'rock',
      near: 1,
      at: [-37,-11],
      w: 13,
      d: 11,
      h: 6.2,
      seed: 41,
      rough: 0.1,
      shape: [[0,1],[0.3,0.9],[0.6,0.72],[0.85,0.5],[1,0.3]],
      color: '777165'
    },
    {
      t: 'rock',
      near: 1,
      at: [-22,-20],
      w: 14,
      d: 10,
      h: 5.4,
      seed: 43,
      rough: 0.1,
      shape: [[0,1],[0.3,0.9],[0.6,0.72],[0.85,0.5],[1,0.3]],
      color: '777165'
    },
    {
      t: 'rock',
      near: 1,
      at: [8,-22],
      w: 15,
      d: 9,
      h: 5,
      seed: 47,
      rough: 0.1,
      shape: [[0,1],[0.3,0.9],[0.6,0.72],[0.85,0.5],[1,0.3]],
      color: '777165'
    },
    {
      t: 'rock',
      near: 1,
      at: [-36,12],
      w: 13,
      d: 10,
      h: 5,
      seed: 53,
      rough: 0.1,
      shape: [[0,1],[0.3,0.9],[0.6,0.72],[0.85,0.5],[1,0.3]],
      color: '777165'
    },
    {
      t: 'rock',
      near: 1,
      at: [24,-17],
      w: 12,
      d: 9,
      h: 4.6,
      seed: 59,
      rough: 0.1,
      shape: [[0,1],[0.3,0.9],[0.6,0.72],[0.85,0.5],[1,0.3]],
      color: '777165'
    },
    {
      t: 'rock',
      near: 1,
      at: [25,18.4],
      w: 12,
      d: 7,
      h: 5,
      seed: 61,
      rough: 0.1,
      shape: [[0,1],[0.3,0.9],[0.6,0.74],[0.85,0.56],[1,0.36]],
      color: '716b60'
    },
    {
      t: 'rock',
      near: 1,
      at: [15,18.6],
      w: 13,
      d: 7.5,
      h: 7.4,
      seed: 67,
      rough: 0.1,
      shape: [[0,1],[0.3,0.9],[0.6,0.74],[0.85,0.56],[1,0.36]],
      color: '716b60'
    },
    {
      t: 'rock',
      near: 1,
      at: [5,18.2],
      w: 12,
      d: 8,
      h: 9,
      seed: 71,
      rough: 0.1,
      shape: [[0,1],[0.3,0.9],[0.6,0.74],[0.85,0.56],[1,0.36]],
      color: '716b60'
    },
    {
      t: 'sheet',
      slot: 'base',
      color: '8c8373',
      faces: [
        [[34.5,-2,11.6],[34.5,-2,15.9],[34.5,2,15.9],[34.5,2,11.6]],
        [[7,10.6,11.6],[7,10.6,15.9],[7,-2,15.9],[7,-2,11.6]],
        [[34.5,-2,11.6],[34.5,-2,15.9],[7,-2,15.9],[7,-2,11.6]],
        [[34.5,-2,15.9],[34.5,2,15.9],[7,10.6,15.9],[7,-2,15.9]],
        [[34.5,2,15.9],[34.5,2,11.6],[7,10.6,11.6],[7,10.6,15.9]],
        [[34.5,2,11.6],[34.5,-2,11.6],[7,-2,11.6],[7,10.6,11.6]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall2',
      faces: [
        [[34.5,-2,15.5],[34.5,-2,16.1],[34.5,3.1,16.1],[34.5,3.1,15.5]],
        [[7,11.7,15.5],[7,11.7,16.1],[7,-2,16.1],[7,-2,15.5]],
        [[34.5,-2,15.5],[34.5,-2,16.1],[7,-2,16.1],[7,-2,15.5]],
        [[34.5,-2,16.1],[34.5,3.1,16.1],[7,11.7,16.1],[7,-2,16.1]],
        [[34.5,3.1,16.1],[34.5,3.1,15.5],[7,11.7,15.5],[7,11.7,16.1]],
        [[34.5,3.1,15.5],[34.5,-2,15.5],[7,-2,15.5],[7,11.7,15.5]]
      ]
    },
    {
      t: 'boxes',
      slot: 'wall2',
      deg: 0,
      at: [[4,-2,13.8,6.4,12.6,4.4],[4,10.6,15.8,6.4,1.1,0.6],[0.9,10.6,13.8,0.6,1.1,4.4]]
    },
    { t: 'relief', mass: 0, edge: 10, near: 1, u: 0.5, y: 10.7, w: 2, h: 2.6, d: 0.16, slot: 'door', color: '4f3a2a' },
    {
      t: 'chimneys',
      from: 18,
      pots: 2,
      at: [[-2.6,-8.6,28.4,1.2,2.2],[12,-6.6,27,1.1,2],[-15.8,6.4,25.4,1,2],[3,6,26.8,1,2],[8.4,11.2,27.6,2.2,1.1],[8.4,-1.6,27,2.2,1.1]]
    },
    { t: 'turret', mass: 0, corner: 17, w: 3, h: 6.2, y: 9.4, top: 'cone', topH: 1.8, near: 1 },
    { t: 'flag', at: [-9,-7], y: 25.4, h: 8.5, near: 1 }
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
