// Celle Castle: Celle Castle: a white four-wing Renaissance and Baroque palace with red tile roofs, a row of scrolled gables on the town front and domed corner towers.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'celle_castle',
  title: 'Celle Castle',
  anchor: [10.0775891,52.62380378],
  heading: 73.07248694,
  description: 'Celle Castle: a white four-wing Renaissance and Baroque palace with red tile roofs, a row of scrolled gables on the town front and domed corner towers.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  tone: { wall: 'e9e4d8', trim: 'd8d2c3', roof: '9a5443', base: 'b9b1a2', glass: '363f48', door: '4a3020' },
  mat: { wall: 'stucco', roof: 'tile_ceramic', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [0,-20,66,18,0] },
      h: 16.5,
      floors: [3.6,4.6,4.6,3.7],
      face: {
        style: 'classical',
        bay: 4.1,
        w: 1.5,
        h: 0.6,
        surround: 'flat',
        trim: 'b6a389',
        lights: [2,3],
        rows: { "0": { h: 0.42, surround: 'none' } }
      },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'gable', pitch: 46, dir: 0, over: 0.4 }
    },
    {
      of: { rect: [29,-1.75,13,47,0] },
      h: 16.4,
      floors: [3.6,4.6,4.6,3.7],
      face: {
        style: 'classical',
        bay: 4.1,
        w: 1.5,
        h: 0.6,
        surround: 'flat',
        trim: 'b6a389',
        lights: [2,3],
        rows: { "0": { h: 0.42, surround: 'none' } }
      },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'gable', pitch: 46, dir: 90, over: 0.4 }
    },
    {
      of: { rect: [0,19.6,62,13,0] },
      h: 16.3,
      floors: [3.6,4.6,4.6,3.7],
      face: {
        style: 'classical',
        bay: 4.1,
        w: 1.5,
        h: 0.6,
        surround: 'flat',
        trim: 'b6a389',
        lights: [2,3],
        rows: { "0": { h: 0.42, surround: 'none' } }
      },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'gable', pitch: 46, dir: 0, over: 0.4 }
    },
    {
      of: { rect: [-28,-1.75,13.6,47,0] },
      h: 16.2,
      floors: [3.6,4.6,4.6,3.7],
      face: {
        style: 'classical',
        bay: 4.1,
        w: 1.5,
        h: 0.6,
        surround: 'flat',
        trim: 'b6a389',
        lights: [2,3],
        rows: { "0": { h: 0.42, surround: 'none' } }
      },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'gable', pitch: 46, dir: 90, over: 0.4 }
    },
    {
      of: { circle: [31,-27.6,6.3,8,22.5] },
      h: 22.5,
      y: 0.02,
      floors: [3.6,4.6,4.6,4.6,5.1],
      face: {
        style: 'classical',
        bay: 3.4,
        w: 1.4,
        h: 0.6,
        surround: 'flat',
        trim: 'b6a389',
        lights: [2,3],
        rows: { "0": { h: 0.42, surround: 'none' } },
        edge: 0.6
      },
      courses: [1,4],
      cornice: 'classical',
      roof: { type: 'none' }
    },
    {
      of: { circle: [-31,-27.6,6.1,8,22.5] },
      h: 19,
      y: 0.02,
      floors: [3.6,4.6,4.6,6.2],
      face: {
        style: 'classical',
        bay: 3.4,
        w: 1.4,
        h: 0.6,
        surround: 'flat',
        trim: 'b6a389',
        lights: [2,3],
        rows: { "0": { h: 0.42, surround: 'none' } },
        edge: 0.6
      },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'pyramid', rise: 7.4, over: 0.6, finial: 'spire' }
    },
    {
      of: { circle: [27.4,23.8,5.8,8,22.5] },
      h: 21,
      y: 0.02,
      floors: 5,
      face: {
        style: 'classical',
        bay: 3.4,
        w: 1.3,
        h: 0.6,
        surround: 'flat',
        trim: 'b6a389',
        lights: [2,3],
        rows: { "0": { h: 0.42, surround: 'none' } },
        edge: 0.6
      },
      courses: [4],
      cornice: 'classical',
      roof: { type: 'none' }
    },
    {
      of: { circle: [-27.6,23.8,5.8,8,22.5] },
      h: 21,
      y: 0.02,
      floors: 5,
      face: {
        style: 'classical',
        bay: 3.4,
        w: 1.3,
        h: 0.6,
        surround: 'flat',
        trim: 'b6a389',
        lights: [2,3],
        rows: { "0": { h: 0.42, surround: 'none' } },
        edge: 0.6
      },
      courses: [4],
      cornice: 'classical',
      roof: { type: 'none' }
    },
    {
      of: { rect: [0,-29.4,9,2.4,0] },
      h: 20.5,
      y: 0.02,
      floors: [3.6,4.6,4.6,3.7,4],
      face: {
        style: 'classical',
        bay: 2.8,
        w: 1.3,
        h: 0.6,
        surround: 'flat',
        trim: 'b6a389',
        lights: [2,3],
        rows: { "0": { h: 0.42, surround: 'none' } },
        edge: 0.5
      },
      faces: { "0": 'blank' },
      courses: [1,4],
      cornice: 'classical',
      roof: { type: 'none' }
    }
  ],
  parts: [
    {
      t: 'dome',
      at: [31,-27.6],
      y: 22.5,
      r: 6.5,
      n: 8,
      drum: 0.3,
      rise: 6.6,
      shape: 'bell',
      wins: 0,
      dome: '5d7a68',
      roofSlot: 'wall',
      lantern: 2.8,
      lanternR: 1.2,
      finial: 'spire',
      finialH: 2.6
    },
    {
      t: 'dome',
      at: [27.4,23.8],
      y: 21,
      r: 6,
      n: 8,
      drum: 0.3,
      rise: 5.8,
      shape: 'bell',
      wins: 0,
      dome: '5d7a68',
      roofSlot: 'wall',
      lantern: 2.8,
      lanternR: 1.2,
      finial: 'spire',
      finialH: 2.6
    },
    {
      t: 'dome',
      at: [-27.6,23.8],
      y: 21,
      r: 6,
      n: 8,
      drum: 0.3,
      rise: 5.8,
      shape: 'bell',
      wins: 0,
      dome: '5d7a68',
      roofSlot: 'wall',
      lantern: 2.8,
      lanternR: 1.2,
      finial: 'spire',
      finialH: 2.6
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 2,
      x: 54.2,
      shape: 'baroque',
      w: 5.2,
      h: 5.6,
      thick: 0.5,
      out: 0.1,
      finial: 'ball',
      holes: [{"x":0,"y":1,"w":1.3,"h":1.7,"head":"round"}]
    },
    { t: 'box', at: [-21.2,16.5,-26.3], size: [4.4,3,4.4], near: 1 },
    {
      t: 'sheet',
      faces: [
        [[-23.7,19.4,-28.4],[-21.2,22.2,-28.4],[-21.2,22.2,-23.4],[-23.7,19.4,-23.4]],
        [[-18.7,19.4,-28.4],[-18.7,19.4,-23.4],[-21.2,22.2,-23.4],[-21.2,22.2,-28.4]]
      ],
      slot: 'roof'
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 2,
      x: 47.6,
      shape: 'baroque',
      w: 5.2,
      h: 5.6,
      thick: 0.5,
      out: 0.1,
      finial: 'ball',
      holes: [{"x":0,"y":1,"w":1.3,"h":1.7,"head":"round"}]
    },
    { t: 'box', at: [-14.6,16.5,-26.3], size: [4.4,3,4.4], near: 1 },
    {
      t: 'sheet',
      faces: [
        [[-17.1,19.4,-28.4],[-14.6,22.2,-28.4],[-14.6,22.2,-23.4],[-17.1,19.4,-23.4]],
        [[-12.1,19.4,-28.4],[-12.1,19.4,-23.4],[-14.6,22.2,-23.4],[-14.6,22.2,-28.4]]
      ],
      slot: 'roof'
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 2,
      x: 41,
      shape: 'baroque',
      w: 5.2,
      h: 5.6,
      thick: 0.5,
      out: 0.1,
      finial: 'ball',
      holes: [{"x":0,"y":1,"w":1.3,"h":1.7,"head":"round"}]
    },
    { t: 'box', at: [-8,16.5,-26.3], size: [4.4,3,4.4], near: 1 },
    {
      t: 'sheet',
      faces: [
        [[-10.5,19.4,-28.4],[-8,22.2,-28.4],[-8,22.2,-23.4],[-10.5,19.4,-23.4]],
        [[-5.5,19.4,-28.4],[-5.5,19.4,-23.4],[-8,22.2,-23.4],[-8,22.2,-28.4]]
      ],
      slot: 'roof'
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 2,
      x: 25,
      shape: 'baroque',
      w: 5.2,
      h: 5.6,
      thick: 0.5,
      out: 0.1,
      finial: 'ball',
      holes: [{"x":0,"y":1,"w":1.3,"h":1.7,"head":"round"}]
    },
    { t: 'box', at: [8,16.5,-26.3], size: [4.4,3,4.4], near: 1 },
    {
      t: 'sheet',
      faces: [
        [[5.5,19.4,-28.4],[8,22.2,-28.4],[8,22.2,-23.4],[5.5,19.4,-23.4]],
        [[10.5,19.4,-28.4],[10.5,19.4,-23.4],[8,22.2,-23.4],[8,22.2,-28.4]]
      ],
      slot: 'roof'
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 2,
      x: 18.4,
      shape: 'baroque',
      w: 5.2,
      h: 5.6,
      thick: 0.5,
      out: 0.1,
      finial: 'ball',
      holes: [{"x":0,"y":1,"w":1.3,"h":1.7,"head":"round"}]
    },
    { t: 'box', at: [14.6,16.5,-26.3], size: [4.4,3,4.4], near: 1 },
    {
      t: 'sheet',
      faces: [
        [[12.1,19.4,-28.4],[14.6,22.2,-28.4],[14.6,22.2,-23.4],[12.1,19.4,-23.4]],
        [[17.1,19.4,-28.4],[17.1,19.4,-23.4],[14.6,22.2,-23.4],[14.6,22.2,-28.4]]
      ],
      slot: 'roof'
    },
    {
      t: 'front',
      near: 1,
      mass: 0,
      edge: 2,
      x: 11.8,
      shape: 'baroque',
      w: 5.2,
      h: 5.6,
      thick: 0.5,
      out: 0.1,
      finial: 'ball',
      holes: [{"x":0,"y":1,"w":1.3,"h":1.7,"head":"round"}]
    },
    { t: 'box', at: [21.2,16.5,-26.3], size: [4.4,3,4.4], near: 1 },
    {
      t: 'sheet',
      faces: [
        [[18.7,19.4,-28.4],[21.2,22.2,-28.4],[21.2,22.2,-23.4],[18.7,19.4,-23.4]],
        [[23.7,19.4,-28.4],[23.7,19.4,-23.4],[21.2,22.2,-23.4],[21.2,22.2,-28.4]]
      ],
      slot: 'roof'
    },
    {
      t: 'front',
      near: 1,
      at: [0,-30.7],
      y: 20.5,
      shape: 'baroque',
      w: 8.6,
      h: 5.6,
      thick: 0.5,
      finial: 'ball',
      urns: true,
      holes: [{"x":0,"y":1.2,"w":1.5,"h":1.9,"head":"round"}]
    },
    {
      t: 'tower',
      at: [0,-27],
      w: 3,
      n: 8,
      y: 22,
      h: 8,
      belfry: { n: 1, w: 0.9, h: 0.6 },
      top: 'bell',
      topH: 2.6,
      topColor: '5d7a68',
      finial: 'spire',
      finialH: 2
    },
    { t: 'flag', near: 1, at: [0,-24], y: 24, h: 9, color: 'b03a30' },
    { t: 'gable', near: 1, mass: 2, edge: 0, x: 17, w: 5, h: 1.8, rise: 3.4, window: true },
    { t: 'gable', near: 1, mass: 2, edge: 0, x: 31, w: 5, h: 1.8, rise: 3.4, window: true },
    { t: 'gable', near: 1, mass: 2, edge: 0, x: 45, w: 5, h: 1.8, rise: 3.4, window: true },
    { t: 'gable', near: 1, mass: 1, edge: 1, x: 14.5, w: 5, h: 1.8, rise: 3.4, window: true },
    { t: 'gable', near: 1, mass: 1, edge: 1, x: 32.5, w: 5, h: 1.8, rise: 3.4, window: true },
    {
      t: 'portal',
      near: 1,
      mass: 0,
      edge: 2,
      x: 50.8,
      w: 5.2,
      h: 5.8,
      d: 0.55,
      doorW: 2.6,
      doorH: 4,
      rise: 1.8,
      color: 'a87a55'
    },
    {
      t: 'portal',
      near: 1,
      mass: 0,
      edge: 2,
      x: 15.2,
      w: 5.2,
      h: 5.8,
      d: 0.55,
      doorW: 2.6,
      doorH: 4,
      rise: 1.8,
      color: 'a87a55'
    },
    { t: 'chimneys', at: [[-12,-18,27],[12,-18,27],[29,-6,25],[-28,8,25],[-10,19,24],[12,19,24]] },
    { t: 'dormers', mass: 0, edges: [0], n: 8, w: 1.1, h: 1, roof: 'gable', near: 2 }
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
