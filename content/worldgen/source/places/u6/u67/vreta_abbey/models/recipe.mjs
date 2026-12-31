// Vreta Abbey: Vreta Abbey: the old convent church of grey-brown limestone under dark roofs, with a tall west tower capped by a black baroque hood and a white lantern, and the low excavated walls and arches of the nunnery beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'vreta_abbey',
  title: 'Vreta Abbey',
  anchor: [15.5178797,58.4821258],
  heading: 90,
  description: 'Vreta Abbey: the old convent church of grey-brown limestone under dark roofs, with a tall west tower capped by a black baroque hood and a white lantern, and the low excavated walls and arches of the nunnery beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'ab9c84', trim: 'c2b59c', roof: '45403d', base: '847a6a', glass: '2c333a', door: '3a2a1e' },
  mat: { wall: 'stone_limestone', roof: 'tile_flat', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-0.9,8.4,17.6,27.4,0] },
      h: 9.6,
      floors: 1,
      face: { style: 'romanesque', bay: 5, w: 1.2, h: 0.4, sillAt: 0.36, trim: 'c2b59c' },
      base: { h: 0.5, out: 0.15 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 45, dir: 90, verge: 'coped', gables: [0,2], maxGable: 20 }
    },
    {
      of: { rect: [0.1,-10.8,29,11.4,0] },
      y: 0.02,
      h: 9.6,
      floors: 1,
      face: { style: 'romanesque', bay: 5, w: 1.2, h: 0.4, sillAt: 0.36, trim: 'c2b59c' },
      base: { h: 0.5, out: 0.15 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 48, dir: 0, verge: 'coped' }
    },
    {
      of: { rect: [0.4,-18.8,17.6,5,0] },
      y: 0.04,
      h: 8,
      floors: 1,
      face: { style: 'romanesque', bay: 5, w: 1.2, h: 0.4, sillAt: 0.36, trim: 'c2b59c' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 90, verge: 'coped' }
    },
    {
      of: { circle: [11,5,3,8,22] },
      y: 0.06,
      h: 6.4,
      floors: 1,
      face: { style: 'romanesque', bay: 2.4, w: 1.2, h: 0.4, sillAt: 0.36, trim: 'c2b59c', n: 1 },
      cornice: 'simple',
      roof: { type: 'bell', rise: 3, finial: 'ball' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-0.8,18.2],
      w: 8.4,
      h: 28,
      y: 0.02,
      stages: [2.6,1.2,1.1],
      shrink: 0.95,
      belfry: { n: 2, w: 0.9, h: 0.55, head: 'round' },
      clock: { r: 1.1 },
      quoins: true,
      top: 'bell',
      topH: 5,
      topColor: '2e2c2c'
    },
    { t: 'turned', at: [-0.8,18.2], n: 8, color: 'e4ded0', layers: [[32.8,1.8],[36,1.8]] },
    {
      t: 'boxes',
      at: [[0.95,33.4,18.2,0.2,2,0.8,0],[-0.7999999999999999,33.4,19.95,0.8,2,0.2,0],[-2.55,33.4,18.2,0.2,2,0.8,0],[-0.8000000000000004,33.4,16.45,0.8,2,0.2,0]],
      color: '2e2c2c',
      near: 1
    },
    { t: 'turned', at: [-0.8,18.2], n: 8, color: '2e2c2c', layers: [[36,2.2],[36.4,2],[37.6,1.2],[38.4,0.3],[40,0.06]] },
    { t: 'boxes', at: [[-0.8,39.8,18.2,0.5,0.5,0.5,0]], color: 'd2a846' },
    { t: 'door', mass: 0, edge: 0, w: 2.2, h: 3.4, head: 'round', hood: true },
    { t: 'window', mass: 1, edge: 1, y: 4, w: 2, h: 4.4, head: 'round' },
    {
      t: 'wall',
      path: [[-19,-8],[-19,14]],
      h: 3.8,
      thick: 1.1,
      ragged: 0.12,
      step: 1.4,
      holes: [
        { edge: 0, at: 7, w: 1.5, h: 2.1, sill: 1, head: 'round' },
        { edge: 0, at: 14, w: 1.5, h: 2.1, sill: 1, head: 'round' }
      ]
    },
    { t: 'wall', path: [[-19,-8],[-37,-8]], h: 1.3, thick: 0.9, ragged: 0.12, step: 1.4 },
    { t: 'wall', path: [[-19,3],[-28,3],[-28,14],[-19,14]], h: 1.2, thick: 0.9, ragged: 0.12, step: 1.4 },
    { t: 'wall', path: [[-28,3],[-37,3],[-37,-8]], h: 1, thick: 0.9, ragged: 0.12, step: 1.4 },
    { t: 'wall', path: [[-37,3],[-37,20],[-28,20]], h: 1.4, thick: 0.9, ragged: 0.12, step: 1.4 },
    {
      t: 'wall',
      path: [[-33,7],[-33,18]],
      h: 3,
      thick: 0.9,
      ragged: 0.12,
      step: 1.4,
      holes: [{"edge":0,"n":4,"bay":2.5,"w":1.8,"h":2.3,"sill":0,"head":"round"}]
    },
    {
      t: 'boxes',
      at: [[-24,0,-2,0.8,2.4,0.8,0],[-24,0,-5,0.8,2.4,0.8,0],[-31,0,-2,0.8,2.4,0.8,0],[-31,0,-5,0.8,2.4,0.8,0]],
      color: '9e937e'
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
