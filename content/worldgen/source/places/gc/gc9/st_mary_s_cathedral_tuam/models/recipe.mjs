// St Mary's Cathedral, Tuam: Grey Gothic Revival cathedral on a cross plan, with a central tower and stone spire, a steep west gable with a red door and rows of lancets, and the long older choir to the east.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_mary_s_cathedral_tuam',
  title: 'St Mary\'s Cathedral, Tuam',
  anchor: [-8.855287,53.5137114],
  heading: 88,
  description: 'Grey Gothic Revival cathedral on a cross plan, with a central tower and stone spire, a steep west gable with a red door and rows of lancets, and the long older choir to the east.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: '8b8982', trim: 'b4b0a5', base: '75736d', roof: '4c525c', glass: '2c3542', door: '8a2a22' },
  mat: { wall: 'stone_drywall', trim: 'stone_limestone', roof: 'slate' },
  masses: [
    {
      of: { ring: [[5.6,9],[-5.6,9],[-5.6,31.7],[5.6,31.7]] },
      h: 11,
      floors: [6,5],
      face: { style: 'lancet', bay: 3.8, w: 1, h: 0.6 },
      faces: { "0": 'blank', "2": 'blank' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 52, dir: 90, over: 0.3, verge: 'coped' }
    },
    {
      of: { ring: [[-5.6,15.3],[-9.2,15.3],[-9.2,30.6],[-5.6,30.6]] },
      h: 5,
      floors: 1,
      face: { style: 'lancet', bay: 3.6, w: 1, h: 0.56 },
      cornice: 'eaves',
      roof: { type: 'shed', down: 180, pitch: 36, over: 0.3 },
      y: 0.02
    },
    {
      of: { ring: [[9.2,15.3],[5.6,15.3],[5.6,30.6],[9.2,30.6]] },
      h: 5,
      floors: 1,
      face: { style: 'lancet', bay: 3.6, w: 1, h: 0.56 },
      cornice: 'eaves',
      roof: { type: 'shed', down: 0, pitch: 36, over: 0.3 },
      y: 0.02
    },
    {
      of: { ring: [[12.2,-0.5],[-12.4,-0.5],[-12.4,11],[12.2,11]] },
      h: 11,
      floors: 1,
      face: { style: 'lancet', bay: 3.4, w: 1.2, h: 0.5 },
      faces: { "0": 'blank', "2": 'blank' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 50, dir: 0, over: 0.3, verge: 'coped' },
      y: 0.02
    },
    {
      of: { ring: [[4.2,-41.7],[-7.4,-41.7],[-7.4,-0.5],[4.2,-0.5]] },
      h: 8.6,
      floors: 1,
      face: { style: 'lancet', bay: 4.4, w: 1.3, h: 0.58 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 46, dir: 90, over: 0.3, verge: 'coped' },
      y: 0.02
    },
    {
      of: { ring: [[4.5,0.7],[-4.5,0.7],[-4.5,9.7],[4.5,9.7]] },
      h: 25,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'corbel',
      y: 0.02,
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { circle: [0,5.2,3.9,8,22.5] },
      y: 25,
      h: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'spire', rise: 19, color: '908d85', finial: 'cross' }
    }
  ],
  parts: [
    {
      t: 'portal',
      mass: 0,
      edge: 2,
      w: 4.8,
      h: 5,
      d: 0.7,
      rise: 2,
      doorW: 2.8,
      doorH: 4.4,
      head: 'pointed',
      color: 'b4b0a5'
    },
    { t: 'window', mass: 0, edge: 2, u: 0.23214285714285715, y: 7.4, w: 0.75, h: 2.3, head: 'pointed', lights: [1,2] },
    { t: 'window', mass: 0, edge: 2, u: 0.3392857142857143, y: 7.4, w: 0.75, h: 2.3, head: 'pointed', lights: [1,2] },
    { t: 'window', mass: 0, edge: 2, u: 0.4464285714285714, y: 7.4, w: 0.75, h: 2.3, head: 'pointed', lights: [1,2] },
    { t: 'window', mass: 0, edge: 2, u: 0.5535714285714286, y: 7.4, w: 0.75, h: 2.3, head: 'pointed', lights: [1,2] },
    { t: 'window', mass: 0, edge: 2, u: 0.6607142857142857, y: 7.4, w: 0.75, h: 2.3, head: 'pointed', lights: [1,2] },
    { t: 'window', mass: 0, edge: 2, u: 0.7678571428571428, y: 7.4, w: 0.75, h: 2.3, head: 'pointed', lights: [1,2] },
    { t: 'window', mass: 0, edge: 2, u: 0.2678571428571428, y: 10.4, w: 0.95, h: 3, head: 'pointed', lights: [1,3] },
    { t: 'window', mass: 0, edge: 2, u: 0.3839285714285714, y: 10.4, w: 0.95, h: 4, head: 'pointed', lights: [1,3] },
    { t: 'window', mass: 0, edge: 2, u: 0.5, y: 10.4, w: 0.95, h: 4.8, head: 'pointed', lights: [1,3] },
    { t: 'window', mass: 0, edge: 2, u: 0.6160714285714286, y: 10.4, w: 0.95, h: 4, head: 'pointed', lights: [1,3] },
    { t: 'window', mass: 0, edge: 2, u: 0.7321428571428572, y: 10.4, w: 0.95, h: 3, head: 'pointed', lights: [1,3] },
    { t: 'window', mass: 3, edge: 1, y: 4, w: 4, h: 7, head: 'pointed', lights: [4,4] },
    { t: 'window', mass: 3, edge: 3, y: 4, w: 4, h: 7, head: 'pointed', lights: [4,4] },
    { t: 'window', mass: 4, edge: 0, y: 2.5, w: 4, h: 6, head: 'pointed' },
    { t: 'window', mass: 5, edge: 0, u: 0.3222222222222222, y: 18.6, w: 1.5, h: 4.4, head: 'pointed', lights: [2,3] },
    { t: 'window', mass: 5, edge: 0, u: 0.6777777777777778, y: 18.6, w: 1.5, h: 4.4, head: 'pointed', lights: [2,3] },
    { t: 'window', mass: 5, edge: 1, u: 0.3222222222222222, y: 18.6, w: 1.5, h: 4.4, head: 'pointed', lights: [2,3] },
    { t: 'window', mass: 5, edge: 1, u: 0.6777777777777778, y: 18.6, w: 1.5, h: 4.4, head: 'pointed', lights: [2,3] },
    { t: 'window', mass: 5, edge: 2, u: 0.3222222222222222, y: 18.6, w: 1.5, h: 4.4, head: 'pointed', lights: [2,3] },
    { t: 'window', mass: 5, edge: 2, u: 0.6777777777777778, y: 18.6, w: 1.5, h: 4.4, head: 'pointed', lights: [2,3] },
    { t: 'window', mass: 5, edge: 3, u: 0.3222222222222222, y: 18.6, w: 1.5, h: 4.4, head: 'pointed', lights: [2,3] },
    { t: 'window', mass: 5, edge: 3, u: 0.6777777777777778, y: 18.6, w: 1.5, h: 4.4, head: 'pointed', lights: [2,3] },
    { t: 'turned', at: [-4.4,0.8], n: 8, slot: 'trim', layers: [[24,0.8],[28,0.8],[28.3,1],[32,0.05]] },
    { t: 'turned', at: [4.4,0.8], n: 8, slot: 'trim', layers: [[24,0.8],[28,0.8],[28.3,1],[32,0.05]] },
    { t: 'turned', at: [-4.4,9.6], n: 8, slot: 'trim', layers: [[24,0.8],[28,0.8],[28.3,1],[32,0.05]] },
    { t: 'turned', at: [4.4,9.6], n: 8, slot: 'trim', layers: [[24,0.8],[28,0.8],[28.3,1],[32,0.05]] },
    { t: 'buttresses', mass: 0, edges: [2], n: 1, w: 1.2, d: 1, h: 11, pinnacle: 2 },
    { t: 'finial', at: [0,31.5], y: 18, h: 1.3, kind: 'cross' }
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
