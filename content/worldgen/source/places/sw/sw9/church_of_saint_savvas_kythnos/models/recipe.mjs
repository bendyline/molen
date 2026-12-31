// Church of Saint Savvas, Kythnos: A small whitewashed Cycladic chapel in Chora: a plain front with a waved top, an arched bell gable with one bell, and a dark red door in a tan stone frame.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'church_of_saint_savvas_kythnos',
  title: 'Church of Saint Savvas, Kythnos',
  anchor: [24.42916,37.41244],
  heading: 88,
  description: 'A small whitewashed Cycladic chapel in Chora: a plain front with a waved top, an arched bell gable with one bell, and a dark red door in a tan stone frame.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  gutter: false,
  tone: { wall: 'eeede8', trim: 'eeede8', roof: 'e4e3dd', base: 'd9d8d2', glass: '2c3138', door: '5e241c' },
  mat: { wall: 'plaster_lime', roof: 'plaster_lime', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [0,0,6.2,9.4,0] },
      h: 4.5,
      floors: 1,
      face: 'blank',
      faces: { "1": { style: 'arched', n: 2, w: 0.55, h: 1 }, "3": { style: 'arched', n: 2, w: 0.55, h: 1 } },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.12 }
    },
    {
      of: { rect: [0,-0.6,5.4,7.8,0] },
      y: 4.5,
      h: 0.1,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'barrel', rise: 0.85, dir: 90, over: 0 }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 0,
      edge: 0,
      shape: [[0,1],[0.2,1],[0.3,0.82],[0.4,0.56],[0.52,0.42],[0.66,0.46],[0.78,0.42],[0.9,0.22],[1,0]],
      h: 1.75,
      thick: 0.4,
      out: 0.05
    },
    { t: 'gate', at: [0,4.5], deg: 0, y: 5.75, w: 1.2, h: 1.55, thick: 0.4, arches: [{"w":0.6,"h":1.3}] },
    { t: 'box', at: [0,7.3,4.5], size: [1.34,0.12,0.5] },
    { t: 'box', at: [0,7.42,4.5], size: [0.9,0.16,0.42] },
    { t: 'box', at: [0,7.58,4.5], size: [0.45,0.14,0.38] },
    { t: 'turned', at: [0,4.55], n: 10, slot: 'metal', color: '3a3a34', layers: [[6.5,0.2],[6.68,0.15],[6.9,0.09]] },
    {
      t: 'rods',
      color: '2e2e2a',
      lines: [[[0,6.95,4.5],[0,7.05,4.5],0.02],[[0,7.7,4.5],[0,8.2,4.5],0.035],[[-0.17,8,4.5],[0.17,8,4.5],0.035]]
    },
    { t: 'door', mass: 0, edge: 0, w: 1.15, h: 2.35, y: 0.15, color: '5e241c', surround: false, lights: false },
    { t: 'box', at: [-0.76,0.15,4.76], size: [0.3,2.4,0.14], slot: 'trim', color: 'bda874' },
    { t: 'box', at: [0.76,0.15,4.76], size: [0.3,2.4,0.14], slot: 'trim', color: 'bda874' },
    { t: 'box', at: [0,2.55,4.76], size: [1.82,0.3,0.14], slot: 'trim', color: 'bda874' },
    { t: 'box', at: [0,2.85,4.76], size: [2,0.14,0.14], slot: 'trim', color: 'bda874' },
    { t: 'window', mass: 0, edge: 0, y: 3.15, w: 0.6, h: 0.5, head: 'round', glass: 'c9c6bc' },
    { t: 'rose', mass: 0, edge: 0, y: 4.2, r: 0.24, petals: 6 },
    { t: 'window', mass: 0, edge: 0, y: 4.75, w: 0.22, h: 0.48, glass: '2c3138' },
    { t: 'window', mass: 0, edge: 0, y: 5.45, w: 0.18, h: 0.28, glass: '2c3138' },
    { t: 'steps', mass: 0, edge: 0, n: 1, w: 1.9, h: 0.15, out: 0.4 }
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
