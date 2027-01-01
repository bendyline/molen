// Gammel Estrup Manor: Gammel Estrup, a moated Renaissance manor in Djursland: red brick ranges round a court, octagonal corner towers, stepped gables with pale bands, a gateway through the middle of the front, steep red tile roofs and copper spires behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'gammel_estrup_manor',
  title: 'Gammel Estrup Manor',
  anchor: [10.34452439,56.43789602],
  heading: -77.471,
  description: 'Gammel Estrup, a moated Renaissance manor in Djursland: red brick ranges round a court, octagonal corner towers, stepped gables with pale bands, a gateway through the middle of the front, steep red tile roofs and copper spires behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 32,
  tone: { wall: '98584a', trim: 'ddd6c6', roof: 'a85c42', base: '8a7a6c', door: '3a2c22' },
  mat: { wall: 'brick', roof: 'tile_flat', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [0.45000000000000107,-7.3,42.3,11.4,0] },
      h: 13,
      floors: [4.4,4.4,4.2],
      face: { style: 'georgian', bay: 3.4, w: 1.15, h: 0.56, lights: [2,3], surround: 'flat', frame: 'e8e4da', trim: 'b8a892' },
      courses: [1,2],
      cornice: 'simple',
      corniceColor: 'ddd6c6',
      base: { h: 0.8, color: '8a7a6c' },
      roof: { type: 'gable', pitch: 48, dir: 0, verge: 'stepped', over: 0.1 }
    },
    {
      of: { rect: [-14.4,7.800000000000001,12.2,21.6,0] },
      h: 12.2,
      floors: 3,
      face: { style: 'georgian', bay: 3.4, w: 1.15, h: 0.56, lights: [2,3], surround: 'flat', frame: 'e8e4da', trim: 'b8a892' },
      courses: [1],
      cornice: 'simple',
      base: { h: 0.8, color: '8a7a6c' },
      roof: { type: 'gable', pitch: 48, dir: 90, verge: 'stepped', over: 0.1 },
      y: 0.02
    },
    {
      of: { rect: [16,8.15,11.200000000000001,22.3,0] },
      h: 12.4,
      floors: 3,
      face: { style: 'georgian', bay: 3.4, w: 1.15, h: 0.56, lights: [2,3], surround: 'flat', frame: 'e8e4da', trim: 'b8a892' },
      courses: [1],
      cornice: 'simple',
      base: { h: 0.8, color: '8a7a6c' },
      roof: { type: 'gable', pitch: 48, dir: 90, verge: 'stepped', over: 0.1 },
      y: 0.04
    },
    {
      of: { circle: [-23.2,-13.4,4.3,8,22.5] },
      h: 18,
      floors: [4.4,4.6,4.6,4.4],
      face: {
        style: 'arched',
        bay: 3.4,
        w: 1.1,
        h: 0.56,
        lights: [2,3],
        surround: 'flat',
        frame: 'e8e4da',
        trim: 'b8a892',
        n: 1
      },
      courses: [2,3],
      cornice: 'corbel',
      corniceColor: '98584a',
      base: { h: 0.8, color: '8a7a6c' },
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.8, gap: 0.6, h: 0.5 }, coping: 'ddd6c6' }
    },
    {
      of: { circle: [23.3,-14.9,4.3,8,22.5] },
      h: 18,
      floors: [4.4,4.6,4.6,4.4],
      face: {
        style: 'arched',
        bay: 3.4,
        w: 1.1,
        h: 0.56,
        lights: [2,3],
        surround: 'flat',
        frame: 'e8e4da',
        trim: 'b8a892',
        n: 1
      },
      courses: [2,3],
      cornice: 'corbel',
      corniceColor: '98584a',
      base: { h: 0.8, color: '8a7a6c' },
      roof: { type: 'flat', parapet: 1, crenel: { w: 0.8, gap: 0.6, h: 0.5 }, coping: 'ddd6c6' }
    },
    {
      of: { rect: [3.05,-11.725,8.9,5.449999999999999,0] },
      h: 15,
      floors: [4.4,4.4,3.2,3],
      face: { style: 'georgian', bay: 2.8, w: 1.15, h: 0.56, lights: [2,3], surround: 'flat', frame: 'e8e4da', trim: 'b8a892' },
      courses: [1,2,3],
      cornice: 'none',
      base: { h: 0.8, color: '8a7a6c' },
      roof: { type: 'gable', pitch: 52, dir: 90, verge: 'stepped' },
      y: 0.06
    },
    {
      of: { circle: [-5.6,7.3,2.5,8,22.5] },
      h: 19.5,
      floors: 5,
      face: { style: 'slits' },
      cornice: 'classical',
      corniceColor: 'ddd6c6',
      base: false,
      roof: { type: 'bell', rise: 3.6, color: '5a8a7a', finial: 'spire' }
    },
    {
      of: { circle: [9.3,-0.2,2.5,8,22.5] },
      h: 19.5,
      floors: 5,
      face: { style: 'slits' },
      cornice: 'classical',
      corniceColor: 'ddd6c6',
      base: false,
      roof: { type: 'bell', rise: 3.6, color: '5a8a7a', finial: 'spire' }
    }
  ],
  parts: [
    { t: 'door', mass: 5, edge: 2, w: 2.8, h: 3.8, head: 'round', surround: 'arch', steps: 0, color: '2a2420' },
    { t: 'box', at: [0.8499999999999996,15.4,-14.569999999999999], size: [0.55,0.8500000000000001,0.1], color: 'ddd6c6' },
    { t: 'box', at: [1.9499999999999997,15.4,-14.569999999999999], size: [0.55,2.225,0.1], color: 'ddd6c6' },
    { t: 'box', at: [3.05,15.4,-14.569999999999999], size: [0.55,3.6,0.1], color: 'ddd6c6' },
    { t: 'box', at: [4.15,15.4,-14.569999999999999], size: [0.55,2.225,0.1], color: 'ddd6c6' },
    { t: 'box', at: [5.25,15.4,-14.569999999999999], size: [0.55,0.8500000000000001,0.1], color: 'ddd6c6' },
    { t: 'gable', mass: 0, edge: 2, x: 34.5, w: 5.6, h: 4, rise: 3, window: true },
    {
      t: 'chimneys',
      at: [[-15,-7,22,1.1,1.1],[-7,-7,22.4,1.1,1.1],[13,-7,22.4,1.1,1.1],[18,-7,22,1.1,1.1],[-14.4,6,20.6,1,1],[-14.4,14,20.6,1,1],[16,6,20.2,1,1],[16,14,20.2,1,1]]
    }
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
