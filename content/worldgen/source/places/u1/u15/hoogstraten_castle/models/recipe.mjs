// Hoogstraten Castle: Gelmelslot, Hoogstraten Castle: a moated polygon of brick ranges with steep slate roofs round a wide court, with one massive round tower crowned by a dome and lantern beside the entrance and small round turrets at corners.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hoogstraten_castle',
  title: 'Hoogstraten Castle',
  anchor: [4.780751,51.4021966],
  heading: 26,
  description: 'Gelmelslot, Hoogstraten Castle: a moated polygon of brick ranges with steep slate roofs round a wide court, with one massive round tower crowned by a dome and lantern beside the entrance and small round turrets at corners.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -68,
    z: -82.3,
    step: 7,
    nx: 21,
    h: [-1.9,-1.8,-1.7,-1.6,-1.6,-1.5,-1.4,-1.4,-1.4,-1.3,-1.3,-1.3,-1.3,-1.3,-1.2,-1.2,-1.2,-1.1,-1.1,-1,-1,-1.7,-1.6,-1.6,-1.5,-1.4,-1.3,-1.2,-1.2,-1.2,-1.2,-1.1,-1.1,-1.1,-1.1,-1.1,-1,-1.1,-1,-1,-0.9,-0.9,-1.6,-1.5,-1.4,-1.3,-1.2,-1.2,-1.1,-1,-1,-1,-1,-1,-1,-1,-0.9,-0.9,-0.9,-0.9,-0.9,-0.9,-0.8,-1.4,-1.3,-1.2,-1.2,-1.1,-1,-0.9,-0.8,-0.8,-0.8,-0.8,-0.8,-0.8,-0.8,-0.8,-0.8,-0.8,-0.9,-0.8,-0.8,-0.7,-1.2,-1.1,-1.1,-1,-0.9,-0.8,-0.8,-0.7,-0.6,-0.6,-0.6,-0.7,-0.7,-0.7,-0.6,-0.7,-0.7,-0.7,-0.7,-0.7,-0.7,-1.1,-1,-0.9,-0.8,-0.8,-0.7,-0.6,-0.5,-0.4,-0.4,-0.5,-0.5,-0.6,-0.6,-0.5,-0.5,-0.6,-0.6,-0.6,-0.6,-0.6,-0.9,-0.8,-0.7,-0.7,-0.6,-0.5,-0.4,-0.4,-0.4,-0.3,-0.4,-0.4,-0.5,-0.5,-0.4,-0.4,-0.5,-0.5,-0.4,-0.4,-0.5,-0.7,-0.7,-0.6,-0.5,-0.4,-0.4,-0.3,-0.3,-0.3,-0.2,-0.2,-0.3,-0.3,-0.4,-0.4,-0.3,-0.4,-0.4,-0.4,-0.3,-0.4,-0.6,-0.5,-0.4,-0.4,-0.3,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.5,-0.4,-0.4,-0.3,-0.2,-0.1,-0.1,-0.2,-0.1,-0.1,-0.1,-0.2,-0.1,-0.2,-0.2,-0.2,-0.3,-0.2,-0.2,-0.2,-0.3,-0.4,-0.3,-0.3,-0.2,-0.2,0,0,-0.1,0,0,-0.1,-0.1,-0.1,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,-0.3,-0.2,-0.2,-0.2,-0.1,0,0,0,0,0,0,0,-0.1,-0.1,-0.2,-0.2,-0.2,-0.2,-0.2,-0.1,-0.1,-0.2,-0.2,-0.1,-0.1,0,0,0,0,0,0,0,0,-0.1,-0.2,-0.2,-0.2,-0.2,-0.2,-0.1,-0.1,0,-0.2,-0.2,-0.1,0,0,0,0,0,0,0,0,0,-0.1,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,-0.1,0,-0.2,-0.2,-0.1,0,0,0,0,0,0,0,0,-0.1,-0.1,-0.2,-0.2,-0.2,-0.2,-0.1,-0.1,0,0,-0.2,-0.2,-0.2,-0.1,0,0,0,0,-0.1,-0.1,-0.1,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,-0.1,0,0,-0.2,-0.2,-0.2,-0.1,0,0,-0.1,-0.1,-0.1,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,-0.1,0,0,-0.2,-0.2,-0.2,-0.2,-0.1,-0.1,-0.1,-0.2,-0.2,-0.3,-0.3,-0.3,-0.2,-0.3,-0.3,-0.3,-0.2,-0.2,-0.2,-0.1,0,-0.2,-0.2,-0.2,-0.2,-0.1,-0.2,-0.2,-0.2,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.2,-0.2,-0.2,-0.1,0,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.2,-0.2,-0.1,0,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,-0.2,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.2,-0.1,-0.1,0,-0.1,-0.1,-0.2,-0.2,-0.2,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.4,-0.4,-0.3,-0.3,-0.3,-0.3,-0.2,-0.1,0,0,-0.1,-0.2,-0.2,-0.2,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.4,-0.4,-0.4,-0.3,-0.3,-0.3,-0.2,-0.2,-0.1,0,0,-0.1,-0.1,-0.1,-0.2,-0.2,-0.3,-0.3,-0.3,-0.3,-0.3,-0.4,-0.4,-0.3,-0.3,-0.3,-0.3,-0.2,-0.1,-0.1,0,0,0,0,-0.1,-0.1,-0.2,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.2,-0.1,-0.1,0]
  }
};

const design = {
  front: 0,
  tone: { wall: '96674c', trim: 'd8d0bc', base: '7a7266', roof: '555a62', glass: '343a40', door: '3c2c20' },
  mat: { wall: 'brick', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { ring: [[-57.1,4.5],[-22.8,48.9],[-17.4,41.3],[-48.7,0.8]] },
      h: 11,
      floors: 3,
      face: { style: 'classical', bay: 4.2, w: 1.3, h: 0.56, lights: [2,3], surround: 'flat', trim: 'd8d0bc', frame: 'e6e2d6' },
      courses: [1],
      courseColor: 'd8d0bc',
      cornice: 'simple',
      corniceColor: 'd8d0bc',
      roof: { type: 'gable', pitch: 46, dir: 52.3, over: 0.3 }
    },
    {
      of: { ring: [[-10,55.5],[25.3,67.6],[20.5,55.5],[-8.3,45.6]] },
      h: 11,
      floors: 3,
      face: { style: 'classical', bay: 4.2, w: 1.3, h: 0.56, lights: [2,3], surround: 'flat', trim: 'd8d0bc', frame: 'e6e2d6' },
      courses: [1],
      courseColor: 'd8d0bc',
      cornice: 'simple',
      corniceColor: 'd8d0bc',
      roof: { type: 'gable', pitch: 46, dir: 18.9, over: 0.3 }
    },
    {
      of: { ring: [[25.3,67.6],[43.1,34],[33.1,24.1],[20.5,55.5]] },
      h: 11,
      floors: 3,
      face: { style: 'classical', bay: 4.2, w: 1.3, h: 0.56, lights: [2,3], surround: 'flat', trim: 'd8d0bc', frame: 'e6e2d6' },
      courses: [1],
      courseColor: 'd8d0bc',
      cornice: 'simple',
      corniceColor: 'd8d0bc',
      roof: { type: 'gable', pitch: 46, dir: -62.1, over: 0.3 }
    },
    {
      of: { ring: [[43.1,34],[61.6,-2.8],[49.1,-1.7],[33.1,24.1]] },
      h: 11,
      floors: 3,
      face: { style: 'classical', bay: 4.2, w: 1.3, h: 0.56, lights: [2,3], surround: 'flat', trim: 'd8d0bc', frame: 'e6e2d6' },
      courses: [1],
      courseColor: 'd8d0bc',
      cornice: 'simple',
      corniceColor: 'd8d0bc',
      roof: { type: 'gable', pitch: 46, dir: -63.3, over: 0.3 }
    },
    {
      of: { ring: [[61.6,-2.8],[54.8,-39.3],[44.5,-33.2],[49.1,-1.7]] },
      h: 11,
      floors: 3,
      face: { style: 'classical', bay: 4.2, w: 1.3, h: 0.56, lights: [2,3], surround: 'flat', trim: 'd8d0bc', frame: 'e6e2d6' },
      courses: [1],
      courseColor: 'd8d0bc',
      cornice: 'simple',
      corniceColor: 'd8d0bc',
      roof: { type: 'gable', pitch: 46, dir: -100.6, over: 0.3 }
    },
    {
      of: { ring: [[54.8,-39.3],[29.4,-66.7],[22.6,-56.8],[44.5,-33.2]] },
      h: 11,
      floors: 3,
      face: { style: 'classical', bay: 4.2, w: 1.3, h: 0.56, lights: [2,3], surround: 'flat', trim: 'd8d0bc', frame: 'e6e2d6' },
      courses: [1],
      courseColor: 'd8d0bc',
      cornice: 'simple',
      corniceColor: 'd8d0bc',
      roof: { type: 'gable', pitch: 46, dir: -132.8, over: 0.3 }
    },
    {
      of: { ring: [[29.4,-66.7],[-0.5,-77.4],[-0.3,-65.1],[22.6,-56.8]] },
      h: 11,
      floors: 3,
      face: { style: 'classical', bay: 4.2, w: 1.3, h: 0.56, lights: [2,3], surround: 'flat', trim: 'd8d0bc', frame: 'e6e2d6' },
      courses: [1],
      courseColor: 'd8d0bc',
      cornice: 'simple',
      corniceColor: 'd8d0bc',
      roof: { type: 'gable', pitch: 46, dir: -160.3, over: 0.3 }
    },
    {
      of: { ring: [[-6.2,-76.9],[-41.4,-50.4],[-31.9,-43.2],[-3.7,-64.4]] },
      h: 11,
      floors: 3,
      face: { style: 'classical', bay: 4.2, w: 1.3, h: 0.56, lights: [2,3], surround: 'flat', trim: 'd8d0bc', frame: 'e6e2d6' },
      courses: [1],
      courseColor: 'd8d0bc',
      cornice: 'simple',
      corniceColor: 'd8d0bc',
      roof: { type: 'gable', pitch: 46, dir: 143, over: 0.3 }
    },
    {
      of: { ring: [[-41.4,-50.4],[-59.2,-4],[-48.7,-5],[-31.9,-43.2]] },
      h: 11,
      floors: 3,
      face: { style: 'classical', bay: 4.2, w: 1.3, h: 0.56, lights: [2,3], surround: 'flat', trim: 'd8d0bc', frame: 'e6e2d6' },
      courses: [1],
      courseColor: 'd8d0bc',
      cornice: 'simple',
      corniceColor: 'd8d0bc',
      roof: { type: 'gable', pitch: 46, dir: 111, over: 0.3 }
    },
    {
      of: { ring: [[-59.2,-4],[-57.1,4.5],[-48.7,0.8],[-48.7,-5]] },
      h: 11,
      floors: 3,
      face: { style: 'classical', bay: 4.2, w: 1.3, h: 0.56, lights: [2,3], surround: 'flat', trim: 'd8d0bc', frame: 'e6e2d6' },
      courses: [1],
      courseColor: 'd8d0bc',
      cornice: 'simple',
      corniceColor: 'd8d0bc',
      roof: { type: 'gable', pitch: 46, dir: 76.1, over: 0.3 }
    },
    {
      of: { ring: [[-22.8,48.9],[-10,55.5],[-8.3,45.6],[-17.4,41.3]] },
      h: 11,
      floors: 3,
      face: { style: 'classical', bay: 4.2, w: 1.3, h: 0.56, lights: [2,3], surround: 'flat', trim: 'd8d0bc', frame: 'e6e2d6' },
      courses: [1],
      cornice: 'simple',
      corniceColor: 'd8d0bc',
      roof: { type: 'hip', pitch: 46 }
    },
    {
      of: { ring: [[-0.5,-77.4],[-6.2,-76.9],[-3.7,-64.4],[-0.3,-65.1]] },
      h: 11,
      floors: 3,
      face: { style: 'classical', bay: 4.2, w: 1.3, h: 0.56, lights: [2,3], surround: 'flat', trim: 'd8d0bc', frame: 'e6e2d6' },
      courses: [1],
      cornice: 'simple',
      corniceColor: 'd8d0bc',
      roof: { type: 'hip', pitch: 46 }
    },
    {
      of: { circle: [-17,53.4,6.4,12,0] },
      y: 0.02,
      h: 25,
      floors: 5,
      face: { style: 'classical', bay: 6, w: 1.4, h: 0.56, lights: [2,3], surround: 'flat', trim: 'd8d0bc', frame: 'e6e2d6' },
      courses: [2,4],
      courseColor: 'd8d0bc',
      cornice: 'classical',
      corniceColor: 'd8d0bc',
      roof: { type: 'dome', rise: 6.2, over: 0.4 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-17,53.4],
      r: 1.9,
      n: 8,
      y: 30.6,
      h: 3.4,
      belfry: { n: 1, w: 0.9, h: 0.65 },
      top: 'onion',
      topH: 3.2,
      topColor: '555a62',
      finial: 'spire',
      color: 'd8d0bc'
    },
    {
      t: 'tower',
      near: 1,
      at: [21.2,76],
      r: 3.6,
      n: 'round',
      h: 15,
      stages: [1,1,1],
      shrink: 1,
      belfry: { n: 1, w: 0.6, h: 0.4 },
      top: 'cone',
      topH: 7.5600000000000005,
      topColor: '555a62'
    },
    {
      t: 'tower',
      near: 1,
      at: [-61,0.6],
      r: 3,
      n: 'round',
      h: 14,
      stages: [1,1,1],
      shrink: 1,
      belfry: { n: 1, w: 0.6, h: 0.4 },
      top: 'cone',
      topH: 6.300000000000001,
      topColor: '555a62'
    },
    {
      t: 'tower',
      near: 1,
      at: [43.4,38],
      r: 2.6,
      n: 'round',
      h: 13,
      stages: [1,1,1],
      shrink: 1,
      belfry: { n: 1, w: 0.6, h: 0.4 },
      top: 'cone',
      topH: 5.460000000000001,
      topColor: '555a62'
    },
    {
      t: 'tower',
      near: 1,
      at: [57.4,-37.4],
      r: 2.2,
      n: 'round',
      h: 13,
      stages: [1,1,1],
      shrink: 1,
      belfry: { n: 1, w: 0.6, h: 0.4 },
      top: 'cone',
      topH: 4.620000000000001,
      topColor: '555a62'
    },
    {
      t: 'tower',
      near: 1,
      at: [30.6,-65],
      r: 2,
      n: 'round',
      h: 13,
      stages: [1,1,1],
      shrink: 1,
      belfry: { n: 1, w: 0.6, h: 0.4 },
      top: 'cone',
      topH: 4.2,
      topColor: '555a62'
    },
    { t: 'dormers', near: 2, mass: 2, edges: [0], bay: 7, w: 1.4, h: 1.6 },
    { t: 'dormers', near: 2, mass: 0, edges: [0], bay: 6, w: 1.4, h: 1.5 },
    { t: 'dormers', near: 2, mass: 2, edges: [0], bay: 6, w: 1.4, h: 1.5 },
    { t: 'dormers', near: 2, mass: 3, edges: [0], bay: 6, w: 1.4, h: 1.5 },
    { t: 'dormers', near: 2, mass: 4, edges: [0], bay: 6, w: 1.4, h: 1.5 },
    { t: 'dormers', near: 2, mass: 5, edges: [0], bay: 6, w: 1.4, h: 1.5 }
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
