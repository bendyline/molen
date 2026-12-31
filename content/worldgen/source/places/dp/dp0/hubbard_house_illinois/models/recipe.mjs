// Hubbard House (Illinois): Slate-blue clapboard house with white trim, a two-storey gabled front block with three bays and a small white columned porch, and a lower wing behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hubbard_house_illinois',
  title: 'Hubbard House (Illinois)',
  anchor: [-88.98748225,40.60921441],
  heading: 0,
  description: 'Slate-blue clapboard house with white trim, a two-storey gabled front block with three bays and a small white columned porch, and a lower wing behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 9,
  tone: { wall: '4a525c', trim: 'eeece4', roof: '7c7d7c', base: '9a6e5c', glass: '343e46', door: 'e8e6de' },
  mat: { wall: 'wood_painted_lap', roof: 'shingle_asphalt', base: 'brick' },
  masses: [
    {
      of: { rect: [-3.05,-0.1,6.4,11.6,0] },
      h: 5.9,
      floors: 2,
      face: { bay: 3.6, w: 0.95, h: 0.62, lights: [2,2], surround: 'flat', trim: 'eeece4', frame: 'eeece4' },
      base: { h: 0.7 },
      quoins: false,
      pilasters: { bay: 99, w: 0.22, d: 0.07, color: 'eeece4' },
      cornice: 'eaves',
      courses: false,
      roof: { type: 'gable', pitch: 23, dir: 90, over: 0.4, verge: 'board', trim: 'eeece4' }
    },
    {
      of: { rect: [3.45,0.4,6.6,6.1,0] },
      h: 3.2,
      floors: 1,
      face: { bay: 2.4, w: 0.95, h: 0.62, lights: [2,2], surround: 'flat', trim: 'eeece4', frame: 'eeece4' },
      base: { h: 0.5 },
      courses: false,
      roof: { type: 'gable', pitch: 24, dir: 0, over: 0.3, verge: 'board', trim: 'eeece4' }
    }
  ],
  parts: [
    {
      t: 'portico',
      mass: 0,
      edge: 3,
      w: 3.6,
      depth: 1.8,
      y: 0.7,
      h: 2.8,
      n: 4,
      r: 0.09,
      order: 'square',
      ped: 0,
      color: 'eeece4'
    },
    { t: 'door', mass: 0, edge: 3, y: 0.7, w: 1.2, h: 2.3, surround: 'flat' },
    { t: 'steps', mass: 0, edge: 3, n: 4, w: 1.8, h: 0.7, out: 3 },
    { t: 'chimneys', at: [[-3,-5,8.8,0.7,0.6],[5.5,0.4,6,0.6,0.6]], color: 'd8d4cc' },
    { t: 'box', at: [-8.6,0,1.5], size: [0.18,1.3,0.18], color: 'f2f0ea', deg: 0, slot: 'trim' },
    { t: 'box', at: [-8.6,0,-1.5], size: [0.18,1.3,0.18], color: 'f2f0ea', deg: 0, slot: 'trim' },
    { t: 'box', at: [-8.6,0,1.5], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,1.75], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,2], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,2.25], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,2.5], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,2.75], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,3], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,3.25], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,3.5], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,3.75], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,4], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,4.25], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,4.5], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,4.75], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,5], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,5.25], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,5.5], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,5.75], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,6], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,6.25], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,6.5], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,6.75], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,7], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,7.25], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,7.5], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,7.75], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,8], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,-8], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,-7.75], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,-7.5], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,-7.25], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,-7], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,-6.75], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,-6.5], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,-6.25], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,-6], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,-5.75], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,-5.5], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,-5.25], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,-5], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,-4.75], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,-4.5], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,-4.25], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,-4], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,-3.75], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,-3.5], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,-3.25], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,-3], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,-2.75], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,-2.5], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,-2.25], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,-2], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,-1.75], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0,-1.5], size: [0.08,1.05,0.1], color: 'f2f0ea', deg: 0, slot: 'trim', near: 2 },
    { t: 'box', at: [-8.6,0.65,4.75], size: [0.1,0.12,6.5], color: 'f2f0ea', deg: 0, slot: 'trim' },
    { t: 'box', at: [-8.6,0.65,-4.75], size: [0.1,0.12,6.5], color: 'f2f0ea', deg: 0, slot: 'trim' }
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
