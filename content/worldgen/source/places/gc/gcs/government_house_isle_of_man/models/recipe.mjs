// Government House, Isle of Man: Government House in Onchan, the Lieutenant Governor's residence: a white rendered two-storey house with low slate hipped roofs, a canted bay on the garden front and several chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'government_house_isle_of_man',
  title: 'Government House, Isle of Man',
  anchor: [-4.46582289,54.17361215],
  heading: 48.814,
  description: 'Government House in Onchan, the Lieutenant Governor\'s residence: a white rendered two-storey house with low slate hipped roofs, a canted bay on the garden front and several chimneys.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[6.61,22.17],[6.72,20.18],[12.05,20.19],[12.08,22.55],[20.5,22.48],[20.34,10.73],[22.61,9.46],[23.79,6.78],[23,4.24],[20.19,2.93],[20.12,-5.49],[20.5,-5.39],[20.37,-14.79],[19.14,-14.71],[19.16,-16.32],[12.84,-16.27],[12.84,-14.41],[-4.6,-14.11],[-4.75,-21.91],[-15.4,-21.94],[-15.33,-15.38],[-23.76,-15.32],[-23.63,-2.2],[-13.47,-2.14],[-13.33,10.99],[-2.07,10.85],[-2.05,22.25]]
    }
  ],
  parts: []
};

const design = {
  front: 7,
  ground: false,
  tone: { wall: 'e6e3da', trim: 'f4f2ec', roof: '5f646b', base: 'b6b0a2', glass: '2b343a', door: '2d2a28' },
  mat: { wall: 'stucco', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 7.4,
      floors: [3.9,3.5],
      face: { style: 'georgian', bay: 3.2, w: 1.15, h: 0.66, lights: [2,2], surround: 'flat', edge: 0.3 },
      courses: [1],
      base: { h: 0.5, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 25, over: 0.55 }
    }
  ],
  parts: [
    {
      t: 'chimneys',
      at: [[-14,-8,12.2,0.8,1.7],[-2,-5,13.4,0.8,1.9],[8,-5,13.4,0.8,1.9],[13,8,12.2,1.6,0.8],[-6,5,12.4,0.8,1.7],[4,15,12,1.6,0.8]],
      pots: 3
    },
    { t: 'portico', mass: 0, edge: 21, w: 6, depth: 2.6, h: 3.6, n: 4, r: 0.17, order: 'doric', ped: 0 },
    { t: 'door', mass: 0, edge: 21, w: 1.6, h: 2.8 }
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
