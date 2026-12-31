// Archaeological Museum of Olympia: The Archaeological Museum of Olympia: a low white museum with flat roofs round two courts, a slightly raised central hall, and a long flat canopy on slender posts before the entrance and along the walk up to it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'archaeological_museum_of_olympia',
  title: 'Archaeological Museum of Olympia',
  anchor: [21.62967743,37.6434712],
  heading: 91.569,
  description: 'The Archaeological Museum of Olympia: a low white museum with flat roofs round two courts, a slightly raised central hall, and a long flat canopy on slender posts before the entrance and along the walk up to it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-6.79,-20.57],[-6.98,-10.16],[-19.98,-10.05],[-20.05,-3.65],[-33.99,-3.51],[-34.16,-9.66],[-31.8,-9.72],[-31.88,-21.55],[-43.48,-21.7],[-43.39,-9.64],[-40.31,-9.72],[-40.14,-3.57],[-42.03,-3.52],[-41.95,-0.45],[-53.78,-0.6],[-53.87,4.61],[-42.05,4.75],[-41.94,8.53],[-49.98,8.75],[-49.95,18.21],[-41.92,18.23],[-42.1,28.64],[-53.45,28.71],[-53.34,32.73],[-38.68,32.8],[-38.48,39.9],[-19.81,39.39],[53.51,39.27],[53.75,-3.54],[40.27,-3.41],[40.63,-7.69],[43.21,-8.47],[34.32,-39.43],[0.04,-30.45],[1.66,-22.93],[0.07,-20.53]],
      holes: [
        [[19.21,30.28],[46.18,30.72],[46.37,3.51],[19.64,3.06]],
        [[14.52,-11.22],[27.92,-14.19],[25.71,-25.48],[12.07,-22.75]]
      ]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 26,
  tone: { wall: 'ddd9d0', trim: 'eeeae2', roof: 'b0aca2', base: 'a8a296', glass: '39464c', door: '2e3436' },
  mat: { wall: 'stucco', roof: 'gravel' },
  masses: [
    {
      of: 'plan',
      h: 5.2,
      floors: 1,
      face: { style: 'ribbon', h: 0.2, sillAt: 0.68 },
      faces: { "26": { style: 'curtain', bay: 2.4, rows: { "0": { style: 'curtain', h: 0.7 } } } },
      courtFace: { style: 'curtain', bay: 2.4 },
      base: { h: 0.4, out: 0.08 },
      cornice: 'band',
      corniceColor: 'eeeae2',
      corniceScale: 1.4,
      roof: { type: 'flat', parapet: 0.15 }
    },
    {
      of: { rect: [-8,14,30,22,0] },
      y: 5.2,
      h: 2.8,
      floors: 1,
      face: { style: 'ribbon', h: 0.42 },
      base: false,
      cornice: 'band',
      corniceColor: 'eeeae2',
      corniceScale: 1.4,
      roof: { type: 'flat', parapet: 0.15 }
    },
    {
      of: { rect: [-8,14,9,9,0] },
      y: 8,
      h: 0.2,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'pyramid', rise: 1.6, color: '8d969a' }
    }
  ],
  parts: [
    { t: 'box', at: [3,3.9,44.8], size: [72,0.4,7], color: 'eeeae2' },
    { t: 'box', at: [-29.5,3.9,57], size: [7,0.4,17.5], color: 'eeeae2' },
    {
      t: 'boxes',
      color: 'b8b6b0',
      at: [[-32.6,0,48,0.34,3.9,0.34],[-26.6,0,48,0.34,3.9,0.34],[-20.6,0,48,0.34,3.9,0.34],[-14.600000000000001,0,48,0.34,3.9,0.34],[-8.600000000000001,0,48,0.34,3.9,0.34],[-2.6000000000000014,0,48,0.34,3.9,0.34],[3.3999999999999986,0,48,0.34,3.9,0.34],[9.399999999999999,0,48,0.34,3.9,0.34],[15.399999999999999,0,48,0.34,3.9,0.34],[21.4,0,48,0.34,3.9,0.34],[27.4,0,48,0.34,3.9,0.34],[33.4,0,48,0.34,3.9,0.34],[39.4,0,48,0.34,3.9,0.34],[-32.6,0,41.6,0.34,3.9,0.34],[-26.6,0,41.6,0.34,3.9,0.34],[-20.6,0,41.6,0.34,3.9,0.34],[-14.600000000000001,0,41.6,0.34,3.9,0.34],[-8.600000000000001,0,41.6,0.34,3.9,0.34],[-2.6000000000000014,0,41.6,0.34,3.9,0.34],[3.3999999999999986,0,41.6,0.34,3.9,0.34],[9.399999999999999,0,41.6,0.34,3.9,0.34],[15.399999999999999,0,41.6,0.34,3.9,0.34],[21.4,0,41.6,0.34,3.9,0.34],[27.4,0,41.6,0.34,3.9,0.34],[33.4,0,41.6,0.34,3.9,0.34],[39.4,0,41.6,0.34,3.9,0.34],[-32.6,0,54,0.34,3.9,0.34],[-32.6,0,59.6,0.34,3.9,0.34],[-32.6,0,65.2,0.34,3.9,0.34],[-26.4,0,54,0.34,3.9,0.34],[-26.4,0,59.6,0.34,3.9,0.34],[-26.4,0,65.2,0.34,3.9,0.34]]
    }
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
