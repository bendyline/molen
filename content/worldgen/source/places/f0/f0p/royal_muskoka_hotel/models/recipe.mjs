// Royal Muskoka Hotel: The Royal Muskoka Hotel on its rocky island in Lake Rosseau, burned in 1952: a long cream range with red hip roofs, a broad central pavilion with tiers of galleries, two slim square towers and end pavilions.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'royal_muskoka_hotel',
  title: 'Royal Muskoka Hotel',
  anchor: [-79.587503,45.192744],
  heading: 0,
  description: 'The Royal Muskoka Hotel on its rocky island in Lake Rosseau, burned in 1952: a long cream range with red hip roofs, a broad central pavilion with tiers of galleries, two slim square towers and end pavilions.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -13.4,
    z: -54.4,
    step: 6,
    nx: 8,
    h: [-7.7,-8.4,-9.1,-9.9,-10.7,-10.8,-10.8,-10.8,-6.5,-7.4,-8.3,-9.5,-10.7,-10.8,-10.8,-10.8,-5.3,-6.3,-7.4,-8.7,-10,-10.4,-10.7,-10.8,-4,-5.3,-6.5,-7.8,-9.1,-9.9,-10.6,-10.8,-2.7,-4.1,-5.4,-6.7,-8,-9,-10,-10.4,-1.3,-2.7,-4.1,-5.4,-6.7,-7.9,-9.1,-9.8,-0.1,-1.4,-2.7,-4.1,-5.6,-6.9,-8.1,-9.2,0.9,-0.2,-1.4,-3,-4.7,-6,-7.3,-8.5,1.9,1,-0.1,-1.9,-3.8,-5.1,-6.4,-7.8,2.6,1.5,0.3,-1.2,-2.8,-4.4,-5.9,-7.5,3.4,2.1,0.8,-0.5,-1.9,-3.7,-5.4,-7.2,4.2,2.7,1.2,-0.2,-1.7,-3.5,-5.4,-7.1,5,3.3,1.7,0,-1.7,-3.5,-5.4,-7.1,5.3,3.4,1.6,-0.2,-2,-3.8,-5.6,-7.3,5.2,3.1,1.1,-0.7,-2.4,-4.2,-6,-7.6,5.1,2.9,0.8,-1,-2.8,-4.6,-6.4,-7.9,4.7,2.7,0.8,-1,-2.8,-4.8,-6.8,-8.4,4.3,2.5,0.7,-1,-2.8,-5,-7.3,-8.8,3.5,1.9,0.3,-1.5,-3.3,-5.7,-8.1,-9.4,2.7,1.3,-0.1,-1.9,-3.7,-6.3,-8.9,-10]
  }
};

const design = {
  deg: -90,
  tone: { wall: 'ddd5c0', trim: 'ece8dc', roof: '8a5446', base: '8c867a', glass: '2f3a40', door: '4a3a2c' },
  mat: { wall: 'wood_painted_lap', roof: 'shingle_cedar' },
  masses: [
    {
      of: { rect: [0,0,26,13,-90] },
      h: 11.5,
      floors: 3,
      face: { style: 'georgian', bay: 3, w: 1.2, h: 0.58, lights: [2,2], surround: 'flat', trim: 'f0ece0', frame: '5a5248' },
      base: { h: 1.4, out: 0.2, color: '8c867a' },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 30, over: 0.9 }
    },
    {
      of: { apse: [6.5,0,10,-90,10,1] },
      y: 0.02,
      h: 11,
      floors: 3,
      face: { style: 'georgian', bay: 3, w: 1.2, h: 0.58, lights: [2,2], surround: 'flat', trim: 'f0ece0', frame: '5a5248' },
      base: { h: 1.4, out: 0.2, color: '8c867a' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 1.6 }
    },
    {
      of: { rect: [-2,25,25,13,-90] },
      h: 9.6,
      floors: 3,
      face: { style: 'georgian', bay: 3, w: 1.2, h: 0.58, lights: [2,2], surround: 'flat', trim: 'f0ece0', frame: '5a5248' },
      base: { h: 1.4, out: 0.2, color: '8c867a' },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 30, over: 0.9 },
      y: 0.02
    },
    {
      of: { rect: [-2,-25,25,13,-90] },
      h: 9.6,
      floors: 3,
      face: { style: 'georgian', bay: 3, w: 1.2, h: 0.58, lights: [2,2], surround: 'flat', trim: 'f0ece0', frame: '5a5248' },
      base: { h: 1.4, out: 0.2, color: '8c867a' },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 30, over: 0.9 },
      y: 0.02
    },
    {
      of: { rect: [1,43,13,13,-90] },
      h: 11,
      floors: 3,
      face: { style: 'georgian', bay: 3, w: 1.2, h: 0.58, lights: [2,2], surround: 'flat', trim: 'f0ece0', frame: '5a5248' },
      base: { h: 1.4, out: 0.2, color: '8c867a' },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 38, over: 0.9 },
      y: 0.03
    },
    {
      of: { rect: [1,-43,13,13,-90] },
      h: 11,
      floors: 3,
      face: { style: 'georgian', bay: 3, w: 1.2, h: 0.58, lights: [2,2], surround: 'flat', trim: 'f0ece0', frame: '5a5248' },
      base: { h: 1.4, out: 0.2, color: '8c867a' },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 38, over: 0.9 },
      y: 0.03
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [3,13.5],
      deg: -90,
      w: 5,
      d: 5,
      h: 20,
      stages: [5,1.2],
      belfry: { n: 2, w: 1.2, h: 2 },
      top: 'pyramid',
      topH: 4,
      topColor: '8a5446',
      color: 'ddd5c0'
    },
    {
      t: 'tower',
      at: [3,-13.5],
      deg: -90,
      w: 5,
      d: 5,
      h: 20,
      stages: [5,1.2],
      belfry: { n: 2, w: 1.2, h: 2 },
      top: 'pyramid',
      topH: 4,
      topColor: '8a5446',
      color: 'ddd5c0'
    },
    {
      t: 'veranda',
      mass: 2,
      edges: [0],
      y: 0,
      depth: 2.8,
      h: 3.4,
      bay: 3,
      r: 0.13,
      order: 'square',
      color: 'ece8dc',
      rail: 1,
      roof: '8a5446'
    },
    {
      t: 'veranda',
      mass: 3,
      edges: [0],
      y: 0,
      depth: 2.8,
      h: 3.4,
      bay: 3,
      r: 0.13,
      order: 'square',
      color: 'ece8dc',
      rail: 1,
      roof: '8a5446'
    },
    {
      t: 'veranda',
      mass: 2,
      edges: [0],
      y: 3.6,
      depth: 2.8,
      h: 3.2,
      bay: 3,
      r: 0.13,
      order: 'square',
      color: 'ece8dc',
      rail: 1,
      roof: '8a5446'
    },
    {
      t: 'veranda',
      mass: 3,
      edges: [0],
      y: 3.6,
      depth: 2.8,
      h: 3.2,
      bay: 3,
      r: 0.13,
      order: 'square',
      color: 'ece8dc',
      rail: 1,
      roof: '8a5446'
    },
    {
      t: 'wall',
      path: [[6.5,12],[11.09,11.09],[14.99,8.49],[17.59,4.59],[18.5,0],[17.59,-4.59],[14.99,-8.49],[11.09,-11.09],[6.5,-12]],
      h: 0.3,
      y: 1.4,
      thick: 0.5,
      color: 'ece8dc'
    },
    {
      t: 'wall',
      path: [[6.5,12],[11.09,11.09],[14.99,8.49],[17.59,4.59],[18.5,0],[17.59,-4.59],[14.99,-8.49],[11.09,-11.09],[6.5,-12]],
      h: 0.3,
      y: 4.7,
      thick: 0.5,
      color: 'ece8dc'
    },
    {
      t: 'wall',
      path: [[6.5,12],[11.09,11.09],[14.99,8.49],[17.59,4.59],[18.5,0],[17.59,-4.59],[14.99,-8.49],[11.09,-11.09],[6.5,-12]],
      h: 0.3,
      y: 8,
      thick: 0.5,
      color: 'ece8dc'
    },
    {
      t: 'rods',
      color: 'ece8dc',
      near: 1,
      lines: [
        [[6.5,0,12],[6.5,8.2,12],0.16],
        [[11.09,0,11.09],[11.09,8.2,11.09],0.16],
        [[14.99,0,8.49],[14.99,8.2,8.49],0.16],
        [[17.59,0,4.59],[17.59,8.2,4.59],0.16],
        [[18.5,0,0],[18.5,8.2,0],0.16],
        [[17.59,0,-4.59],[17.59,8.2,-4.59],0.16],
        [[14.99,0,-8.49],[14.99,8.2,-8.49],0.16],
        [[11.09,0,-11.09],[11.09,8.2,-11.09],0.16],
        [[6.5,0,-12],[6.5,8.2,-12],0.16]
      ]
    },
    { t: 'dormers', mass: 2, edge: 0, n: 5, w: 1.8, h: 1.5, roof: 'gable' },
    { t: 'dormers', mass: 3, edge: 0, n: 5, w: 1.8, h: 1.5, roof: 'gable' },
    { t: 'flag', at: [2,0], y: 15, h: 6 },
    { t: 'chimneys', at: [[-4,30,15,1,1,90],[-4,20,15,1,1,90],[-4,-20,15,1,1,90],[-4,-30,15,1,1,90]], color: '8a6a5a' }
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
