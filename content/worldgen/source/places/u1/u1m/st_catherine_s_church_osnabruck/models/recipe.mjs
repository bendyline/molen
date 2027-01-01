// St. Catherine's Church, Osnabrück: St. Katharinen in Osnabrück: a grey stone Gothic hall church behind a massive square west tower with a tall portal window, rows of small paired openings and a green copper spire rising past 100 metres.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_catherine_s_church_osnabruck',
  title: 'St. Catherine\'s Church, Osnabrück',
  anchor: [8.04274849,52.27318686],
  heading: 82.87498365,
  description: 'St. Katharinen in Osnabrück: a grey stone Gothic hall church behind a massive square west tower with a tall portal window, rows of small paired openings and a green copper spire rising past 100 metres.',
  estimates: ["Outline and wall positions follow the mapped building and 1 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [{"ring":[[-2.41,-15.59],[3.25,-15.26],[6.19,-19.67],[2.77,-23.23],[-1.83,-23.25],[-6.32,-19.76]]}]
};

const design = {
  front: 0,
  tone: { wall: '8f8a7c', trim: 'a9a392', roof: '4f5557', base: '74706a', glass: '2b333b', door: '3f3028' },
  mat: { wall: 'stone_ashlar', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-0.2,-4.2,12,30.6,0] },
      h: 20,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 57, over: 0.15, dir: 90 }
    },
    {
      of: { rect: [-0.3,-11,28,8.6,0] },
      h: 16.5,
      floors: 1,
      face: 'blank',
      faces: {
        "1": { style: 'gothic', bay: 5.4, w: 3.4, h: 0.72, sillAt: 0.14, lights: [3,4] },
        "3": { style: 'gothic', bay: 5.4, w: 3.4, h: 0.72, sillAt: 0.14, lights: [3,4] }
      },
      base: { h: 1.1, out: 0.2 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 62, over: 0.25, dir: 0, verge: 'coped', maxGable: 20 }
    },
    {
      of: { rect: [-0.3,-2.4,28.4,8.6,0] },
      h: 16.5,
      floors: 1,
      face: 'blank',
      faces: {
        "1": { style: 'gothic', bay: 5.4, w: 3.4, h: 0.72, sillAt: 0.14, lights: [3,4] },
        "3": { style: 'gothic', bay: 5.4, w: 3.4, h: 0.72, sillAt: 0.14, lights: [3,4] }
      },
      base: { h: 1.1, out: 0.2 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 62, over: 0.25, dir: 0, verge: 'coped', maxGable: 20 }
    },
    {
      of: { rect: [-0.3,6.2,28.6,8.6,0] },
      h: 16.5,
      floors: 1,
      face: 'blank',
      faces: {
        "1": { style: 'gothic', bay: 5.4, w: 3.4, h: 0.72, sillAt: 0.14, lights: [3,4] },
        "3": { style: 'gothic', bay: 5.4, w: 3.4, h: 0.72, sillAt: 0.14, lights: [3,4] }
      },
      base: { h: 1.1, out: 0.2 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 62, over: 0.25, dir: 0, verge: 'coped', maxGable: 20 }
    },
    {
      of: 'part:0',
      h: 20,
      floors: 1,
      face: { style: 'gothic', bay: 4, w: 2, h: 0.7, sillAt: 0.14, lights: [3,4] },
      base: { h: 1.1, out: 0.2 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 60, over: 0.3 }
    },
    {
      of: { rect: [-0.7,17.8,15.4,14.8,0] },
      y: 0,
      h: 57,
      floors: [17,11,10,10,9],
      face: 'blank',
      faces: {
        "0": {
          style: 'gothic',
          bay: 4.2,
          w: 1.5,
          h: 0.55,
          n: 3,
          sillAt: 0.2,
          lights: [2,2],
          rows: { "0": { w: 2.6, h: 0.56, n: 1, sillAt: 0.36, lights: [3,4] }, "1": { n: 2, w: 1, h: 0.45 }, "2": { n: 2, w: 1.3 } }
        },
        "1": {
          style: 'gothic',
          bay: 4.2,
          w: 1.5,
          h: 0.55,
          n: 3,
          sillAt: 0.2,
          lights: [2,2],
          rows: { "0": 'blank', "1": { n: 2, w: 1, h: 0.45 }, "2": { n: 2, w: 1.3 } }
        },
        "2": {
          style: 'gothic',
          bay: 4.2,
          w: 1.5,
          h: 0.55,
          n: 3,
          sillAt: 0.2,
          lights: [2,2],
          rows: { "0": 'blank', "1": 'blank', "2": 'blank' }
        },
        "3": {
          style: 'gothic',
          bay: 4.2,
          w: 1.5,
          h: 0.55,
          n: 3,
          sillAt: 0.2,
          lights: [2,2],
          rows: { "0": 'blank', "1": { n: 2, w: 1, h: 0.45 }, "2": { n: 2, w: 1.3 } }
        }
      },
      courses: [1,2,3,4],
      cornice: 'corbel',
      base: { h: 1.6, out: 0.3 },
      roof: { type: 'flat', parapet: 0.7 }
    }
  ],
  parts: [
    { t: 'buttresses', mass: 5, edges: [0,1,2,3], n: 2, w: 1.4, d: 1, h: 24 },
    { t: 'buttresses', mass: 1, edges: [1,3], n: 2, w: 1, d: 1.2, h: 15, pinnacle: 0.8 },
    { t: 'buttresses', mass: 2, edges: [1,3], n: 2, w: 1, d: 1.2, h: 15, pinnacle: 0.8 },
    { t: 'buttresses', mass: 3, edges: [1,3], n: 2, w: 1, d: 1.2, h: 15, pinnacle: 0.8 },
    { t: 'buttresses', mass: 4, edges: 'all', n: 1, w: 0.8, d: 0.9, h: 17 },
    { t: 'door', mass: 5, edge: 0, w: 3, h: 5, head: 'pointed', hood: 'pediment' },
    { t: 'turned', at: [-0.7,17.8], layers: [[57.4,9.6],[62,6.6],[69,5.3]], n: 4, deg: 45, color: '7ba593' },
    { t: 'turned', at: [-0.7,17.8], layers: [[66,5.6],[99,0.22]], n: 8, color: '7ba593' },
    { t: 'finial', at: [-0.7,17.8], y: 98.6, h: 3.6, kind: 'ball' }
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
