// Museum of the American Indian: The Marin Museum of the American Indian in Miwok Park, Novato: a small tan stucco house of two storeys with gables to the front, shuttered upper windows, and a green porch across the ground floor with a painted wildlife mural and the museum name on a white board.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'marin_museum_of_the_american_indian',
  title: 'Museum of the American Indian',
  anchor: [-122.6030901,38.1152796],
  heading: 0.142323,
  description: 'The Marin Museum of the American Indian in Miwok Park, Novato: a small tan stucco house of two storeys with gables to the front, shuttered upper windows, and a green porch across the ground floor with a painted wildlife mural and the museum name on a white board.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[-2.82,-5.15],[-2.89,0.3],[-5.25,0.2],[-5.01,3.55],[-2.66,3.66],[-2.47,5.59],[4.42,5.62],[4.32,-5.31]] }
  ],
  parts: []
};

const design = {
  front: 6,
  tone: { wall: 'bd9c6c', trim: 'd8c49c', roof: '6a5c50', base: '8a7860', glass: '3a3c38', door: '3a2c24' },
  mat: { wall: 'stucco', roof: 'shingle_asphalt' },
  masses: [
    {
      of: 'plan',
      h: 5.7,
      floors: 2,
      face: { style: 'cottage', bay: 3, w: 1, h: 0.45 },
      faces: { "6": 'blank' },
      base: { h: 0.25 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.45 }
    }
  ],
  parts: [
    { t: 'gable', mass: 0, edge: 6, x: 2.6, w: 4.6, rise: 1.8, out: 0.25, h: 0.05 },
    { t: 'gable', mass: 0, edge: 6, x: 8.2, w: 3.6, rise: 1.5, out: 0.25, h: 0.05 },
    {
      t: 'window',
      mass: 0,
      edge: 6,
      x: 2.6,
      y: 3.3,
      w: 1.7,
      h: 1.9,
      head: 'flat',
      surround: 'flat',
      lights: [3,6],
      frame: 'd8c49c'
    },
    {
      t: 'window',
      mass: 0,
      edge: 6,
      x: 8.2,
      y: 3.6,
      w: 1,
      h: 1.35,
      head: 'flat',
      surround: 'flat',
      lights: [2,5],
      frame: 'd8c49c'
    },
    { t: 'canopy', mass: 0, edge: 6, x: 5.45, y: 2.85, w: 10.9, depth: 2.3, thick: 0.22, color: '56704a' },
    { t: 'box', at: [6.550000000000001,0,5.449999999999999], size: [0.22,2.9,0.22], color: '56704a' },
    { t: 'box', at: [6.550000000000001,0,1.8999999999999995], size: [0.22,2.9,0.22], color: '56704a' },
    { t: 'box', at: [6.550000000000001,0,-1.7000000000000002], size: [0.22,2.9,0.22], color: '56704a' },
    { t: 'box', at: [6.550000000000001,0,-5.15], size: [0.22,2.9,0.22], color: '56704a' },
    { t: 'box', at: [6.550000000000001,2.55,0.14999999999999947], size: [0.14,0.3,10.8], color: '56704a' },
    { t: 'box', at: [4.470000000000001,0.2,1.8999999999999995], size: [0.12,2.4,7], color: '6c7c46' },
    { t: 'box', at: [4.550000000000001,1.7,1.8999999999999995], size: [0.03,0.9,7], color: '7898a0' },
    { t: 'box', at: [4.58,1.45,1.8999999999999995], size: [0.03,0.5,6.6], color: '4a5c34' },
    { t: 'box', at: [4.62,0.8,3.5999999999999996], size: [0.04,0.5,0.9], color: '8a5a32' },
    { t: 'box', at: [4.62,1.25,3.1499999999999995], size: [0.04,0.42,0.24], color: '8a5a32' },
    { t: 'box', at: [4.62,0.30000000000000004,3.8999999999999995], size: [0.04,0.5,0.1], color: '5a3c24' },
    { t: 'box', at: [4.62,0.30000000000000004,3.3], size: [0.04,0.5,0.1], color: '5a3c24' },
    { t: 'box', at: [4.62,1,0.7999999999999998], size: [0.04,0.5,0.9], color: '8a5a32' },
    { t: 'box', at: [4.62,1.45,0.34999999999999964], size: [0.04,0.42,0.24], color: '8a5a32' },
    { t: 'box', at: [4.62,0.5,1.0999999999999996], size: [0.04,0.5,0.1], color: '5a3c24' },
    { t: 'box', at: [4.62,0.5,0.5], size: [0.04,0.5,0.1], color: '5a3c24' },
    { t: 'door', mass: 0, edge: 6, x: 9.3, w: 1.1, h: 2.3, color: '3a2c24' },
    { t: 'box', at: [6.6000000000000005,0,-3.3499999999999996], size: [0.14,1,3.3], color: '56704a' },
    { t: 'box', at: [6.7,0.28,-3.3499999999999996], size: [0.08,0.95,2.7], color: 'ece8dc' },
    {
      t: 'sign',
      at: [6.800000000000001,-3.3499999999999996],
      deg: -90,
      y: 0.42,
      h: 0.18,
      text: 'MUSEUM\nOF THE\nAMERICAN INDIAN',
      color: '262420',
      w: 2.5,
      near: 2
    },
    { t: 'box', at: [6.6000000000000005,0.9,3.5999999999999996], size: [0.1,0.12,3.6], color: '56704a' },
    { t: 'box', at: [6.6000000000000005,0,5], size: [0.08,0.95,0.08], color: '56704a' },
    { t: 'box', at: [6.6000000000000005,0,4.199999999999999], size: [0.08,0.95,0.08], color: '56704a' },
    { t: 'box', at: [6.6000000000000005,0,3.3999999999999995], size: [0.08,0.95,0.08], color: '56704a' },
    { t: 'box', at: [6.6000000000000005,0,2.5999999999999996], size: [0.08,0.95,0.08], color: '56704a' }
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
