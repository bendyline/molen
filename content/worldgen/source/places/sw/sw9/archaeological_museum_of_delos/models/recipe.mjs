// Archaeological Museum of Delos: Museum among the ruins of Delos: a long, low, pale flat-roofed building with groups of high windows and a central porch on columns, around two courts.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'archaeological_museum_of_delos',
  title: 'Archaeological Museum of Delos',
  anchor: [25.26926523,37.40098882],
  heading: -89.105,
  description: 'Museum among the ruins of Delos: a long, low, pale flat-roofed building with groups of high windows and a central porch on columns, around two courts.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[24.21,-16.72],[24.22,-16.01],[4.06,-15.94],[4.25,-19.5],[-5.48,-19.35],[-5.43,-16.03],[-25.6,-16.18],[-25.61,-16.89],[-31.54,-16.8],[-31.67,20.21],[31.91,20.16],[31.57,-16.61]],
      holes: [
        [[-4.15,-10.36],[-24.32,-10.51],[-24.44,12.5],[-4.26,12.66]],
        [[24.56,-10.08],[4.39,-10.25],[4.27,12.52],[24.44,12.69]]
      ]
    }
  ],
  parts: []
};

const design = {
  front: 3,
  tone: { wall: 'c6bba6', trim: 'e2dccd', roof: 'a39c8d', base: 'a89e8a', glass: '3a403e', door: '37302a' },
  mat: { wall: 'stucco', roof: 'membrane', trim: 'stucco' },
  masses: [
    {
      of: 'plan',
      h: 6,
      floors: 1,
      face: { style: 'classical', bay: 3, w: 1.9, h: 0.28, sillAt: 0.55, lights: [3,2], surround: 'flat' },
      faces: { "2": 'blank', "3": 'blank', "4": 'blank' },
      courtFace: { style: 'classical', bay: 4, w: 1.8, h: 0.5 },
      base: { h: 0.4, out: 0.08 },
      cornice: 'simple',
      corniceColor: 'e8e3d6',
      roof: { type: 'flat', parapet: 0.2, coping: 'e8e3d6' }
    }
  ],
  parts: [
    { t: 'portico', mass: 0, edge: 3, w: 9, depth: 1.8, h: 5.3, n: 4, r: 0.32, order: 'doric', ped: 0 },
    { t: 'door', mass: 0, edge: 3, w: 2.4, h: 3.4, steps: 0 },
    { t: 'window', mass: 0, edge: 3, u: 0.16, y: 2.8, w: 1, h: 1.6, head: 'flat', surround: 'flat', lights: [2,2] },
    { t: 'window', mass: 0, edge: 3, u: 0.84, y: 2.8, w: 1, h: 1.6, head: 'flat', surround: 'flat', lights: [2,2] }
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
