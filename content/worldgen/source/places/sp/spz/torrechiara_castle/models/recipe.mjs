// Torrechiara Castle: Hill castle near Parma with four tall square towers crowned by arcaded galleries and low tiled pyramid roofs, linked by ranges round a court and ringed by a lower curtain wall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'torrechiara_castle',
  title: 'Torrechiara Castle',
  anchor: [10.27371,44.655361],
  heading: 58,
  description: 'Hill castle near Parma with four tall square towers crowned by arcaded galleries and low tiled pyramid roofs, linked by ranges round a court and ringed by a lower curtain wall.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -47.2,
    z: -41.8,
    step: 6,
    nx: 18,
    h: [-4.1,-3.3,-2.6,-2,-1.5,-1.1,-1,-1,-1.5,-2,-2.6,-3.3,-3.8,-4.4,-5.1,-5.8,-6.6,-7.4,-3.9,-3.1,-2.4,-1.7,-1,-0.7,-0.5,-0.5,-0.7,-1.2,-1.9,-2.6,-3.3,-3.9,-4.5,-5.3,-6.1,-6.9,-3.7,-2.9,-2.3,-1.7,-1.1,-0.4,0,0,-0.2,-0.5,-1.1,-1.8,-2.6,-3.3,-3.9,-4.7,-5.5,-6.4,-3.6,-3,-2.3,-1.7,-1.2,-0.6,0,0.5,0.4,0,-0.5,-1.2,-2,-2.7,-3.4,-4.2,-4.9,-5.9,-3.6,-3.1,-2.5,-2,-1.5,-1,-0.4,0.2,0.6,0.6,0.1,-0.7,-1.5,-2.2,-3,-3.7,-4.5,-5.4,-3.9,-3.3,-2.8,-2.4,-1.9,-1.3,-0.7,-0.1,0.3,0.6,0.5,-0.2,-1,-1.8,-2.5,-3.3,-4.2,-5.1,-4.2,-3.5,-3.2,-2.8,-2.4,-1.8,-1.2,-0.4,0.3,0.6,0.5,0.1,-0.5,-1.3,-2.1,-3,-3.9,-4.8,-4.5,-3.9,-3.5,-3.1,-2.8,-2.3,-1.6,-0.7,0.1,0.7,0.8,0.5,-0.2,-1,-1.8,-2.8,-3.7,-4.5,-4.9,-4.3,-3.8,-3.4,-3,-2.6,-1.9,-1,-0.3,0.3,0.8,0.8,0.1,-0.7,-1.6,-2.5,-3.4,-4.3,-5.4,-4.8,-4.3,-3.8,-3.3,-2.9,-2.3,-1.5,-0.6,0.1,0.5,0.4,0.2,-0.5,-1.6,-2.5,-3.3,-4,-6,-5.3,-4.8,-4.4,-3.9,-3.4,-2.8,-2.1,-1.3,-0.3,0,0,-0.3,-0.9,-1.6,-2.5,-3.3,-4.1,-6.7,-6,-5.5,-4.9,-4.5,-4,-3.5,-2.9,-2.2,-1.5,-0.9,-0.5,-0.9,-1.5,-2.1,-2.7,-3.4,-4.2,-7.3,-6.7,-6.2,-5.6,-5.2,-4.7,-4.2,-3.6,-3,-2.5,-1.9,-1.7,-1.7,-2,-2.6,-3.2,-3.8,-4.4,-8.1,-7.4,-6.8,-6.3,-5.8,-5.3,-4.8,-4.3,-3.8,-3.3,-2.9,-2.7,-2.7,-2.8,-3.1,-3.6,-4.2,-4.8,-8.7,-8.1,-7.5,-6.8,-6.3,-5.8,-5.3,-4.9,-4.5,-4,-3.6,-3.4,-3.3,-3.4,-3.7,-4,-4.5,-5.1,-9.4,-8.7,-8.1,-7.4,-6.8,-6.2,-5.7,-5.3,-4.9,-4.6,-4.3,-4,-4,-4,-4.1,-4.5,-5,-5.5,-9.9,-9.3,-8.6,-8,-7.3,-6.7,-6.2,-5.8,-5.4,-5.1,-4.8,-4.6,-4.5,-4.5,-4.7,-5,-5.4,-6]
  }
};

const design = {
  tone: { wall: 'bda17c', trim: 'cbb28c', roof: 'a9674a', base: '9c8568', glass: '2e2a26', door: '4a3626' },
  mat: { wall: 'stone_sandstone', roof: 'tile_ceramic', trim: 'stone_sandstone', base: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-2,-21.6,44,18.4,0] },
      h: 14,
      floors: [4.6,4.6,4.8],
      face: {
        style: 'arched',
        bay: 4.2,
        w: 1.1,
        h: 0.42,
        rows: { "0": 'slits', "2": { style: 'arched', bay: 3, w: 1.3, h: 0.55, surround: 'none' } }
      },
      cornice: 'corbel',
      base: { h: 2, out: 0.5 },
      roof: { type: 'gable', pitch: 20, over: 0.6, dir: 0 }
    },
    {
      of: { rect: [-19,2,21,30,0] },
      h: 13.6,
      floors: [4.6,4.6,4.8],
      face: {
        style: 'arched',
        bay: 4.2,
        w: 1.1,
        h: 0.42,
        rows: { "0": 'slits', "2": { style: 'arched', bay: 3, w: 1.3, h: 0.55, surround: 'none' } }
      },
      cornice: 'corbel',
      base: { h: 2, out: 0.5 },
      roof: { type: 'gable', pitch: 20, over: 0.6, dir: 90 }
    },
    {
      of: { rect: [-2,23.6,45,16.4,-3] },
      h: 13,
      floors: [4.6,4.6,4.8],
      face: {
        style: 'arched',
        bay: 4.2,
        w: 1.1,
        h: 0.42,
        rows: { "0": 'slits', "2": { style: 'arched', bay: 3, w: 1.3, h: 0.55, surround: 'none' } }
      },
      cornice: 'corbel',
      base: { h: 2, out: 0.5 },
      roof: { type: 'gable', pitch: 20, over: 0.6, dir: -3 }
    },
    {
      of: { rect: [13,-1,12,30,0] },
      h: 13.3,
      floors: [4.6,4.6,4.8],
      face: {
        style: 'arched',
        bay: 4.2,
        w: 1.1,
        h: 0.42,
        rows: { "0": 'slits', "2": { style: 'arched', bay: 3, w: 1.3, h: 0.55, surround: 'none' } }
      },
      cornice: 'corbel',
      base: { h: 2, out: 0.5 },
      roof: { type: 'gable', pitch: 20, over: 0.6, dir: 90 }
    },
    {
      of: { rect: [-29.7,-30.6,12,11.6,0] },
      h: 26,
      floors: [7,6,6,7],
      y: 0.02,
      face: {
        style: 'slits',
        bay: 4,
        w: 0.6,
        h: 0.35,
        rows: { "2": { style: 'arched', bay: 4, w: 1, h: 0.4 }, "3": { style: 'arched', bay: 3.6, w: 1.1, h: 0.45 } }
      },
      base: { h: 3, out: 0.7 },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-29.7,-30.6,13.6,13.2,0] },
      y: 26,
      h: 5.2,
      floors: 1,
      face: { style: 'arched', bay: 2.5, w: 1.25, h: 0.6, sillAt: 0.22, surround: 'none', glass: '2a2320' },
      cornice: 'corbel',
      base: false,
      roof: { type: 'pyramid', rise: 4, over: 0.9, finial: 'ball' },
      courses: false
    },
    {
      of: { rect: [19,-30,11,11,0] },
      h: 23,
      floors: [7,6,6,4],
      y: 0.02,
      face: {
        style: 'slits',
        bay: 4,
        w: 0.6,
        h: 0.35,
        rows: { "2": { style: 'arched', bay: 4, w: 1, h: 0.4 }, "3": { style: 'arched', bay: 3.6, w: 1.1, h: 0.45 } }
      },
      base: { h: 3, out: 0.7 },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [19,-30,12.6,12.6,0] },
      y: 23,
      h: 5.2,
      floors: 1,
      face: { style: 'arched', bay: 2.5, w: 1.25, h: 0.6, sillAt: 0.22, surround: 'none', glass: '2a2320' },
      cornice: 'corbel',
      base: false,
      roof: { type: 'pyramid', rise: 4, over: 0.9, finial: 'ball' },
      courses: false
    },
    {
      of: { rect: [26.5,13,13,13,0] },
      h: 27.5,
      floors: [7,6,6,8.5],
      y: 0.02,
      face: {
        style: 'slits',
        bay: 4,
        w: 0.6,
        h: 0.35,
        rows: { "2": { style: 'arched', bay: 4, w: 1, h: 0.4 }, "3": { style: 'arched', bay: 3.6, w: 1.1, h: 0.45 } }
      },
      base: { h: 3, out: 0.7 },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [26.5,13,14.6,14.6,0] },
      y: 27.5,
      h: 5.2,
      floors: 1,
      face: { style: 'arched', bay: 2.5, w: 1.25, h: 0.6, sillAt: 0.22, surround: 'none', glass: '2a2320' },
      cornice: 'corbel',
      base: false,
      roof: { type: 'pyramid', rise: 4, over: 0.9, finial: 'ball' },
      courses: false
    },
    {
      of: { rect: [-23.5,29.5,12.4,12.4,0] },
      h: 21,
      floors: [7,6,6,2],
      y: 0.02,
      face: {
        style: 'slits',
        bay: 4,
        w: 0.6,
        h: 0.35,
        rows: { "2": { style: 'arched', bay: 4, w: 1, h: 0.4 }, "3": { style: 'arched', bay: 3.6, w: 1.1, h: 0.45 } }
      },
      base: { h: 3, out: 0.7 },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-23.5,29.5,14,14,0] },
      y: 21,
      h: 5.2,
      floors: 1,
      face: { style: 'arched', bay: 2.5, w: 1.25, h: 0.6, sillAt: 0.22, surround: 'none', glass: '2a2320' },
      cornice: 'corbel',
      base: false,
      roof: { type: 'pyramid', rise: 4, over: 0.9, finial: 'ball' },
      courses: false
    }
  ],
  parts: [
    { t: 'relief', mass: 5, edges: 'all', y: 0, h: 0.7, w: 13.4, d: 0.25, color: '8d775a' },
    { t: 'relief', mass: 7, edges: 'all', y: 0, h: 0.7, w: 12.4, d: 0.25, color: '8d775a' },
    { t: 'relief', mass: 9, edges: 'all', y: 0, h: 0.7, w: 14.4, d: 0.25, color: '8d775a' },
    { t: 'relief', mass: 11, edges: 'all', y: 0, h: 0.7, w: 13.8, d: 0.25, color: '8d775a' },
    {
      t: 'wall',
      path: [[-33,-18],[-36,0],[-40,44],[-10,46],[34,42],[47,24],[42,2],[33,-6]],
      h: 8.5,
      thick: 1.4,
      crenel: true,
      color: 'a89274'
    },
    {
      t: 'tower',
      at: [-40,44],
      w: 6,
      n: 8,
      h: 11,
      stages: [1],
      belfry: false,
      top: 'pyramid',
      topH: 2.6,
      topColor: 'a9674a'
    },
    {
      t: 'tower',
      at: [34,42],
      w: 6,
      n: 8,
      h: 11,
      stages: [1],
      belfry: false,
      top: 'pyramid',
      topH: 2.6,
      topColor: 'a9674a'
    },
    {
      t: 'tower',
      at: [47,24],
      w: 6,
      n: 8,
      h: 11,
      stages: [1],
      belfry: false,
      top: 'pyramid',
      topH: 2.6,
      topColor: 'a9674a'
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
