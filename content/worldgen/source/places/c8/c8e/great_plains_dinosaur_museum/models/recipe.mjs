// Great Plains Dinosaur Museum: A small one-storey hall with a low metal roof on the main road through Malta, next to the county museum. It shows fossils found on ranches nearby.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'great_plains_dinosaur_museum',
  title: 'Great Plains Dinosaur Museum',
  anchor: [-107.8678706,48.3606164],
  heading: -0.104831,
  description: 'A small one-storey hall with a low metal roof on the main road through Malta, next to the county museum. It shows fossils found on ranches nearby.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-5.36,11.63],[5.41,11.7],[5.33,-11.83],[-5.22,-11.72]]}], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'cdbb98', wall2: '8c6a4c', roof: '7f6f5f', trim: 'f0ebdf', base: '8d8579', glass: '35424a', door: '5b3d2a' },
  mat: {
    wall: 'metal_painted',
    wall2: 'stone_sandstone',
    roof: 'metal_standing_seam',
    trim: 'metal_painted',
    base: 'concrete_plain'
  },
  masses: [
    {
      of: 'plan',
      h: 4.3,
      floors: 1,
      face: { style: 'cottage', bay: 5.4, w: 1.5, h: 0.32, sillAt: 0.4, lights: [2,1], surround: 'flat' },
      faces: { "0": 'blank', "2": 'blank' },
      base: { h: 1.1, out: 0.08, color: '8c6a4c' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 16, dir: 90, over: 0.5, verge: 'board' }
    }
  ],
  parts: [
    { t: 'door', edge: 0, w: 2, h: 2.4, lights: [2,2], surround: 'flat' },
    { t: 'canopy', edge: 0, w: 4.6, depth: 2.2, y: 2.8, thick: 0.22, posts: 2, color: '7f6f5f' },
    { t: 'relief', edge: 0, w: 6.4, y: 3.7, h: 0.95, d: 0.12, color: '5a4635' },
    { t: 'window', edge: 0, x: 1.9, y: 1.2, w: 1.7, h: 1.4, head: 'flat', surround: 'flat', lights: [2,1] },
    { t: 'window', edge: 0, x: 8.9, y: 1.2, w: 1.7, h: 1.4, head: 'flat', surround: 'flat', lights: [2,1] },
    { t: 'relief', edge: 2, w: 3, y: 0.1, h: 3.2, d: 0.08, color: 'e2dccd' }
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
