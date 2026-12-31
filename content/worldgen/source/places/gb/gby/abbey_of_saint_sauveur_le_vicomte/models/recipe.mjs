// Abbey of Saint-Sauveur-le-Vicomte: The abbey of Saint-Sauveur-le-Vicomte: a cross-shaped church of grey stone with pointed windows, steep slate roofs and a square crossing tower under a saddle roof, and beside it the long pale convent wing with a pediment, the cloister between them.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'abbey_of_saint_sauveur_le_vicomte',
  title: 'Abbey of Saint-Sauveur-le-Vicomte',
  anchor: [-1.5258054,49.3824735],
  heading: 90,
  description: 'The abbey of Saint-Sauveur-le-Vicomte: a cross-shaped church of grey stone with pointed windows, steep slate roofs and a square crossing tower under a saddle roof, and beside it the long pale convent wing with a pediment, the cloister between them.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -30.9,
    z: -52.6,
    step: 6,
    nx: 17,
    h: [-4.6,-4.4,-4.2,-4.1,-3.9,-3.8,-3.7,-3.6,-3.6,-3.5,-3.5,-3.4,-3.3,-3.2,-3.1,-3,-2.9,-4.2,-4,-3.8,-3.6,-3.5,-3.3,-3.3,-3.2,-3.2,-3.2,-3.1,-3,-2.9,-2.9,-2.7,-2.6,-2.5,-3.8,-3.6,-3.4,-3.2,-3.1,-2.9,-2.8,-2.8,-2.8,-2.8,-2.7,-2.6,-2.6,-2.5,-2.4,-2.2,-2.1,-3.4,-3.2,-3,-2.9,-2.7,-2.5,-2.4,-2.3,-2.3,-2.3,-2.3,-2.3,-2.2,-2.1,-2,-1.9,-1.7,-3,-2.8,-2.6,-2.4,-2.2,-2,-2,-1.9,-1.9,-1.9,-1.9,-1.9,-1.8,-1.8,-1.7,-1.5,-1.4,-2.5,-2.3,-2.1,-1.9,-1.7,-1.6,-1.5,-1.4,-1.5,-1.5,-1.5,-1.5,-1.5,-1.5,-1.4,-1.2,-1.1,-2,-1.8,-1.6,-1.4,-1.3,-1.1,-1.1,-1,-1.1,-1.1,-1.1,-1.1,-1.2,-1.2,-1.1,-0.9,-0.8,-1.4,-1.2,-1.1,-0.9,-0.8,-0.7,-0.7,-0.6,-0.7,-0.7,-0.7,-0.7,-0.7,-0.8,-0.8,-0.7,-0.6,-0.8,-0.7,-0.5,-0.4,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.4,-0.4,-0.4,-0.5,-0.4,-0.3,-0.2,-0.1,0,0.1,0.1,0,0,0,0,0,0,-0.1,-0.1,-0.2,-0.2,-0.2,0.1,0.3,0.4,0.4,0.4,0.4,0.4,0.3,0.3,0.3,0.3,0.3,0.2,0.2,0.1,0,0,0.4,0.6,0.6,0.7,0.7,0.7,0.6,0.6,0.6,0.5,0.5,0.5,0.5,0.4,0.3,0.2,0.2,0.8,0.9,0.9,0.9,0.9,0.9,0.9,0.9,0.8,0.7,0.7,0.7,0.7,0.6,0.5,0.5,0.4,1.1,1.2,1.2,1.2,1.2,1.2,1.1,1.1,1,1,1,1,0.9,0.8,0.7,0.7,0.6]
  }
};

const design = {
  front: 0,
  deg: -21.1,
  tone: { wall: 'aaa495', trim: 'c3bcab', roof: '4a5058', base: '9a9486', glass: '3f464d', door: '7a4e2b', gold: '4a4a46' },
  mat: { wall: 'stone_ashlar', trim: 'stone_limestone', roof: 'slate', base: 'stone_granite' },
  masses: [
    {
      of: { ring: [[-2.01,16.75],[7.6,13.04],[-3.45,-15.61],[-13.06,-11.9]] },
      h: 14,
      floors: [8,6],
      face: {
        style: 'gothic',
        bay: 5,
        w: 1.5,
        h: 0.62,
        sillAt: 0.22,
        lights: [2,3],
        surround: 'arch',
        trim: 'c3bcab',
        rows: { "0": 'blank' }
      },
      faces: { "0": 'blank' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 51, over: 0.2, verge: 'coped', gables: [0,2] }
    },
    {
      of: { ring: [[-21.96,-8.57],[6.87,-19.69],[3.16,-29.3],[-25.67,-18.18]] },
      h: 14,
      floors: [6.6,7.4],
      face: { style: 'gothic', bay: 4.4, w: 1.5, h: 0.62, sillAt: 0.22, lights: [2,3], surround: 'arch', trim: 'c3bcab' },
      faces: { "1": 'blank', "3": 'blank' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 51, over: 0.2, verge: 'coped', gables: [1,3] }
    },
    {
      of: {
        ring: [[-16.64,-21.45],[-7.21,-25.09],[-11.75,-36.84],[-14.74,-39.87],[-18.43,-40.27],[-20.9,-37.49],[-21.17,-33.21]]
      },
      h: 14,
      floors: [6.6,7.4],
      face: { style: 'gothic', bay: 3.9, w: 1.3, h: 0.62, sillAt: 0.22, lights: [2,3], surround: 'arch', trim: 'c3bcab' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 51, over: 0.2 }
    },
    {
      of: { ring: [[-6.93,14.25],[-3.48,12.92],[-13.06,-11.9],[-16.51,-10.57]] },
      h: 5.8,
      floors: 1,
      face: { style: 'gothic', bay: 5, w: 1.5, h: 0.5, sillAt: 0.28, lights: [2,3], surround: 'arch', trim: 'c3bcab' },
      cornice: 'simple',
      roof: { type: 'shed', down: 158.9, rise: 2.6, over: 0.2 }
    },
    {
      of: { ring: [[-5.62,17.93],[-1.89,16.49],[-3.3,12.85],[-7.03,14.29]] },
      h: 9.4,
      floors: [5.6,3.8],
      face: {
        style: 'gothic',
        bay: 5,
        w: 1.5,
        h: 0.62,
        sillAt: 0.22,
        lights: [2,3],
        surround: 'arch',
        trim: 'c3bcab',
        n: 1,
        rows: { "1": { w: 0.7, h: 0.4 } }
      },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { ring: [[2.85,0.72],[10.88,-2.37],[4.58,-18.7],[-3.45,-15.61]] },
      h: 5.6,
      floors: 1,
      face: { style: 'arched', bay: 3, w: 1.9, h: 0.6 },
      cornice: 'simple',
      roof: { type: 'shed', down: -21.1, rise: 3, over: 0.2 }
    },
    {
      of: { ring: [[-7.19,-25.31],[-3.09,-26.89],[-7.12,-37.34],[-11.22,-35.76]] },
      h: 6.4,
      floors: 1,
      face: { style: 'gothic', bay: 5, w: 1.5, h: 0.5, sillAt: 0.22, lights: [2,3], surround: 'arch', trim: 'c3bcab' },
      cornice: 'simple',
      roof: { type: 'shed', down: -21.1, rise: 2.2, over: 0.2 }
    },
    {
      of: { ring: [[12.91,10.13],[58.52,-9.18],[55.06,-17.6],[4.19,3.64],[7.5,12.22]] },
      h: 8.9,
      floors: [1.7,3.8,3.4],
      color: 'c8bda5',
      face: {
        style: 'georgian',
        bay: 3.25,
        w: 1.3,
        h: 0.66,
        lights: [3,5],
        surround: 'flat',
        trim: 'd6ccb6',
        frame: 'eeeae0',
        glass: '59636a',
        rows: { "0": { w: 0.9, h: 0.5, lights: [2,1] } }
      },
      cornice: 'simple',
      courses: [1],
      roof: { type: 'hip', pitch: 50, over: 0.25 }
    },
    {
      of: { ring: [[10.47,20.19],[12.71,20.71],[14.95,19.85],[16.13,17.36],[12.85,9.41],[6.97,11.67]] },
      h: 8.2,
      floors: [1.7,3.8,3.4],
      color: 'b9b09b',
      face: {
        style: 'georgian',
        bay: 3.4,
        w: 1.3,
        h: 0.66,
        lights: [3,5],
        surround: 'flat',
        trim: 'd6ccb6',
        frame: 'eeeae0',
        glass: '59636a',
        rows: { "0": { w: 0.9, h: 0.5, lights: [2,1] } }
      },
      cornice: 'simple',
      courses: [1],
      roof: { type: 'mansard', lower: 1.4, lowerRise: 3, upper: 26, over: 0.2 }
    },
    {
      of: { ring: [[45.3,-4.83],[57.9,-9.69],[43.21,-47.76],[30.61,-42.9]] },
      h: 8.6,
      floors: [1.7,3.8,3.4],
      color: 'c8bda5',
      face: {
        style: 'georgian',
        bay: 3.25,
        w: 1.3,
        h: 0.66,
        lights: [3,5],
        surround: 'flat',
        trim: 'd6ccb6',
        frame: 'eeeae0',
        glass: '59636a',
        rows: { "0": { w: 0.9, h: 0.5, lights: [2,1] } }
      },
      cornice: 'simple',
      courses: [1],
      roof: { type: 'hip', pitch: 44, over: 0.25 }
    },
    {
      of: { ring: [[12.14,0.89],[20.07,-2.17],[18.84,-5.34],[10.91,-2.28]] },
      h: 8.2,
      floors: [1.7,3.8,3.4],
      color: 'c8bda5',
      face: {
        style: 'georgian',
        bay: 3.25,
        w: 1.3,
        h: 0.66,
        lights: [3,5],
        surround: 'flat',
        trim: 'd6ccb6',
        frame: 'eeeae0',
        glass: '59636a',
        rows: { "0": { w: 0.9, h: 0.5, lights: [2,1] } }
      },
      cornice: 'simple',
      courses: [1],
      roof: { type: 'flat', color: '7d7a72' }
    },
    {
      of: { ring: [[7.1,-18.82],[36.03,-29.98],[34.37,-34.27],[5.45,-23.11]] },
      h: 5,
      floors: 1,
      color: 'b9b09b',
      face: {
        style: 'georgian',
        bay: 3.25,
        w: 1.3,
        h: 0.5,
        lights: [3,5],
        surround: 'flat',
        trim: 'd6ccb6',
        frame: 'eeeae0',
        glass: '59636a'
      },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 40, over: 0.2, gables: [1,3] }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-10.13,-18.6],
      w: 9.2,
      d: 9.2,
      h: 23,
      stages: [16.4,6.6],
      belfry: { n: 3, w: 0.8, h: 3.4 },
      top: 'gable',
      topH: 5.4,
      topColor: '4a5058',
      cornice: 'simple'
    },
    { t: 'door', mass: 0, edge: 0, w: 2.5, h: 4.3, head: 'round', surround: 'arch', color: '7a4e2b' },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      y: 7,
      w: 4.2,
      h: 7,
      head: 'pointed',
      surround: 'arch',
      trim: 'c8c1b0',
      lights: [5,5]
    },
    { t: 'window', mass: 0, edge: 0, y: 16, w: 0.9, h: 2.1, head: 'pointed', trim: 'c8c1b0', lights: [1,1] },
    {
      t: 'window',
      mass: 1,
      edge: 3,
      y: 5.6,
      w: 3.4,
      h: 7.4,
      head: 'pointed',
      surround: 'arch',
      trim: 'c8c1b0',
      lights: [4,5]
    },
    {
      t: 'window',
      mass: 1,
      edge: 1,
      y: 6.4,
      w: 3,
      h: 6.4,
      head: 'pointed',
      surround: 'arch',
      trim: 'c8c1b0',
      lights: [4,5]
    },
    { t: 'buttresses', mass: 0, edge: 0, n: 1, w: 1.1, d: 1.2, h: 13 },
    { t: 'buttresses', mass: 1, edge: 3, n: 1, w: 1.1, d: 1.2, h: 13 },
    { t: 'buttresses', mass: 1, edge: 1, n: 1, w: 1.1, d: 1.2, h: 12 },
    { t: 'buttresses', mass: 2, edges: [1,2,3,4,5,6], n: 1, w: 0.8, d: 1.3, h: 11.6 },
    { t: 'buttresses', mass: 3, edge: 3, n: 5, w: 0.7, d: 0.8, h: 5 },
    { t: 'gable', mass: 7, edge: 0, x: 24, w: 14, h: 0.3, rise: 3, out: 0.25, color: 'c8bda5' },
    { t: 'door', mass: 7, edge: 0, x: 24, y: 1.7, w: 1.6, h: 3, color: 'e8e4da' },
    { t: 'steps', mass: 7, edge: 0, x: 24, n: 9, w: 5, h: 1.7, out: 4, color: 'e4dfd2' },
    { t: 'dormers', near: 1, mass: 8, edge: 3, n: 1, w: 1.3, h: 1.4, in: 0.5, roof: 'round' },
    { t: 'dormers', near: 1, mass: 8, edge: 1, n: 1, w: 1.3, h: 1.4, in: 0.5, roof: 'round' },
    {
      t: 'chimneys',
      at: [[15.08,0.18,16.6,1.9,0.9,-21.1],[23.84,0.66,16.6,1.9,0.9,-21.1],[31.77,-2.4,16.6,1.9,0.9,-21.1],[39.7,-5.46,16.6,1.9,0.9,-21.1],[48.02,-8.88,16.6,1.9,0.9,-21.1]],
      color: 'a89f8b'
    },
    { t: 'chimneys', near: 1, at: [[47.3,-18.25,17,0.9,1.9,-21.1],[42.26,-31.31,17,0.9,1.9,-21.1]], color: 'a89f8b' },
    { t: 'finial', at: [2.65,21,14.52], h: 1.3, kind: 'cross', color: 'b3ab9a' }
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
