// Kellie's Castle: Kellie's Castle near Batu Gajah, the mansion a Scottish planter left unfinished in 1926: a tall square brick tower with rows of arched openings under wide flat eaves, a two-storey wing with a whitewashed arcade on the upper floor, a small eight-sided corner tower, and roofless plastered rooms behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kellie_s_castle',
  title: 'Kellie\'s Castle',
  anchor: [101.08776935,4.47447134],
  heading: -40.60129465,
  description: 'Kellie\'s Castle near Batu Gajah, the mansion a Scottish planter left unfinished in 1926: a tall square brick tower with rows of arched openings under wide flat eaves, a two-storey wing with a whitewashed arcade on the upper floor, a small eight-sided corner tower, and roofless plastered rooms behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 8,
  tone: { wall: 'b98a6c', wall2: 'cda865', trim: 'c79d82', roof: '7b5a48', base: 'a57e66', glass: '2f2723', door: '3a2c24' },
  mat: { wall: 'brick', wall2: 'stucco', trim: 'stucco', roof: 'membrane', base: 'brick' },
  masses: [
    {
      of: { ring: [[-16.6,-2],[-16.6,15.2],[11.2,14.8],[10.9,-2]] },
      h: 4.6,
      floors: 1,
      slot: 'wall2',
      color: 'cda865',
      face: {
        bay: 3.4,
        w: 1.7,
        h: 0.66,
        head: 'round',
        surround: 'arch',
        trim: 'dcbd82',
        sill: false,
        lights: [1,1],
        glass: '2f2723'
      },
      courses: true,
      cornice: 'simple',
      corniceColor: 'dcbd82',
      roof: { type: 'flat', parapet: 0.9, color: 'a58a6d', coping: 'dcbd82', crenel: { w: 0.5, gap: 1.9, h: 0.5 } }
    },
    {
      of: { rect: [-4.35,-4.4,33.9,8.4,-1] },
      y: 0.02,
      h: 9.4,
      floors: [4.9,4.5],
      face: {
        bay: 2.75,
        w: 1.35,
        h: 0.6,
        head: 'round',
        surround: 'arch',
        trim: 'cfa588',
        sill: false,
        lights: [1,1],
        glass: '2f2723',
        rows: { "1": { h: 0.58, w: 1.2 } }
      },
      base: { h: 0.9 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 0.7,
      roof: {
        type: 'flat',
        parapet: 0.8,
        crenel: { w: 0.55, gap: 1.7, h: 0.6, t: 0.4 },
        thick: 0.4,
        coping: 'c49a7e',
        color: '8f7564'
      }
    },
    {
      of: { rect: [-8.3,-8.66,17.4,0.7,-1] },
      y: 5,
      h: 4.3,
      floors: 1,
      slot: 'trim',
      color: 'e3dfd3',
      face: {
        bay: 1.9,
        w: 1.05,
        h: 0.62,
        head: 'round',
        surround: 'arch',
        trim: 'efece3',
        sill: false,
        lights: [1,1],
        glass: '2f2723'
      },
      cornice: 'classical',
      corniceScale: 0.6,
      corniceColor: 'efece3',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [6.9,3.6,8.4,11.4,-1] },
      y: 0.02,
      h: 9,
      floors: [4.7,4.3],
      slot: 'wall2',
      color: 'cda865',
      face: {
        bay: 2.8,
        w: 1.5,
        h: 0.6,
        head: 'round',
        surround: 'arch',
        trim: 'dcbd82',
        sill: false,
        lights: [1,1],
        glass: '2f2723'
      },
      courses: [1],
      cornice: 'simple',
      corniceColor: 'dcbd82',
      roof: { type: 'flat', parapet: 1, color: '9b8468', coping: 'dcbd82', crenel: { w: 0.6, gap: 1.8, h: 0.7 } }
    },
    {
      of: { rect: [16.6,-10.45,8.2,8.9,-1] },
      y: 0.02,
      h: 19.6,
      floors: [4.4,3.1,3.5,3.3,2.7,2.6],
      face: {
        bay: 99,
        w: 1.15,
        h: 0.62,
        head: 'round',
        surround: 'arch',
        trim: 'cfa588',
        sill: false,
        lights: [1,1],
        glass: '2f2723',
        n: 2,
        rows: {
          "0": { w: 1.5, h: 0.7, sillAt: 0.02 },
          "2": { h: 0.68 },
          "4": { n: 2, w: 0.7, h: 0.5 },
          "5": { n: 3, w: 0.75, h: 0.56, head: 'flat' }
        }
      },
      base: { h: 0.9 },
      courses: [1,2,3,4,5],
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 9, over: 1.2, trim: '6d4b3b', color: '7b5a48', thick: 0.3 }
    },
    {
      of: { circle: [-20,-7.2,3,8,22.5] },
      y: 0.02,
      h: 11.2,
      floors: [4.9,6.3],
      face: {
        bay: 99,
        w: 1,
        h: 0.5,
        head: 'round',
        surround: 'arch',
        trim: 'cfa588',
        sill: false,
        lights: [1,1],
        glass: '2f2723',
        n: 1
      },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 9, over: 0.9, trim: '6d4b3b', color: '7b5a48', thick: 0.3 }
    }
  ],
  parts: [
    {
      near: 2,
      t: 'rods',
      slot: 'trim',
      color: '6d4b3b',
      lines: [
        [[20.2,18.4,-14.9],[20.2,19.38,-15.85],0.07],
        [[18.76,18.4,-14.9],[18.76,19.38,-15.85],0.07],
        [[17.32,18.4,-14.9],[17.32,19.38,-15.85],0.07],
        [[15.88,18.4,-14.9],[15.88,19.38,-15.85],0.07],
        [[14.44,18.4,-14.9],[14.44,19.38,-15.85],0.07],
        [[13,18.4,-14.9],[13,19.38,-15.85],0.07],
        [[20.7,18.4,-6.45],[21.65,19.38,-6.45],0.07],
        [[20.7,18.4,-8.05],[21.65,19.38,-8.05],0.07],
        [[20.7,18.4,-9.65],[21.65,19.38,-9.65],0.07],
        [[20.7,18.4,-11.25],[21.65,19.38,-11.25],0.07],
        [[20.7,18.4,-12.85],[21.65,19.38,-12.85],0.07],
        [[20.7,18.4,-14.45],[21.65,19.38,-14.45],0.07],
        [[13,18.4,-6],[13,19.38,-5.05],0.07],
        [[14.44,18.4,-6],[14.44,19.38,-5.05],0.07],
        [[15.88,18.4,-6],[15.88,19.38,-5.05],0.07],
        [[17.32,18.4,-6],[17.32,19.38,-5.05],0.07],
        [[18.76,18.4,-6],[18.76,19.38,-5.05],0.07],
        [[20.2,18.4,-6],[20.2,19.38,-5.05],0.07],
        [[12.5,18.4,-14.45],[11.55,19.38,-14.45],0.07],
        [[12.5,18.4,-12.85],[11.55,19.38,-12.85],0.07],
        [[12.5,18.4,-11.25],[11.55,19.38,-11.25],0.07],
        [[12.5,18.4,-9.65],[11.55,19.38,-9.65],0.07],
        [[12.5,18.4,-8.05],[11.55,19.38,-8.05],0.07],
        [[12.5,18.4,-6.45],[11.55,19.38,-6.45],0.07]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'wall',
      color: 'c4977a',
      faces: [
        [[18.1,11.5,-15.65],[15.1,11.5,-15.65],[15.1,14.8,-15.65],[18.1,14.8,-15.65]],
        [[18.1,11.5,-14.9],[18.1,11.5,-15.65],[18.1,14.8,-15.65],[18.1,14.8,-14.9]],
        [[15.1,11.5,-14.9],[15.1,11.5,-15.65],[15.1,14.8,-15.65],[15.1,14.8,-14.9]],
        [[18.1,11.5,-14.9],[15.1,11.5,-14.9],[15.1,11.5,-15.65],[18.1,11.5,-15.65]],
        [[18.2,15.1,-14.9],[15,15.1,-14.9],[15,14.8,-15.8],[18.2,14.8,-15.8]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '2f2723',
      faces: [
        [[17.86,12.4,-15.73],[17.24,12.4,-15.73],[17.24,13.9,-15.73],[17.282,14.055,-15.73],[17.395,14.168,-15.73],[17.55,14.21,-15.73],[17.705,14.168,-15.73],[17.818,14.055,-15.73],[17.86,13.9,-15.73]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '2f2723',
      faces: [
        [[16.91,12.4,-15.73],[16.29,12.4,-15.73],[16.29,13.9,-15.73],[16.332,14.055,-15.73],[16.445,14.168,-15.73],[16.6,14.21,-15.73],[16.755,14.168,-15.73],[16.868,14.055,-15.73],[16.91,13.9,-15.73]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '2f2723',
      faces: [
        [[15.96,12.4,-15.73],[15.34,12.4,-15.73],[15.34,13.9,-15.73],[15.382,14.055,-15.73],[15.495,14.168,-15.73],[15.65,14.21,-15.73],[15.805,14.168,-15.73],[15.918,14.055,-15.73],[15.96,13.9,-15.73]]
      ]
    },
    {
      near: 2,
      t: 'rods',
      slot: 'trim',
      color: '6d4b3b',
      lines: [
        [[17.8,10.6,-14.95],[17.8,11.5,-15.6],0.1],
        [[16.6,10.6,-14.95],[16.6,11.5,-15.6],0.1],
        [[15.4,10.6,-14.95],[15.4,11.5,-15.6],0.1]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'wall',
      color: 'c4977a',
      faces: [
        [[21.45,11.5,-8.95],[21.45,11.5,-11.95],[21.45,14.8,-11.95],[21.45,14.8,-8.95]],
        [[20.7,11.5,-8.95],[21.45,11.5,-8.95],[21.45,14.8,-8.95],[20.7,14.8,-8.95]],
        [[20.7,11.5,-11.95],[21.45,11.5,-11.95],[21.45,14.8,-11.95],[20.7,14.8,-11.95]],
        [[20.7,11.5,-8.95],[20.7,11.5,-11.95],[21.45,11.5,-11.95],[21.45,11.5,-8.95]],
        [[20.7,15.1,-8.85],[20.7,15.1,-12.05],[21.6,14.8,-12.05],[21.6,14.8,-8.85]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '2f2723',
      faces: [
        [[21.53,12.4,-9.19],[21.53,12.4,-9.81],[21.53,13.9,-9.81],[21.53,14.055,-9.768],[21.53,14.168,-9.655],[21.53,14.21,-9.5],[21.53,14.168,-9.345],[21.53,14.055,-9.232],[21.53,13.9,-9.19]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '2f2723',
      faces: [
        [[21.53,12.4,-10.14],[21.53,12.4,-10.76],[21.53,13.9,-10.76],[21.53,14.055,-10.718],[21.53,14.168,-10.605],[21.53,14.21,-10.45],[21.53,14.168,-10.295],[21.53,14.055,-10.182],[21.53,13.9,-10.14]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '2f2723',
      faces: [
        [[21.53,12.4,-11.09],[21.53,12.4,-11.71],[21.53,13.9,-11.71],[21.53,14.055,-11.668],[21.53,14.168,-11.555],[21.53,14.21,-11.4],[21.53,14.168,-11.245],[21.53,14.055,-11.132],[21.53,13.9,-11.09]]
      ]
    },
    {
      near: 2,
      t: 'rods',
      slot: 'trim',
      color: '6d4b3b',
      lines: [
        [[20.75,10.6,-9.25],[21.4,11.5,-9.25],0.1],
        [[20.75,10.6,-10.45],[21.4,11.5,-10.45],0.1],
        [[20.75,10.6,-11.65],[21.4,11.5,-11.65],0.1]
      ]
    },
    { near: 2, t: 'balustrade', mass: 2, edges: [2], y: 0.05, d: 0.35, kind: 'stone', color: 'e3dfd3' },
    {
      t: 'portal',
      mass: 1,
      edge: 2,
      x: 8.5,
      w: 4.4,
      h: 5,
      d: 1.6,
      doorW: 2.2,
      doorH: 3.8,
      head: 'round',
      rise: 0,
      color: 'c4977a',
      doorColor: '2f2723'
    },
    { near: 1, t: 'flag', at: [2,10,-5], h: 6.4, color: 'c8312f' },
    { near: 1, t: 'flag', at: [-4,10,-5], h: 6.4, color: 'e0b93c' },
    { t: 'boxes', slot: 'wall', color: 'b28468', at: [[10.6,9.3,-4.6,3.6,3.2,5.4,-1]] }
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
