// Escondido Public Library: The public library of Escondido, California, built around 1980: white stucco walls with slanting tops edged in red tile, a tall arched opening beside the entrance and a high triangular wall behind it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'escondido_public_library',
  title: 'Escondido Public Library',
  anchor: [-117.0797284,33.1209126],
  heading: 0.537139,
  description: 'The public library of Escondido, California, built around 1980: white stucco walls with slanting tops edged in red tile, a tall arched opening beside the entrance and a high triangular wall behind it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-32.39,-2.55],[-34.41,-2.58],[-34.3,17.27],[36.47,17.21],[36.53,-0.5],[34.73,-0.41],[34.62,-8.05],[22.74,-8.13],[22.69,-24.17],[-32.38,-24.08]]
    }
  ],
  parts: []
};

const design = {
  front: 8,
  tone: { wall: 'e8e3dc', wall2: 'e2d3cb', trim: 'a9523b', roof: 'b8b0a4', base: 'a8a197', glass: '2b3237', door: '4a4a48' },
  mat: { wall: 'stucco', wall2: 'stucco', trim: 'tile_ceramic', roof: 'membrane', base: 'concrete_plain' },
  masses: [
    {
      of: 'plan',
      h: 4.9,
      floors: 1,
      face: { style: 'modern', bay: 6.2, w: 3.4, h: 0.42, sillAt: 0.26, lights: [3,1] },
      faces: { "8": 'blank' },
      base: { h: 0.3 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5, coping: 'a9523b' }
    },
    {
      of: { rect: [-2,8,52,10,0] },
      y: 4.9,
      h: 1.9,
      floors: 1,
      face: { style: 'ribbon', h: 0.5, sillAt: 0.3 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 16, over: 0.5, color: 'a99d90' }
    }
  ],
  parts: [
    {
      t: 'sheet',
      slot: 'wall',
      color: 'e8e3dc',
      faces: [
        [[22.7,-1,-24.5],[22.7,5.6,-24.5],[9.5,11.2,-24.5],[-5.4,8,-24.5],[-32.4,5.6,-24.5],[-32.4,-1,-24.5]],
        [[22.7,4.9,-1],[22.7,5.6,-1],[9.5,11.2,-1],[-5.4,8,-1],[-32.4,5.6,-1],[-32.4,4.9,-1]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'e8e3dc',
      faces: [
        [[22.7,-1,-24.5],[22.7,5.6,-24.5],[22.7,5.6,-1],[22.7,-1,-1]],
        [[-32.4,-1,-24.5],[-32.4,5.6,-24.5],[-32.4,5.6,-1],[-32.4,-1,-1]]
      ]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: 'b0a496',
      faces: [
        [[22.7,5.6,-24.5],[9.5,11.2,-24.5],[9.5,11.2,-1],[22.7,5.6,-1]],
        [[9.5,11.2,-24.5],[-5.4,8,-24.5],[-5.4,8,-1],[9.5,11.2,-1]],
        [[-5.4,8,-24.5],[-32.4,5.6,-24.5],[-32.4,5.6,-1],[-5.4,8,-1]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'a9523b',
      faces: [
        [[22.7,5.55,-24.7],[9.5,11.149999999999999,-24.7],[9.5,11.5,-24.7],[22.7,5.8999999999999995,-24.7]],
        [[9.5,11.149999999999999,-24.7],[-5.4,7.95,-24.7],[-5.4,8.3,-24.7],[9.5,11.5,-24.7]],
        [[-5.4,7.95,-24.7],[-32.4,5.55,-24.7],[-32.4,5.8999999999999995,-24.7],[-5.4,8.3,-24.7]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'b45f46',
      faces: [
        [[22.7,5.8999999999999995,-24.7],[9.5,11.5,-24.7],[9.5,11.5,-24.1],[22.7,5.8999999999999995,-24.1]],
        [[9.5,11.5,-24.7],[-5.4,8.3,-24.7],[-5.4,8.3,-24.1],[9.5,11.5,-24.1]],
        [[-5.4,8.3,-24.7],[-32.4,5.8999999999999995,-24.7],[-32.4,5.8999999999999995,-24.1],[-5.4,8.3,-24.1]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall2',
      color: 'e2d3cb',
      faces: [
        [[6.4,8.6,-19],[-6,14.6,-19],[-6,5,-19],[6.4,5,-19]],
        [[6.4,8.6,-10],[-6,14.6,-10],[-6,5,-10],[6.4,5,-10]],
        [[-6,14.6,-19],[-6,14.6,-10],[-6,5,-10],[-6,5,-19]],
        [[6.4,8.6,-19],[-6,14.6,-19],[-6,14.6,-10],[6.4,8.6,-10]],
        [[6.4,8.6,-19],[6.4,8.6,-10],[6.4,5,-10],[6.4,5,-19]]
      ]
    },
    {
      t: 'window',
      edge: 8,
      x: 16.4,
      y: 0.2,
      w: 8.6,
      h: 8.6,
      head: 'round',
      lights: [5,5],
      surround: 'none',
      d: 0.4,
      trim: 'd8d0c4',
      glass: '262c30'
    },
    {
      t: 'window',
      edge: 8,
      x: 25,
      y: 0.5,
      w: 7,
      h: 2.6,
      head: 'flat',
      lights: [4,1],
      surround: 'none',
      d: 0.4,
      trim: 'd8d0c4',
      glass: '2b3237'
    },
    {
      t: 'window',
      edge: 8,
      x: 33.4,
      y: 0.5,
      w: 5,
      h: 2.4,
      head: 'flat',
      lights: [3,1],
      surround: 'none',
      d: 0.4,
      trim: 'd8d0c4',
      glass: '2b3237'
    },
    {
      t: 'window',
      edge: 8,
      x: 4.6,
      y: 0.4,
      w: 2.6,
      h: 2.5,
      head: 'flat',
      lights: [2,1],
      surround: 'none',
      d: 0.4,
      trim: 'd8d0c4',
      glass: '2b3237'
    },
    {
      t: 'window',
      edge: 8,
      x: 9.7,
      y: 0.1,
      w: 1.5,
      h: 2.6,
      head: 'flat',
      lights: [1,1],
      surround: 'none',
      d: 0.4,
      trim: 'a9523b',
      glass: '4a4a48'
    },
    {
      t: 'boxes',
      slot: 'base',
      color: 'a8a197',
      at: [[-1,0,-29.4,17,0.9,0.35],[-9.4,0,-27.2,0.35,0.9,4.4],[7.4,0,-27.2,0.35,0.9,4.4]]
    },
    { t: 'boxes', slot: 'trim', color: 'a9523b', at: [[9.7,3,-25.6,6.6,0.22,1.9,0]] },
    { t: 'canopy', edge: 5, w: 5, depth: 2.4, y: 3.1, color: 'e8e3dc', slot: 'wall' },
    { t: 'door', edge: 5, w: 3, h: 2.7, surround: 'none', lights: [3,1], color: '3f4a50' }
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
