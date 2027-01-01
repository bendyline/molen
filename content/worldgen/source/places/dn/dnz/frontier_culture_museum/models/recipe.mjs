// Frontier Culture Museum: The Irish farm of the Frontier Culture Museum in Staunton: a long whitewashed house under thatch, a whitewashed outbuilding at right angle and a dry stone yard wall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'frontier_culture_museum',
  title: 'Frontier Culture Museum',
  anchor: [-79.0500359,38.1230777],
  heading: 0.033212,
  description: 'The Irish farm of the Frontier Culture Museum in Staunton: a long whitewashed house under thatch, a whitewashed outbuilding at right angle and a dry stone yard wall.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -13.3,
    z: -7.7,
    step: 6,
    nx: 7,
    h: [-0.3,0,0.4,0.4,0.5,0.3,0,-0.7,-0.3,0.1,0.1,0.2,0,-0.3,-1.2,-0.8,-0.4,-0.3,-0.3,-0.5,-0.8,-1.8,-1.4,-1,-0.9,-0.8,-1,-1.3,-2.3,-2,-1.7,-1.5,-1.4,-1.6,-1.8,-2.9,-2.7,-2.4,-2.3,-2.1,-2.2,-2.3]
  }
};

const design = {
  front: 0,
  tone: { wall: 'e6e2d8', trim: '8a7258', roof: '77695a', base: '77736a', door: '6e3a2c' },
  mat: { wall: 'plaster_lime', roof: 'thatch', base: 'stone_drywall', wall2: 'stone_drywall' },
  masses: [
    {
      of: { rect: [-2.2,0,11.2,6] },
      h: 2.8,
      floors: 1,
      base: false,
      cornice: 'none',
      face: { style: 'cottage', bay: 2.7, w: 0.8, h: 0.4 },
      roof: { type: 'gable', pitch: 44, over: 0.35, verge: 'coped' }
    },
    {
      of: { rect: [5.6,0,4.4,6] },
      h: 2.3,
      floors: 1,
      base: false,
      cornice: 'none',
      face: { style: 'cottage', bay: 2.6, w: 0.6, h: 0.35 },
      roof: { type: 'gable', pitch: 42, over: 0.3 }
    },
    {
      of: { rect: [14.15,3.5,5.699999999999999,13.8] },
      h: 2.6,
      floors: 1,
      base: false,
      cornice: 'none',
      face: 'blank',
      roof: { type: 'gable', pitch: 40, over: 0.2, gables: [0,2] }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, u: 0.33, w: 1, h: 2, color: '3a2a20' },
    { t: 'door', mass: 0, edge: 0, u: 0.78, w: 1, h: 2, color: '6e3a2c' },
    { t: 'door', at: [14.1,10.45], deg: 0, w: 1.3, h: 2.1, color: '6e3a2c' },
    { t: 'window', head: 'flat', at: [12.4,10.45], deg: 0, y: 1.1, w: 0.6, h: 0.7 },
    { t: 'chimneys', at: [[-7.1,0,6.6,0.9,1.4],[2.8,0,6.6,0.9,1.4]], color: 'e6e2d8' },
    { t: 'wall', path: [[-9,4],[-9,13],[0.5,13]], thick: 0.6, h: 1.15, slot: 'wall2', color: '7d7a72' },
    { t: 'wall', path: [[2.5,13],[10.4,13],[10.4,10.6]], thick: 0.6, h: 1.15, slot: 'wall2', color: '7d7a72' }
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
