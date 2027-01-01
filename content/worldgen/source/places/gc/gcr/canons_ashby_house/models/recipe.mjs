// Canons Ashby House: Canons Ashby House: a courtyard manor of dark ironstone on the garden side and red brick to the road, with a taller cream square tower with stone quoins, tall sash windows, canted bays at the road corners and big chimney stacks.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'canons_ashby_house',
  title: 'Canons Ashby House',
  anchor: [-1.157794,52.15112777],
  heading: 42.614,
  description: 'Canons Ashby House: a courtyard manor of dark ironstone on the garden side and red brick to the road, with a taller cream square tower with stone quoins, tall sash windows, canted bays at the road corners and big chimney stacks.',
  estimates: ["Outline and wall positions follow the mapped building and 6 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    { ring: [[16.56,-14.43],[-16.76,-14.39],[-16.77,-4.93],[-2.52,-4.6],[16.54,-4.72]] },
    { ring: [[-13.29,8.05],[-2.38,7.72],[-2.52,-4.6],[-13.26,-4.92]] },
    { ring: [[1.22,14.62],[16.52,14.47],[16.55,7.48],[1.11,7.74]] },
    { ring: [[16.55,7.48],[16.54,-4.72],[8.12,-4.67],[8.26,7.65]] },
    { ring: [[-16.79,8.03],[-16.8,14.52],[-5.52,14.59],[-5.62,7.71]] },
    { ring: [[-5.62,7.71],[-5.52,14.59],[1.22,14.62],[1.11,7.74]] }
  ]
};

const design = {
  ground: false,
  tone: { wall: '8f8168', trim: 'cbb48c', roof: '55565a', base: '7b6e58', glass: '2f363e', door: '4a3626', wall2: 'a86450' },
  mat: { wall: 'stone_sandstone', wall2: 'brick', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: 'part:0',
      h: 10.4,
      floors: 3,
      slot: 'wall2',
      face: {
        style: 'tudor',
        bay: 3.6,
        w: 1.5,
        h: 0.62,
        head: 'flat',
        surround: 'flat',
        lights: [3,4],
        trim: 'cbb48c',
        frame: 'ded6c4'
      },
      base: { h: 0.8 },
      courses: [1,2],
      cornice: 'simple',
      roof: { type: 'hip', pitch: 26, over: 0.35 }
    },
    {
      of: 'part:1',
      h: 10,
      floors: 3,
      face: {
        style: 'tudor',
        bay: 3.3,
        w: 1.5,
        h: 0.62,
        head: 'flat',
        surround: 'flat',
        lights: [3,4],
        trim: 'cbb48c',
        frame: 'ded6c4'
      },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 26 }
    },
    {
      of: 'part:2',
      h: 11,
      floors: 3,
      face: {
        style: 'tudor',
        bay: 3.3,
        w: 1.5,
        h: 0.62,
        head: 'flat',
        surround: 'flat',
        lights: [3,4],
        trim: 'cbb48c',
        frame: 'ded6c4',
        rows: { "0": { h: 0.45 } }
      },
      base: { h: 0.9 },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 0.7,
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: 'part:3',
      h: 7,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 3.3,
        w: 1.5,
        h: 0.62,
        head: 'flat',
        surround: 'flat',
        lights: [3,4],
        trim: 'cbb48c',
        frame: 'ded6c4'
      },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 28 }
    },
    {
      of: 'part:4',
      h: 10,
      floors: 3,
      face: {
        style: 'tudor',
        bay: 3.3,
        w: 1.5,
        h: 0.62,
        head: 'flat',
        surround: 'flat',
        lights: [3,4],
        trim: 'cbb48c',
        frame: 'ded6c4'
      },
      base: { h: 0.9 },
      courses: [1,2],
      cornice: 'simple',
      roof: { type: 'hip', pitch: 26, over: 0.35 }
    },
    {
      of: 'part:5',
      grow: 0.4,
      h: 16,
      floors: 4,
      color: 'ded0aa',
      face: {
        style: 'tudor',
        bay: 2.6,
        w: 1.7,
        h: 0.5,
        head: 'flat',
        surround: 'hood',
        lights: [3,2],
        trim: 'cbb48c',
        rows: { "0": { n: 1, w: 1.2 } }
      },
      quoins: '8f8168',
      courses: [1,2,3],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1, coping: 'b5a27e' },
      y: 0.02
    },
    { of: 'part:2', grow: -2, y: 11.6, h: 0.4, floors: 1, face: 'blank', roof: { type: 'hip', pitch: 24 } }
  ],
  parts: [
    {
      t: 'bay',
      mass: 0,
      edge: 2,
      x: 3.1999999999999993,
      w: 4.6,
      depth: 1.3,
      y: 0,
      h: 9.4,
      floors: 3,
      shape: 'cant',
      roof: 'flat'
    },
    { t: 'bay', mass: 0, edge: 2, x: 29.8, w: 4.6, depth: 1.3, y: 0, h: 9.4, floors: 3, shape: 'cant', roof: 'flat' },
    { t: 'door', mass: 5, edge: 0, w: 1.4, h: 2.7, surround: 'pediment' },
    {
      t: 'chimneys',
      at: [[6,11,17,2.4,1],[13,9,16,1.6,1],[-10,-10,15.6,1.4,1.4],[2,-10,15.6,1.4,1.4],[11,-10,14.6,1.4,1],[-10,3,14,1.6,1]],
      color: '8a5646'
    },
    { t: 'finial', at: [-2,11], y: 15.95, h: 2, kind: 'vane' }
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
