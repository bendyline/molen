// Monastery of the Corpus Christi (Llutxent): The hilltop monastery of the Corpus Christi above Llutxent: pale washed walls with few small windows under low red tile roofs around several courts, a church with a belfry gable, and a dark door under an ogee arch in a yellow stone frame.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'monastery_of_the_corpus_christi_llutxent',
  title: 'Monastery of the Corpus Christi (Llutxent)',
  anchor: [-0.35524214,38.95266989],
  heading: 4.28915333,
  description: 'The hilltop monastery of the Corpus Christi above Llutxent: pale washed walls with few small windows under low red tile roofs around several courts, a church with a belfry gable, and a dark door under an ogee arch in a yellow stone frame.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -38,
    z: -49.3,
    step: 6,
    nx: 14,
    h: [-6.3,-5.9,-5.5,-5.2,-4.9,-4.6,-4.4,-4.1,-4,-3.8,-3.9,-4,-4.1,-4.3,-5.8,-5.5,-5.1,-4.8,-4.5,-4.2,-3.9,-3.6,-3.5,-3.4,-3.4,-3.6,-3.7,-3.9,-5.3,-5,-4.8,-4.4,-4,-3.7,-3.4,-3.1,-3,-3,-3,-3.2,-3.3,-3.6,-4.5,-4.3,-4,-3.7,-3.3,-3,-2.8,-2.6,-2.6,-2.6,-2.6,-2.8,-3,-3.3,-3.4,-3.2,-3,-2.7,-2.5,-2.2,-2.1,-2,-2.1,-2.1,-2.3,-2.5,-2.7,-3,-2.4,-2.1,-1.9,-1.8,-1.6,-1.5,-1.5,-1.5,-1.6,-1.8,-1.9,-2.2,-2.4,-2.7,-1.1,-1,-0.9,-0.8,-0.7,-0.7,-0.8,-1,-1.2,-1.4,-1.6,-1.9,-2.2,-2.4,0.1,0.1,0.2,0.2,0.2,0.1,-0.2,-0.4,-0.7,-1,-1.4,-1.7,-2,-2.3,0.9,0.8,0.8,0.7,0.6,0.4,0.1,-0.3,-0.6,-0.9,-1.3,-1.6,-1.9,-2.2,1.2,1.2,1.2,1.1,0.9,0.7,0.3,-0.1,-0.5,-0.8,-1.2,-1.5,-1.8,-2.1,1.5,1.5,1.5,1.4,1.1,0.8,0.3,-0.1,-0.5,-0.8,-1.1,-1.5,-1.8,-2.2,1,1.1,1.1,1,0.8,0.5,0.2,-0.2,-0.5,-0.8,-1.1,-1.5,-1.8,-2.2,0.4,0.6,0.7,0.7,0.5,0.3,0,-0.3,-0.6,-0.9,-1.1,-1.5,-1.9,-2.2,-0.3,-0.1,0,0.1,-0.1,-0.2,-0.4,-0.6,-0.9,-1.1,-1.3,-1.6,-1.9,-2.3,-1.3,-1,-0.8,-0.6,-0.7,-0.7,-0.8,-1,-1.1,-1.2,-1.4,-1.7,-2,-2.3,-2.3,-1.9,-1.6,-1.4,-1.3,-1.3,-1.3,-1.3,-1.4,-1.5,-1.6,-1.8,-2.1,-2.4,-3.2,-2.8,-2.5,-2.1,-2,-1.8,-1.7,-1.7,-1.7,-1.7,-1.8,-1.9,-2.2,-2.5,-4.2,-3.7,-3.3,-2.9,-2.6,-2.4,-2.2,-2.1,-2,-2,-2,-2.1,-2.4,-2.7]
  }
};

const design = {
  front: 0,
  tone: { wall: 'd6c8b0', trim: 'e4dccb', roof: 'a46a4c', base: 'b5a78d', glass: '33302a', door: '27362f' },
  mat: { wall: 'stucco', roof: 'tile_ceramic', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-26.8,30.8,13.600000000000001,29.6,0] },
      h: 8.6,
      floors: 2,
      face: {
        style: 'cottage',
        bay: 6.4,
        w: 0.95,
        h: 0.3,
        sillAt: 0.48,
        frame: '4c3c2c',
        surround: 'flat',
        trim: 'e4dccb',
        edge: 2
      },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 21, dir: 90, over: 0.4, gableColor: 'd6c8b0' }
    },
    {
      of: { rect: [6.699999999999999,41,53.4,10,0] },
      h: 8.6,
      floors: 2,
      face: {
        style: 'cottage',
        bay: 6.4,
        w: 0.95,
        h: 0.3,
        sillAt: 0.48,
        frame: '4c3c2c',
        surround: 'flat',
        trim: 'e4dccb',
        edge: 2
      },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 21, dir: 0, over: 0.4, gableColor: 'd6c8b0' }
    },
    {
      of: { rect: [2.5,24,11,24,0] },
      h: 8.6,
      floors: 2,
      face: {
        style: 'cottage',
        bay: 6.4,
        w: 0.95,
        h: 0.3,
        sillAt: 0.48,
        frame: '4c3c2c',
        surround: 'flat',
        trim: 'e4dccb',
        edge: 2
      },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 21, dir: 90, over: 0.4, gableColor: 'd6c8b0' }
    },
    {
      of: { rect: [20.7,15.7,25.4,9.399999999999999,0] },
      h: 8.6,
      floors: 2,
      face: {
        style: 'cottage',
        bay: 6.4,
        w: 0.95,
        h: 0.3,
        sillAt: 0.48,
        frame: '4c3c2c',
        surround: 'flat',
        trim: 'e4dccb',
        edge: 2
      },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 21, dir: 0, over: 0.4, gableColor: 'd6c8b0' }
    },
    {
      of: { rect: [29.45,28.2,7.899999999999999,15.600000000000001,0] },
      h: 8.6,
      floors: 2,
      face: {
        style: 'cottage',
        bay: 6.4,
        w: 0.95,
        h: 0.3,
        sillAt: 0.48,
        frame: '4c3c2c',
        surround: 'flat',
        trim: 'e4dccb',
        edge: 2
      },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 21, dir: 90, over: 0.4, gableColor: 'd6c8b0' }
    },
    {
      of: { rect: [11.8,-15,7.6,54,0] },
      h: 9,
      floors: 2,
      face: {
        style: 'cottage',
        bay: 6.4,
        w: 0.95,
        h: 0.3,
        sillAt: 0.48,
        frame: '4c3c2c',
        surround: 'flat',
        trim: 'e4dccb',
        edge: 2
      },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 21, dir: 90, over: 0.4, gableColor: 'd6c8b0' }
    },
    {
      of: { rect: [27,-16,7.200000000000003,56,0] },
      h: 9,
      floors: 2,
      face: {
        style: 'cottage',
        bay: 6.4,
        w: 0.95,
        h: 0.3,
        sillAt: 0.48,
        frame: '4c3c2c',
        surround: 'flat',
        trim: 'e4dccb',
        edge: 2
      },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 21, dir: 90, over: 0.4, gableColor: 'd6c8b0' }
    },
    {
      of: { rect: [19.5,-40.1,7.799999999999999,9,0] },
      h: 8.4,
      floors: 2,
      face: {
        style: 'cottage',
        bay: 6.4,
        w: 0.95,
        h: 0.3,
        sillAt: 0.48,
        frame: '4c3c2c',
        surround: 'flat',
        trim: 'e4dccb',
        edge: 2
      },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 21, dir: 0, over: 0.4, gableColor: 'd6c8b0' }
    },
    {
      of: { rect: [19.5,-3.5,7.799999999999999,29,0] },
      h: 8.2,
      floors: 2,
      face: {
        style: 'cottage',
        bay: 6.4,
        w: 0.95,
        h: 0.3,
        sillAt: 0.48,
        frame: '4c3c2c',
        surround: 'flat',
        trim: 'e4dccb',
        edge: 2
      },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 21, dir: 90, over: 0.4, gableColor: 'd6c8b0' }
    },
    {
      of: { rect: [-6,7.6,29.6,10.4,-10] },
      h: 10.4,
      floors: 1,
      face: { style: 'arched', bay: 7, w: 1, h: 0.24, sillAt: 0.6, frame: 'e4dccb', surround: 'arch', trim: 'e4dccb' },
      faces: { "2": 'blank' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 23, dir: -10, over: 0.4, gableColor: 'd6c8b0' }
    }
  ],
  parts: [
    { t: 'relief', mass: 9, edge: 2, x: 17, w: 4.6, y: 0, h: 5.4, d: 0.14, color: 'c3ac84' },
    { t: 'door', mass: 9, edge: 2, x: 17, w: 2.6, h: 4.5, head: 'ogee', surround: 'cfb98c', color: '27362f' },
    { t: 'window', mass: 9, edge: 2, x: 17, y: 6.2, w: 1.7, h: 1.2, head: 'flat', frame: '33302a', lights: [3,2] },
    { t: 'relief', mass: 9, edge: 2, x: 14.3, w: 0.35, y: 4.3, h: 0.9, d: 0.45, color: '26241f', near: 1 },
    { t: 'relief', mass: 9, edge: 2, x: 19.7, w: 0.35, y: 4.3, h: 0.9, d: 0.45, color: '26241f', near: 1 },
    {
      t: 'front',
      mass: 9,
      edge: 1,
      shape: [[0,1],[0.3,0.92],[0.45,0.6],[0.45,0.28],[1,0.14]],
      h: 5.4,
      w: 6,
      thick: 0.6,
      holes: [{"x":0,"y":1.6,"w":1.1,"h":1.9,"head":"round"}],
      finial: 'cross'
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
