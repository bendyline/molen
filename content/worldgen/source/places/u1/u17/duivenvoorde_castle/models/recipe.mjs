// Duivenvoorde Castle: Kasteel Duivenvoorde near Voorschoten: a moated house of rose red brick with a main range and two short front wings under steep slate hip roofs with white dormers, tall turreted chimneys and a low brick bridge before the court.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'duivenvoorde_castle',
  title: 'Duivenvoorde Castle',
  anchor: [4.41749661,52.1112933],
  heading: -52.59464337,
  description: 'Kasteel Duivenvoorde near Voorschoten: a moated house of rose red brick with a main range and two short front wings under steep slate hip roofs with white dormers, tall turreted chimneys and a low brick bridge before the court.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '9d6656', trim: 'ddd6c6', roof: '4c5561', base: '7c6a5e', glass: '303a46', door: '33442f' },
  mat: { wall: 'brick', roof: 'slate', trim: 'stone_limestone', base: 'brick' },
  masses: [
    {
      of: { rect: [0.45,-3.9,30.6,14.4,0] },
      h: 10.4,
      floors: [2.4,4,4],
      face: {
        bay: 2.7,
        w: 1.25,
        h: 0.66,
        lights: [2,4],
        surround: 'flat',
        frame: 'eeeae0',
        trim: 'ddd6c6',
        edge: 0.6,
        rows: { "0": { h: 0.45 } },
        shutters: { color: '2f3a30', kind: 'board' }
      },
      base: { h: 0.9 },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'ddd6c6',
      roof: { type: 'hip', pitch: 55, over: 0.35 }
    },
    {
      of: { rect: [-9.6,7.6,9.1,10,0] },
      h: 10.4,
      floors: [2.4,4,4],
      face: {
        bay: 2.7,
        w: 1.25,
        h: 0.66,
        lights: [2,4],
        surround: 'flat',
        frame: 'eeeae0',
        trim: 'ddd6c6',
        edge: 0.6,
        rows: { "0": { h: 0.45 } },
        shutters: { color: '2f3a30', kind: 'board' }
      },
      base: { h: 0.9 },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'ddd6c6',
      roof: { type: 'hip', pitch: 55, over: 0.35 },
      y: 0.02
    },
    {
      of: { rect: [10.95,6.8,9.9,9.4,0] },
      h: 10.4,
      floors: [2.4,4,4],
      face: {
        bay: 2.7,
        w: 1.25,
        h: 0.66,
        lights: [2,4],
        surround: 'flat',
        frame: 'eeeae0',
        trim: 'ddd6c6',
        edge: 0.6,
        rows: { "0": { h: 0.45 } },
        shutters: { color: '2f3a30', kind: 'board' }
      },
      base: { h: 0.9 },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'ddd6c6',
      roof: { type: 'hip', pitch: 55, over: 0.35 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, u: 0.51, w: 1.5, h: 2.9, head: 'round', surround: 'arch' },
    { t: 'turned', at: [-9.6,4], n: 8, color: '9d6656', layers: [[13,0.75],[20,0.62]] },
    { t: 'turned', near: 1, at: [-9.6,4], n: 8, color: 'ddd6c6', layers: [[18,0.9],[18.4,0.9]] },
    { t: 'turned', near: 1, at: [-9.6,4], n: 8, color: '9d6656', layers: [[18.4,0.62],[19.799999999999997,0.62]] },
    {
      t: 'turned',
      near: 1,
      at: [-9.6,4],
      n: 8,
      color: 'ddd6c6',
      layers: [[19.799999999999997,0.8],[20.099999999999998,0.8]]
    },
    {
      t: 'turned',
      at: [-9.6,4],
      n: 8,
      near: 1,
      color: '5d6a70',
      layers: [[20.099999999999998,0.55],[20.7,0.8],[21.299999999999997,0.55],[21.7,0.15],[22.299999999999997,0.06]]
    },
    { t: 'turned', at: [-2.5,-4.2], n: 8, color: '9d6656', layers: [[13,0.75],[20.400000000000002,0.62]] },
    { t: 'turned', near: 1, at: [-2.5,-4.2], n: 8, color: 'ddd6c6', layers: [[18.400000000000002,0.9],[18.8,0.9]] },
    { t: 'turned', near: 1, at: [-2.5,-4.2], n: 8, color: '9d6656', layers: [[18.8,0.62],[20.2,0.62]] },
    { t: 'turned', near: 1, at: [-2.5,-4.2], n: 8, color: 'ddd6c6', layers: [[20.2,0.8],[20.5,0.8]] },
    {
      t: 'turned',
      at: [-2.5,-4.2],
      n: 8,
      near: 1,
      color: '5d6a70',
      layers: [[20.5,0.55],[21.1,0.8],[21.7,0.55],[22.1,0.15],[22.7,0.06]]
    },
    { t: 'turned', at: [10.9,3.6], n: 8, color: '9d6656', layers: [[13,0.75],[19,0.62]] },
    { t: 'turned', near: 1, at: [10.9,3.6], n: 8, color: 'ddd6c6', layers: [[17,0.9],[17.4,0.9]] },
    { t: 'turned', near: 1, at: [10.9,3.6], n: 8, color: '9d6656', layers: [[17.4,0.62],[18.799999999999997,0.62]] },
    {
      t: 'turned',
      near: 1,
      at: [10.9,3.6],
      n: 8,
      color: 'ddd6c6',
      layers: [[18.799999999999997,0.8],[19.099999999999998,0.8]]
    },
    {
      t: 'turned',
      at: [10.9,3.6],
      n: 8,
      near: 1,
      color: '5d6a70',
      layers: [[19.099999999999998,0.55],[19.7,0.8],[20.299999999999997,0.55],[20.7,0.15],[21.299999999999997,0.06]]
    },
    { t: 'turned', at: [8.5,-4.2], n: 8, color: '9d6656', layers: [[13,0.75],[19.400000000000002,0.62]] },
    { t: 'turned', near: 1, at: [8.5,-4.2], n: 8, color: 'ddd6c6', layers: [[17.400000000000002,0.9],[17.8,0.9]] },
    { t: 'turned', near: 1, at: [8.5,-4.2], n: 8, color: '9d6656', layers: [[17.8,0.62],[19.2,0.62]] },
    { t: 'turned', near: 1, at: [8.5,-4.2], n: 8, color: 'ddd6c6', layers: [[19.2,0.8],[19.5,0.8]] },
    {
      t: 'turned',
      at: [8.5,-4.2],
      n: 8,
      near: 1,
      color: '5d6a70',
      layers: [[19.5,0.55],[20.1,0.8],[20.7,0.55],[21.1,0.15],[21.7,0.06]]
    },
    { t: 'box', at: [-11.4,11.2,11.8], size: [1,1.3,1], color: 'e6e1d4', deg: 0, near: 1 },
    { t: 'box', at: [-11.4,11.399999999999999,12.32], size: [0.6,0.85,0.05], deg: 0, near: 1, slot: 'glass' },
    { t: 'turned', near: 1, at: [-11.4,11.8], n: 4, color: '4c5561', layers: [[12.5,0.85],[13.2,0.1]] },
    { t: 'box', at: [-7.8,11.2,11.8], size: [1,1.3,1], color: 'e6e1d4', deg: 0, near: 1 },
    { t: 'box', at: [-7.8,11.399999999999999,12.32], size: [0.6,0.85,0.05], deg: 0, near: 1, slot: 'glass' },
    { t: 'turned', near: 1, at: [-7.8,11.8], n: 4, color: '4c5561', layers: [[12.5,0.85],[13.2,0.1]] },
    { t: 'box', at: [9,11.2,10.7], size: [1,1.3,1], color: 'e6e1d4', deg: 0, near: 1 },
    { t: 'box', at: [9,11.399999999999999,11.219999999999999], size: [0.6,0.85,0.05], deg: 0, near: 1, slot: 'glass' },
    { t: 'turned', near: 1, at: [9,10.7], n: 4, color: '4c5561', layers: [[12.5,0.85],[13.2,0.1]] },
    { t: 'box', at: [12.9,11.2,10.7], size: [1,1.3,1], color: 'e6e1d4', deg: 0, near: 1 },
    { t: 'box', at: [12.9,11.399999999999999,11.219999999999999], size: [0.6,0.85,0.05], deg: 0, near: 1, slot: 'glass' },
    { t: 'turned', near: 1, at: [12.9,10.7], n: 4, color: '4c5561', layers: [[12.5,0.85],[13.2,0.1]] },
    { t: 'box', at: [-2.6,11.2,2.5], size: [1,1.3,1], color: 'e6e1d4', deg: 0, near: 1 },
    { t: 'box', at: [-2.6,11.399999999999999,3.02], size: [0.6,0.85,0.05], deg: 0, near: 1, slot: 'glass' },
    { t: 'turned', near: 1, at: [-2.6,2.5], n: 4, color: '4c5561', layers: [[12.5,0.85],[13.2,0.1]] },
    { t: 'box', at: [2,11.2,2.5], size: [1,1.3,1], color: 'e6e1d4', deg: 0, near: 1 },
    { t: 'box', at: [2,11.399999999999999,3.02], size: [0.6,0.85,0.05], deg: 0, near: 1, slot: 'glass' },
    { t: 'turned', near: 1, at: [2,2.5], n: 4, color: '4c5561', layers: [[12.5,0.85],[13.2,0.1]] },
    { t: 'box', at: [4.4,11.2,2.5], size: [1,1.3,1], color: 'e6e1d4', deg: 0, near: 1 },
    { t: 'box', at: [4.4,11.399999999999999,3.02], size: [0.6,0.85,0.05], deg: 0, near: 1, slot: 'glass' },
    { t: 'turned', near: 1, at: [4.4,2.5], n: 4, color: '4c5561', layers: [[12.5,0.85],[13.2,0.1]] },
    { t: 'box', at: [-9.6,14.2,9.6], size: [1,1.3,1], color: 'e6e1d4', deg: 0, near: 1 },
    { t: 'box', at: [-9.6,14.399999999999999,10.12], size: [0.6,0.85,0.05], deg: 0, near: 1, slot: 'glass' },
    { t: 'turned', near: 1, at: [-9.6,9.6], n: 4, color: '4c5561', layers: [[15.5,0.85],[16.2,0.1]] },
    { t: 'box', at: [10.9,14.2,8.4], size: [1,1.3,1], color: 'e6e1d4', deg: 0, near: 1 },
    { t: 'box', at: [10.9,14.399999999999999,8.92], size: [0.6,0.85,0.05], deg: 0, near: 1, slot: 'glass' },
    { t: 'turned', near: 1, at: [10.9,8.4], n: 4, color: '4c5561', layers: [[15.5,0.85],[16.2,0.1]] },
    { t: 'box', at: [-10,11.2,-10.3], size: [1,1.3,1], color: 'e6e1d4', deg: 180, near: 1 },
    { t: 'box', at: [-10,11.399999999999999,-10.82], size: [0.6,0.85,0.05], deg: 180, near: 1, slot: 'glass' },
    { t: 'turned', near: 1, at: [-10,-10.3], n: 4, color: '4c5561', layers: [[12.5,0.85],[13.2,0.1]] },
    { t: 'box', at: [-5,11.2,-10.3], size: [1,1.3,1], color: 'e6e1d4', deg: 180, near: 1 },
    { t: 'box', at: [-5,11.399999999999999,-10.82], size: [0.6,0.85,0.05], deg: 180, near: 1, slot: 'glass' },
    { t: 'turned', near: 1, at: [-5,-10.3], n: 4, color: '4c5561', layers: [[12.5,0.85],[13.2,0.1]] },
    { t: 'box', at: [0,11.2,-10.3], size: [1,1.3,1], color: 'e6e1d4', deg: 180, near: 1 },
    { t: 'box', at: [0,11.399999999999999,-10.82], size: [0.6,0.85,0.05], deg: 180, near: 1, slot: 'glass' },
    { t: 'turned', near: 1, at: [0,-10.3], n: 4, color: '4c5561', layers: [[12.5,0.85],[13.2,0.1]] },
    { t: 'box', at: [5,11.2,-10.3], size: [1,1.3,1], color: 'e6e1d4', deg: 180, near: 1 },
    { t: 'box', at: [5,11.399999999999999,-10.82], size: [0.6,0.85,0.05], deg: 180, near: 1, slot: 'glass' },
    { t: 'turned', near: 1, at: [5,-10.3], n: 4, color: '4c5561', layers: [[12.5,0.85],[13.2,0.1]] },
    { t: 'box', at: [10,11.2,-10.3], size: [1,1.3,1], color: 'e6e1d4', deg: 180, near: 1 },
    { t: 'box', at: [10,11.399999999999999,-10.82], size: [0.6,0.85,0.05], deg: 180, near: 1, slot: 'glass' },
    { t: 'turned', near: 1, at: [10,-10.3], n: 4, color: '4c5561', layers: [[12.5,0.85],[13.2,0.1]] },
    { t: 'box', at: [0.5,0,16.2], size: [36,1.3,2.4], color: '8a5c4e', deg: 0 },
    { t: 'box', at: [0.5,1.3,17.3], size: [36,0.2,0.4], color: 'ddd6c6', deg: 0, near: 1 },
    { t: 'box', at: [-16.5,1.5,17.3], size: [0.5,1.1,0.5], color: 'ddd6c6', deg: 0, near: 1 },
    { t: 'box', at: [-16.5,2.6,17.3], size: [0.3,0.5,0.3], color: 'c4bca8', deg: 0, near: 1 },
    { t: 'box', at: [-12.25,1.5,17.3], size: [0.5,1.1,0.5], color: 'ddd6c6', deg: 0, near: 1 },
    { t: 'box', at: [-12.25,2.6,17.3], size: [0.3,0.5,0.3], color: 'c4bca8', deg: 0, near: 1 },
    { t: 'box', at: [-8,1.5,17.3], size: [0.5,1.1,0.5], color: 'ddd6c6', deg: 0, near: 1 },
    { t: 'box', at: [-8,2.6,17.3], size: [0.3,0.5,0.3], color: 'c4bca8', deg: 0, near: 1 },
    { t: 'box', at: [-3.75,1.5,17.3], size: [0.5,1.1,0.5], color: 'ddd6c6', deg: 0, near: 1 },
    { t: 'box', at: [-3.75,2.6,17.3], size: [0.3,0.5,0.3], color: 'c4bca8', deg: 0, near: 1 },
    { t: 'box', at: [0.5,1.5,17.3], size: [0.5,1.1,0.5], color: 'ddd6c6', deg: 0, near: 1 },
    { t: 'box', at: [0.5,2.6,17.3], size: [0.3,0.5,0.3], color: 'c4bca8', deg: 0, near: 1 },
    { t: 'box', at: [4.75,1.5,17.3], size: [0.5,1.1,0.5], color: 'ddd6c6', deg: 0, near: 1 },
    { t: 'box', at: [4.75,2.6,17.3], size: [0.3,0.5,0.3], color: 'c4bca8', deg: 0, near: 1 },
    { t: 'box', at: [9,1.5,17.3], size: [0.5,1.1,0.5], color: 'ddd6c6', deg: 0, near: 1 },
    { t: 'box', at: [9,2.6,17.3], size: [0.3,0.5,0.3], color: 'c4bca8', deg: 0, near: 1 },
    { t: 'box', at: [13.25,1.5,17.3], size: [0.5,1.1,0.5], color: 'ddd6c6', deg: 0, near: 1 },
    { t: 'box', at: [13.25,2.6,17.3], size: [0.3,0.5,0.3], color: 'c4bca8', deg: 0, near: 1 },
    { t: 'box', at: [17.5,1.5,17.3], size: [0.5,1.1,0.5], color: 'ddd6c6', deg: 0, near: 1 },
    { t: 'box', at: [17.5,2.6,17.3], size: [0.3,0.5,0.3], color: 'c4bca8', deg: 0, near: 1 },
    { t: 'rods', color: '2c2e30', lines: [[[-16.5,2.2,17.3],[17.5,2.2,17.3],0.05]], near: 2 },
    { t: 'box', at: [-9,0,17.42], size: [3,0.75,0.06], color: '2a2c2c', deg: 0, near: 1 },
    { t: 'box', at: [0.5,0,17.42], size: [3,0.75,0.06], color: '2a2c2c', deg: 0, near: 1 },
    { t: 'box', at: [10,0,17.42], size: [3,0.75,0.06], color: '2a2c2c', deg: 0, near: 1 }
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
