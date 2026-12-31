// Fort Assinniboine: The company officers quarters of the largest post of its time in Montana: a long brick row of four houses with a corbelled cornice, a white wooden porch along the parade front and an eight-sided tower with battlements at each end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_assinniboine',
  title: 'Fort Assinniboine',
  anchor: [-109.7956986,48.4981501],
  heading: -2.363176,
  description: 'The company officers quarters of the largest post of its time in Montana: a long brick row of four houses with a corbelled cornice, a white wooden porch along the parade front and an eight-sided tower with battlements at each end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'a4503c', wall2: 'a4503c', trim: 'e9e4d6', roof: '6b6762', base: 'a89c88', glass: '46525b', door: 'e9e4d6' },
  mat: { wall: 'brick', wall2: 'brick', trim: 'wood_painted_lap', roof: 'shingle_cedar', base: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [0,0,47,11,0] },
      h: 7.7,
      floors: 2,
      face: { style: 'georgian', bay: 2.95, w: 1, h: 0.52, lights: [2,2], surround: 'lintel', trim: 'd8cdb8', frame: 'f1eee6' },
      base: { h: 0.6 },
      cornice: 'corbel',
      cornerColor: 'a4503c',
      corniceColor: 'a4503c',
      roof: { type: 'hip', pitch: 15, over: 0.1 }
    },
    {
      of: { rect: [-17.6,-9.6,6.6,9,0] },
      h: 6.6,
      floors: 2,
      face: { style: 'georgian', bay: 2.9, w: 0.95, h: 0.5, lights: [2,2], surround: 'lintel', trim: 'd8cdb8', frame: 'f1eee6' },
      base: { h: 0.6 },
      cornice: 'corbel',
      corniceColor: 'a4503c',
      roof: { type: 'gable', pitch: 24, dir: 90, over: 0.3 }
    },
    {
      of: { rect: [-5.9,-9.6,6.6,9,0] },
      h: 6.6,
      floors: 2,
      face: { style: 'georgian', bay: 2.9, w: 0.95, h: 0.5, lights: [2,2], surround: 'lintel', trim: 'd8cdb8', frame: 'f1eee6' },
      base: { h: 0.6 },
      cornice: 'corbel',
      corniceColor: 'a4503c',
      roof: { type: 'gable', pitch: 24, dir: 90, over: 0.3 }
    },
    {
      of: { rect: [5.9,-9.6,6.6,9,0] },
      h: 6.6,
      floors: 2,
      face: { style: 'georgian', bay: 2.9, w: 0.95, h: 0.5, lights: [2,2], surround: 'lintel', trim: 'd8cdb8', frame: 'f1eee6' },
      base: { h: 0.6 },
      cornice: 'corbel',
      corniceColor: 'a4503c',
      roof: { type: 'gable', pitch: 24, dir: 90, over: 0.3 }
    },
    {
      of: { rect: [17.6,-9.6,6.6,9,0] },
      h: 6.6,
      floors: 2,
      face: { style: 'georgian', bay: 2.9, w: 0.95, h: 0.5, lights: [2,2], surround: 'lintel', trim: 'd8cdb8', frame: 'f1eee6' },
      base: { h: 0.6 },
      cornice: 'corbel',
      corniceColor: 'a4503c',
      roof: { type: 'gable', pitch: 24, dir: 90, over: 0.3 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-23.4,5.1],
      r: 2.75,
      n: 8,
      h: 11,
      stages: [3.7,3.7,3.6],
      shrink: 1,
      face: {
        style: 'georgian',
        bay: 9,
        n: 1,
        w: 0.85,
        h: 0.52,
        lights: [2,2],
        surround: 'lintel',
        trim: 'd8cdb8',
        frame: 'f1eee6'
      },
      belfry: false,
      cornice: 'corbel',
      top: 'crenel',
      crenel: { w: 0.75, gap: 0.6, h: 0.8, t: 0.4 }
    },
    {
      t: 'tower',
      at: [23.4,5.1],
      r: 2.75,
      n: 8,
      h: 11,
      stages: [3.7,3.7,3.6],
      shrink: 1,
      face: {
        style: 'georgian',
        bay: 9,
        n: 1,
        w: 0.85,
        h: 0.52,
        lights: [2,2],
        surround: 'lintel',
        trim: 'd8cdb8',
        frame: 'f1eee6'
      },
      belfry: false,
      cornice: 'corbel',
      top: 'crenel',
      crenel: { w: 0.75, gap: 0.6, h: 0.8, t: 0.4 }
    },
    {
      t: 'veranda',
      mass: 0,
      edge: 0,
      y: 0.6,
      h: 2.7,
      depth: 2.7,
      inset: 3.1,
      bay: 2.6,
      r: 0.09,
      roofColor: '7b7670',
      rise: 0.75,
      rail: 0,
      color: 'e9e4d6'
    },
    {
      t: 'door',
      mass: 0,
      edge: 0,
      x: 5.899999999999999,
      y: 0.6,
      w: 1.7,
      h: 2.35,
      lights: [2,2],
      surround: 'flat',
      color: 'e9e4d6'
    },
    { t: 'door', mass: 0, edge: 0, x: 17.6, y: 0.6, w: 1.7, h: 2.35, lights: [2,2], surround: 'flat', color: 'e9e4d6' },
    { t: 'door', mass: 0, edge: 0, x: 29.4, y: 0.6, w: 1.7, h: 2.35, lights: [2,2], surround: 'flat', color: 'e9e4d6' },
    { t: 'door', mass: 0, edge: 0, x: 41.1, y: 0.6, w: 1.7, h: 2.35, lights: [2,2], surround: 'flat', color: 'e9e4d6' },
    { near: 1, t: 'boxes', slot: 'trim', color: 'b9b3a4', at: [[-17.6,0,8.75,2.4,0.4,0.5],[-17.6,0,9.2,2.4,0.2,0.5]] },
    { near: 1, t: 'boxes', slot: 'trim', color: 'b9b3a4', at: [[-5.9,0,8.75,2.4,0.4,0.5],[-5.9,0,9.2,2.4,0.2,0.5]] },
    { near: 1, t: 'boxes', slot: 'trim', color: 'b9b3a4', at: [[5.9,0,8.75,2.4,0.4,0.5],[5.9,0,9.2,2.4,0.2,0.5]] },
    { near: 1, t: 'boxes', slot: 'trim', color: 'b9b3a4', at: [[17.6,0,8.75,2.4,0.4,0.5],[17.6,0,9.2,2.4,0.2,0.5]] },
    {
      t: 'chimneys',
      at: [[-20.5,0,11.4,1.6,0.8],[-11.7,0,11.4,1.6,0.8],[0,0,11.4,1.6,0.8],[11.7,0,11.4,1.6,0.8],[20.5,0,11.4,1.6,0.8]],
      color: 'a4503c'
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
