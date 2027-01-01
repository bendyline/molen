// Govan Old Parish Church: Late Victorian Gothic parish church in brown and buff sandstone with a steep slate roof: a tall gable front with three long lancets over three arched doorways with a red middle door, lean-to aisles and a cluster of small gables and pinnacles toward the chancel end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'govan_old_parish_church',
  title: 'Govan Old Parish Church',
  anchor: [-4.3130177,55.86461215],
  heading: 11.30993247,
  description: 'Late Victorian Gothic parish church in brown and buff sandstone with a steep slate roof: a tall gable front with three long lancets over three arched doorways with a red middle door, lean-to aisles and a cluster of small gables and pinnacles toward the chancel end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '9c8163', roof: '555b63', trim: 'ab9274', base: '7d6b57', glass: '232a30', door: '4a3a2c' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      y: 0,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [1.85,4.2,15.1,38.4,0] },
      h: 11.5,
      roof: { type: 'gable', pitch: 52, dir: 90, over: 0.25, verge: 'coped' },
      face: { style: 'lancet', bay: 4.2, w: 1.1, h: 0.3, sillAt: 0.6, lights: [2,2], trim: 'ab9274', frame: '4a443c' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [3.2,-19.35,11.6,8.7,0] },
      h: 9.5,
      roof: { type: 'gable', pitch: 50, dir: 90, over: 0.25, verge: 'coped' },
      face: { style: 'lancet', bay: 3.6, w: 1.1, h: 0.55, sillAt: 0.3, lights: [2,2], trim: 'ab9274', frame: '4a443c' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [11.2,8.05,3.6,30.7,0] },
      h: 5.6,
      roof: { type: 'shed', down: 0, pitch: 30, over: 0.15 },
      face: { style: 'lancet', bay: 3.8, w: 1.5, h: 0.6, sillAt: 0.22, lights: [2,2], trim: 'ab9274', frame: '4a443c' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [-9.15,-3.6,6.9,20.8,0] },
      h: 6,
      roof: { type: 'shed', down: 180, pitch: 26, over: 0.15 },
      face: { style: 'lancet', bay: 3.2, w: 1.1, h: 0.55, sillAt: 0.3, lights: [2,2], trim: 'ab9274', frame: '4a443c' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [-9.15,-3.55,7.3,6.1,0] },
      h: 7.4,
      roof: { type: 'gable', pitch: 50, dir: 0, over: 0.25, verge: 'coped' },
      face: { style: 'lancet', bay: 3.6, w: 1.1, h: 0.55, sillAt: 0.3, lights: [2,2], trim: 'ab9274', frame: '4a443c' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [-8.8,-17.35,7.6,6.7,0] },
      h: 8,
      roof: { type: 'gable', pitch: 50, dir: 0, over: 0.25, verge: 'coped' },
      face: { style: 'lancet', bay: 3.6, w: 1.1, h: 0.55, sillAt: 0.3, lights: [2,2], trim: 'ab9274', frame: '4a443c' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [9.9,-12.95,7.8,11.1,0] },
      h: 9.6,
      roof: { type: 'gable', pitch: 50, dir: 0, over: 0.25, verge: 'coped' },
      face: { style: 'lancet', bay: 3.6, w: 1.1, h: 0.55, sillAt: 0.3, lights: [2,2], trim: 'ab9274', frame: '4a443c' }
    }
  ],
  parts: [
    { t: 'window', mass: 0, edge: 0, y: 7.2, w: 1.25, h: 7.2, head: 'pointed', lights: [1,2], x: 4.55, trim: 'ab9274' },
    { t: 'window', mass: 0, edge: 0, y: 7.2, w: 1.35, h: 8.6, head: 'pointed', lights: [1,2], x: 7.55, trim: 'ab9274' },
    { t: 'window', mass: 0, edge: 0, y: 7.2, w: 1.25, h: 7.2, head: 'pointed', lights: [1,2], x: 10.55, trim: 'ab9274' },
    { t: 'window', mass: 0, edge: 0, y: 17.1, w: 0.7, h: 1.8, head: 'pointed', lights: [1,2], x: 7.55, trim: 'ab9274' },
    {
      t: 'door',
      mass: 0,
      edge: 0,
      w: 2.6,
      h: 4.2,
      head: 'pointed',
      surround: 'arch',
      x: 7.55,
      color: 'a8302a',
      hood: true
    },
    {
      t: 'door',
      mass: 0,
      edge: 0,
      w: 2,
      h: 3.4,
      head: 'pointed',
      surround: 'arch',
      x: 3.3499999999999996,
      color: '4a3a2c'
    },
    { t: 'door', mass: 0, edge: 0, w: 2, h: 3.4, head: 'pointed', surround: 'arch', x: 11.75, color: '4a3a2c' },
    { t: 'door', mass: 4, edge: 3, w: 1.8, h: 3.2, head: 'pointed', surround: 'arch', color: 'a8302a' },
    { t: 'buttresses', mass: 0, edges: [0], bay: 4.2, w: 0.9, d: 1, h: 10.5, pinnacle: 2.6, n: 2 },
    { t: 'buttresses', mass: 2, edges: [1], bay: 3.8, w: 0.7, d: 0.9, h: 5.2, pinnacle: 0 },
    { t: 'buttresses', mass: 3, edges: [3], bay: 3.2, w: 0.7, d: 0.8, h: 5.4, pinnacle: 0 },
    { t: 'window', mass: 6, edge: 1, y: 3, w: 3.2, h: 6.2, head: 'pointed', lights: [4,2], trim: 'ab9274' },
    { t: 'window', mass: 1, edge: 2, y: 3, w: 4.2, h: 6.6, head: 'pointed', lights: [4,2], trim: 'ab9274' },
    {
      t: 'turned',
      at: [13.4,-18],
      layers: [[6,0.55],[9.69,0.55],[10.1,0.7425000000000002],[10.756,0.4675],[14.2,0.03]],
      color: '9c8163',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [13.4,-7.8],
      layers: [[6,0.55],[9.69,0.55],[10.1,0.7425000000000002],[10.756,0.4675],[14.2,0.03]],
      color: '9c8163',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-12.4,-20.3],
      layers: [[6,0.55],[9.69,0.55],[10.1,0.7425000000000002],[10.756,0.4675],[14.2,0.03]],
      color: '9c8163',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-12.4,-6.4],
      layers: [[6,0.55],[9.69,0.55],[10.1,0.7425000000000002],[10.756,0.4675],[14.2,0.03]],
      color: '9c8163',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-12.4,-0.8],
      layers: [[6,0.55],[9.69,0.55],[10.1,0.7425000000000002],[10.756,0.4675],[14.2,0.03]],
      color: '9c8163',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-5.7,23.2],
      layers: [[9,0.55],[11.475,0.55],[11.75,0.7425000000000002],[12.19,0.4675],[14.5,0.03]],
      color: '9c8163',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [9.4,23.2],
      layers: [[9,0.55],[11.475,0.55],[11.75,0.7425000000000002],[12.19,0.4675],[14.5,0.03]],
      color: '9c8163',
      n: 4,
      near: 1
    },
    { t: 'finial', at: [1.85,23.3], y: 21.1, h: 1.6, kind: 'cross' }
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
