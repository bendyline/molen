// St. Peter's Church, Dortmund: St. Peter's in Dortmund: a brown sandstone Gothic hall church with a row of steep cross gables along each side, a polygonal choir and a square west tower carrying a very tall green octagonal spire.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_peter_s_church_dortmund',
  title: 'St. Peter\'s Church, Dortmund',
  anchor: [7.46038826,51.51461915],
  heading: 90,
  description: 'St. Peter\'s in Dortmund: a brown sandstone Gothic hall church with a row of steep cross gables along each side, a polygonal choir and a square west tower carrying a very tall green octagonal spire.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building and 1 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    {
      ring: [[-5.67,-17.59],[-2.33,-14.06],[2.32,-14.06],[5.48,-17.22],[5.48,-21.86],[2.32,-25.02],[-2.33,-25.21],[-5.67,-21.68]]
    }
  ],
  ground: {
    x: -16.7,
    z: -30.2,
    step: 6,
    nx: 7,
    h: [-1,-0.4,0,0.5,0.7,1,1.1,-1.1,-0.5,0,0.4,0.7,1,1.1,-1.3,-0.7,-0.1,0.3,0.7,1,1.1,-1.4,-0.8,-0.3,0.3,0.6,1,1.1,-1.6,-0.9,-0.4,0.2,0.6,0.9,1.1,-1.7,-1.1,-0.5,0.1,0.5,0.8,1,-1.9,-1.3,-0.6,-0.1,0.3,0.7,0.8,-2,-1.4,-0.8,-0.2,0.2,0.5,0.7,-2.1,-1.6,-1,-0.5,-0.1,0.3,0.5,-2.3,-1.7,-1.2,-0.7,-0.3,0,0.3,-2.4,-1.9,-1.3,-0.8,-0.5,-0.2,0,-2.5,-2,-1.5,-1,-0.7,-0.4,-0.2]
  }
};

const design = {
  front: 0,
  tone: { wall: 'a5815a', trim: 'bd9f76', roof: '5d514c', base: '7d6850', glass: '2e363f', door: '4a3424' },
  mat: { wall: 'stone_sandstone', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-0.2,-3.2,11,30.6,0] },
      h: 19.5,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 59, over: 0.15, dir: 90 }
    },
    {
      of: { rect: [-0.3,-6.9,22.6,8.5,0] },
      h: 14.6,
      floors: 1,
      face: 'blank',
      faces: {
        "1": { style: 'gothic', bay: 5, w: 3.2, h: 0.72, sillAt: 0.16, lights: [2,4] },
        "3": { style: 'gothic', bay: 5, w: 3.2, h: 0.72, sillAt: 0.16, lights: [2,4] }
      },
      base: { h: 1, out: 0.18 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 64, over: 0.25, dir: 0, verge: 'coped', maxGable: 20 }
    },
    {
      of: { rect: [-0.3,1.6,22.6,8.5,0] },
      h: 14.6,
      floors: 1,
      face: 'blank',
      faces: {
        "1": { style: 'gothic', bay: 5, w: 3.2, h: 0.72, sillAt: 0.16, lights: [2,4] },
        "3": { style: 'gothic', bay: 5, w: 3.2, h: 0.72, sillAt: 0.16, lights: [2,4] }
      },
      base: { h: 1, out: 0.18 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 64, over: 0.25, dir: 0, verge: 'coped', maxGable: 20 }
    },
    {
      of: { rect: [-0.3,10,22.6,8.5,0] },
      h: 14.6,
      floors: 1,
      face: 'blank',
      faces: {
        "1": { style: 'gothic', bay: 5, w: 3.2, h: 0.72, sillAt: 0.16, lights: [2,4] },
        "3": { style: 'gothic', bay: 5, w: 3.2, h: 0.72, sillAt: 0.16, lights: [2,4] }
      },
      base: { h: 1, out: 0.18 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 64, over: 0.25, dir: 0, verge: 'coped', maxGable: 20 }
    },
    {
      of: 'part:0',
      h: 19,
      floors: 1,
      face: { style: 'gothic', bay: 4, w: 1.9, h: 0.7, sillAt: 0.16, lights: [2,4] },
      base: { h: 1, out: 0.18 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 62, over: 0.3 }
    },
    {
      of: { rect: [-8.1,-14.7,4.6,6.8,0] },
      h: 7,
      floors: 1,
      face: { style: 'gothic', bay: 3, w: 1, h: 0.5 },
      roof: { type: 'gable', pitch: 45, over: 0.4, dir: 90 }
    },
    {
      of: { rect: [-0.4,19,13,13.6,0] },
      y: 0,
      h: 41,
      floors: [15,12,14],
      face: 'blank',
      faces: {
        "0": { style: 'gothic', bay: 4.6, w: 1.9, h: 0.6, n: 2, rows: { "1": { w: 1.1, h: 0.4 } } },
        "1": { style: 'gothic', bay: 4.6, w: 1.9, h: 0.6, n: 2, rows: { "0": 'blank', "1": { w: 1.1, h: 0.4 } } },
        "2": { style: 'gothic', bay: 4.6, w: 1.9, h: 0.6, n: 2, rows: { "0": 'blank', "1": 'blank' } },
        "3": { style: 'gothic', bay: 4.6, w: 1.9, h: 0.6, n: 2, rows: { "0": 'blank', "1": { w: 1.1, h: 0.4 } } }
      },
      courses: [1,2],
      cornice: 'corbel',
      base: { h: 1.4, out: 0.25 },
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'buttresses', mass: 6, edges: [0,1,2,3], n: 2, w: 1.3, d: 1.1, h: 27 },
    { t: 'buttresses', mass: 1, edges: [1,3], n: 2, w: 0.9, d: 1, h: 13.4, pinnacle: 0.8 },
    { t: 'buttresses', mass: 2, edges: [1,3], n: 2, w: 0.9, d: 1, h: 13.4, pinnacle: 0.8 },
    { t: 'buttresses', mass: 3, edges: [1,3], n: 2, w: 0.9, d: 1, h: 13.4, pinnacle: 0.8 },
    { t: 'buttresses', mass: 4, edges: [0,1,2,3,4,5,6,7], n: 1, w: 0.7, d: 0.8, h: 16 },
    { t: 'door', mass: 6, edge: 0, w: 3, h: 4.6, head: 'pointed', hood: true },
    { t: 'turned', at: [-0.4,19], layers: [[41.2,9.2],[45.6,5.9],[50,4.7]], n: 4, deg: 45, color: '5f8676' },
    { t: 'turned', at: [-0.4,23.9], layers: [[41.3,1.8],[44,1.6],[48.4,0.05]], n: 4, deg: 45, color: '699283' },
    { t: 'turned', at: [4.5,19], layers: [[41.3,1.8],[44,1.6],[48.4,0.05]], n: 4, deg: 45, color: '699283' },
    { t: 'turned', at: [-0.4,14.1], layers: [[41.3,1.8],[44,1.6],[48.4,0.05]], n: 4, deg: 45, color: '699283' },
    {
      t: 'turned',
      at: [-5.300000000000001,19],
      layers: [[41.3,1.8],[44,1.6],[48.4,0.05]],
      n: 4,
      deg: 45,
      color: '699283'
    },
    { t: 'turned', at: [-0.4,19], layers: [[48,5],[90,0.2]], n: 8, color: '6f9a88' },
    { t: 'finial', at: [-0.4,19], y: 89.6, h: 3, kind: 'ball' }
  ],
  bury: 0.99
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
