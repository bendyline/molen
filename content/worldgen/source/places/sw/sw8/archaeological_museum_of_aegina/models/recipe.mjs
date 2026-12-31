// Archaeological Museum of Aegina: Museum at the Kolona site on Aegina: a single low block of rough buff stone with a flat top, a tall doorway with a barred light above and a few small high windows, around a court.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'archaeological_museum_of_aegina',
  title: 'Archaeological Museum of Aegina',
  anchor: [23.42468011,37.74979073],
  heading: -13.57,
  description: 'Museum at the Kolona site on Aegina: a single low block of rough buff stone with a flat top, a tall doorway with a barred light above and a few small high windows, around a court.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-19.05,18.85],[19.13,18.59],[19.06,-11.3],[13.23,-11.25],[13.19,-15.15],[1.51,-15.05],[1.42,-18.72],[-8.54,-18.7],[-8.45,-15.03],[-16.75,-14.85],[-16.72,-10.95],[-19.36,-11.1]],
      holes: [[[-4.64,2.41],[-4.76,9.91],[10.36,9.67],[10.24,2.11]]]
    }
  ],
  parts: []
};

const design = {
  front: 0,
  tone: { wall: 'bea582', trim: 'cdb896', roof: '8f877a', base: 'a8957a', glass: '2b2a26', door: '3a2c20' },
  mat: { wall: 'stone_sandstone', roof: 'membrane', trim: 'stone_sandstone' },
  ground: false,
  masses: [
    {
      of: 'plan',
      h: 5.6,
      floors: 1,
      face: 'blank',
      courtFace: { style: 'classical', bay: 3.2, w: 1.3, h: 0.55 },
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.25 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, u: 0.43, w: 2.1, h: 3, steps: 0, color: '2a221a', surround: 'flat' },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      u: 0.43,
      y: 3.45,
      w: 2.1,
      h: 1.35,
      head: 'flat',
      surround: 'flat',
      lights: [6,3],
      frame: '3c3a32'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      u: 0.9,
      y: 3.4,
      w: 1.9,
      h: 1.3,
      head: 'flat',
      surround: 'flat',
      lights: [6,3],
      frame: '3c3a32'
    },
    {
      t: 'window',
      mass: 0,
      edge: 11,
      u: 0.3,
      y: 3.3,
      w: 1.1,
      h: 1.1,
      head: 'flat',
      surround: 'flat',
      lights: [3,3],
      frame: '3c3a32'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      u: 0.3,
      y: 3.4,
      w: 0.9,
      h: 0.9,
      head: 'flat',
      surround: 'flat',
      lights: [2,2],
      frame: '3c3a32'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      u: 0.72,
      y: 3.4,
      w: 0.9,
      h: 0.9,
      head: 'flat',
      surround: 'flat',
      lights: [2,2],
      frame: '3c3a32'
    },
    { t: 'box', at: [-2.7,0,20], size: [8,0.18,2.2], color: 'c6bda8' }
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
