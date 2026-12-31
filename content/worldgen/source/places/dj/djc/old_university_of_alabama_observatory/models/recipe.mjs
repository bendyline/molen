// Old University of Alabama Observatory: Small 1844 observatory: low red brick rooms with white trim, a pedimented wing and a brown metal revolving dome.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'old_university_of_alabama_observatory',
  title: 'Old University of Alabama Observatory',
  anchor: [-87.55009705,33.21103551],
  heading: 0,
  description: 'Small 1844 observatory: low red brick rooms with white trim, a pedimented wing and a brown metal revolving dome.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '96583f', wall2: '9c6c4f', trim: 'eee8da', roof: '57534e', base: '7d5446', glass: '3b454f', door: 'e8e2d4' },
  mat: { wall: 'brick', wall2: 'metal_painted', roof: 'slate' },
  masses: [
    {
      of: { ring: [[12,-6.5],[4,-6.5],[4,7.5],[12,7.5]] },
      h: 5.3,
      floors: 1,
      face: { style: 'georgian', bay: 3.4, w: 1.2, h: 0.6, trim: 'eee8da' },
      cornice: 'classical',
      corniceColor: 'eee8da',
      roof: { type: 'gable', pitch: 22, dir: 90, over: 0.35, gableColor: '96583f' }
    },
    {
      of: { ring: [[4,-3.5],[-7.5,-3.5],[-7.5,4],[4,4]] },
      h: 4.3,
      floors: 1,
      face: { style: 'georgian', bay: 2.7, w: 1, h: 0.62, trim: 'eee8da' },
      cornice: 'classical',
      corniceColor: 'eee8da',
      roof: { type: 'flat', parapet: 0.5, coping: 'eee8da' }
    },
    {
      of: { ring: [[-7.5,-2.5],[-12.2,-2.5],[-12.2,3],[-7.5,3]] },
      h: 4,
      floors: 1,
      y: 0.02,
      face: { style: 'georgian', bay: 2.2, w: 1, h: 0.6, trim: 'eee8da' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5, coping: 'eee8da' }
    }
  ],
  parts: [
    {
      t: 'dome',
      at: [-3.4,0.2],
      y: 4.3,
      r: 3.5,
      n: 'round',
      drum: 1.1,
      rise: 3,
      shape: 'dome',
      ribs: 16,
      ribColor: '7d5238',
      dome: '9c6c4f',
      roofSlot: 'wall2',
      wins: 0,
      finial: false,
      lantern: 0
    },
    { t: 'door', mass: 1, edge: 0, w: 1.4, h: 2.7, hood: 'pediment', surround: 'flat', steps: 2 },
    { t: 'wall', path: [[-12.5,-8],[-5.3,-8]], h: 0.95, thick: 0.12, color: 'f0ede6', slot: 'trim' },
    { t: 'wall', path: [[-2,-8],[4.5,-8]], h: 0.95, thick: 0.12, color: 'f0ede6', slot: 'trim' },
    { t: 'chimneys', at: [[9.5,4.5,8.3,0.8,0.8]], color: '96583f' }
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
