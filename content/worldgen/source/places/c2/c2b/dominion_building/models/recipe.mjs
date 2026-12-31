// Dominion Building: Thirteen-storey Edwardian tower on Victory Square: buff terracotta base and crown around a red brick shaft, a heavy cornice and a tall red mansard with rows of dormers.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dominion_building',
  title: 'Dominion Building',
  anchor: [-123.10970114,49.28298008],
  heading: -75.256,
  description: 'Thirteen-storey Edwardian tower on Victory Square: buff terracotta base and crown around a red brick shaft, a heavy cornice and a tall red mansard with rows of dormers.',
  estimates: ["Outline and wall positions follow the mapped building and 5 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    {
      ring: [[5.35,-3.36],[3.55,-0.27],[-5.21,-5.22],[-3.41,-8.31],[-12.58,-13.35],[-26.61,9.88],[-25.11,13.31],[5.41,13.73],[12.44,0.62]]
    },
    { ring: [[-12.1,-4.61],[-15.2,0.43],[-5.55,5.75],[-2.82,0.8]] },
    { ring: [[12.67,-15.36],[-5.31,-25.53],[-12.58,-13.35],[5.35,-3.36]] },
    { ring: [[19.52,-11.53],[12.44,0.62],[5.41,13.73],[14.06,13.68],[26.69,-7.98]] },
    { ring: [[12.67,-15.36],[5.35,-3.36],[10.77,-0.36],[17.9,-12.31]] }
  ]
};

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'a4503a', wall2: 'c48f52', trim: 'd6ac78', roof: 'ad5344', base: '9a7a5c', glass: '2f3a42', door: '3a2a20' },
  mat: { wall: 'brick', wall2: 'stone_sandstone', roof: 'metal_painted', trim: 'stone_sandstone' },
  masses: [
    {
      of: 'part:0',
      h: 9,
      floors: [5,4],
      slot: 'wall2',
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.4,
        h: 0.6,
        lights: [1,2],
        surround: 'lintel',
        trim: 'dcb98a',
        frame: 'e8e0d0',
        rows: { "0": { style: 'shop', bay: 4.4, w: 3 } }
      },
      cornice: 'band',
      roof: { type: 'none' }
    },
    {
      of: 'part:0',
      y: 9,
      h: 25.6,
      floors: 8,
      face: { style: 'georgian', bay: 3, w: 1.4, h: 0.6, lights: [1,2], surround: 'lintel', trim: 'dcb98a', frame: 'e8e0d0' },
      quoins: 'c48f52',
      pilasters: { bay: 9, w: 1.2, d: 0.2, color: 'c48f52' },
      roof: { type: 'none' }
    },
    {
      of: 'part:0',
      y: 34.6,
      h: 6,
      floors: [2.6,3.4],
      slot: 'wall2',
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.4,
        h: 0.6,
        lights: [1,2],
        surround: 'lintel',
        trim: 'dcb98a',
        frame: 'e8e0d0',
        rows: { "1": { style: 'arched', w: 1.7, h: 0.7 } }
      },
      courses: [1],
      cornice: 'classical',
      corniceScale: 2,
      dentils: true,
      roof: { type: 'mansard', lower: 2.6, lowerRise: 8.4, deck: true, over: 0.3 }
    },
    { of: 'part:1', y: 49, h: 2.6, face: 'blank', roof: { type: 'flat', parapet: 0.4 } },
    {
      of: 'part:2',
      h: 15.6,
      floors: 4,
      face: { style: 'georgian', bay: 3, w: 1.4, h: 0.6, lights: [1,2], surround: 'lintel', trim: 'dcb98a', frame: 'e8e0d0' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: 'part:3',
      h: 10,
      floors: 2,
      slot: 'wall2',
      face: { style: 'georgian', bay: 3, w: 1.4, h: 0.6, lights: [1,2], surround: 'lintel', trim: 'dcb98a', frame: 'e8e0d0' },
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: 'part:4',
      h: 10,
      floors: 2,
      face: { style: 'georgian', bay: 3, w: 1.4, h: 0.6, lights: [1,2], surround: 'lintel', trim: 'dcb98a', frame: 'e8e0d0' },
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    { t: 'dormers', mass: 2, edges: 'all', bay: 3.2, w: 1.5, h: 2.1, in: 0.4, roof: 'round' },
    { t: 'door', mass: 0, edge: 1, w: 2.6, h: 4, head: 'round', surround: 'arch' }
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
