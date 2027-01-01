// Royal Armouries Museum: The Royal Armouries in Leeds on the Aire waterfront: stepped flat-roofed blocks of banded grey stone with narrow windows, and the tall octagonal glass tower of the Hall of Steel with its small lantern.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'royal_armouries_museum',
  title: 'Royal Armouries Museum',
  anchor: [-1.53227567,53.79187821],
  heading: 77.062,
  description: 'The Royal Armouries in Leeds on the Aire waterfront: stepped flat-roofed blocks of banded grey stone with narrow windows, and the tall octagonal glass tower of the Hall of Steel with its small lantern.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-28.06,43.9],[47.55,44.08],[47.38,29.03],[33.34,28.69],[33.22,13.46],[25.73,13.01],[25.92,-21.7],[27.41,-21.9],[27.39,-43.07],[1.8,-43.52],[1.67,-36.68],[-1.58,-36.7],[-2.03,-22.15],[-12.94,-21.93],[-13.19,-10.59],[-28.15,-10.05],[-27.49,17.8],[-32.72,17.68],[-36.85,13.66],[-42.38,13.29],[-47.52,17.54],[-47.87,23.79],[-42.53,28.09],[-36.54,28.02],[-32.6,23.5],[-27.56,23.57]]
    }
  ],
  parts: []
};

const design = {
  front: 15,
  ground: false,
  tone: { wall: '7e8084', wall2: '55595f', trim: 'bcbcb6', base: '6a6a68', roof: '55585c', glass: '587880', door: '2a2e32' },
  mat: { wall: 'stone_granite', wall2: 'metal_painted', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 17,
      floors: [4.5,4.2,4.2,4.1],
      base: { h: 1.2, out: 0.15 },
      courses: [1,2,3],
      cornice: 'modern',
      face: { style: 'modern', bay: 4.4, w: 1.1, h: 0.7, sillAt: 0.15 },
      faces: { "9": { style: 'curtain', bay: 1.6 }, "15": { style: 'curtain', bay: 2.2 } },
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { ring: [[-6,-6],[-26,-6],[-26,11],[-6,11]] },
      y: 17.02,
      h: 7,
      floors: 2,
      slot: 'wall2',
      face: { style: 'modern', bay: 4.4, w: 1.1, h: 0.7, sillAt: 0.15 },
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { ring: [[22,16],[-22,16],[-22,40],[22,40]] },
      y: 17.02,
      h: 5,
      floors: 1,
      face: { style: 'modern', bay: 4.4, w: 1.1, h: 0.7, sillAt: 0.15 },
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { ring: [[25,-41],[3,-41],[3,-16],[25,-16]] },
      y: 17.02,
      h: 8,
      floors: 2,
      face: { style: 'modern', bay: 4.4, w: 1.1, h: 0.7, sillAt: 0.15 },
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { ring: [[14,-6],[-8,-6],[-8,12],[14,12]] },
      y: 17.02,
      h: 3.4,
      color: '6e8a92',
      face: { style: 'curtain', bay: 1.6 },
      cornice: 'band',
      roof: { type: 'hip', pitch: 12 }
    },
    {
      of: { circle: [-39.8,20.7,9,8,22.5] },
      h: 9,
      floors: 2,
      face: { style: 'modern', bay: 4.4, w: 1.1, h: 0.7, sillAt: 0.15 },
      base: { h: 1, out: 0.25 },
      courses: [1],
      cornice: 'modern',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [-39.8,20.7,8.4,8,22.5] },
      y: 9,
      h: 22,
      floors: 5,
      slot: 'wall2',
      color: '8fb4bc',
      face: { style: 'curtain', bay: 1.5, frame: 'd0d6d6', glass: '6f98a2' },
      courses: [1,2,3,4],
      cornice: 'modern',
      corniceScale: 1.6,
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { circle: [-39.8,20.7,5,8,22.5] },
      y: 31,
      h: 4.6,
      face: { style: 'ribbon', h: 0.55 },
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { circle: [-39.8,20.7,3.8,8,22.5] },
      y: 35.6,
      h: 1.4,
      color: 'bcbcb6',
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [2.2], h: 0.55, out: 0.07, color: 'bcbcb6', near: 1 },
    { t: 'bands', mass: 0, ys: [5.6], h: 0.55, out: 0.07, color: 'bcbcb6', near: 1 },
    { t: 'bands', mass: 0, ys: [9.8], h: 0.55, out: 0.07, color: 'bcbcb6', near: 1 },
    { t: 'bands', mass: 0, ys: [14], h: 0.55, out: 0.07, color: 'bcbcb6', near: 1 },
    { t: 'bands', mass: 0, ys: [16], h: 0.55, out: 0.07, color: 'bcbcb6', near: 1 },
    { t: 'bands', mass: 5, ys: [2.4,4,6,7.6], h: 0.5, out: 0.08, color: 'bcbcb6', near: 1 },
    { t: 'fins', mass: 0, edge: 0, n: 9, depth: 0.7, w: 1.6, y: 0, h: 17, color: '9a9ca0' },
    { t: 'door', mass: 0, edge: 0, u: 0.6, w: 4, h: 3.6, head: 'flat', steps: 1 }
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
