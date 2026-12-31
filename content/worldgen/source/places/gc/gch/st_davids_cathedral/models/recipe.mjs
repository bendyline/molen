// St Davids Cathedral: St Davids Cathedral: long low walls of purple-grey stone with large pointed windows under pale lead roofs, a west front with four pointed turrets, and a massive square crossing tower with a paler parapet and eight pinnacles.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_davids_cathedral',
  title: 'St Davids Cathedral',
  anchor: [-5.2683453,51.8820253],
  heading: 98,
  description: 'St Davids Cathedral: long low walls of purple-grey stone with large pointed windows under pale lead roofs, a west front with four pointed turrets, and a massive square crossing tower with a paler parapet and eight pinnacles.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[-22.2,4.33],[-32.79,4.52],[-32.59,8.58],[-21.98,8.58]]}],
  parts: [],
  ground: {
    x: -40.3,
    z: -52.7,
    step: 6,
    nx: 13,
    h: [4,4,4,4,4.1,4.2,4.3,4.5,4.7,4.9,5.2,5.6,5.9,3.4,3.4,3.4,3.5,3.5,3.6,3.7,3.9,4.1,4.3,4.6,4.9,5.3,2.8,2.8,2.8,2.9,3,3,3.1,3.3,3.4,3.7,4,4.3,4.6,2.3,2.3,2.3,2.4,2.5,2.5,2.6,2.7,2.9,3.1,3.3,3.7,4,1.9,1.9,1.9,2,2,2.1,2.1,2.2,2.3,2.5,2.8,3.1,3.5,1.5,1.5,1.5,1.5,1.5,1.6,1.7,1.8,1.9,2.1,2.3,2.6,3,1,1,1,1,1.1,1.1,1.2,1.3,1.5,1.6,1.9,2.2,2.5,0.6,0.6,0.6,0.6,0.6,0.6,0.7,0.8,1,1.2,1.5,1.7,2.1,0.2,0.1,0.1,0.1,0.1,0.1,0.2,0.3,0.5,0.8,1,1.3,1.6,-0.3,-0.4,-0.3,-0.3,-0.3,-0.2,-0.2,0,0.2,0.4,0.6,0.9,1.1,-0.7,-0.7,-0.7,-0.6,-0.6,-0.6,-0.5,-0.4,-0.2,0,0.2,0.5,0.7,-1,-1,-1,-0.9,-0.9,-0.8,-0.7,-0.6,-0.5,-0.3,-0.1,0.1,0.3,-1.3,-1.3,-1.2,-1.2,-1.1,-1.1,-1,-0.9,-0.7,-0.5,-0.4,-0.3,-0.1,-1.5,-1.5,-1.4,-1.4,-1.3,-1.3,-1.2,-1.1,-0.9,-0.8,-0.7,-0.5,-0.3,-1.8,-1.7,-1.6,-1.5,-1.5,-1.4,-1.4,-1.2,-1.1,-1.1,-1,-0.8,-0.7,-2,-1.9,-1.8,-1.7,-1.6,-1.6,-1.5,-1.4,-1.4,-1.3,-1.3,-1.1,-1,-2.1,-2,-1.9,-1.9,-1.8,-1.8,-1.7,-1.6,-1.6,-1.6,-1.5,-1.4,-1.3,-2.1,-2.1,-2.1,-2,-2,-2,-1.9,-1.9,-1.8,-1.8,-1.8,-1.7,-1.5,-2.2,-2.2,-2.2,-2.2,-2.2,-2.2,-2.2,-2.1,-2.1,-2,-2,-1.9,-1.8]
  }
};

const design = {
  front: 0,
  tone: { wall: '85766f', trim: 'b3a795', roof: '8a9093', base: '6e625c', glass: '343a46', door: '4e3a2a' },
  mat: { wall: 'stone_sandstone', roof: 'metal_standing_seam', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [4.9,27.6,11.6,40.8,0] },
      h: 16,
      floors: [9,6],
      face: {
        style: 'gothic',
        bay: 4.4,
        w: 1.5,
        h: 0.66,
        sillAt: 0.16,
        head: 'round',
        surround: 'arch',
        trim: 'b3a795',
        frame: 'c9c0ae',
        rows: { "0": 'blank' }
      },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 26, dir: 90, over: 0.3, gableColor: '85766f', verge: 'coped', color: '8a9093' }
    },
    {
      of: { rect: [-3.6,26.8,6,36.5,0] },
      h: 8.6,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 4.4,
        w: 2.2,
        h: 0.62,
        sillAt: 0.2,
        head: 'pointed',
        surround: 'arch',
        trim: 'b3a795',
        frame: 'c9c0ae'
      },
      base: { h: 0.8, out: 0.25 },
      cornice: 'simple',
      roof: { type: 'shed', pitch: 14, down: 180, over: 0.2, color: '8a9093' }
    },
    {
      of: { rect: [13.3,26.8,6,36.5,0] },
      h: 8.6,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 4.4,
        w: 2.2,
        h: 0.62,
        sillAt: 0.2,
        head: 'pointed',
        surround: 'arch',
        trim: 'b3a795',
        frame: 'c9c0ae'
      },
      base: { h: 0.8, out: 0.25 },
      cornice: 'simple',
      roof: { type: 'shed', pitch: 14, down: 0, over: 0.2, color: '8a9093' }
    },
    {
      of: { rect: [15,-1.5,15,17,0] },
      y: 0.02,
      h: 16,
      floors: [8,8],
      face: {
        style: 'gothic',
        bay: 4.6,
        w: 1.7,
        h: 0.62,
        sillAt: 0.2,
        head: 'pointed',
        surround: 'arch',
        trim: 'b3a795',
        frame: 'c9c0ae'
      },
      faces: { "0": 'blank', "2": 'blank' },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 28, dir: 0, over: 0.3, gableColor: '85766f', verge: 'coped', color: '8a9093' }
    },
    {
      of: { rect: [-6,-0.8,16,17,0] },
      y: 0.03,
      h: 16,
      floors: [8,8],
      face: {
        style: 'gothic',
        bay: 4.6,
        w: 1.6,
        h: 0.6,
        sillAt: 0.2,
        head: 'pointed',
        surround: 'arch',
        trim: 'b3a795',
        frame: 'c9c0ae'
      },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 28, dir: 0, over: 0.3, gableColor: '85766f', verge: 'coped', color: '8a9093' }
    },
    {
      of: { rect: [-17,-3.6,9.6,24,0] },
      y: 0.04,
      h: 10.5,
      floors: 2,
      face: {
        style: 'gothic',
        bay: 4.4,
        w: 1.2,
        h: 0.55,
        sillAt: 0.2,
        head: 'pointed',
        surround: 'arch',
        trim: 'b3a795',
        frame: 'c9c0ae'
      },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.6, color: '8a9093' }
    },
    {
      of: { rect: [4.9,-23,11.6,29,0] },
      y: 0.05,
      h: 14,
      floors: [8,6],
      face: {
        style: 'gothic',
        bay: 4.6,
        w: 1.5,
        h: 0.66,
        sillAt: 0.2,
        head: 'pointed',
        surround: 'arch',
        trim: 'b3a795',
        frame: 'c9c0ae',
        rows: { "0": 'blank' }
      },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 28, dir: 90, over: 0.3, gableColor: '85766f', verge: 'coped', color: '8a9093' }
    },
    {
      of: { rect: [-5.2,-23,8.8,28,0] },
      y: 0.06,
      h: 8,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 4.6,
        w: 2.4,
        h: 0.62,
        sillAt: 0.2,
        head: 'pointed',
        surround: 'arch',
        trim: 'b3a795',
        frame: 'c9c0ae'
      },
      base: { h: 0.8, out: 0.2 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.7, color: '8a9093' }
    },
    {
      of: { rect: [13.1,-23,5.2,28,0] },
      y: 0.07,
      h: 8,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 4.6,
        w: 2.4,
        h: 0.62,
        sillAt: 0.2,
        head: 'pointed',
        surround: 'arch',
        trim: 'b3a795',
        frame: 'c9c0ae'
      },
      base: { h: 0.8, out: 0.2 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.7, color: '8a9093' }
    },
    {
      of: { rect: [3.7,-42.6,10.6,12,0] },
      y: 0.08,
      h: 8,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 3.8,
        w: 2,
        h: 0.6,
        sillAt: 0.2,
        head: 'pointed',
        surround: 'arch',
        trim: 'b3a795',
        frame: 'c9c0ae'
      },
      base: { h: 0.8, out: 0.2 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 18, dir: 90, over: 0.3, gableColor: '85766f', verge: 'coped', color: '8a9093' }
    },
    {
      near: 1,
      of: { rect: [17.6,37,4.6,6,0] },
      y: 0.09,
      h: 7,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'gable', pitch: 36, dir: 0, over: 0.3, gableColor: '85766f', verge: 'coped', color: '8a9093' }
    },
    {
      near: 1,
      of: { rect: [-8.6,39,4.6,5.4,0] },
      y: 0.1,
      h: 7,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'gable', pitch: 20, dir: 0, over: 0.3, gableColor: '85766f', verge: 'coped', color: '8a9093' }
    },
    {
      near: 1,
      of: { rect: [-21,28.8,29,4.6,0] },
      h: 4.4,
      floors: 1,
      face: {
        style: 'gothic',
        bay: 3.4,
        w: 1.4,
        h: 0.6,
        sillAt: 0.2,
        head: 'pointed',
        surround: 'arch',
        trim: 'b3a795',
        frame: 'c9c0ae'
      },
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, dir: 0, over: 0.3, color: '5c6066', gableColor: '85766f' }
    },
    {
      near: 1,
      of: 'plan',
      h: 8,
      floors: 2,
      face: {
        style: 'gothic',
        bay: 3.6,
        w: 1.2,
        h: 0.55,
        sillAt: 0.2,
        head: 'pointed',
        surround: 'arch',
        trim: 'b3a795',
        frame: 'c9c0ae'
      },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.3, color: '5c6066', gableColor: '85766f' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [4.9,-1.3],
      w: 13,
      h: 34,
      y: 0.02,
      stages: [1.7,0.9,1],
      belfry: { n: 2, w: 1.7, h: 5 },
      clock: { r: 1 },
      top: 'crenel',
      color: '8a8172',
      quoins: 'b3a795'
    },
    { t: 'box', at: [4.9,29.6,-1.3], size: [13.6,0.4,13.6], color: 'b3a795' },
    { t: 'box', at: [4.9,33.6,-1.3], size: [13.8,0.5,13.8], color: 'b3a795' },
    {
      t: 'turned',
      at: [-1.3999999999999995,-7.6],
      layers: [[34,0.55],[37.4,0.5],[37.6,0.66],[40.4,0.05]],
      color: 'b3a795',
      n: 4,
      near: 0
    },
    {
      t: 'turned',
      at: [-1.3999999999999995,-1.3],
      layers: [[34,0.55],[37.4,0.5],[37.6,0.66],[39.4,0.05]],
      color: 'b3a795',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-1.3999999999999995,5],
      layers: [[34,0.55],[37.4,0.5],[37.6,0.66],[40.4,0.05]],
      color: 'b3a795',
      n: 4,
      near: 0
    },
    {
      t: 'turned',
      at: [4.9,-7.6],
      layers: [[34,0.55],[37.4,0.5],[37.6,0.66],[39.4,0.05]],
      color: 'b3a795',
      n: 4,
      near: 1
    },
    { t: 'turned', at: [4.9,5], layers: [[34,0.55],[37.4,0.5],[37.6,0.66],[39.4,0.05]], color: 'b3a795', n: 4, near: 1 },
    {
      t: 'turned',
      at: [11.2,-7.6],
      layers: [[34,0.55],[37.4,0.5],[37.6,0.66],[40.4,0.05]],
      color: 'b3a795',
      n: 4,
      near: 0
    },
    {
      t: 'turned',
      at: [11.2,-1.3],
      layers: [[34,0.55],[37.4,0.5],[37.6,0.66],[39.4,0.05]],
      color: 'b3a795',
      n: 4,
      near: 1
    },
    { t: 'turned', at: [11.2,5], layers: [[34,0.55],[37.4,0.5],[37.6,0.66],[40.4,0.05]], color: 'b3a795', n: 4, near: 0 },
    { t: 'rods', lines: [[[4.9,34,-1.3],[4.9,45,-1.3],0.1]], color: '6a6a66', near: 1 },
    {
      t: 'tower',
      at: [-0.9,48.2],
      n: 8,
      r: 1.8,
      h: 20,
      stages: [2,1],
      belfry: { n: 1, w: 0.9, h: 0.55 },
      top: 'spire',
      topH: 6.5,
      topColor: '8f857c',
      color: '85766f',
      quoins: false
    },
    {
      t: 'tower',
      at: [10.7,48.2],
      n: 8,
      r: 1.8,
      h: 20,
      stages: [2,1],
      belfry: { n: 1, w: 0.9, h: 0.55 },
      top: 'spire',
      topH: 6.5,
      topColor: '8f857c',
      color: '85766f',
      quoins: false
    },
    {
      t: 'tower',
      at: [-6.2,47.8],
      n: 8,
      r: 1.4,
      h: 13,
      stages: [2,1],
      belfry: { n: 1, w: 0.7, h: 0.55 },
      top: 'spire',
      topH: 5,
      topColor: '8f857c',
      color: '85766f',
      quoins: false
    },
    {
      t: 'tower',
      at: [16.2,47.8],
      n: 8,
      r: 1.4,
      h: 13,
      stages: [2,1],
      belfry: { n: 1, w: 0.7, h: 0.55 },
      top: 'spire',
      topH: 5,
      topColor: '8f857c',
      color: '85766f',
      quoins: false
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 3.0999999999999996,
      y: 8,
      w: 1.7,
      h: 4.6,
      head: 'round',
      surround: 'arch',
      trim: 'b3a795'
    },
    { t: 'window', mass: 0, edge: 0, x: 5.8, y: 8, w: 1.7, h: 4.6, head: 'round', surround: 'arch', trim: 'b3a795' },
    { t: 'window', mass: 0, edge: 0, x: 8.5, y: 8, w: 1.7, h: 4.6, head: 'round', surround: 'arch', trim: 'b3a795' },
    { t: 'window', mass: 0, edge: 0, x: 3.1999999999999997, y: 14, w: 0.9, h: 2.4, head: 'round' },
    { t: 'window', mass: 0, edge: 0, x: 4.8999999999999995, y: 14, w: 0.9, h: 2.4, head: 'round' },
    { t: 'window', mass: 0, edge: 0, x: 6.7, y: 14, w: 0.9, h: 2.4, head: 'round' },
    { t: 'window', mass: 0, edge: 0, x: 8.4, y: 14, w: 0.9, h: 2.4, head: 'round' },
    { t: 'portal', mass: 0, edge: 0, w: 5, h: 5.8, d: 0.7, rise: 1.4, doorW: 3, doorH: 4 },
    { t: 'rose', mass: 2, edge: 0, y: 5.4, r: 1.2, petals: 8 },
    { t: 'window', mass: 1, edge: 0, y: 2.4, w: 2, h: 3.6, head: 'round' },
    { t: 'door', mass: 10, edge: 1, w: 2.4, h: 3.8, head: 'pointed' },
    { t: 'window', mass: 3, edge: 1, y: 4.2, w: 5.4, h: 8.4, head: 'round', lights: [3,5] },
    { t: 'window', mass: 9, edge: 2, y: 2, w: 4.6, h: 4.8, head: 'pointed', lights: [4,3] },
    { t: 'finial', at: [4.9,48.2], y: 18.8, kind: 'cross', h: 1.6, color: '5a544e' }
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
