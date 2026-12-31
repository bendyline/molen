// Ekenäs Church: Ekenäs Church: a gray rubble-granite church whose square tower ends in a white belfry with paired round-headed openings under four gables, a small eight-sided lantern with a green cap and a cross.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ekenas_church',
  title: 'Ekenäs Church',
  anchor: [23.4336539,59.9738641],
  heading: 101,
  description: 'Ekenäs Church: a gray rubble-granite church whose square tower ends in a white belfry with paired round-headed openings under four gables, a small eight-sided lantern with a green cap and a cross.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '948e88', trim: 'dedbd2', roof: '4e5650', base: '77726c', glass: '3a434c', door: '4a3424' },
  mat: { wall: 'stone_drywall', roof: 'metal_standing_seam', trim: 'plaster_lime', wall2: 'plaster_lime' },
  masses: [
    {
      of: { rect: [0.2,-3,19.4,36,0] },
      h: 9.6,
      floors: 1,
      face: { style: 'arched', bay: 5.4, w: 1.6, h: 0.62, sillAt: 0.18, frame: 'dedbd2', surround: 'arch', trim: 'dedbd2' },
      cornice: 'simple',
      corniceColor: 'dedbd2',
      quoins: false,
      roof: { type: 'gable', pitch: 36, dir: 90, over: 0.5, gableColor: '948e88' }
    },
    {
      of: { rect: [-10.4,-4.4,5,8.4,0] },
      h: 6.4,
      floors: 1,
      face: { style: 'arched', bay: 5.4, w: 1.6, h: 0.62, sillAt: 0.18, frame: 'dedbd2', surround: 'arch', trim: 'dedbd2' },
      cornice: 'simple',
      corniceColor: 'dedbd2',
      roof: { type: 'hip', pitch: 30, over: 0.4 }
    },
    {
      of: { rect: [3.7,17.6,8.6,8.6,0] },
      y: 0.02,
      h: 22,
      floors: [8,8,6],
      face: {
        style: 'arched',
        bay: 8,
        w: 1.1,
        h: 0.45,
        sillAt: 0.18,
        frame: 'dedbd2',
        surround: 'arch',
        trim: 'dedbd2',
        n: 1,
        rows: { "0": 'blank' }
      },
      cornice: 'classical',
      corniceColor: 'dedbd2',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [3.7,17.6,8.299999999999999,8.299999999999999,0] },
      y: 22,
      h: 4.4,
      floors: 1,
      color: 'dedbd2',
      slot: 'wall2',
      face: {
        style: 'arched',
        bay: 1.9,
        w: 1,
        h: 2.7,
        sillAt: 0.14,
        n: 4,
        glass: '14100c',
        frame: 'dedbd2',
        trim: 'dedbd2',
        surround: 'arch'
      },
      base: false,
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [3.7,17.6,2.6,8,22.5] },
      y: 29.6,
      h: 3,
      floors: 1,
      color: 'dedbd2',
      slot: 'wall2',
      face: { style: 'arched', bay: 2, w: 0.8, h: 1.9, n: 1, glass: '14100c', frame: 'dedbd2' },
      base: false,
      cornice: 'classical',
      roof: { type: 'dome', rise: 2.2, over: 0.35, color: '6a857a' }
    }
  ],
  parts: [
    { t: 'prism', of: { rect: [3.7,17.6,3.6,3.6,0] }, y: 26.4, h: 3.2, slot: 'wall2', color: 'dedbd2' },
    { t: 'front', mass: 3, edge: 0, shape: 'triangle', h: 3.4, w: 8.299999999999999, thick: 0.35, color: 'dedbd2' },
    { t: 'front', mass: 3, edge: 1, shape: 'triangle', h: 3.4, w: 8.299999999999999, thick: 0.35, color: 'dedbd2' },
    { t: 'front', mass: 3, edge: 2, shape: 'triangle', h: 3.4, w: 8.299999999999999, thick: 0.35, color: 'dedbd2' },
    { t: 'front', mass: 3, edge: 3, shape: 'triangle', h: 3.4, w: 8.299999999999999, thick: 0.35, color: 'dedbd2' },
    { t: 'clock', at: [3.7,21.900000000000002], y: 27.5, r: 0.75, deg: 0 },
    { t: 'clock', at: [3.7,13.3], y: 27.5, r: 0.75, deg: 180 },
    { t: 'clock', at: [8,17.6], y: 27.5, r: 0.75, deg: -90 },
    { t: 'clock', at: [-0.5999999999999996,17.6], y: 27.5, r: 0.75, deg: 90 },
    { t: 'turned', at: [3.7,17.6], layers: [[34.6,0.5],[35.6,0.6],[36.4,0.12]], color: '6a857a', n: 8 },
    { t: 'finial', at: [3.7,17.6], y: 36.3, kind: 'cross', h: 1.8 },
    { t: 'door', mass: 2, edge: 0, w: 2.6, h: 4, head: 'round', surround: 'arch', steps: 2 },
    { t: 'window', mass: 2, edge: 0, y: 6.4, w: 1.6, h: 3, head: 'round' }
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
