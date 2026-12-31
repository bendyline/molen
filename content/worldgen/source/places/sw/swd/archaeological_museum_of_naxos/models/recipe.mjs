// Archaeological Museum of Naxos: A museum in a tall whitewashed former school reached through a walled court.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'archaeological_museum_of_naxos',
  title: 'Archaeological Museum of Naxos',
  anchor: [25.37727339,37.10569666],
  heading: 33.69,
  description: 'A museum in a tall whitewashed former school reached through a walled court.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'd5d3ca', wall2: 'e9e7df', trim: 'bcb5a5', base: 'b5ae9f', roof: 'b9b4a8', glass: '2f373c', door: '6f7a68' },
  mat: { wall: 'plaster_lime', wall2: 'plaster_lime', roof: 'membrane' },
  masses: [
    {
      of: { ring: [[5.6,-9.3],[-9.5,-9.3],[-9.5,3],[5.6,3]] },
      h: 12,
      floors: 4,
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 0.95,
        h: 0.42,
        sillAt: 0.3,
        surround: 'flat',
        trim: 'b5ad9c',
        frame: '5f665c',
        lights: [2,3],
        rows: { "0": { h: 0.36, w: 0.8, sillAt: 0.45 } }
      },
      faces: { "2": 'blank' },
      base: { h: 0.7, out: 0.1 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.55 }
    },
    {
      of: { ring: [[9.7,-5.8],[5.6,-5.8],[5.6,0.8],[9.7,0.8]] },
      h: 9,
      floors: 3,
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 0.95,
        h: 0.42,
        sillAt: 0.3,
        surround: 'flat',
        trim: 'b5ad9c',
        frame: '5f665c',
        lights: [2,3]
      },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.55 }
    },
    {
      of: { ring: [[-4.3,3],[-9.7,3],[-9.7,7.4],[-4.3,7.4]] },
      h: 6.6,
      floors: 2,
      y: 0.02,
      slot: 'wall2',
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 0.95,
        h: 0.42,
        sillAt: 0.3,
        surround: 'flat',
        trim: 'b5ad9c',
        frame: '5f665c',
        lights: [2,3]
      },
      faces: { "3": 'blank' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.55 }
    },
    {
      of: { ring: [[7,3],[1.1,3],[1.1,9],[7,9]] },
      h: 8,
      floors: 2,
      y: 0.02,
      slot: 'wall2',
      face: {
        style: 'georgian',
        bay: 3.4,
        w: 0.95,
        h: 0.42,
        sillAt: 0.3,
        surround: 'flat',
        trim: 'b5ad9c',
        frame: '5f665c',
        lights: [2,3]
      },
      faces: { "1": 'blank' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.55 }
    }
  ],
  parts: [
    { t: 'window', mass: 0, edge: 2, u: 0.31, y: 9.4, w: 0.95, h: 1.3, head: 'flat' },
    { t: 'window', mass: 0, edge: 2, u: 0.52, y: 9.4, w: 0.95, h: 1.3, head: 'flat' },
    { t: 'window', mass: 0, edge: 2, u: 0.52, y: 6.2, w: 0.95, h: 1.4, head: 'flat' },
    { t: 'window', mass: 0, edge: 2, u: 0.31, y: 6.2, w: 0.95, h: 1.4, head: 'flat' },
    { t: 'door', mass: 0, edge: 2, u: 0.52, w: 1.6, h: 2.8, steps: 1, surround: 'flat', lights: [2,3], color: '6f7a68' },
    { t: 'canopy', mass: 0, edge: 2, u: 0.52, w: 2.2, depth: 0.35, y: 3.05 },
    { t: 'door', mass: 3, edge: 2, u: 0.28, w: 1.5, h: 2.7, steps: 0, surround: 'flat', color: '6f7a68' },
    { t: 'boxes', slot: 'trim', color: '8c8576', at: [[4.5,3.3,9.04,0.8,0.9,0.06]], near: 2 },
    { t: 'wall', path: [[-9.6,7.5],[-9.6,13.5]], thick: 0.4, h: 2.6, color: 'e9e7df' },
    {
      t: 'boxes',
      slot: 'wall2',
      color: 'e9e7df',
      at: [[-9.6,0,8,0.6,3.2,0.6],[-9.6,0,10.4,0.6,3.2,0.6],[-9.6,0,13.5,0.6,3.2,0.6]]
    },
    { t: 'boxes', slot: 'trim', color: '6e2f2a', at: [[-9.34,0,9.2,0.08,2.4,1.7]], near: 1 },
    { t: 'wall', path: [[7.1,9.1],[7.1,13]], thick: 0.4, h: 3, color: 'e9e7df' },
    { t: 'boxes', slot: 'trim', color: '5e2c26', at: [[6.86,0,11,0.08,2.5,1.4]], near: 1 },
    { t: 'chimneys', at: [[-6,-6,13.6,0.7,0.5],[2,-7,13.6,0.7,0.5]] }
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
