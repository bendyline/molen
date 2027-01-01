// Hotel Monteleone: Historic hotel on Royal Street in the French Quarter of New Orleans: three joined twelve- to thirteen-storey blocks in pale terracotta with arched upper windows, heavy cornices and a red sign on the roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hotel_monteleone',
  title: 'Hotel Monteleone',
  anchor: [-90.0678143,29.9542908],
  heading: -0.659381,
  description: 'Historic hotel on Royal Street in the French Quarter of New Orleans: three joined twelve- to thirteen-storey blocks in pale terracotta with arched upper windows, heavy cornices and a red sign on the roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-15.53,-9.9],[-14.69,19.89],[-4.35,19.73],[-4.5,16.58],[0.47,16.65],[0.49,4.86],[22.07,4.82],[21.82,-10.7],[7.34,-9.95]]
    },
    {
      ring: [[-14.81,38.32],[31.05,38.78],[31.21,17.04],[22,16.98],[21.92,8.86],[0.35,8.89],[0.47,16.65],[-4.5,16.58],[-4.35,19.73],[-14.69,19.89]]
    },
    { ring: [[-15.53,-9.9],[7.34,-9.95],[7.43,-17.87],[4.12,-17.92],[4.27,-40.95],[-15.86,-40.73]] }
  ],
  parts: []
};

const design = {
  front: 0,
  tone: {
    wall: 'e6dcc6',
    wall2: 'e2d8c8',
    roof: '8a857c',
    trim: 'f0e8d6',
    base: 'b8ad98',
    glass: '38434b',
    door: '4c3627',
    gold: 'c0392b'
  },
  mat: { wall: 'stone_limestone', wall2: 'stucco', roof: 'membrane', trim: 'stone_limestone', base: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 47,
      floors: [5.6,4.6,3.45,3.45,3.45,3.45,3.45,3.45,3.45,3.45,3.45,3.45],
      face: {
        style: 'classical',
        bay: 3.1,
        w: 1.35,
        h: 0.56,
        lights: [2,2],
        surround: 'flat',
        head: 'flat',
        rows: {
          "0": { style: 'shop', bay: 6, w: 4.4 },
          "1": { head: 'round', surround: 'arch', w: 1.9, h: 0.66 },
          "10": { head: 'flat', surround: 'hood' },
          "11": { head: 'round', surround: 'arch' }
        }
      },
      base: { h: 1 },
      courses: [1,2,10],
      cornice: 'classical',
      corniceScale: 1.7,
      dentils: true,
      roof: { type: 'flat', parapet: 1.2 }
    },
    {
      of: 'plan:1',
      h: 50,
      floors: [5.6,4.6,3.4,3.4,3.4,3.4,3.4,3.4,3.4,3.4,3.4,3.4,3.4],
      face: {
        style: 'classical',
        bay: 3.1,
        w: 1.35,
        h: 0.56,
        lights: [2,2],
        surround: 'flat',
        head: 'flat',
        rows: {
          "0": { style: 'shop', bay: 6, w: 4.4 },
          "1": { head: 'round', surround: 'arch', w: 1.9, h: 0.66 },
          "12": { head: 'round', surround: 'arch' }
        }
      },
      base: { h: 1 },
      courses: [1,2,11],
      cornice: 'classical',
      corniceScale: 1.7,
      dentils: true,
      roof: { type: 'flat', parapet: 1.2 }
    },
    {
      of: 'plan:2',
      h: 50,
      floors: [5.6,4.6,3.4,3.4,3.4,3.4,3.4,3.4,3.4,3.4,3.4,3.4,3.4],
      slot: 'wall2',
      face: {
        style: 'classical',
        bay: 3.4,
        w: 1.5,
        h: 0.5,
        lights: [2,2],
        surround: 'none',
        head: 'flat',
        rows: { "0": { style: 'shop', bay: 6, w: 4.4 } }
      },
      base: { h: 1 },
      courses: [1,2,11],
      cornice: 'classical',
      corniceScale: 1.2,
      roof: { type: 'flat', parapet: 1.2 }
    },
    {
      of: { rect: [6,-2,24,8,0] },
      y: 47,
      h: 5,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    { t: 'canopy', mass: 0, edge: 0, u: 0.5, w: 11, depth: 2.8, y: 4.3, thick: 0.6, color: '3d4a44' },
    { t: 'door', mass: 0, edge: 0, u: 0.5, w: 5.4, h: 3.6, lights: [4,1], surround: 'flat', color: '5a4430' },
    { t: 'bands', mass: 0, ys: [43.2], h: 0.35, out: 0.14 },
    {
      t: 'rods',
      color: '55524c',
      lines: [
        [[-8,48,-14],[-8,57.4,-14],0.12],
        [[-4.6,48,-14],[-8,55,-14],0.1],
        [[-8,48,-9],[-8,57.4,-9],0.12],
        [[-4.6,48,-9],[-8,55,-9],0.1],
        [[-8,48,-4],[-8,57.4,-4],0.12],
        [[-4.6,48,-4],[-8,55,-4],0.1],
        [[-8,48,1],[-8,57.4,1],0.12],
        [[-4.6,48,1],[-8,55,1],0.1],
        [[-8,48,6],[-8,57.4,6],0.12],
        [[-4.6,48,6],[-8,55,6],0.1],
        [[-8,48,11],[-8,57.4,11],0.12],
        [[-4.6,48,11],[-8,55,11],0.1],
        [[-8,48,16],[-8,57.4,16],0.12],
        [[-4.6,48,16],[-8,55,16],0.1],
        [[-8,52.2,-14],[-8,52.2,16],0.1],
        [[-8,57.2,-14],[-8,57.2,16],0.1]
      ]
    },
    { t: 'box', at: [-8.25,55,-5], size: [0.18,2,1.7], slot: 'trim', color: 'c0392b' },
    { t: 'box', at: [-8.25,55,-2], size: [0.18,2,1.7], slot: 'trim', color: 'c0392b' },
    { t: 'box', at: [-8.25,55,1], size: [0.18,2,1.7], slot: 'trim', color: 'c0392b' },
    { t: 'box', at: [-8.25,55,4], size: [0.18,2,1.7], slot: 'trim', color: 'c0392b' },
    { t: 'box', at: [-8.25,55,7], size: [0.18,2,1.7], slot: 'trim', color: 'c0392b' },
    { t: 'box', at: [-8.25,52.4,-11], size: [0.18,2.3,1.9], slot: 'trim', color: 'c0392b' },
    { t: 'box', at: [-8.25,52.4,-8], size: [0.18,2.3,1.9], slot: 'trim', color: 'c0392b' },
    { t: 'box', at: [-8.25,52.4,-5], size: [0.18,2.3,1.9], slot: 'trim', color: 'c0392b' },
    { t: 'box', at: [-8.25,52.4,-1.9999999999999996], size: [0.18,2.3,1.9], slot: 'trim', color: 'c0392b' },
    { t: 'box', at: [-8.25,52.4,1.0000000000000004], size: [0.18,2.3,1.9], slot: 'trim', color: 'c0392b' },
    { t: 'box', at: [-8.25,52.4,4], size: [0.18,2.3,1.9], slot: 'trim', color: 'c0392b' },
    { t: 'box', at: [-8.25,52.4,7], size: [0.18,2.3,1.9], slot: 'trim', color: 'c0392b' },
    { t: 'box', at: [-8.25,52.4,10], size: [0.18,2.3,1.9], slot: 'trim', color: 'c0392b' },
    { t: 'box', at: [-8.25,52.4,13], size: [0.18,2.3,1.9], slot: 'trim', color: 'c0392b' }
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
