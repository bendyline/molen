// George H. W. Bush Presidential Library and Museum: The George H. W. Bush Library in College Station: broad low blocks of pinkish stone, a taller centre with a wide glazed entrance under a shallow curved drum roof, and a half ring of flagpoles in front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'george_h_w_bush_presidential_library_and_museum',
  title: 'George H. W. Bush Presidential Library and Museum',
  anchor: [-96.3531201,30.59631208],
  heading: 0,
  description: 'The George H. W. Bush Library in College Station: broad low blocks of pinkish stone, a taller centre with a wide glazed entrance under a shallow curved drum roof, and a half ring of flagpoles in front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-52.98,-12.86],[-47.07,-12.86],[-47.07,-3.87],[-53.24,-3.87],[-52.73,51.65],[-15.97,51.39],[-16.49,-4.64],[-20.86,-4.64],[-21.11,-12.86],[47.51,-13.37],[47.51,-18.51],[53.16,-18.51],[52.91,-43.96],[47.51,-43.96],[47.51,-47.81],[20.78,-47.56],[20.78,-51.93],[-43.22,-51.16],[-43.22,-46.79],[-53.24,-46.79]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'c99d7f', trim: 'e2c9ae', roof: 'b4a596', base: 'a5826c', glass: '33444c', door: '2c3438' },
  mat: { wall: 'stone_sandstone', roof: 'membrane', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 10,
      floors: 2,
      face: { style: 'modern', bay: 7, w: 2.6, h: 0.55, lights: [3,2], edge: 1.5, frame: 'a98d78' },
      base: { h: 0.8 },
      courses: [1],
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [-32.15,20,31.7,36,0] },
      h: 14,
      floors: [9,5],
      face: {
        style: 'modern',
        bay: 6,
        w: 2.6,
        h: 0.55,
        lights: [3,2],
        edge: 1.5,
        frame: 'a98d78',
        rows: { "0": 'blank', "1": 'blank' }
      },
      faces: { "1": 'blank' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 },
      y: 0.02
    },
    {
      of: { circle: [-31,20,13,32,0] },
      y: 14,
      h: 2.6,
      floors: 1,
      face: { style: 'ribbon' },
      cornice: 'band',
      roof: { type: 'saucer', rise: 3.4 }
    },
    {
      of: { rect: [24.5,-31.5,39,25,0] },
      y: 10,
      h: 4,
      floors: 1,
      face: { style: 'ribbon' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'relief', mass: 1, edge: 1, w: 19, y: 0, h: 8, d: 0.2, slot: 'glass', color: '2e3a40' },
    { t: 'box', at: [-15.6,0,10.5], size: [0.5,8,0.5], slot: 'trim', color: 'e2c9ae' },
    { t: 'box', at: [-15.6,0,14.3], size: [0.5,8,0.5], slot: 'trim', color: 'e2c9ae' },
    { t: 'box', at: [-15.6,0,18.1], size: [0.5,8,0.5], slot: 'trim', color: 'e2c9ae' },
    { t: 'box', at: [-15.6,0,21.9], size: [0.5,8,0.5], slot: 'trim', color: 'e2c9ae' },
    { t: 'box', at: [-15.6,0,25.7], size: [0.5,8,0.5], slot: 'trim', color: 'e2c9ae' },
    { t: 'box', at: [-15.6,0,29.5], size: [0.5,8,0.5], slot: 'trim', color: 'e2c9ae' },
    { t: 'box', at: [-15.5,8,20], size: [0.9,1.6,21], slot: 'trim', color: 'e2c9ae' },
    { t: 'box', at: [-15.2,10.6,20], size: [0.2,0.9,13], slot: 'trim', color: '8c6a56' },
    { t: 'canopy', mass: 1, edge: 1, w: 13, depth: 3.4, y: 5.2, color: 'd8bda4' },
    { t: 'flag', at: [-6,0], y: 0, h: 15 },
    { t: 'flag', at: [2,4], y: 0, h: 15 },
    { t: 'flag', at: [6,11], y: 0, h: 15 },
    { t: 'flag', at: [8,20], y: 0, h: 15 },
    { t: 'flag', at: [6,29], y: 0, h: 15 },
    { t: 'flag', at: [2,36], y: 0, h: 15 },
    { t: 'flag', at: [-6,40], y: 0, h: 15 }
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
