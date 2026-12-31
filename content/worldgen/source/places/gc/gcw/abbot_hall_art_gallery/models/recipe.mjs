// Abbot Hall Art Gallery: Grey limestone Georgian house: a two-storey centre with two canted bays round an arched doorway, lower side wings with large arched windows, and two wings behind round a court.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'abbot_hall_art_gallery',
  title: 'Abbot Hall Art Gallery',
  anchor: [-2.74405,54.3229924],
  heading: -86.82,
  description: 'Grey limestone Georgian house: a two-storey centre with two canted bays round an arched doorway, lower side wings with large arched windows, and two wings behind round a court.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '96928a', trim: 'b9b5ab', roof: '5d646a', base: '77736b', glass: '37424a', door: 'e8e6df' },
  mat: { wall: 'stone_limestone', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-0.9500000000000002,4.3,17.700000000000003,10.6,0] },
      h: 10.2,
      floors: [1.6,4.4,3.6],
      face: { style: 'georgian', bay: 3.4, w: 1.3, surround: 'flat', rows: { "0": { style: 'georgian', h: 0.5, w: 1.1 } } },
      courses: [1],
      base: { h: 0.6, out: 0.1 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { rect: [-13.299999999999999,4.3,7.199999999999999,9.4,0] },
      h: 8.4,
      floors: [1.6,6.8],
      face: { style: 'georgian', bay: 3.4, w: 1.2, rows: { "1": 'blank' } },
      faces: { "1": 'blank' },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 22, over: 0.3 }
    },
    {
      of: { rect: [12.100000000000001,4.3,8.4,9.4,0] },
      h: 8.4,
      floors: [1.6,6.8],
      face: { style: 'georgian', bay: 3.4, w: 1.2, rows: { "1": 'blank' } },
      faces: { "3": 'blank' },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 22, over: 0.3 }
    },
    {
      of: { rect: [-13.35,-4.75,7.099999999999998,8.899999999999999,0] },
      h: 8.6,
      floors: 2,
      face: { style: 'georgian', bay: 3.2, w: 1.2 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 28, over: 0.4 }
    },
    {
      of: { rect: [12.05,-4.7,8.299999999999999,8.799999999999999,0] },
      h: 8.6,
      floors: 2,
      face: { style: 'georgian', bay: 3.2, w: 1.2 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 28, over: 0.4 }
    },
    {
      of: { rect: [-0.9500000000000002,3.7,14.9,6.6,0] },
      y: 10.2,
      h: 0.5,
      floors: 1,
      face: 'blank',
      roof: { type: 'hip', pitch: 20, over: 0 }
    }
  ],
  parts: [
    { t: 'bay', mass: 0, edge: 0, x: 3.55, w: 5, depth: 1.7, h: 9.8, floors: 3, shape: 'cant', roof: 'flat' },
    {
      t: 'bay',
      mass: 0,
      edge: 0,
      x: 14.149999999999999,
      w: 5,
      depth: 1.7,
      h: 9.8,
      floors: 3,
      shape: 'cant',
      roof: 'flat'
    },
    { t: 'window', mass: 0, edge: 0, y: 5.2, w: 2, h: 3, head: 'round', surround: 'arch', lights: [3,4] },
    { t: 'door', mass: 0, edge: 0, y: 1.8, w: 1.7, h: 2.9, head: 'round', surround: 'arch' },
    { t: 'steps', mass: 0, edge: 0, n: 8, w: 4, h: 1.8, out: 2.8 },
    { t: 'window', mass: 1, edge: 0, y: 2.8, w: 3.2, h: 4.2, head: 'round', surround: 'arch', lights: [4,5] },
    { t: 'window', mass: 2, edge: 0, y: 2.8, w: 3.2, h: 4.2, head: 'round', surround: 'arch', lights: [4,5] },
    { t: 'chimneys', at: [[-8.8,2,13,1.6,0.9],[6.9,2,13,1.6,0.9]], color: '8a867e' },
    { t: 'door', mass: 0, edge: 2, w: 1.6, h: 2.8, y: 1.6, hood: 'pediment', steps: 6 }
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
