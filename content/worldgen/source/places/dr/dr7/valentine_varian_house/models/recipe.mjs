// Valentine–Varian House: A 1758-type fieldstone farmhouse of two storeys with black shutters, a white gabled porch and chimneys at both gable ends.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'valentine_varian_house',
  title: 'Valentine–Varian House',
  anchor: [-73.87943123,40.87737474],
  heading: -78.69,
  description: 'A 1758-type fieldstone farmhouse of two storeys with black shutters, a white gabled porch and chimneys at both gable ends.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-6.34,5.27],[7.65,5],[7.38,-5.53],[-6.61,-5.28]]}], parts: [] };

const design = {
  front: 2,
  tone: { wall: '8f8274', trim: 'f0ede4', roof: '5d554c', base: '6f665a', glass: '333d45', door: 'e8e6de', wall2: '9b5a46' },
  mat: { wall: 'stone_drywall', roof: 'shingle_cedar', wall2: 'brick' },
  masses: [
    {
      of: 'plan',
      h: 6.1,
      floors: 2,
      face: { style: 'cottage', bay: 3.4, w: 1, h: 0.55, shutters: { color: '24272b', kind: 'panel' } },
      faces: { "2": 'blank' },
      base: { h: 0.5, out: 0.06 },
      cornice: 'simple',
      corniceColor: 'f0ede4',
      roof: { type: 'gable', pitch: 33, dir: 0, over: 0.35, verge: 'board', gableColor: '8f8274' }
    }
  ],
  parts: [
    { t: 'window', edge: 2, x: 1.6, y: 3.85, w: 0.95, h: 1.55, head: 'flat' },
    { t: 'relief', edge: 2, x: 0.8250000000000002, y: 3.83, w: 0.46, h: 1.59, d: 0.08, color: '23211f' },
    { t: 'relief', edge: 2, x: 2.375, y: 3.83, w: 0.46, h: 1.59, d: 0.08, color: '23211f' },
    { t: 'window', edge: 2, x: 4.3, y: 3.85, w: 0.95, h: 1.55, head: 'flat' },
    { t: 'relief', edge: 2, x: 3.525, y: 3.83, w: 0.46, h: 1.59, d: 0.08, color: '23211f' },
    { t: 'relief', edge: 2, x: 5.074999999999999, y: 3.83, w: 0.46, h: 1.59, d: 0.08, color: '23211f' },
    { t: 'window', edge: 2, x: 7, y: 3.85, w: 0.95, h: 1.55, head: 'flat' },
    { t: 'relief', edge: 2, x: 6.225, y: 3.83, w: 0.46, h: 1.59, d: 0.08, color: '23211f' },
    { t: 'relief', edge: 2, x: 7.775, y: 3.83, w: 0.46, h: 1.59, d: 0.08, color: '23211f' },
    { t: 'window', edge: 2, x: 9.7, y: 3.85, w: 0.95, h: 1.55, head: 'flat' },
    { t: 'relief', edge: 2, x: 8.924999999999999, y: 3.83, w: 0.46, h: 1.59, d: 0.08, color: '23211f' },
    { t: 'relief', edge: 2, x: 10.475, y: 3.83, w: 0.46, h: 1.59, d: 0.08, color: '23211f' },
    { t: 'window', edge: 2, x: 12.4, y: 3.85, w: 0.95, h: 1.55, head: 'flat' },
    { t: 'relief', edge: 2, x: 11.625, y: 3.83, w: 0.46, h: 1.59, d: 0.08, color: '23211f' },
    { t: 'relief', edge: 2, x: 13.175, y: 3.83, w: 0.46, h: 1.59, d: 0.08, color: '23211f' },
    { t: 'window', edge: 2, x: 1.6, y: 1.1, w: 0.95, h: 1.65, head: 'flat' },
    { t: 'relief', edge: 2, x: 0.8250000000000002, y: 1.08, w: 0.46, h: 1.69, d: 0.08, color: '23211f' },
    { t: 'relief', edge: 2, x: 2.375, y: 1.08, w: 0.46, h: 1.69, d: 0.08, color: '23211f' },
    { t: 'window', edge: 2, x: 4.3, y: 1.1, w: 0.95, h: 1.65, head: 'flat' },
    { t: 'relief', edge: 2, x: 3.525, y: 1.08, w: 0.46, h: 1.69, d: 0.08, color: '23211f' },
    { t: 'relief', edge: 2, x: 5.074999999999999, y: 1.08, w: 0.46, h: 1.69, d: 0.08, color: '23211f' },
    { t: 'window', edge: 2, x: 9.7, y: 1.1, w: 0.95, h: 1.65, head: 'flat' },
    { t: 'relief', edge: 2, x: 8.924999999999999, y: 1.08, w: 0.46, h: 1.69, d: 0.08, color: '23211f' },
    { t: 'relief', edge: 2, x: 10.475, y: 1.08, w: 0.46, h: 1.69, d: 0.08, color: '23211f' },
    { t: 'window', edge: 2, x: 12.4, y: 1.1, w: 0.95, h: 1.65, head: 'flat' },
    { t: 'relief', edge: 2, x: 11.625, y: 1.08, w: 0.46, h: 1.69, d: 0.08, color: '23211f' },
    { t: 'relief', edge: 2, x: 13.175, y: 1.08, w: 0.46, h: 1.69, d: 0.08, color: '23211f' },
    { t: 'door', mass: 0, edge: 2, x: 7, y: 0.75, w: 1.3, h: 2.35 },
    {
      t: 'portico',
      mass: 0,
      edge: 2,
      x: 7,
      w: 2.6,
      depth: 1.5,
      h: 2.5,
      n: 2,
      r: 0.13,
      order: 'doric',
      ped: 0.9,
      y: 0.75
    },
    { t: 'steps', mass: 0, edge: 2, x: 7, n: 4, w: 2.4, h: 0.75, out: 1.5 },
    { t: 'chimneys', at: [[-6,0,10.6,0.7,1.1],[7,0,10.6,0.7,1.1]] }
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
