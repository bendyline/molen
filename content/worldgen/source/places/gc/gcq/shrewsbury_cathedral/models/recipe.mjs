// Shrewsbury Cathedral: Pugin's Shrewsbury Cathedral: a brown stone Gothic Revival church with a very steep dark red tiled roof, low lean-to aisles under a row of clerestory windows, a great west window and a slender stone bell turret on the gable.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'shrewsbury_cathedral',
  title: 'Shrewsbury Cathedral',
  anchor: [-2.75403865,52.70532004],
  heading: 146.30993247,
  description: 'Pugin\'s Shrewsbury Cathedral: a brown stone Gothic Revival church with a very steep dark red tiled roof, low lean-to aisles under a row of clerestory windows, a great west window and a slender stone bell turret on the gable.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: '9b8a72', trim: 'c2b49a', roof: '6c4d46', base: '7d6d5a', glass: '2b323a', door: '4a3022' },
  mat: { wall: 'stone_sandstone', roof: 'tile_flat', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [0.24477733805446095,-1.5811654103144845,10.4,23.6,8.8] },
      h: 11.6,
      floors: [6.6,5],
      face: { style: 'gothic', bay: 3.9, w: 1.7, h: 0.55, sillAt: 0.25, rows: { "0": 'blank' } },
      faces: { "0": 'blank', "2": 'blank' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 56, over: 0.3, dir: 98.8, verge: 'coped' }
    },
    {
      of: { rect: [-7.06811268465003,-2.7132605988163663,4.4,23,8.8] },
      h: 5,
      floors: 1,
      face: { style: 'gothic', bay: 3.9, w: 1.5, h: 0.66, sillAt: 0.2, lights: [2,3] },
      base: { h: 0.6, out: 0.15 },
      roof: { type: 'shed', rise: 2.7, down: 188.8, over: 0.3 }
    },
    {
      of: { rect: [7.557667360758952,-0.4490702218126026,4.4,23,8.8] },
      h: 5,
      floors: 1,
      face: { style: 'gothic', bay: 3.9, w: 1.5, h: 0.66, sillAt: 0.2, lights: [2,3] },
      base: { h: 0.6, out: 0.15 },
      roof: { type: 'shed', rise: 2.7, down: 8.8, over: 0.3 }
    },
    {
      of: { rect: [-2.2029960424901485,14.23048869283036,9.4,9,8.8] },
      h: 10,
      floors: 1,
      face: { style: 'gothic', bay: 3.6, w: 1.4, h: 0.55, sillAt: 0.2, lights: [2,3] },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 54, over: 0.4, dir: 98.8, verge: 'coped' }
    },
    {
      of: { rect: [6.419392617857375,13.44029011657852,7.4,6,8.8] },
      h: 6,
      floors: 1,
      face: { style: 'gothic', bay: 3, w: 1.1, h: 0.55, sillAt: 0.2, lights: [2,3] },
      roof: { type: 'gable', pitch: 52, over: 0.4, dir: 8.8, verge: 'coped' }
    },
    {
      of: { rect: [-9.095792970853504,11.038412486919121,5.4,5.6,8.8] },
      h: 5.4,
      floors: 1,
      face: { style: 'gothic', bay: 3, w: 1, h: 0.55, sillAt: 0.2, lights: [2,3] },
      roof: { type: 'gable', pitch: 46, over: 0.4, dir: 8.8, verge: 'coped' }
    },
    {
      of: { rect: [3.511258769253242,-14.837488394446755,3.8,4,8.8] },
      h: 3.6,
      floors: 1,
      face: 'blank',
      roof: { type: 'gable', pitch: 52, over: 0.4, dir: 98.8, verge: 'coped' }
    },
    {
      of: { rect: [-5.519248005541428,-16.640249440838527,3.8,4,8.8] },
      h: 3.6,
      floors: 1,
      face: 'blank',
      roof: { type: 'gable', pitch: 52, over: 0.4, dir: 98.8, verge: 'coped' }
    }
  ],
  parts: [
    { t: 'window', mass: 0, edge: 2, y: 5.4, w: 4.8, h: 9, head: 'pointed' },
    { t: 'door', mass: 7, edge: 2, w: 2, h: 3, head: 'pointed' },
    { t: 'buttresses', mass: 1, edges: [3], n: 6, w: 0.6, d: 0.8, h: 4.6 },
    { t: 'buttresses', mass: 2, edges: [1], n: 6, w: 0.6, d: 0.8, h: 4.6 },
    { t: 'buttresses', mass: 0, edges: [2], n: 2, w: 1, d: 1.1, h: 13, pinnacle: 2 },
    {
      t: 'turned',
      at: [1.8370659462883958,-13.174034640495961],
      layers: [[16.5,1.1],[23.6,0.95],[23.8,1.15]],
      n: 8,
      color: '9b8a72'
    },
    { t: 'turned', at: [1.8370659462883958,-13.174034640495961], layers: [[20.8,1.04],[22.8,1]], n: 4, color: '2e2a26' },
    { t: 'turned', at: [1.8370659462883958,-13.174034640495961], layers: [[23.8,1],[27.6,0.05]], n: 8, color: 'a3947c' },
    { t: 'finial', at: [1.8370659462883958,-13.174034640495961], y: 27.4, h: 1.2, kind: 'cross' }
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
