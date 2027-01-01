// Bonțida Bánffy Castle: Banffy Castle at Bontida: a pale U-shaped palace with steep red tile roofs, two round corner towers under conical caps and a Neogothic centrepiece with a tall pointed window and pinnacled gable.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bontida_banffy_castle',
  title: 'Bonțida Bánffy Castle',
  anchor: [23.8102367,46.9104402],
  heading: -18,
  description: 'Banffy Castle at Bontida: a pale U-shaped palace with steep red tile roofs, two round corner towers under conical caps and a Neogothic centrepiece with a tall pointed window and pinnacled gable.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -39.3,
    z: -22.3,
    step: 6,
    nx: 15,
    h: [-1.3,-1,-0.7,-0.6,-0.4,-0.4,-0.4,-0.4,-0.3,-0.3,-0.2,-0.2,0,0.1,0,-1,-0.8,-0.6,-0.4,-0.3,-0.2,-0.2,-0.2,-0.2,-0.2,-0.1,-0.1,0.1,0.1,0.1,-0.8,-0.6,-0.4,-0.2,-0.2,-0.1,-0.1,-0.1,-0.1,-0.1,0,0.1,0.2,0.2,0.2,-0.7,-0.4,-0.3,-0.1,-0.1,0,0,-0.1,0,0,0.1,0.2,0.3,0.3,0.3,-0.4,-0.3,-0.1,0,0,0.1,0,0,0,0.1,0.2,0.3,0.4,0.4,0.4,-0.3,-0.1,0,0.1,0.1,0.1,0.1,0.1,0.1,0.2,0.3,0.4,0.5,0.5,0.5,-0.2,0,0.1,0.1,0.2,0.2,0.2,0.2,0.2,0.3,0.4,0.5,0.6,0.6,0.6,-0.1,0.1,0.2,0.2,0.2,0.2,0.2,0.3,0.3,0.4,0.5,0.6,0.6,0.7,0.7,-0.1,0.1,0.2,0.2,0.2,0.3,0.3,0.4,0.4,0.5,0.6,0.7,0.7,0.8,0.7]
  }
};

const design = {
  front: 0,
  tone: { wall: 'e8e2d2', trim: 'd3cab4', roof: 'a4533a', base: 'a89c88', glass: '38424a', door: '5a3a28' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', trim: 'stone_limestone', base: 'stone_limestone' },
  masses: [
    {
      of: { rect: [0.3,-4,45.6,11,0] },
      h: 9.4,
      floors: [4.8,4.6],
      face: { style: 'classical', bay: 3.4, w: 1.3, h: 0.56, lights: [2,3], surround: 'pediment' },
      base: { h: 0.9 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 42, over: 0.5 }
    },
    {
      of: { rect: [-28.3,5.8,11,21.6,0] },
      h: 9.4,
      floors: [4.8,4.6],
      face: { style: 'classical', bay: 3.4, w: 1.3, h: 0.56, lights: [2,3], surround: 'pediment' },
      base: { h: 0.9 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 42, over: 0.5 }
    },
    {
      of: { rect: [20.6,7.7,11.4,19,0] },
      h: 9.4,
      floors: [4.8,4.6],
      face: { style: 'classical', bay: 3.4, w: 1.3, h: 0.56, lights: [2,3], surround: 'pediment' },
      base: { h: 0.9 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 42, over: 0.5 }
    },
    {
      of: { circle: [-28.4,-10.4,6.3,16,0] },
      h: 11.6,
      floors: [4.8,4.6,2.2],
      face: { style: 'classical', bay: 3.6, w: 1.1, h: 0.52, rows: { "2": { h: 0.45, w: 0.8, surround: 'none' } } },
      base: { h: 0.9 },
      courses: [1],
      cornice: 'classical',
      y: 0.02,
      roof: { type: 'cone', rise: 8.4, over: 0.6, finial: 'spire' }
    },
    {
      of: { circle: [29.6,-11.4,6.3,16,0] },
      h: 11.6,
      floors: [4.8,4.6,2.2],
      face: { style: 'classical', bay: 3.6, w: 1.1, h: 0.52, rows: { "2": { h: 0.45, w: 0.8, surround: 'none' } } },
      base: { h: 0.9 },
      courses: [1],
      cornice: 'classical',
      y: 0.02,
      roof: { type: 'cone', rise: 8.4, over: 0.6, finial: 'spire' }
    },
    {
      of: { rect: [0,-8.8,15,2.8,0] },
      y: 0.02,
      h: 13.2,
      floors: [4.8,4.6,3.8],
      face: 'blank',
      base: { h: 0.9 },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'gable', dir: 90, pitch: 40, verge: 'coped', over: 0.3 }
    }
  ],
  parts: [
    { t: 'window', mass: 5, edge: 2, y: 5.7, w: 4.6, h: 7, head: 'pointed', lights: [4,4] },
    { t: 'door', mass: 5, edge: 2, x: 3.0999999999999996, w: 2.4, h: 3.8, head: 'pointed' },
    { t: 'door', mass: 5, edge: 2, x: 7.5, w: 2.4, h: 3.8, head: 'pointed' },
    { t: 'door', mass: 5, edge: 2, x: 11.9, w: 2.4, h: 3.8, head: 'pointed' },
    { t: 'window', mass: 5, edge: 2, x: 2.0999999999999996, y: 5.8, w: 1.4, h: 2.9, head: 'pointed' },
    { t: 'window', mass: 5, edge: 2, x: 2.0999999999999996, y: 10.2, w: 1.2, h: 2, head: 'pointed' },
    { t: 'window', mass: 5, edge: 2, x: 12.9, y: 5.8, w: 1.4, h: 2.9, head: 'pointed' },
    { t: 'window', mass: 5, edge: 2, x: 12.9, y: 10.2, w: 1.2, h: 2, head: 'pointed' },
    { t: 'box', at: [-7.4,0.4,-10.4], size: [0.7,14.4,0.7], color: 'd3cab4', deg: 0 },
    { t: 'finial', at: [-7.4,-10.4], y: 14.8, h: 1.8, kind: 'spire', color: 'd3cab4' },
    { t: 'box', at: [-3.2,0.4,-10.4], size: [0.7,14.4,0.7], color: 'd3cab4', deg: 0 },
    { t: 'finial', at: [-3.2,-10.4], y: 14.8, h: 1.8, kind: 'spire', color: 'd3cab4' },
    { t: 'box', at: [3.2,0.4,-10.4], size: [0.7,14.4,0.7], color: 'd3cab4', deg: 0 },
    { t: 'finial', at: [3.2,-10.4], y: 14.8, h: 1.8, kind: 'spire', color: 'd3cab4' },
    { t: 'box', at: [7.4,0.4,-10.4], size: [0.7,14.4,0.7], color: 'd3cab4', deg: 0 },
    { t: 'finial', at: [7.4,-10.4], y: 14.8, h: 1.8, kind: 'spire', color: 'd3cab4' },
    { t: 'finial', at: [0,-10.2], y: 19.6, h: 1.4, kind: 'spire', color: 'd3cab4' },
    { t: 'portal', mass: 0, edge: 0, w: 5.4, h: 5.4, d: 1.4, doorW: 2.6, doorH: 3.6, rise: 1.4 },
    {
      t: 'chimneys',
      at: [[-12,-4,16.6,1.1,0.8],[12,-4,16.6,1.1,0.8],[-28.3,6,16.4,0.8,1.1],[20.6,9,16.6,0.8,1.1]],
      color: 'c9bfa8'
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
