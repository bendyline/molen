// Glenveagh Castle: Glenveagh Castle above Lough Veagh: rough dark granite with a tall square keep crowned by stepped battlements and corner bartizans, a round tower, lower crenellated wings on corbels and a glazed conservatory on the garden side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'glenveagh_castle',
  title: 'Glenveagh Castle',
  anchor: [-7.9685319,55.0361989],
  heading: 130,
  description: 'Glenveagh Castle above Lough Veagh: rough dark granite with a tall square keep crowned by stepped battlements and corner bartizans, a round tower, lower crenellated wings on corbels and a glazed conservatory on the garden side.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-9.7,8.36],[-13.8,8],[-16.94,10.63],[-17.3,14.73],[-14.79,17.98],[-10.85,18.7],[-10.83,24.05],[1.57,23.92],[1.65,27.2],[10.28,27.11],[10.2,11.31],[7.64,11.46],[7.57,-4.34],[17.65,-4.31],[17.54,-16.95],[7.94,-16.94],[7.93,-27.88],[-8.96,-27.78],[-8.92,-21.34],[-1.87,-21.44],[-1.81,-12.33],[-17.85,-12.28],[-17.94,-5.73],[-11.5,-5.77],[-11.54,-3.95],[-0.71,-4.1],[-0.7,11.08],[-6.8,11.28]]
    }
  ],
  parts: [],
  ground: {
    x: -22,
    z: -31.9,
    step: 6,
    nx: 10,
    h: [4.6,4.5,4.4,4.2,4,3.8,3.6,3.3,3,2.8,4,3.8,3.7,3.4,3.2,3,2.7,2.4,2.1,1.8,3.3,3.2,3,2.7,2.5,2.2,1.9,1.6,1.2,0.8,2.6,2.5,2.2,2,1.8,1.4,1.1,0.7,0.3,-0.1,1.9,1.7,1.5,1.2,0.9,0.6,0.2,-0.2,-0.6,-1,1.2,1,0.7,0.4,0.2,-0.3,-0.6,-1.1,-1.5,-1.9,0.5,0.2,-0.1,-0.4,-0.8,-1.2,-1.6,-2.1,-2.5,-3,-0.5,-0.8,-1.1,-1.5,-1.9,-2.3,-2.8,-3.2,-3.7,-4.2,-1.6,-2,-2.4,-2.7,-3.1,-3.6,-4,-4.6,-5.1,-5.6,-3,-3.5,-3.8,-4.3,-4.7,-5.1,-5.7,-6.2,-6.7,-7,-4.7,-5.1,-5.6,-6,-6.4,-6.8,-7.3,-7.7,-8.1,-8.5,-6.5,-6.9,-7.3,-7.6,-8,-8.4,-8.8,-9.1,-9.5,-9.6]
  }
};

const design = {
  front: 27,
  tone: { wall: '8a867a', wall2: '7f7b70', trim: 'b3ad9c', roof: '555a5e', base: '6e6a60', glass: '34404a', door: '3f342a' },
  mat: { wall: 'stone_drywall', wall2: 'stone_ashlar', roof: 'slate', trim: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 8.6,
      floors: 2,
      face: { style: 'arched', bay: 3.6, w: 1.1, h: 0.55, surround: 'hood' },
      base: { h: 0.8 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.2, crenel: { w: 1, gap: 0.8, h: 0.9 } }
    },
    {
      of: { rect: [-4.8,17.6,10.4,11.4,0] },
      h: 19,
      floors: 5,
      face: { style: 'arched', bay: 3.6, w: 1, h: 0.5, surround: 'hood' },
      base: { h: 1.2 },
      courses: [4],
      cornice: 'corbel',
      corniceScale: 1.6,
      quoins: 'b3ad9c',
      roof: { type: 'flat', parapet: 1.4, crenel: { w: 1.2, gap: 0.9, h: 1.3 } },
      y: 0.02
    },
    {
      of: { circle: [-12.9,13,4.6,16,0] },
      h: 13,
      floors: 3,
      face: { style: 'arched', bay: 3.4, w: 0.9, h: 0.5, surround: 'hood' },
      base: { h: 1 },
      cornice: 'corbel',
      corniceScale: 1.4,
      roof: { type: 'flat', parapet: 1.2, crenel: { w: 0.8, gap: 0.6, h: 0.8 } },
      y: 0.02
    },
    {
      of: { rect: [2.8,-20,9.4,15,0] },
      h: 11,
      floors: 3,
      face: { style: 'arched', bay: 3.6, w: 1.1, surround: 'hood' },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.2, crenel: { w: 1, gap: 0.8, h: 0.9 } },
      y: 0.02
    },
    {
      of: { rect: [5,9,6,19,0] },
      h: 9.2,
      floors: 2,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 34, dir: 90, over: 0.1 }
    },
    {
      of: { rect: [21.4,-10.5,7,9,0] },
      near: 1,
      h: 3.6,
      floors: 1,
      face: { style: 'curtain', h: 0.85, mullion: 0.9, glass: '7fa2ae', frame: 'e8ece8' },
      base: { h: 0.3 },
      cornice: 'none',
      roof: { type: 'hip', rise: 1.8, over: 0.2, color: '8fb0ba' }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [-10,11.900000000000002],
      n: 8,
      slot: 'wall',
      color: '8a867a',
      layers: [[16.6,0.25],[18.2,1.05],[22.2,1.05],[22.3,1.25],[22.9,1.25]]
    },
    {
      t: 'turned',
      at: [0.40000000000000036,11.900000000000002],
      n: 8,
      slot: 'wall',
      color: '8a867a',
      layers: [[16.6,0.25],[18.2,1.05],[22.2,1.05],[22.3,1.25],[22.9,1.25]]
    },
    {
      t: 'turned',
      at: [0.40000000000000036,23.3],
      n: 8,
      slot: 'wall',
      color: '8a867a',
      layers: [[16.6,0.25],[18.2,1.05],[22.2,1.05],[22.3,1.25],[22.9,1.25]]
    },
    {
      t: 'turned',
      at: [-10,23.3],
      n: 8,
      slot: 'wall',
      color: '8a867a',
      layers: [[16.6,0.25],[18.2,1.05],[22.2,1.05],[22.3,1.25],[22.9,1.25]]
    },
    { t: 'door', mass: 0, edge: 27, w: 2.2, h: 3.4, head: 'pointed' },
    { t: 'door', mass: 1, edge: 3, w: 1.6, h: 3, head: 'round' },
    { t: 'chimneys', near: 1, at: [[4,3,15,1.6,0.9],[6,15,15,1.6,0.9]], color: '7f7b70' },
    { t: 'flag', near: 1, at: [-4.8,19,17.6], h: 6, color: '2a6b3a' }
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
