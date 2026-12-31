// Archaeological Museum of Sifnos: The small archaeological museum in Kastro on Sifnos: a whitewashed cubic house with a flat roof, an outside stone stair with a white side wall to the upper door, blue-grey doors and a small barred window.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'archaeological_museum_of_sifnos',
  title: 'Archaeological Museum of Sifnos',
  anchor: [24.74555556,36.97444444],
  heading: 0,
  description: 'The small archaeological museum in Kastro on Sifnos: a whitewashed cubic house with a flat roof, an outside stone stair with a white side wall to the upper door, blue-grey doors and a small barred window.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'eeeae0', trim: 'eeeae0', roof: 'b9b2a4', base: 'eeeae0', glass: '232a2e', door: '4d6470' },
  mat: { wall: 'plaster_lime', roof: 'gravel', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [-0.5,-1.5,9,6,0] },
      h: 6.2,
      floors: 2,
      face: 'blank',
      base: false,
      roof: { type: 'flat', parapet: 0.45 }
    },
    {
      of: { rect: [6.2,-2.2,4.4,4.6,0] },
      h: 5.2,
      floors: 2,
      face: { style: 'cottage', bay: 3, w: 0.7, h: 0.35 },
      roof: { type: 'flat', parapet: 0.35 }
    }
  ],
  parts: [
    { t: 'box', at: [-3.4,3.5,1.54], size: [1.15,1.9,0.12], deg: 0, slot: 'glass' },
    { t: 'box', at: [-3.4,3.45,1.62], size: [1.35,0.12,0.1], color: '8f887c', deg: 0 },
    { t: 'box', at: [-3.75,3.5,1.66], size: [0.07,1.9,0.05], color: '56646a', deg: 0 },
    { t: 'box', at: [-3.4,3.5,1.66], size: [0.07,1.9,0.05], color: '56646a', deg: 0 },
    { t: 'box', at: [-3.05,3.5,1.66], size: [0.07,1.9,0.05], color: '56646a', deg: 0 },
    { t: 'box', at: [-3.4,4.1,1.68], size: [1.15,0.07,0.05], color: '56646a', deg: 0 },
    { t: 'box', at: [-3.4,4.75,1.68], size: [1.15,0.07,0.05], color: '56646a', deg: 0 },
    { t: 'box', at: [-3.6,0,1.54], size: [1,2.2,0.12], deg: 0, slot: 'glass' },
    { t: 'box', at: [-2.2,0,2.3], size: [0.43,0.31,1.5], color: 'a8a296', deg: 0 },
    { t: 'box', at: [-1.7800000000000002,0,2.3], size: [0.43,0.62,1.5], color: 'a8a296', deg: 0 },
    { t: 'box', at: [-1.3600000000000003,0,2.3], size: [0.43,0.9299999999999999,1.5], color: 'a8a296', deg: 0 },
    { t: 'box', at: [-0.9400000000000002,0,2.3], size: [0.43,1.24,1.5], color: 'a8a296', deg: 0 },
    { t: 'box', at: [-0.5200000000000002,0,2.3], size: [0.43,1.55,1.5], color: 'a8a296', deg: 0 },
    { t: 'box', at: [-0.10000000000000009,0,2.3], size: [0.43,1.8599999999999999,1.5], color: 'a8a296', deg: 0 },
    { t: 'box', at: [0.31999999999999984,0,2.3], size: [0.43,2.17,1.5], color: 'a8a296', deg: 0 },
    { t: 'box', at: [0.7399999999999998,0,2.3], size: [0.43,2.48,1.5], color: 'a8a296', deg: 0 },
    { t: 'box', at: [1.1599999999999997,0,2.3], size: [0.43,2.79,1.5], color: 'a8a296', deg: 0 },
    { t: 'box', at: [1.5799999999999996,0,2.3], size: [0.43,3.1,1.5], color: 'a8a296', deg: 0 },
    { t: 'box', at: [2.95,0,2.3], size: [2,3.1,1.5], color: 'eeeae0', deg: 0 },
    { t: 'box', at: [-2.2,0,3.17], size: [0.425,0.9099999999999999,0.24], color: 'eeeae0', deg: 0 },
    { t: 'box', at: [-1.7800000000000002,0,3.17], size: [0.425,1.22,0.24], color: 'eeeae0', deg: 0 },
    { t: 'box', at: [-1.3600000000000003,0,3.17], size: [0.425,1.5299999999999998,0.24], color: 'eeeae0', deg: 0 },
    { t: 'box', at: [-0.9400000000000002,0,3.17], size: [0.425,1.8399999999999999,0.24], color: 'eeeae0', deg: 0 },
    { t: 'box', at: [-0.5200000000000002,0,3.17], size: [0.425,2.15,0.24], color: 'eeeae0', deg: 0 },
    { t: 'box', at: [-0.10000000000000009,0,3.17], size: [0.425,2.46,0.24], color: 'eeeae0', deg: 0 },
    { t: 'box', at: [0.31999999999999984,0,3.17], size: [0.425,2.77,0.24], color: 'eeeae0', deg: 0 },
    { t: 'box', at: [0.7399999999999998,0,3.17], size: [0.425,3.08,0.24], color: 'eeeae0', deg: 0 },
    { t: 'box', at: [1.1599999999999997,0,3.17], size: [0.425,3.39,0.24], color: 'eeeae0', deg: 0 },
    { t: 'box', at: [1.5799999999999996,0,3.17], size: [0.425,3.7,0.24], color: 'eeeae0', deg: 0 },
    { t: 'box', at: [2.95,0,3.17], size: [2,3.9,0.24], color: 'eeeae0', deg: 0 },
    { t: 'box', at: [2.6,3.1,1.56], size: [1.1,2.1,0.14], deg: 0, slot: 'glass' },
    { t: 'box', at: [2.6,5.2,1.62], size: [1.6,0.22,0.2], color: 'd8d4c8', deg: 0 },
    { t: 'box', at: [1.95,3.1,1.6], size: [0.14,2.1,0.12], color: 'd8d4c8', deg: 0 },
    { t: 'box', at: [3.25,3.1,1.6], size: [0.14,2.1,0.12], color: 'd8d4c8', deg: 0 },
    { t: 'box', at: [0.8,4,1.62], size: [0.28,0.4,0.22], color: '262422', deg: 0 },
    { t: 'box', at: [0.9,4.6,1.56], size: [0.9,0.5,0.06], color: 'cfc6b0', deg: 0 },
    { t: 'box', at: [-5.4,0,1.4], size: [0.8,4.6,1.6], color: '8f887c', deg: 0 }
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
