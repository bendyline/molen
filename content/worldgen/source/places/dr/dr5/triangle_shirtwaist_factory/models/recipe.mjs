// Triangle Shirtwaist Factory: The Brown Building, once the Asch Building, in Greenwich Village: the ten-storey loft building of the Triangle Shirtwaist fire, in cream stone and terracotta with tall shop floors, ranks of paired windows, a top floor of small arches and a deep dark bracketed cornice.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'triangle_shirtwaist_factory',
  title: 'Triangle Shirtwaist Factory',
  anchor: [-73.9953702,40.7300864],
  heading: -57.995,
  description: 'The Brown Building, once the Asch Building, in Greenwich Village: the ten-storey loft building of the Triangle Shirtwaist fire, in cream stone and terracotta with tall shop floors, ranks of paired windows, a top floor of small arches and a deep dark bracketed cornice.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[15.6,0.26],[13.85,0.02],[13.95,-5.37],[12.5,-5.54],[12.67,-13.38],[7.78,-13.53],[7.66,-15.85],[-1.69,-15.88],[-1.71,-15.06],[-15.46,-15.28],[-15.72,15.04],[15.34,15.64]]
    }
  ],
  parts: []
};

const design = {
  front: 9,
  ground: false,
  tone: { wall: 'c9bda6', trim: 'b7aa92', roof: '8a857c', base: 'a89e8c', glass: '2b3942', door: '35302a' },
  mat: { wall: 'stone_limestone', base: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 42,
      floors: [5.2,4.8,4,4,4,4,4,4,4,3.8],
      base: { h: 0.7, out: 0.12 },
      face: {
        style: 'modern',
        bay: 3.4,
        w: 2.2,
        h: 0.66,
        lights: [2,2],
        frame: '2e2c2a',
        trim: 'b7aa92',
        surround: 'lintel',
        rows: {
          "0": { style: 'shop', bay: 4.6, w: 3.6, h: 0.74 },
          "1": { style: 'modern', bay: 4.6, w: 3.6, h: 0.66, lights: [3,2] },
          "9": { style: 'arched', bay: 2.3, w: 1.1, h: 0.62, head: 'round' }
        }
      },
      courses: [1,2,3,9],
      cornice: 'classical',
      corniceScale: 1.9,
      corniceColor: '4c4238',
      dentils: true,
      roof: { type: 'flat', parapet: 0.7 }
    }
  ],
  parts: [
    { t: 'bands', ys: [9.7], h: 0.9, out: 0.35, color: 'b7aa92' },
    { t: 'bands', ys: [40.6], h: 0.35, out: 0.9, edges: [9,10,11], color: '4c4238', near: 1 },
    { t: 'box', at: [-2,42,-5], size: [7,4.5,6], color: '8d8478' },
    { t: 'door', edge: 9, u: 0.45, w: 2.6, h: 3.6 },
    { t: 'box', at: [-15.85,1.6,13.58], size: [0.12,0.7,1.2], color: '5f4a2c', near: 2 },
    { t: 'box', at: [-14.25,1.6,15.18], size: [1.2,0.7,0.12], color: '5f4a2c', near: 2 }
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
