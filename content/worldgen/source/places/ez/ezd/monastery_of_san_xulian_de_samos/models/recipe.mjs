// Monastery of San Xulián de Samos: The Benedictine monastery of Samos beside its river: long grey stone ranges with slate hip roofs round the cloister courts, square corner pavilions, a church with a carved golden front above a double stair and an octagonal white dome lantern.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'monastery_of_san_xulian_de_samos',
  title: 'Monastery of San Xulián de Samos',
  anchor: [-7.32628984,42.73201479],
  heading: 43.42344994,
  description: 'The Benedictine monastery of Samos beside its river: long grey stone ranges with slate hip roofs round the cloister courts, square corner pavilions, a church with a carved golden front above a double stair and an octagonal white dome lantern.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '96897a', trim: 'cfc3a8', roof: '535a62', base: '7d7266', glass: '313a44', door: '5a3424', wall2: 'c2b091' },
  mat: { wall: 'stone_drywall', wall2: 'stone_sandstone', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [3,-68.1,86,15.8,0] },
      h: 13.4,
      floors: 3,
      face: { style: 'georgian', bay: 4.2, w: 1.15, h: 0.52, lights: [2,2], surround: 'flat', frame: 'e8e0cc', trim: 'cfc3a8' },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.5 }
    },
    {
      of: { rect: [38.8,-37,14.6,47,0] },
      h: 13.4,
      floors: 3,
      face: { style: 'georgian', bay: 4.2, w: 1.15, h: 0.52, lights: [2,2], surround: 'flat', frame: 'e8e0cc', trim: 'cfc3a8' },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.5 },
      y: 0.02
    },
    {
      of: { rect: [9.8,-10.4,43,13.6,0] },
      h: 13.4,
      floors: 3,
      face: { style: 'georgian', bay: 4.2, w: 1.15, h: 0.52, lights: [2,2], surround: 'flat', frame: 'e8e0cc', trim: 'cfc3a8' },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.5 }
    },
    {
      of: { rect: [-26.4,-31,27,52,0] },
      h: 17,
      floors: 2,
      face: { style: 'arched', bay: 8, w: 1.8, h: 0.42, rows: { "0": 'blank' } },
      faces: { "0": 'blank' },
      slot: 'wall',
      courses: [1],
      cornice: 'classical',
      roof: { type: 'gable', pitch: 25, dir: 90, over: 0.5 },
      y: 0.02
    },
    {
      of: { rect: [-41.5,-31,6,48,0] },
      h: 11,
      floors: 2,
      face: { style: 'georgian', bay: 4.2, w: 1.15, h: 0.52, lights: [2,2], surround: 'flat', frame: 'e8e0cc', trim: 'cfc3a8' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 22 }
    },
    {
      of: { rect: [-27,-3.8,24.4,3,0] },
      h: 21.5,
      floors: [8,7,6.5],
      slot: 'wall2',
      face: { style: 'classical', bay: 6, w: 1.3, h: 0.5, rows: { "0": 'blank' } },
      faces: { "2": 'blank' },
      pilasters: { bay: 4.8, w: 0.9, d: 0.45, color: 'c9b793' },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.5,
      roof: { type: 'flat', parapet: 0.8 },
      y: 0.02
    },
    {
      of: { rect: [36,17.6,11.6,45,0] },
      h: 12.4,
      floors: 3,
      face: { style: 'georgian', bay: 4.2, w: 1.15, h: 0.52, lights: [2,2], surround: 'flat', frame: 'e8e0cc', trim: 'cfc3a8' },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.5 },
      y: 0.02
    },
    {
      of: { rect: [-6,10,13,32,0] },
      h: 12.4,
      floors: 3,
      face: { style: 'georgian', bay: 4.2, w: 1.15, h: 0.52, lights: [2,2], surround: 'flat', frame: 'e8e0cc', trim: 'cfc3a8' },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.5 }
    },
    {
      of: { ring: [[-19,28],[-9.6,27],[-11,52],[-17,53.5],[-25.5,49.6]] },
      h: 11.6,
      floors: 3,
      face: { style: 'georgian', bay: 4.2, w: 1.15, h: 0.52, lights: [2,2], surround: 'flat', frame: 'e8e0cc', trim: 'cfc3a8' },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.5 }
    },
    {
      of: { ring: [[-17,53.4],[-14,56],[-10.6,52.8],[4.2,66.6],[20.2,41.4],[32,44],[25.3,44],[3.3,77.2],[-26.4,50]] },
      h: 12,
      floors: 3,
      face: { style: 'georgian', bay: 4.2, w: 1.15, h: 0.52, lights: [2,2], surround: 'flat', frame: 'e8e0cc', trim: 'cfc3a8' },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.5 }
    },
    {
      of: { ring: [[-10.2,31.6],[-6,24],[42,31],[33,45.1],[20.1,41.1]] },
      h: 11.6,
      floors: 3,
      face: { style: 'georgian', bay: 4.2, w: 1.15, h: 0.52, lights: [2,2], surround: 'flat', frame: 'e8e0cc', trim: 'cfc3a8' },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.5 }
    },
    {
      of: { rect: [40,-69,13.6,15,0] },
      h: 17.5,
      floors: 4,
      face: { style: 'georgian', bay: 4.2, w: 1.15, h: 0.52, lights: [2,2], surround: 'flat', frame: 'e8e0cc', trim: 'cfc3a8' },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'pyramid', rise: 4.5, over: 0.6 },
      y: 0.02
    },
    {
      of: { rect: [39,-13.5,13.4,14,0] },
      h: 17.5,
      floors: 4,
      face: { style: 'georgian', bay: 4.2, w: 1.15, h: 0.52, lights: [2,2], surround: 'flat', frame: 'e8e0cc', trim: 'cfc3a8' },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'pyramid', rise: 4.5, over: 0.6 },
      y: 0.02
    },
    {
      of: { rect: [-35,-68.6,11,15.8,0] },
      h: 15.6,
      floors: 4,
      face: { style: 'georgian', bay: 4.2, w: 1.15, h: 0.52, lights: [2,2], surround: 'flat', frame: 'e8e0cc', trim: 'cfc3a8' },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'pyramid', rise: 4.5, over: 0.6 },
      y: 0.02
    },
    {
      of: { rect: [34,39,12,12,0] },
      h: 15.6,
      floors: 4,
      face: { style: 'georgian', bay: 4.2, w: 1.15, h: 0.52, lights: [2,2], surround: 'flat', frame: 'e8e0cc', trim: 'cfc3a8' },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'pyramid', rise: 4.5, over: 0.6 },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'dome',
      at: [-26.4,-42],
      y: 19,
      r: 6,
      n: 8,
      drum: 7.6,
      rise: 4.6,
      wins: 8,
      columns: 8,
      dome: '535a62',
      roofSlot: 'roof',
      lantern: 3,
      lanternR: 1.5,
      finial: 'cross',
      finialH: 2
    },
    {
      t: 'wall',
      path: [[-38,-3.6],[-33.2,-3.6]],
      h: 4.6,
      thick: 1.2,
      y: 22.2,
      color: 'c2b091',
      ragged: 0.001,
      holes: [{"edge":0,"n":1,"sill":0.6,"w":1.6,"h":3,"head":"round"}]
    },
    { t: 'box', at: [-35.6,26.8,-3.6], size: [5.4,0.45,1.7], color: 'cfc3a8', deg: 0 },
    { t: 'finial', at: [-35.6,-3.6], y: 27.2, kind: 'ball', h: 1.6, color: 'c2b091' },
    {
      t: 'wall',
      path: [[-20.799999999999997,-3.6],[-15.999999999999998,-3.6]],
      h: 4.6,
      thick: 1.2,
      y: 22.2,
      color: 'c2b091',
      ragged: 0.001,
      holes: [{"edge":0,"n":1,"sill":0.6,"w":1.6,"h":3,"head":"round"}]
    },
    { t: 'box', at: [-18.4,26.8,-3.6], size: [5.4,0.45,1.7], color: 'cfc3a8', deg: 0 },
    { t: 'finial', at: [-18.4,-3.6], y: 27.2, kind: 'ball', h: 1.6, color: 'c2b091' },
    {
      t: 'front',
      mass: 5,
      edge: 0,
      shape: [[0,1],[0.3,1],[0.4,0.45],[1,0.3]],
      w: 12,
      h: 4.2,
      thick: 0.8,
      finial: 'cross'
    },
    { t: 'rose', mass: 5, edge: 0, y: 17.6, r: 2.1, petals: 8 },
    { t: 'door', mass: 5, edge: 0, w: 3.4, h: 5.6, y: 3.2, color: '5a3424', surround: 'pediment' },
    { t: 'column', at: [-34.6,-1.6], y: 8.2, h: 6.4, r: 0.5, color: 'c9b793', order: 'corinthian' },
    { t: 'column', at: [-31.800000000000004,-1.6], y: 8.2, h: 6.4, r: 0.5, color: 'c9b793', order: 'corinthian' },
    { t: 'column', at: [-22.2,-1.6], y: 8.2, h: 6.4, r: 0.5, color: 'c9b793', order: 'corinthian' },
    { t: 'column', at: [-19.400000000000002,-1.6], y: 8.2, h: 6.4, r: 0.5, color: 'c9b793', order: 'corinthian' },
    { t: 'balcony', mass: 5, edge: 0, w: 7, depth: 1.8, y: 2.9, color: 'b3a58a' },
    { t: 'box', at: [-29.2,0,0.6], size: [0.9,3.2,2.6], color: '9a8f80', deg: 0 },
    { t: 'box', at: [-24.8,0,0.6], size: [0.9,3.2,2.6], color: '9a8f80', deg: 0 },
    { t: 'box', at: [-30.05,0,0.6], size: [0.9,2.8,2.6], color: '9a8f80', deg: 0 },
    { t: 'box', at: [-23.95,0,0.6], size: [0.9,2.8,2.6], color: '9a8f80', deg: 0 },
    { t: 'box', at: [-30.9,0,0.6], size: [0.9,2.4,2.6], color: '9a8f80', deg: 0 },
    { t: 'box', at: [-23.1,0,0.6], size: [0.9,2.4,2.6], color: '9a8f80', deg: 0 },
    { t: 'box', at: [-31.75,0,0.6], size: [0.9,2,2.6], color: '9a8f80', deg: 0 },
    { t: 'box', at: [-22.25,0,0.6], size: [0.9,2,2.6], color: '9a8f80', deg: 0 },
    { t: 'box', at: [-32.6,0,0.6], size: [0.9,1.6,2.6], color: '9a8f80', deg: 0 },
    { t: 'box', at: [-21.4,0,0.6], size: [0.9,1.6,2.6], color: '9a8f80', deg: 0 },
    { t: 'box', at: [-33.45,0,0.6], size: [0.9,1.2,2.6], color: '9a8f80', deg: 0 },
    { t: 'box', at: [-20.55,0,0.6], size: [0.9,1.2,2.6], color: '9a8f80', deg: 0 },
    { t: 'box', at: [-34.3,0,0.6], size: [0.9,0.8,2.6], color: '9a8f80', deg: 0 },
    { t: 'box', at: [-19.7,0,0.6], size: [0.9,0.8,2.6], color: '9a8f80', deg: 0 },
    { t: 'box', at: [-35.15,0,0.6], size: [0.9,0.4,2.6], color: '9a8f80', deg: 0 },
    { t: 'box', at: [-18.85,0,0.6], size: [0.9,0.4,2.6], color: '9a8f80', deg: 0 }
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
