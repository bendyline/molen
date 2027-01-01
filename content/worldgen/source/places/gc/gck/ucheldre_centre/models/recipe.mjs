// Ucheldre Centre: Grey stone former convent chapel, now an arts centre: a slate-roofed nave with tall round-headed windows ending in a rounded apse, and a square tower with gabled cap at the other end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ucheldre_centre',
  title: 'Ucheldre Centre',
  anchor: [-4.63834341,53.30938391],
  heading: 28.301,
  description: 'Grey stone former convent chapel, now an arts centre: a slate-roofed nave with tall round-headed windows ending in a rounded apse, and a square tower with gabled cap at the other end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '8d8b84', trim: 'c9c6bc', roof: '4f555e', base: '77756f', glass: '333a44', door: '4a2a20' },
  mat: { wall: 'stone_drywall', roof: 'slate' },
  masses: [
    {
      of: { rect: [2.3,0,25.6,12.4,0] },
      h: 9,
      floors: 1,
      face: { style: 'arched', bay: 3.2, w: 1.1, h: 0.55, sillAt: 0.34 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 28, over: 0.4 }
    },
    {
      of: { apse: [-10.5,0,6.2,180,10,0.3] },
      h: 9,
      floors: 1,
      face: { style: 'arched', bay: 3, w: 0.9, h: 0.55, sillAt: 0.34 },
      cornice: 'eaves',
      roof: { type: 'cone', rise: 3.3 }
    },
    {
      of: { rect: [13,-4.6,5.4,5.4,0] },
      h: 15.5,
      y: 0.02,
      floors: [9,6.5],
      face: 'blank',
      courses: [1],
      cornice: 'simple',
      roof: { type: 'gable', pitch: 52, dir: 0, over: 0.25, verge: 'coped' }
    },
    {
      of: { rect: [6,6.8,13,2,0] },
      h: 3.4,
      floors: 1,
      face: { style: 'slits', bay: 1.6 },
      cornice: 'eaves',
      roof: { type: 'shed', pitch: 22, down: 90 }
    }
  ],
  parts: [
    { t: 'window', mass: 2, edge: 0, u: 0.32, y: 11.4, w: 1, h: 2.6, head: 'round' },
    { t: 'window', mass: 2, edge: 0, u: 0.68, y: 11.4, w: 1, h: 2.6, head: 'round' },
    { t: 'window', mass: 2, edge: 1, u: 0.32, y: 11.4, w: 1, h: 2.6, head: 'round' },
    { t: 'window', mass: 2, edge: 1, u: 0.68, y: 11.4, w: 1, h: 2.6, head: 'round' },
    { t: 'window', mass: 2, edge: 2, u: 0.32, y: 11.4, w: 1, h: 2.6, head: 'round' },
    { t: 'window', mass: 2, edge: 2, u: 0.68, y: 11.4, w: 1, h: 2.6, head: 'round' },
    { t: 'window', mass: 2, edge: 3, u: 0.32, y: 11.4, w: 1, h: 2.6, head: 'round' },
    { t: 'window', mass: 2, edge: 3, u: 0.68, y: 11.4, w: 1, h: 2.6, head: 'round' },
    { t: 'front', mass: 2, edge: 0, shape: 'triangle', w: 5.4, h: 3.5, thick: 0.4, finial: 'cross', finialH: 1 },
    { t: 'front', mass: 2, edge: 2, shape: 'triangle', w: 5.4, h: 3.5, thick: 0.4 },
    { t: 'finial', at: [-10.5,12.2,0], h: 1.4, kind: 'cross', color: 'c9c6bc' }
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
