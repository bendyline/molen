// Macau Protestant Chapel: Small white chapel beside the Old Protestant Cemetery: a plain gabled front with a round-arched door, an arched window above and a stone cross on the apex, and arched side windows under a dark tiled roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'macau_protestant_chapel',
  title: 'Macau Protestant Chapel',
  anchor: [113.53991485,22.19975449],
  heading: 74.7448813,
  description: 'Small white chapel beside the Old Protestant Cemetery: a plain gabled front with a round-arched door, an arched window above and a stone cross on the apex, and arched side windows under a dark tiled roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[4.34,-4.74],[-3.84,-5.24],[-4.27,5.81],[3.98,6.06]]}], parts: [] };

const design = {
  front: 2,
  tone: { wall: 'e8e6e0', trim: 'f2f0ea', roof: '56585c', base: 'b0ada4', glass: '2c3036', door: '4a2c20' },
  mat: { wall: 'plaster_lime', roof: 'tile_flat' },
  masses: [
    {
      of: 'plan',
      h: 5.6,
      face: { style: 'arched', bay: 3.3, w: 1.25, h: 0.62, sillAt: 0.24, frame: '6a5a48' },
      faces: { "0": 'blank', "2": 'blank' },
      base: { h: 0.4, out: 0.1 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 33, dir: 90, verge: 'coped', over: 0.35, gableColor: 'e8e6e0' }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 2, w: 1.6, h: 3, head: 'round', surround: 'arch' },
    { t: 'window', mass: 0, edge: 2, y: 3.9, w: 1.6, h: 2.5, head: 'round', glass: '2c3036', frame: 'f2f0ea' },
    { t: 'bands', mass: 0, ys: [3.5], h: 0.16, out: 0.08, color: 'f2f0ea', edges: [2] },
    { t: 'buttresses', mass: 0, edges: [1,2,3], n: 1, w: 0.5, d: 0.3, h: 5, near: 1 },
    { t: 'box', at: [2.7,1.3,6.16], size: [1.1,1,0.1], color: '3a3028' },
    { t: 'finial', at: [-0.12,5.85], y: 8.5, kind: 'cross', h: 0.9 }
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
