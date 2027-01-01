// Estonian Museum of Natural History: The Estonian Museum of Natural History on Lai street in Tallinn old town: a tall house of grey limestone rubble with a gable edged in white, a large blue exhibition banner and a small wooden door off the courtyard.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'estonian_museum_of_natural_history',
  title: 'Estonian Museum of Natural History',
  anchor: [24.74522921,59.44084162],
  heading: -49.764,
  description: 'The Estonian Museum of Natural History on Lai street in Tallinn old town: a tall house of grey limestone rubble with a gable edged in white, a large blue exhibition banner and a small wooden door off the courtyard.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-5.06,-3.3],[-9.48,-1.95],[-7.68,8.66],[9.62,7.95],[8.93,-6.98],[-5.4,-8.39]]}], parts: [] };

const design = {
  front: 2,
  tone: { wall: '8d877a', trim: 'e8e4da', roof: '5c5f63', base: '6e6a62', glass: '37424a', door: '7a3f24' },
  mat: { wall: 'stone_drywall', roof: 'metal_standing_seam' },
  masses: [
    {
      of: 'plan',
      h: 12,
      floors: [3.6,3,2.8,2.6],
      face: { style: 'georgian', bay: 3.8, w: 1, h: 0.5, lights: [2,3], surround: 'flat', trim: 'e8e4da', frame: 'e8e4da' },
      faces: { "0": 'blank', "1": 'blank', "5": 'blank' },
      base: { h: 0.5, out: 0.08 },
      cornice: 'simple',
      corniceColor: 'e8e4da',
      roof: { type: 'gable', pitch: 30, dir: 90, gables: [2,4], verge: 'coped', over: 0.35, maxGable: 20 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 2, u: 0.3, w: 1.9, h: 2.8, steps: 2, color: '7a3f24' },
    { t: 'canopy', mass: 0, edge: 2, u: 0.3, w: 3.6, depth: 1.1, y: 3.3, color: '45484c' },
    { t: 'relief', mass: 0, edge: 2, u: 0.3, w: 4.4, y: 0.5, h: 2.7, d: 0.08, color: '565a60' },
    { t: 'door', mass: 0, edge: 2, u: 0.3, w: 1.9, h: 2.7, color: '7a3f24' },
    { t: 'relief', mass: 0, edge: 2, u: 0.3, w: 4.6, y: 3.9, h: 5, d: 0.16, color: 'e8e4da' },
    { t: 'relief', mass: 0, edge: 2, u: 0.3, w: 4.3, y: 4.05, h: 4.7, d: 0.2, color: '2f78a0' },
    { t: 'relief', mass: 0, edge: 2, u: 0.3, w: 2.2, y: 5, h: 1.6, d: 0.24, color: 'b4553a' }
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
