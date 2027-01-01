// Chester Cathedral Library: The former King's School beside Chester Cathedral, whose upper hall holds the cathedral library: dark red sandstone, two tall gables with large traceried windows, an oriel tower with a pyramid roof between them, a three-storey link with mullioned windows and a slim turret with a lead spire.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'chester_cathedral_library',
  title: 'Chester Cathedral Library',
  anchor: [-2.8915206,53.1918972],
  heading: 0.211621,
  description: 'The former King\'s School beside Chester Cathedral, whose upper hall holds the cathedral library: dark red sandstone, two tall gables with large traceried windows, an oriel tower with a pyramid roof between them, a three-storey link with mullioned windows and a slim turret with a lead spire.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  stack: false,
  tone: {
    wall: '7f5b4c',
    trim: '93705f',
    roof: '6d4c40',
    base: '6b4b3f',
    glass: '2b3238',
    door: '3a2820',
    roof2: '4c4a4b',
    metal: 'a4a9ac'
  },
  mat: {
    wall: 'stone_sandstone',
    trim: 'stone_sandstone',
    roof: 'tile_flat',
    roof2: 'slate',
    base: 'stone_sandstone',
    metal: 'metal_painted'
  },
  masses: [
    {
      of: { rect: [-20.54,-10.45,8.95,25.6,-8.78] },
      h: 10.8,
      floors: [4.9,5.9],
      face: {
        style: 'gothic',
        bay: 4.1,
        w: 1.7,
        h: 0.62,
        lights: [2,3],
        trim: '93705f',
        frame: '93705f',
        rows: {
          "0": { style: 'tudor', head: 'flat', w: 2.2, lights: [3,2], surround: 'flat', trim: '93705f', frame: '93705f', h: 0.56 }
        }
      },
      faces: { "0": 'blank', "2": 'blank' },
      base: { h: 1, out: 0.18 },
      courses: [1],
      cornice: 'none',
      roof: { type: 'gable', pitch: 47, over: 0, gables: [0,2], verge: 'coped' }
    },
    {
      of: { ring: [[-14.4,1.68],[10.1,1.68],[10.1,-7.2],[-14.4,-7.2]] },
      y: 0.01,
      h: 8.7,
      floors: 3,
      face: {
        style: 'tudor',
        head: 'flat',
        w: 1.9,
        lights: [3,2],
        surround: 'flat',
        trim: '93705f',
        frame: '93705f',
        bay: 3.2,
        h: 0.56
      },
      base: { h: 0.9, out: 0.14 },
      courses: [1,2],
      cornice: 'simple',
      roof: { type: 'gable', pitch: 43, over: 0.1, gables: [1] }
    },
    {
      of: { ring: [[-0.98,9.1],[14.8,9.1],[14.8,0.7],[-0.98,0.7]] },
      y: 0.02,
      h: 10.5,
      floors: 1,
      face: { style: 'gothic', bay: 4.4, w: 2, h: 0.5, sillAt: 0.36, lights: [2,3], trim: '93705f', frame: '93705f' },
      faces: { "1": 'blank', "2": 'blank', "3": 'blank' },
      base: { h: 1, out: 0.18 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 46.5, over: 0, gables: [1,3], verge: 'coped' }
    },
    {
      of: { circle: [-12.1,2.1,2.15,8,22.5] },
      y: 0.03,
      h: 11.7,
      floors: 4,
      face: {
        style: 'tudor',
        bay: 1.6,
        n: 1,
        w: 0.85,
        h: 0.55,
        lights: [2,2],
        trim: '93705f',
        frame: '93705f',
        rows: { "0": 'blank' }
      },
      base: { h: 0.9, out: 0.14 },
      courses: [1,2,3],
      cornice: 'corbel',
      roof: { type: 'spire', rise: 3.2, slot: 'roof2', color: '4c4a4b', finial: 'cross' }
    },
    {
      of: { circle: [-1.45,1.75,1.55,8,22.5] },
      y: 0.04,
      h: 12.2,
      floors: 1,
      face: 'blank',
      base: { h: 1, out: 0.14 },
      cornice: 'corbel',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-24.98,-9.6,1.5,4.8,-8.78] },
      y: 0.05,
      h: 11.4,
      floors: [4.9,6.5],
      face: {
        style: 'gothic',
        n: 1,
        w: 2.4,
        h: 0.66,
        lights: [3,3],
        trim: '93705f',
        frame: '93705f',
        rows: {
          "0": { style: 'tudor', head: 'flat', w: 2.4, lights: [3,2], surround: 'flat', trim: '93705f', frame: '93705f', h: 0.56 }
        }
      },
      faces: { "0": 'blank', "2": 'blank' },
      base: { h: 1, out: 0.18 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.8, gap: 0.5, h: 0.6 } }
    }
  ],
  parts: [
    {
      t: 'window',
      head: 'pointed',
      lights: [3,3],
      surround: 'arch',
      trim: '93705f',
      frame: '93705f',
      at: [-18.59,2.24],
      deg: -8.78,
      y: 7.2,
      w: 3.1,
      h: 4.7
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      u: 0.77,
      y: 1.7,
      w: 1.5,
      h: 2.5,
      head: 'flat',
      lights: [2,2],
      surround: 'flat',
      trim: '93705f',
      frame: '93705f'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      u: 0.23,
      y: 1.7,
      w: 1.5,
      h: 2.5,
      head: 'flat',
      lights: [2,2],
      surround: 'flat',
      trim: '93705f',
      frame: '93705f'
    },
    {
      t: 'window',
      head: 'pointed',
      lights: [3,3],
      surround: 'arch',
      trim: '93705f',
      frame: '93705f',
      at: [-1.02,4.9],
      deg: 90,
      y: 6.6,
      w: 2.7,
      h: 5.2
    },
    {
      t: 'window',
      head: 'pointed',
      lights: [3,3],
      surround: 'arch',
      trim: '93705f',
      frame: '93705f',
      at: [14.84,4.9],
      deg: -90,
      y: 6.6,
      w: 2.7,
      h: 5.2
    },
    {
      t: 'boxes',
      slot: 'wall',
      color: '7f5b4c',
      at: [[-22.63,0,3.2,0.8,5.2,1.1,-8.78],[-22.68,0,2.95,0.8,8.4,0.7,-8.78],[-14.42,0,1.93,0.8,5.2,1.1,-8.78],[-14.47,0,1.68,0.8,8.4,0.7,-8.78]]
    },
    { t: 'buttresses', mass: 0, edges: [3], n: 6, w: 0.75, d: 0.85, h: 8.2 },
    { t: 'buttresses', mass: 2, edges: [0], n: 4, w: 0.75, d: 0.85, h: 8.4 },
    { t: 'boxes', slot: 'wall', color: '7f5b4c', at: [[-1.4,0,8.7,1,5.2,0.8,0],[-1.2,0,8.7,0.7,8.4,0.8,0]] },
    { t: 'bands', mass: 0, edges: [1,3], ys: [10.45], h: 0.32, d: 0.22, color: '93705f' },
    { t: 'bands', mass: 2, edges: [0], ys: [10.15], h: 0.32, d: 0.22, color: '93705f' },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: '93705f',
      at: [[-1.12,4.2,4.9,0.3,0.25,0.9],[-1.12,5.85,4.9,0.3,0.14,0.9]]
    },
    { t: 'boxes', near: 2, slot: 'glass', color: '1f1a18', bars: false, at: [[-1.03,4.45,4.9,0.1,1.4,0.55]] },
    { t: 'door', mass: 1, x: 5.6, y: 0, w: 1.7, h: 3, head: 'pointed', surround: 'arch', trim: '93705f', steps: 1 },
    { t: 'dormers', mass: 1, edges: [0], n: 2, w: 1.7, h: 1.5, in: 0.2, roof: 'gable' },
    { t: 'chimneys', color: '7f5b4c', at: [[-15.5,-7.5,17.4,1.4,0.9,-8.78],[6.4,-2.7,15.4,0.9,1.3,0]] },
    {
      t: 'turned',
      at: [-1.45,1.75],
      n: 8,
      slot: 'wall',
      color: '5d4338',
      layers: [[12.2,1.45],[12.7,1.35],[12.9,1.12],[15.9,1.02],[16.1,1.4],[16.4,1.42]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'glass',
      color: '1f1a18',
      bars: false,
      at: [[-1.45,13.4,1.75,0.42,1.9,2.12,0],[-1.45,13.4,1.75,0.42,1.9,2.12,45],[-1.45,13.4,1.75,0.42,1.9,2.12,90],[-1.45,13.4,1.75,0.42,1.9,2.12,135]]
    },
    { t: 'turned', at: [-1.45,1.75], n: 8, slot: 'metal', color: 'a4a9ac', layers: [[16.4,1.36],[16.9,1],[20.2,0.04]] },
    { t: 'finial', at: [-1.45,1.75], y: 20.1, h: 1.1, kind: 'cross' },
    { t: 'finial', mass: 0, at: [-18.6,2.1], y: 15.5, h: 1, kind: 'cross' },
    { t: 'finial', at: [-0.9,4.9], y: 14.9, h: 1, kind: 'cross' }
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
