// Cathedral of the Good Shepherd: Cream-white classical church with red tile roofs, columned porches with pediments and a tiered eight-sided steeple over the west end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cathedral_of_the_good_shepherd',
  title: 'Cathedral of the Good Shepherd',
  anchor: [103.85120509,1.29605864],
  heading: 126.86989765,
  description: 'Cream-white classical church with red tile roofs, columned porches with pediments and a tiered eight-sided steeple over the west end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'ece5d0', trim: 'f7f4ec', roof: 'a5563e', base: 'b9b3a4', glass: '39464e', door: 'd9d2bd' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [-0.5,-2.1,19,57.6,0] },
      h: 9,
      floors: 1,
      face: {
        style: 'arched',
        bay: 3.9,
        w: 1.7,
        h: 0.68,
        sillAt: 0.14,
        lights: [3,5],
        surround: 'arch',
        trim: 'f6f3ea',
        frame: 'f6f3ea'
      },
      base: { h: 0.7, out: 0.15 },
      cornice: 'classical',
      pilasters: { bay: 3.9, w: 0.45, d: 0.15 },
      roof: { type: 'gable', pitch: 25, dir: 90, over: 0.5 }
    },
    {
      of: { rect: [-0.3,-13,30,15.6,0] },
      h: 8.9,
      floors: 1,
      face: {
        style: 'arched',
        bay: 3.9,
        w: 1.7,
        h: 0.68,
        sillAt: 0.14,
        lights: [3,5],
        surround: 'arch',
        trim: 'f6f3ea',
        frame: 'f6f3ea'
      },
      base: { h: 0.7, out: 0.15 },
      cornice: 'classical',
      pilasters: { bay: 3.9, w: 0.45, d: 0.15 },
      roof: { type: 'gable', pitch: 25, dir: 0, over: 0.5 },
      y: 0.02
    },
    {
      of: { rect: [-0.5,7.6,24,7.6,0] },
      h: 6.4,
      floors: 1,
      face: {
        style: 'arched',
        bay: 3.4,
        w: 1.3,
        h: 0.68,
        sillAt: 0.14,
        lights: [3,5],
        surround: 'arch',
        trim: 'f6f3ea',
        frame: 'f6f3ea'
      },
      base: { h: 0.7, out: 0.12 },
      cornice: 'classical',
      roof: { type: 'gable', pitch: 24, dir: 0, over: 0.4 },
      y: 0.03
    }
  ],
  parts: [
    { t: 'portico', mass: 0, edge: 0, w: 16, depth: 4.4, h: 6.6, n: 4, r: 0.46, order: 'doric', ped: 2.9, y: 0.7 },
    { t: 'portico', mass: 1, edge: 1, w: 13, depth: 3.8, h: 6.6, n: 4, r: 0.46, order: 'doric', ped: 2.9, y: 0.7 },
    { t: 'portico', mass: 1, edge: 3, w: 13, depth: 3.8, h: 6.6, n: 4, r: 0.46, order: 'doric', ped: 2.9, y: 0.7 },
    { t: 'door', mass: 0, edge: 0, w: 2.2, h: 4.2, y: 0.7, head: 'round', surround: 'arch' },
    { t: 'door', mass: 0, edge: 0, x: 4.1, w: 1.6, h: 3.4, y: 0.7, head: 'round', surround: 'arch' },
    { t: 'door', mass: 0, edge: 0, x: 14.9, w: 1.6, h: 3.4, y: 0.7, head: 'round', surround: 'arch' },
    { t: 'door', mass: 1, edge: 1, w: 2, h: 3.8, y: 0.7, head: 'round', surround: 'arch' },
    { t: 'door', mass: 1, edge: 3, w: 2, h: 3.8, y: 0.7, head: 'round', surround: 'arch' },
    { t: 'box', at: [-0.5,8.8,23.5], size: [6.2,6.2,6.2], color: 'ece5d0', slot: 'wall' },
    { t: 'box', at: [-0.5,15,23.5], size: [6.8,0.45,6.8], color: 'f7f4ec', slot: 'trim' },
    { t: 'box', at: [-0.5,11.9,26.64], size: [1.2,2.2,0.12], deg: 0, slot: 'glass', near: 1 },
    { t: 'box', at: [2.64,11.9,23.5], size: [1.2,2.2,0.12], deg: -90, slot: 'glass', near: 1 },
    { t: 'box', at: [-0.4999999999999996,11.9,20.36], size: [1.2,2.2,0.12], deg: -180, slot: 'glass', near: 1 },
    { t: 'box', at: [-3.64,11.9,23.5], size: [1.2,2.2,0.12], deg: -270, slot: 'glass', near: 1 },
    { t: 'turned', at: [-0.5,23.5], n: 8, deg: 22.5, layers: [[15.4,2.9],[20.6,2.9]], slot: 'wall' },
    { t: 'turned', at: [-0.5,23.5], n: 8, deg: 22.5, layers: [[20.5,3.3],[21.1,3.3]], slot: 'trim' },
    { t: 'box', at: [-0.5,16.4,26.197], size: [1,3,0.14], deg: 0, slot: 'glass', near: 1 },
    { t: 'box', at: [2.197,16.4,23.5], size: [1,3,0.14], deg: -90, slot: 'glass', near: 1 },
    { t: 'box', at: [-0.49999999999999967,16.4,20.803], size: [1,3,0.14], deg: -180, slot: 'glass', near: 1 },
    { t: 'box', at: [-3.197,16.4,23.5], size: [1,3,0.14], deg: -270, slot: 'glass', near: 1 },
    { t: 'turned', at: [-0.5,23.5], n: 8, deg: 22.5, layers: [[21,2.2],[24.8,2.2]], slot: 'wall' },
    { t: 'turned', at: [-0.5,23.5], n: 8, deg: 22.5, layers: [[24.7,2.55],[25.2,2.55]], slot: 'trim' },
    { t: 'box', at: [-0.5,21.8,25.546], size: [0.75,2.2,0.14], deg: 0, slot: 'glass', near: 1 },
    { t: 'box', at: [1.5460000000000003,21.8,23.5], size: [0.75,2.2,0.14], deg: -90, slot: 'glass', near: 1 },
    { t: 'box', at: [-0.4999999999999997,21.8,21.454], size: [0.75,2.2,0.14], deg: -180, slot: 'glass', near: 1 },
    { t: 'box', at: [-2.5460000000000003,21.8,23.5], size: [0.75,2.2,0.14], deg: -270, slot: 'glass', near: 1 },
    {
      t: 'turned',
      at: [-0.5,23.5],
      n: 8,
      deg: 22.5,
      layers: [[25.1,1.9],[26.5,1.3],[33,0.08]],
      color: 'e8e2d0',
      slot: 'wall'
    },
    { t: 'finial', at: [-0.5,23.5], y: 32.8, kind: 'cross', h: 1.3 },
    { t: 'finial', at: [-0.5,26.6], y: 13.3, kind: 'cross', h: 1.2 }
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
