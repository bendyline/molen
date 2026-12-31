// Manchester Museum: Manchester Museum on Oxford Road: a long Gothic front in buff sandstone with tall pointed windows and steep slate gables, a gate tower with a great traceried window, and the red-and-white Edwardian corner block at the north end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'manchester_museum',
  title: 'Manchester Museum',
  anchor: [-2.23519245,53.46603078],
  heading: -26.996,
  description: 'Manchester Museum on Oxford Road: a long Gothic front in buff sandstone with tall pointed windows and steep slate gables, a gate tower with a great traceried window, and the red-and-white Edwardian corner block at the north end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: {
    wall: 'b59a74',
    wall2: 'd8d2c4',
    trim: 'cdbb98',
    base: '8a7660',
    roof: '59606a',
    roof2: '9a5a48',
    glass: '323c46',
    door: '3a2a20'
  },
  mat: { wall: 'stone_sandstone', wall2: 'stone_limestone', roof: 'slate' },
  masses: [
    {
      of: { ring: [[80.6,4],[65,4],[65,32.2],[80.6,32.2]] },
      h: 13,
      floors: [5.5,7.5],
      base: { h: 0.8, out: 0.1 },
      courses: [1],
      cornice: 'simple',
      face: { style: 'gothic', bay: 4.6, w: 2.6, h: 0.7, rows: { "0": { head: 'flat', h: 0.6, w: 2.8, lights: [4,2] } } },
      faces: { "1": { style: 'victorian', bay: 4 } },
      roof: { type: 'gable', pitch: 45, dir: 90, over: 0.3, verge: 'coped' }
    },
    {
      of: { ring: [[81.4,-10],[69,-10],[69,4],[81.4,4]] },
      h: 24,
      y: 0.02,
      floors: [7,8,4.5,4.5],
      courses: [3],
      cornice: 'corbel',
      face: { style: 'gothic', bay: 3.4, w: 1.1, h: 0.55, lights: [2,2] },
      faces: { "3": { style: 'gothic', bay: 3.4, w: 1.1, h: 0.55, rows: { "0": 'blank', "1": 'blank' } } },
      roof: { type: 'hip', pitch: 45, color: '59606a' }
    },
    {
      of: { ring: [[80.2,-27],[62,-27],[62,-10],[80.2,-10]] },
      h: 16,
      floors: [4.6,4.4,3.8,3.2],
      slot: 'wall2',
      y: 0.02,
      courses: [1,3],
      cornice: 'classical',
      quoins: '9a4a3c',
      base: { h: 1, out: 0.1 },
      face: { style: 'georgian', bay: 3.4, w: 1.5, h: 0.68, surround: 'flat', trim: 'efeae0' },
      roof: { type: 'mansard', lower: 1.6, lowerRise: 2.8, upper: 16 }
    },
    {
      of: { circle: [76.4,-27.6,4.2,20] },
      h: 15.6,
      floors: [4.6,4.4,3.6,3],
      slot: 'wall2',
      y: 0.02,
      courses: [1,3],
      cornice: 'classical',
      face: { style: 'georgian', bay: 2.4, w: 1, h: 0.62 },
      roof: { type: 'dome', rise: 2.6 }
    },
    {
      of: { ring: [[69,8],[51.5,8],[51.5,20.5],[69,20.5]] },
      h: 12,
      floors: 3,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 0, over: 0.3, verge: 'coped' }
    },
    {
      of: { ring: [[65,-3.7],[10,-3.7],[10,20.6],[65,20.6]] },
      h: 13,
      floors: 3,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 0, over: 0.3, verge: 'coped' },
      face: { style: 'gothic', bay: 4.4, w: 1.6, h: 0.6 }
    },
    {
      of: { ring: [[62,-30.6],[-16,-30.6],[-16,-3.8],[62,-3.8]] },
      h: 14,
      floors: 3,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 0, over: 0.3, verge: 'coped' },
      face: { style: 'gothic', bay: 4.4, w: 1.6, h: 0.6 }
    },
    {
      of: { ring: [[-16,-30],[-41,-30],[-41,-0.5],[-16,-0.5]] },
      h: 13,
      floors: 3,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.3, verge: 'coped' },
      face: { style: 'victorian', bay: 4, w: 1.8, h: 0.6 }
    },
    {
      of: { ring: [[-24,-6],[-81,-6],[-81,27],[-24,27]] },
      h: 12.5,
      floors: 3,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 0, over: 0.3, verge: 'coped' },
      face: { style: 'victorian', bay: 4, w: 1.8, h: 0.6 },
      maxGable: 40
    },
    {
      of: { ring: [[-53,-32.5],[-81,-32.5],[-81,-6.1],[-53,-6.1]] },
      h: 12,
      floors: 3,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.3, verge: 'coped' },
      face: { style: 'victorian', bay: 4, w: 1.8, h: 0.6 }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [81.2,-9.5],
      slot: 'wall',
      color: '9a8264',
      layers: [[0,1.3],[26,1.2],[26.5,1.5],[27,1.2],[30.5,0]]
    },
    {
      t: 'turned',
      at: [81.2,3.5],
      slot: 'wall',
      color: '9a8264',
      layers: [[0,1.3],[26,1.2],[26.5,1.5],[27,1.2],[30.5,0]]
    },
    {
      t: 'portal',
      mass: 1,
      edge: 3,
      w: 5.2,
      h: 6.6,
      d: 0.7,
      doorW: 2.6,
      doorH: 4.6,
      head: 'pointed',
      rise: 2,
      color: 'bda67e'
    },
    { t: 'window', mass: 1, edge: 3, y: 8.2, w: 7.6, h: 8.4, head: 'pointed', lights: [7,3], surround: 'arch' },
    { t: 'front', mass: 0, edge: 2, shape: 'triangle', w: 10, h: 5.5, thick: 0.6 },
    { t: 'clock', mass: 0, edge: 2, y: 14.6, r: 1.1 },
    {
      t: 'gable',
      mass: 0,
      edge: 3,
      u: 0.2,
      w: 5,
      h: 2.6,
      rise: 3,
      out: 0.2,
      window: { w: 1.6, h: 1.6, head: 'pointed' }
    },
    {
      t: 'gable',
      mass: 0,
      edge: 3,
      u: 0.5,
      w: 5,
      h: 2.6,
      rise: 3,
      out: 0.2,
      window: { w: 1.6, h: 1.6, head: 'pointed' }
    },
    {
      t: 'gable',
      mass: 0,
      edge: 3,
      u: 0.8,
      w: 5,
      h: 2.6,
      rise: 3,
      out: 0.2,
      window: { w: 1.6, h: 1.6, head: 'pointed' }
    },
    {
      t: 'gable',
      mass: 2,
      edge: 3,
      u: 0.5,
      w: 7,
      h: 2.4,
      rise: 1.8,
      out: 0.25,
      window: { w: 1.4, h: 1.6, head: 'round' }
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '9a4a3c',
      at: [[80.33,1,-18.5,0.14,0.55,17],[80.33,5.6,-18.5,0.14,0.55,17],[80.33,10,-18.5,0.14,0.55,17]],
      near: 1
    },
    { t: 'boxes', slot: 'trim', color: '9a4a3c', at: [[80.33,13.3,-18.5,0.14,0.7,17]], near: 1 },
    { t: 'turned', at: [81.2,-18.5], slot: 'trim', color: '3f5a78', layers: [[3.6,1.9],[4.2,1.7],[5,0.9],[5.3,0]] },
    { t: 'column', at: [82.4,-20], h: 3.6, r: 0.2, color: 'efeae0' },
    { t: 'column', at: [82.4,-17], h: 3.6, r: 0.2, color: 'efeae0' },
    { t: 'dormers', mass: 6, edge: 0, n: 9, w: 1.6, h: 1.6, roof: 'gable', near: 2 },
    { t: 'chimneys', at: [[66,26,20,1.4,1],[30,-17,25,1.4,1],[-60,10,22,1.4,1],[66,-20,22.5,1.6,1]], pots: 3 }
  ],
  bury: 0.93
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
