// Museum of Bags and Purses: The Museum of Bags and Purses on the Herengracht: a broad dark brick canal house over a pale stone ground floor with arched openings and dark green doors, a carved stone centre bay with a pediment, tall white windows and two red banners.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museum_of_bags_and_purses',
  title: 'Museum of Bags and Purses',
  anchor: [4.89673881,52.3652706],
  heading: -17.103,
  description: 'The Museum of Bags and Purses on the Herengracht: a broad dark brick canal house over a pale stone ground floor with arched openings and dark green doors, a carved stone centre bay with a pediment, tall white windows and two red banners.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[13.52,-5.19],[10.63,-5.12],[10.49,-8.98],[-1.17,-8.95],[-1.2,-13.16],[-2.54,-13.18],[-2.44,-11.63],[-4.15,-10.43],[-4.09,-8.13],[-3.03,-7.23],[-3.1,-5.15],[-12.09,-5.06],[-11.96,-6.73],[-10.71,-7.69],[-10.84,-10.97],[-11.96,-11.69],[-12.06,-13.25],[-13.21,-13.22],[-13.39,13.43],[13.54,13.32]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 18,
  tone: { wall: '6a4638', trim: 'e6e0d2', base: 'b9b4a8', roof: '4a4e56', glass: '333e48', door: '1f3a2c', wall2: 'cbc2ac' },
  mat: { wall: 'brick', wall2: 'stone_sandstone', roof: 'slate', base: 'stone_ashlar' },
  masses: [
    {
      of: 'plan',
      h: 15,
      floors: [3.8,4.2,4,3],
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.55,
        h: 0.74,
        lights: [2,4],
        trim: 'e6e0d2',
        rows: { "0": 'blank', "3": { h: 0.62, lights: [2,3] } }
      },
      faces: { "0": 'blank', "17": 'blank', "19": 'blank' },
      base: false,
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'hip', pitch: 34, over: 0.3 }
    },
    {
      of: { ring: [[-13.2,13.6],[13.5,13.6],[13.5,13.1],[-13.2,13.1]] },
      h: 3.8,
      floors: 1,
      slot: 'wall2',
      color: 'bcb7ab',
      face: { style: 'arched', bay: 3, w: 1.8, h: 0.76, sillAt: 0.06, head: 'segment', surround: 'arch', trim: 'ded8ca' },
      faces: { "1": 'blank', "2": 'blank', "3": 'blank' },
      base: { h: 0.5, out: 0.1 },
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[-1.55,13.55],[1.85,13.55],[1.85,13.1],[-1.55,13.1]] },
      y: 3.8,
      h: 11.2,
      floors: [4.2,4,3],
      slot: 'wall2',
      face: { style: 'georgian', bay: 3, n: 1, w: 1.55, h: 0.72, surround: 'pediment', trim: 'e6e0d2' },
      faces: { "1": 'blank', "2": 'blank', "3": 'blank' },
      base: false,
      quoins: true,
      cornice: 'classical',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'front', mass: 2, edge: 0, shape: 'triangle', h: 1.6, thick: 0.4 },
    { t: 'door', mass: 1, edge: 0, w: 1.7, h: 3, head: 'segment', steps: 2 },
    { t: 'boxes', slot: 'trim', color: 'b8322a', at: [[-7.4,5,13.75,0.75,4.6,0.1],[7.7,5,13.75,0.75,4.6,0.1]] },
    { t: 'chimneys', at: [[-9,0,20,1,0.7],[9,0,20,1,0.7]] },
    { t: 'sign', at: [7,13.54], deg: 0, y: 4.05, h: 0.45, text: 'MUSEUM OF BAGS & PURSES', color: 'd9b45a', w: 6 },
    { t: 'sign', at: [-7,13.54], deg: 0, y: 4.05, h: 0.45, text: 'TASSENMUSEUM HENDRIKJE', color: 'd9b45a', w: 6 }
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
