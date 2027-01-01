// Grant Birthplace: The small white clapboard cottage where Ulysses S. Grant was born: a door between two windows, a steep wood-shingle gable roof and a white chimney at one end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'grant_birthplace',
  title: 'Grant Birthplace',
  anchor: [-84.23261064,38.89444098],
  heading: 66.038,
  description: 'The small white clapboard cottage where Ulysses S. Grant was born: a door between two windows, a steep wood-shingle gable roof and a white chimney at one end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  tone: { wall: 'ecebe4', trim: 'f4f3ee', roof: '62544a', base: '9a9184', glass: '2e3534', door: '232b28' },
  mat: { wall: 'wood_painted_lap', roof: 'shingle_cedar' },
  masses: [
    {
      of: { ring: [[-0.6,3.8],[5,3.8],[5,-3.9],[-0.6,-3.9]] },
      h: 3.3,
      floors: 1,
      face: { bay: 2.5, w: 0.85, h: 1.3, sillAt: 0.3, lights: [3,4], surround: 'flat' },
      faces: { "1": 'blank', "2": { bay: 3, w: 0.7, h: 0.9 } },
      base: { h: 0.45 },
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.3 }
    },
    {
      of: { ring: [[-5.1,3.6],[-0.6,3.6],[-0.6,-3.6],[-5.1,-3.6]] },
      h: 2.5,
      floors: 1,
      face: { bay: 3, w: 0.8, h: 1.1 },
      base: { h: 0.45 },
      roof: { type: 'shed', down: 180, pitch: 16, over: 0.3 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 1, w: 1.05, h: 2.25, y: 0.45, surround: 'flat' },
    { t: 'steps', mass: 0, edge: 1, n: 3, w: 1.8, h: 0.45, out: 0.9 },
    { t: 'window', mass: 0, edge: 1, x: 1.5225, y: 1.15, w: 0.9, h: 1.35, lights: [3,4], head: 'flat', surround: 'flat' },
    { t: 'window', mass: 0, edge: 1, x: 6.1775, y: 1.15, w: 0.9, h: 1.35, lights: [3,4], head: 'flat', surround: 'flat' },
    { t: 'chimneys', at: [[2.2,-3.55,7.1,0.9,0.7]], color: 'e6e4da' },
    { t: 'wall', path: [[7,-6],[7,-1.6]], thick: 0.12, h: 0.9, color: 'f0efe8' },
    { t: 'wall', path: [[7,1.6],[7,6]], thick: 0.12, h: 0.9, color: 'f0efe8' }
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
