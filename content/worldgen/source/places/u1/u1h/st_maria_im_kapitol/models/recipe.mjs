// St. Maria im Kapitol: Romanesque basilica in Cologne whose choir ends in three equal rounded apses round the crossing, with two octagonal stair turrets at the west end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_maria_im_kapitol',
  title: 'St. Maria im Kapitol',
  anchor: [6.9584144,50.93457062],
  heading: 71.56505118,
  description: 'Romanesque basilica in Cologne whose choir ends in three equal rounded apses round the crossing, with two octagonal stair turrets at the west end.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building and 10 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    { ring: [[0.11,34.93],[14.45,-13.45],[-10.54,-21.18],[-24.65,27.08]] },
    {
      ring: [[-3.46,27.19],[10.76,-20.83],[-3.11,-25.05],[-17.32,22.97],[-15.48,23.39],[-19.06,35.28],[-9,38.44],[-5.42,26.54]]
    },
    {
      ring: [[-17.5,22.91],[-19.83,22.14],[-22.15,23.14],[-22.92,25.47],[-21.67,27.67],[-19.11,28.32],[-17.03,27.43],[-16.25,25.11]]
    },
    {
      ring: [[-0.96,28.02],[-3.35,27.43],[-5.66,28.44],[-6.26,30.82],[-4.95,32.85],[-2.63,33.62],[-0.55,32.73],[0.23,30.4]]
    },
    { ring: [[-1.74,33.92],[-0.07,28.32],[-17.5,22.91],[-19.11,28.32]] },
    { ring: [[0.23,34.58],[1.89,28.98],[-0.07,28.32],[-1.74,33.92]] },
    { ring: [[-12.51,-24.81],[-11.08,-29.7],[-15.96,-31.12],[-17.33,-26.41]] },
    { ring: [[23.2,-14.1],[24.57,-18.81],[19.75,-20.41],[18.32,-15.53]] },
    { ring: [[-6.2,-28.26],[-4.78,-33.14],[-9.47,-34.52],[-11.08,-29.7]] },
    { ring: [[43.31,7.08],[45.93,-1.37],[25.75,-7.5],[25.76,-5.12],[24.8,-1.66],[23.2,0.77]] }
  ],
  ground: {
    x: -29.6,
    z: -42.1,
    step: 6,
    nx: 15,
    h: [-1.7,-1.7,-1.6,-1.5,-1.4,-1.4,-1.4,-1.4,-1.4,-1.4,-1.4,-1.5,-1.5,-1.6,-1.7,-1.5,-1.5,-1.4,-1.3,-1.3,-1.2,-1.2,-1.2,-1.2,-1.2,-1.2,-1.2,-1.3,-1.4,-1.5,-1.3,-1.3,-1.2,-1.1,-1.1,-1,-0.9,-0.9,-0.9,-0.9,-0.9,-0.9,-1,-1.1,-1.3,-1.1,-1,-1,-1,-0.9,-0.8,-0.7,-0.7,-0.7,-0.7,-0.7,-0.7,-0.8,-0.9,-1.1,-0.9,-0.8,-0.8,-0.8,-0.7,-0.6,-0.6,-0.5,-0.5,-0.5,-0.5,-0.5,-0.6,-0.7,-0.9,-0.7,-0.7,-0.6,-0.6,-0.5,-0.4,-0.4,-0.3,-0.3,-0.2,-0.3,-0.3,-0.4,-0.5,-0.7,-0.6,-0.5,-0.5,-0.4,-0.3,-0.2,-0.1,-0.1,0,-0.1,-0.1,-0.2,-0.2,-0.4,-0.5,-0.5,-0.4,-0.3,-0.2,-0.1,0,0.1,0.1,0.1,0.1,0.1,0,0,-0.2,-0.3,-0.3,-0.2,-0.1,0,0.1,0.2,0.3,0.3,0.3,0.3,0.3,0.3,0.2,0,-0.1,-0.1,0,0.1,0.2,0.3,0.4,0.4,0.4,0.5,0.5,0.5,0.4,0.3,0.2,0.1,0.2,0.2,0.3,0.4,0.5,0.6,0.6,0.6,0.6,0.7,0.6,0.6,0.5,0.3,0.2,0.4,0.5,0.5,0.6,0.7,0.7,0.8,0.8,0.8,0.8,0.8,0.7,0.6,0.5,0.2,0.7,0.7,0.7,0.8,0.9,0.9,1,1,1,1,0.9,0.8,0.7,0.5,0.3,0.9,0.9,1,1,1.1,1.2,1.2,1.2,1.1,1.1,1.1,0.9,0.7,0.5,0.3,1.2,1.2,1.2,1.3,1.3,1.4,1.4,1.3,1.3,1.2,1.2,1,0.8,0.6,0.4,1.4,1.4,1.5,1.5,1.5,1.6,1.5,1.5,1.4,1.3,1.2,1.1,0.9,0.6,0.4]
  }
};

const design = {
  tone: { wall: 'cbb795', trim: 'a9745c', roof: '6a6e74', base: '8d8272', glass: '343a40', door: '5a3d28' },
  mat: { wall: 'stone_sandstone', trim: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: 'part:0',
      h: 9.5,
      floors: 1,
      face: { style: 'romanesque', bay: 4.6, w: 1.3, h: 0.45 },
      pilasters: { bay: 4.6, w: 0.5, d: 0.16 },
      cornice: 'corbel',
      roof: { type: 'hip', rise: 3, over: 0.3 }
    },
    {
      of: 'part:1',
      h: 17,
      floors: [12,5],
      face: { style: 'romanesque', bay: 4.4, w: 1.4, h: 0.66, rows: { "0": 'blank' } },
      cornice: 'corbel',
      roof: { type: 'gable', rise: 6.6, over: 0.4 }
    },
    {
      of: { ring: [[-20.6,-19.6],[-18.1,-28],[19.6,-16.6],[17.1,-8.2]] },
      h: 17.6,
      floors: [11,6.6],
      face: { style: 'romanesque', bay: 4.4, w: 1.4, rows: { "0": 'blank' } },
      cornice: 'corbel',
      roof: { type: 'gable', rise: 6.2, over: 0.3, maxGable: 20 }
    },
    {
      of: { ring: [[-2.3,-0.9],[6.2,-28.6],[-6.4,-32.4],[-14.9,-4.7]] },
      h: 17.3,
      floors: [11,6.3],
      face: { style: 'romanesque', bay: 4.4, w: 1.4, rows: { "0": 'blank' } },
      cornice: 'corbel',
      roof: { type: 'gable', rise: 6.4, over: 0.3 }
    },
    {
      of: { circle: [-13.2,-14.9,12.1,14,0] },
      h: 10.5,
      floors: [3.6,6.9],
      face: {
        style: 'romanesque',
        bay: 3.6,
        w: 1.5,
        h: 0.62,
        sillAt: 0.2,
        rows: { "0": { style: 'arched', bay: 3.6, w: 1.8, h: 0.4, glass: '3a3530' } }
      },
      pilasters: { bay: 3.6, w: 0.45, d: 0.18, color: 'a5705a', near: 2 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'cone', rise: 4.2, color: 'b9bfc2' }
    },
    {
      of: { circle: [13.6,-6.9,12.1,14,0] },
      h: 10.5,
      floors: [3.6,6.9],
      face: {
        style: 'romanesque',
        bay: 3.6,
        w: 1.5,
        h: 0.62,
        sillAt: 0.2,
        rows: { "0": { style: 'arched', bay: 3.6, w: 1.8, h: 0.4, glass: '3a3530' } }
      },
      pilasters: { bay: 3.6, w: 0.45, d: 0.18, color: 'a5705a', near: 2 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'cone', rise: 4.2, color: 'b9bfc2' }
    },
    {
      of: { circle: [4.6,-25.9,12.1,14,0] },
      h: 10.5,
      floors: [3.6,6.9],
      face: {
        style: 'romanesque',
        bay: 3.6,
        w: 1.5,
        h: 0.62,
        sillAt: 0.2,
        rows: { "0": { style: 'arched', bay: 3.6, w: 1.8, h: 0.4, glass: '3a3530' } }
      },
      pilasters: { bay: 3.6, w: 0.45, d: 0.18, color: 'a5705a', near: 2 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'cone', rise: 4.2, color: 'b9bfc2' }
    },
    {
      of: { circle: [4.6,-25.9,7.2,12,0] },
      h: 19,
      floors: [11,4.8,3.2],
      y: 0.03,
      face: {
        style: 'romanesque',
        bay: 3.2,
        w: 1.3,
        h: 0.66,
        rows: { "0": 'blank', "2": { style: 'romanesque', bay: 1.5, w: 0.8, h: 0.62, surround: 'none', glass: '2e2a26' } }
      },
      courses: [2],
      cornice: 'corbel',
      roof: { type: 'cone', rise: 5.2, color: 'b9bfc2', finial: 'ball' }
    },
    {
      of: { circle: [-13.7,-14.9,6.9,12,0] },
      h: 19,
      floors: [11,4.8,3.2],
      y: 0.03,
      face: {
        style: 'romanesque',
        bay: 3.2,
        w: 1.3,
        h: 0.66,
        rows: { "0": 'blank', "2": { style: 'romanesque', bay: 1.5, w: 0.8, h: 0.62, surround: 'none', glass: '2e2a26' } }
      },
      courses: [2],
      cornice: 'corbel',
      roof: { type: 'cone', rise: 5.2, color: 'b9bfc2', finial: 'ball' }
    },
    {
      of: { circle: [13.8,-6.8,7.1,12,0] },
      h: 19,
      floors: [11,4.8,3.2],
      y: 0.03,
      face: {
        style: 'romanesque',
        bay: 3.2,
        w: 1.3,
        h: 0.66,
        rows: { "0": 'blank', "2": { style: 'romanesque', bay: 1.5, w: 0.8, h: 0.62, surround: 'none', glass: '2e2a26' } }
      },
      courses: [2],
      cornice: 'corbel',
      roof: { type: 'cone', rise: 5.2, color: 'b9bfc2', finial: 'ball' }
    },
    {
      of: 'part:2',
      h: 27,
      floors: [9,6,6,6],
      y: 0.02,
      face: {
        style: 'romanesque',
        bay: 3,
        w: 0.9,
        h: 0.5,
        rows: { "0": 'blank', "3": { style: 'romanesque', bay: 2, w: 1, h: 0.6 } }
      },
      courses: [2,3],
      cornice: 'corbel',
      roof: { type: 'spire', rise: 6.5, color: '6a6e74', finial: 'cross' }
    },
    {
      of: 'part:3',
      h: 27,
      floors: [9,6,6,6],
      y: 0.02,
      face: {
        style: 'romanesque',
        bay: 3,
        w: 0.9,
        h: 0.5,
        rows: { "0": 'blank', "3": { style: 'romanesque', bay: 2, w: 1, h: 0.6 } }
      },
      courses: [2,3],
      cornice: 'corbel',
      roof: { type: 'spire', rise: 6.5, color: '6a6e74', finial: 'cross' }
    },
    {
      of: 'part:4',
      h: 19,
      floors: [9,5,5],
      face: { style: 'romanesque', bay: 3.6, w: 1.3 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 40 }
    },
    { of: 'part:5', near: 1, h: 12, floors: 2, face: 'romanesque', roof: { type: 'gable', pitch: 35 } },
    {
      of: 'part:6',
      near: 1,
      h: 12.6,
      floors: 2,
      y: 0.04,
      face: { style: 'romanesque', bay: 2.4, w: 1.2 },
      cornice: 'corbel',
      roof: { type: 'pyramid', rise: 4, color: '6a6e74' }
    },
    {
      of: 'part:7',
      near: 1,
      h: 12.6,
      floors: 2,
      y: 0.04,
      face: { style: 'romanesque', bay: 2.4, w: 1.2 },
      cornice: 'corbel',
      roof: { type: 'pyramid', rise: 4, color: '6a6e74' }
    },
    {
      of: 'part:8',
      near: 1,
      h: 12.6,
      floors: 2,
      y: 0.04,
      face: { style: 'romanesque', bay: 2.4, w: 1.2 },
      cornice: 'corbel',
      roof: { type: 'pyramid', rise: 4, color: '6a6e74' }
    },
    {
      of: 'part:9',
      near: 1,
      h: 7,
      floors: 2,
      face: { style: 'romanesque', bay: 3.6, w: 1.1 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 34 }
    }
  ],
  parts: [{"t":"door","mass":12,"edge":0,"w":2.2,"h":4,"head":"round"}],
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
