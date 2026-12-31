// United States Bullion Depository: Fort Knox gold vault of 1936: a plain two-tier granite block with barred windows, a low pyramid roof, guard turrets on the roof and a guard box at each corner.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'united_states_bullion_depository',
  title: 'United States Bullion Depository',
  anchor: [-85.9653178,37.8832265],
  heading: -71.565,
  description: 'Fort Knox gold vault of 1936: a plain two-tier granite block with barred windows, a low pyramid roof, guard turrets on the roof and a guard box at each corner.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 30,
  tone: { wall: 'cfcac0', trim: 'dedad1', roof: 'd6d4cd', base: 'b3aea4', glass: '4c5356', door: '33383a', gold: 'c9cdd0' },
  mat: { wall: 'stone_granite', trim: 'stone_granite', roof: 'membrane', base: 'stone_granite' },
  masses: [
    {
      of: {
        ring: [[-20.4,16.9],[-19.2,18.1],[18.6,17.6],[19.9,16.3],[19.6,-16.2],[18.4,-17.7],[6.3,-17.6],[6.3,-15.8],[-5.6,-15.8],[-5.6,-17.6],[-19,-17.4],[-20.3,-16]]
      },
      h: 7.2,
      floors: 1,
      face: { bay: 6.2, w: 1.75, h: 0.46, sillAt: 0.3, lights: [3,6], surround: 'flat', frame: '6a7072' },
      faces: {
        "0": { none: true },
        "2": { none: true },
        "4": { none: true },
        "6": { none: true },
        "7": { none: true },
        "8": { none: true },
        "10": { none: true }
      },
      base: { h: 1, out: 0.3 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 1, coping: 'dedad1', color: 'b9b6ae' }
    },
    {
      of: { rect: [-0.1,0,26,21,0] },
      y: 7.2,
      h: 4,
      floors: 1,
      face: { bay: 5, w: 1.2, h: 0.36, sillAt: 0.34, lights: [2,2], surround: 'flat', frame: '6a7072' },
      roof: { type: 'hip', pitch: 9.5, over: 0.25, trim: 'dedad1' }
    },
    {
      of: { rect: [-0.1,0,26.7,21.7,0] },
      y: 10.75,
      h: 0.5,
      floors: 1,
      face: 'blank',
      color: 'dedad1',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-16.8,13,2.7,2.7,45] },
      y: 7.2,
      h: 2.9,
      floors: 1,
      face: { bay: 9, w: 1.9, h: 0.34, sillAt: 0.56, lights: [3,1], surround: 'none' },
      color: 'e9e8e4',
      roof: { type: 'pyramid', rise: 1.1, over: 0.45, color: 'eceeee', finial: 'ball', finialH: 0.6 }
    },
    {
      of: { rect: [15.2,-14,2.7,2.7,45] },
      y: 7.2,
      h: 2.9,
      floors: 1,
      face: { bay: 9, w: 1.9, h: 0.34, sillAt: 0.56, lights: [3,1], surround: 'none' },
      color: 'e9e8e4',
      roof: { type: 'pyramid', rise: 1.1, over: 0.45, color: 'eceeee', finial: 'ball', finialH: 0.6 }
    },
    {
      of: { circle: [20.6,17.9,1.95,8,22.5] },
      h: 3.5,
      floors: 1,
      face: { bay: 9, w: 0.75, h: 0.3, sillAt: 0.5, lights: [1,1], surround: 'none', edge: 0.2 },
      color: 'd9d6ce',
      roof: { type: 'pyramid', rise: 0.9, over: 0.25, color: 'e3e3df', finial: false }
    },
    {
      of: { circle: [20.4,-18,1.95,8,22.5] },
      h: 3.5,
      floors: 1,
      face: { bay: 9, w: 0.75, h: 0.3, sillAt: 0.5, lights: [1,1], surround: 'none', edge: 0.2 },
      color: 'd9d6ce',
      roof: { type: 'pyramid', rise: 0.9, over: 0.25, color: 'e3e3df', finial: false }
    },
    {
      of: { circle: [-20.5,18.6,1.95,8,22.5] },
      h: 3.5,
      floors: 1,
      face: { bay: 9, w: 0.75, h: 0.3, sillAt: 0.5, lights: [1,1], surround: 'none', edge: 0.2 },
      color: 'd9d6ce',
      roof: { type: 'pyramid', rise: 0.9, over: 0.25, color: 'e3e3df', finial: false }
    },
    {
      of: { circle: [-21,-17.4,1.95,8,22.5] },
      h: 3.5,
      floors: 1,
      face: { bay: 9, w: 0.75, h: 0.3, sillAt: 0.5, lights: [1,1], surround: 'none', edge: 0.2 },
      color: 'd9d6ce',
      roof: { type: 'pyramid', rise: 0.9, over: 0.25, color: 'e3e3df', finial: false }
    }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [6.9], h: 0.32, out: 0.12 },
    { t: 'door', mass: 0, edge: 7, w: 3.6, h: 4.6, y: 0.5, surround: 'flat' },
    { t: 'boxes', slot: 'trim', at: [[0.35,5.6,-16.6,11.4,1.2,1.9]] },
    { near: 1, t: 'steps', mass: 0, edge: 7, n: 4, w: 8, h: 0.5, out: 1 },
    { t: 'chimneys', at: [[-10.6,8.2,13.8,1.8,1.4]], pots: 0, color: 'cfcac0' },
    { near: 1, t: 'flag', at: [0,12.6,-2], h: 5 },
    { near: 1, t: 'rods', color: '8f9496', lines: [[[9,11.2,6],[9,14.6,6],0.07],[[-6,11.2,-7],[-6,14.4,-7],0.07]] },
    { near: 2, t: 'boxes', slot: 'trim', color: 'e4e4e0', at: [[9.4,13.9,6,1.1,0.35,0.35],[-6.4,13.7,-7,1.1,0.35,0.35]] }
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
