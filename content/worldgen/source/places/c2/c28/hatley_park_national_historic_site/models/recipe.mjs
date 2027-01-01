// Hatley Park National Historic Site: Stone mansion with a tall battlemented middle tower and stair turret, half-timbered gables on the wings and a terrace toward the garden.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hatley_park_national_historic_site',
  title: 'Hatley Park National Historic Site',
  anchor: [-123.47271778,48.4344666],
  heading: -16.699,
  description: 'Stone mansion with a tall battlemented middle tower and stair turret, half-timbered gables on the wings and a terrace toward the garden.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 7,
  ground: false,
  tone: { wall: 'b4ae9d', trim: 'cfc6ac', roof: '565d66', base: '8f8a7c', glass: '37404a', door: '4a3526' },
  mat: { wall: 'stone_granite', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-15.8,0.6,26,13.6,0] },
      h: 7.6,
      floors: 2,
      face: { style: 'tudor', bay: 3.2, w: 1.5, h: 0.6, head: 'flat', lights: [3,3], surround: 'flat', frame: 'e4ded0' },
      courses: true,
      cornice: 'simple',
      roof: { type: 'gable', pitch: 48, over: 0.5, verge: 'board' }
    },
    {
      of: { rect: [17.6,1.2,22,13,0] },
      h: 7.6,
      floors: 2,
      face: { style: 'tudor', bay: 3.2, w: 1.5, h: 0.6, head: 'flat', lights: [3,3], surround: 'flat', frame: 'e4ded0' },
      courses: true,
      cornice: 'simple',
      roof: { type: 'gable', pitch: 48, over: 0.5, verge: 'board' }
    },
    {
      of: { rect: [-21.2,-0.6,9.4,17.4,0] },
      h: 7.8,
      floors: 2,
      face: { style: 'tudor', bay: 3.2, w: 1.5, h: 0.6, head: 'flat', lights: [3,3], surround: 'flat', frame: 'e4ded0' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 50, dir: 90, over: 0.6 }
    },
    {
      of: { rect: [22,-1.4,9,18,0] },
      h: 7.8,
      floors: 2,
      face: { style: 'tudor', bay: 3.2, w: 1.5, h: 0.6, head: 'flat', lights: [3,3], surround: 'flat', frame: 'e4ded0' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 50, dir: 90, over: 0.6 }
    },
    {
      of: { rect: [1,1.2,13.6,15,0] },
      h: 18.6,
      floors: [4.6,4.2,4.2,5.6],
      face: { style: 'tudor', bay: 3.8, w: 2, h: 0.6, head: 'flat', lights: [3,3], surround: 'flat', frame: 'e4ded0' },
      courses: true,
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.9, gap: 0.8, h: 0.9 }, color: '7d776b' }
    },
    {
      of: { rect: [-4.2,3,5,6,0] },
      h: 23.4,
      floors: [4.6,4.2,4.2,5,5.4],
      face: { style: 'tudor', bay: 4.5, w: 1, h: 0.6, head: 'flat', lights: [3,3], surround: 'flat', frame: 'e4ded0' },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.9, gap: 0.8, h: 0.9 }, color: '7d776b' }
    }
  ],
  parts: [
    {
      t: 'bay',
      mass: 4,
      edge: 0,
      u: 0.56,
      w: 7.4,
      depth: 3,
      shape: 'cant',
      h: 12.6,
      floors: 3,
      roof: { type: 'flat', parapet: 0.8, crenel: { w: 0.6, gap: 0.5, h: 0.6 } },
      face: { style: 'tudor', bay: 99, n: 1, w: 2.1, h: 0.62, head: 'flat', lights: [3,3], surround: 'flat', frame: 'e4ded0' }
    },
    { t: 'sheet', slot: 'wall', color: 'e4ded0', faces: [[[-25.9,7.8,8.25],[-16.5,7.8,8.25],[-21.2,13.4,8.25]]] },
    {
      t: 'sheet',
      slot: 'trim',
      color: '5a3b2c',
      faces: [[[-26.3,7.7,8.45],[-21.2,13.6,8.45],[-21.2,12.9,8.45],[-25.4,7.7,8.45]]]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '5a3b2c',
      faces: [[[-16.1,7.7,8.45],[-21.2,13.6,8.45],[-21.2,12.9,8.45],[-17,7.7,8.45]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '5a3b2c',
      faces: [[[-24.14,7.8,8.35],[-23.9,7.8,8.35],[-23.9,9.74,8.35],[-24.14,9.74,8.35]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '5a3b2c',
      faces: [[[-22.448,7.8,8.35],[-22.208,7.8,8.35],[-22.208,11.756,8.35],[-22.448,11.756,8.35]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '5a3b2c',
      faces: [[[-20.192,7.8,8.35],[-19.952,7.8,8.35],[-19.952,11.756,8.35],[-20.192,11.756,8.35]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '5a3b2c',
      faces: [[[-18.5,7.8,8.35],[-18.26,7.8,8.35],[-18.26,9.74,8.35],[-18.5,9.74,8.35]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '5a3b2c',
      faces: [[[-25.5,7.8,8.37],[-16.9,7.8,8.37],[-16.9,8.15,8.37],[-25.5,8.15,8.37]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '37404a',
      faces: [[[-22.6,8.4,8.41],[-21.6,8.4,8.41],[-21.6,9.9,8.41],[-22.6,9.9,8.41]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '37404a',
      faces: [[[-20.8,8.4,8.41],[-19.8,8.4,8.41],[-19.8,9.9,8.41],[-20.8,9.9,8.41]]]
    },
    { t: 'sheet', slot: 'wall', color: 'e4ded0', faces: [[[17.5,7.8,7.75],[26.5,7.8,7.75],[22,13.2,7.75]]] },
    { t: 'sheet', slot: 'trim', color: '5a3b2c', faces: [[[17.1,7.7,7.95],[22,13.4,7.95],[22,12.7,7.95],[18,7.7,7.95]]] },
    { t: 'sheet', slot: 'trim', color: '5a3b2c', faces: [[[26.9,7.7,7.95],[22,13.4,7.95],[22,12.7,7.95],[26,7.7,7.95]]] },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '5a3b2c',
      faces: [[[19.18,7.8,7.85],[19.42,7.8,7.85],[19.42,9.66,7.85],[19.18,9.66,7.85]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '5a3b2c',
      faces: [[[20.8,7.8,7.85],[21.04,7.8,7.85],[21.04,11.604,7.85],[20.8,11.604,7.85]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '5a3b2c',
      faces: [[[22.96,7.8,7.85],[23.2,7.8,7.85],[23.2,11.604,7.85],[22.96,11.604,7.85]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '5a3b2c',
      faces: [[[24.58,7.8,7.85],[24.82,7.8,7.85],[24.82,9.66,7.85],[24.58,9.66,7.85]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '5a3b2c',
      faces: [[[17.9,7.8,7.87],[26.1,7.8,7.87],[26.1,8.15,7.87],[17.9,8.15,7.87]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '37404a',
      faces: [[[20.6,8.4,7.91],[21.6,8.4,7.91],[21.6,9.9,7.91],[20.6,9.9,7.91]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '37404a',
      faces: [[[22.4,8.4,7.91],[23.4,8.4,7.91],[23.4,9.9,7.91],[22.4,9.9,7.91]]]
    },
    { near: 1, t: 'box', slot: 'wall', at: [-13.6,7.4,6], size: [2.6,2.6,2.6] },
    { near: 1, t: 'box', slot: 'wall', at: [-9,7.4,6], size: [2.6,2.6,2.6] },
    { near: 1, t: 'sheet', slot: 'wall', color: 'e4ded0', faces: [[[-15,10,7.45],[-12.2,10,7.45],[-13.6,11.9,7.45]]] },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '5a3b2c',
      faces: [[[-15.4,9.9,7.65],[-13.6,12.1,7.65],[-13.6,11.4,7.65],[-14.5,9.9,7.65]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '5a3b2c',
      faces: [[[-11.8,9.9,7.65],[-13.6,12.1,7.65],[-13.6,11.4,7.65],[-12.7,9.9,7.65]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '5a3b2c',
      faces: [[[-14.56,10,7.55],[-14.32,10,7.55],[-14.32,10.46,7.55],[-14.56,10.46,7.55]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '5a3b2c',
      faces: [[[-14.056,10,7.55],[-13.816,10,7.55],[-13.816,11.144,7.55],[-14.056,11.144,7.55]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '5a3b2c',
      faces: [[[-13.384,10,7.55],[-13.144,10,7.55],[-13.144,11.144,7.55],[-13.384,11.144,7.55]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '5a3b2c',
      faces: [[[-12.88,10,7.55],[-12.64,10,7.55],[-12.64,10.46,7.55],[-12.88,10.46,7.55]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '5a3b2c',
      faces: [[[-14.6,10,7.57],[-12.6,10,7.57],[-12.6,10.35,7.57],[-14.6,10.35,7.57]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '37404a',
      faces: [[[-15,10.6,7.61],[-14,10.6,7.61],[-14,12.1,7.61],[-15,12.1,7.61]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '37404a',
      faces: [[[-13.2,10.6,7.61],[-12.2,10.6,7.61],[-12.2,12.1,7.61],[-13.2,12.1,7.61]]]
    },
    { near: 1, t: 'sheet', slot: 'wall', color: 'e4ded0', faces: [[[-10.4,10,7.45],[-7.6,10,7.45],[-9,11.9,7.45]]] },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '5a3b2c',
      faces: [[[-10.8,9.9,7.65],[-9,12.1,7.65],[-9,11.4,7.65],[-9.9,9.9,7.65]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '5a3b2c',
      faces: [[[-7.2,9.9,7.65],[-9,12.1,7.65],[-9,11.4,7.65],[-8.1,9.9,7.65]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '5a3b2c',
      faces: [[[-9.96,10,7.55],[-9.72,10,7.55],[-9.72,10.46,7.55],[-9.96,10.46,7.55]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '5a3b2c',
      faces: [[[-9.456,10,7.55],[-9.216,10,7.55],[-9.216,11.144,7.55],[-9.456,11.144,7.55]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '5a3b2c',
      faces: [[[-8.784,10,7.55],[-8.544,10,7.55],[-8.544,11.144,7.55],[-8.784,11.144,7.55]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '5a3b2c',
      faces: [[[-8.28,10,7.55],[-8.04,10,7.55],[-8.04,10.46,7.55],[-8.28,10.46,7.55]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '5a3b2c',
      faces: [[[-10,10,7.57],[-8,10,7.57],[-8,10.35,7.57],[-10,10.35,7.57]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '37404a',
      faces: [[[-10.4,10.6,7.61],[-9.4,10.6,7.61],[-9.4,12.1,7.61],[-10.4,12.1,7.61]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '37404a',
      faces: [[[-8.6,10.6,7.61],[-7.6,10.6,7.61],[-7.6,12.1,7.61],[-8.6,12.1,7.61]]]
    },
    { near: 1, t: 'sheet', slot: 'wall', color: 'e4ded0', faces: [[[11.6,8.4,7.85],[14.4,8.4,7.85],[13,10.6,7.85]]] },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '5a3b2c',
      faces: [[[11.2,8.3,8.05],[13,10.8,8.05],[13,10.1,8.05],[12.1,8.3,8.05]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '5a3b2c',
      faces: [[[14.8,8.3,8.05],[13,10.8,8.05],[13,10.1,8.05],[13.9,8.3,8.05]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '5a3b2c',
      faces: [[[12.04,8.4,7.95],[12.28,8.4,7.95],[12.28,8.98,7.95],[12.04,8.98,7.95]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '5a3b2c',
      faces: [[[12.544,8.4,7.95],[12.784,8.4,7.95],[12.784,9.772,7.95],[12.544,9.772,7.95]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '5a3b2c',
      faces: [[[13.216,8.4,7.95],[13.456,8.4,7.95],[13.456,9.772,7.95],[13.216,9.772,7.95]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '5a3b2c',
      faces: [[[13.72,8.4,7.95],[13.96,8.4,7.95],[13.96,8.98,7.95],[13.72,8.98,7.95]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '5a3b2c',
      faces: [[[12,8.4,7.97],[14,8.4,7.97],[14,8.75,7.97],[12,8.75,7.97]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '37404a',
      faces: [[[11.6,9,8.01],[12.6,9,8.01],[12.6,10.5,8.01],[11.6,10.5,8.01]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '37404a',
      faces: [[[13.4,9,8.01],[14.4,9,8.01],[14.4,10.5,8.01],[13.4,10.5,8.01]]]
    },
    { near: 1, t: 'sheet', slot: 'wall', color: 'e4ded0', faces: [[[15.6,8.4,7.85],[18.4,8.4,7.85],[17,10.6,7.85]]] },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '5a3b2c',
      faces: [[[15.2,8.3,8.05],[17,10.8,8.05],[17,10.1,8.05],[16.1,8.3,8.05]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '5a3b2c',
      faces: [[[18.8,8.3,8.05],[17,10.8,8.05],[17,10.1,8.05],[17.9,8.3,8.05]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '5a3b2c',
      faces: [[[16.04,8.4,7.95],[16.28,8.4,7.95],[16.28,8.98,7.95],[16.04,8.98,7.95]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '5a3b2c',
      faces: [[[16.544,8.4,7.95],[16.784,8.4,7.95],[16.784,9.772,7.95],[16.544,9.772,7.95]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '5a3b2c',
      faces: [[[17.216,8.4,7.95],[17.456,8.4,7.95],[17.456,9.772,7.95],[17.216,9.772,7.95]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '5a3b2c',
      faces: [[[17.72,8.4,7.95],[17.96,8.4,7.95],[17.96,8.98,7.95],[17.72,8.98,7.95]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: '5a3b2c',
      faces: [[[16,8.4,7.97],[18,8.4,7.97],[18,8.75,7.97],[16,8.75,7.97]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '37404a',
      faces: [[[15.6,9,8.01],[16.6,9,8.01],[16.6,10.5,8.01],[15.6,10.5,8.01]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '37404a',
      faces: [[[17.4,9,8.01],[18.4,9,8.01],[18.4,10.5,8.01],[17.4,10.5,8.01]]]
    },
    { t: 'chimneys', at: [[-25,-2,16.4,1.2,1.2],[-14,-1,17.2,2,1],[-9,-1,17.2,2,1],[12,0,16.6,1.2,1.2],[26,-3,16,2,1]] },
    { t: 'flag', at: [-4.2,24,3], h: 5.5, color: 'c23a32' },
    { near: 1, t: 'wall', path: [[-28,14.5],[-4,14.5]], h: 1.2, thick: 0.5, slot: 'trim' },
    { near: 1, t: 'wall', path: [[7,14.5],[29,14.5]], h: 1.2, thick: 0.5, slot: 'trim' }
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
