// A. Smith Bowman Distillery: The former Bowman distillery at Reston: a two-storey whitewashed brick house with a low gable roof, dark eaves and shuttered windows.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'a_smith_bowman_distillery',
  title: 'A. Smith Bowman Distillery',
  anchor: [-77.3513774,38.9567445],
  heading: -90,
  description: 'The former Bowman distillery at Reston: a two-storey whitewashed brick house with a low gable roof, dark eaves and shuttered windows.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-8.73,-5.41],[-8.96,5.04],[8.69,5.04],[8.69,-5.41]]}], parts: [] };

const design = {
  front: 1,
  tone: { wall: 'dedbd2', trim: 'a89c8c', roof: '4a443f', base: '9b8a74', glass: '4b3b30', door: '5a4636' },
  mat: { wall: 'brick', roof: 'metal_standing_seam', base: 'stone_drywall', trim: 'wood_painted_lap' },
  masses: [
    {
      of: 'plan',
      h: 7.4,
      floors: 2,
      face: {
        bay: 4,
        w: 1.05,
        h: 0.6,
        surround: 'lintel',
        frame: '5a4436',
        trim: 'a89c8c',
        glass: '56443a',
        lights: [2,1],
        edge: 1.2
      },
      faces: { "0": { bay: 3.6, w: 1.05, h: 0.58, surround: 'lintel', glass: '56443a', frame: '5a4436' } },
      base: { h: 0.9, out: 0.08, color: '9b8a74' },
      cornice: 'eaves',
      corniceColor: '3c332c',
      roof: { type: 'gable', pitch: 22, over: 0.55, verge: 'board', gables: [0,2], gableColor: 'dedbd2', trim: '3c332c' }
    }
  ],
  parts: [
    { t: 'rose', edge: 2, y: 8.4, r: 0.35, petals: 6 },
    { t: 'door', edge: 2, x: 3, w: 1.1, h: 2.3, y: 0.9, steps: 4 }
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
