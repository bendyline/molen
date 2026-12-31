// The Old Library, Trinity College Dublin: Long gray granite library with three rows of windows, a parapet balustrade, end pavilions and a tall slate roof over the vaulted Long Room.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'the_old_library_trinity_college_dublin',
  title: 'The Old Library, Trinity College Dublin',
  anchor: [-6.25679426,53.34394396],
  heading: 3.366,
  description: 'Long gray granite library with three rows of windows, a parapet balustrade, end pavilions and a tall slate roof over the vaulted Long Room.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '9c9a93', trim: 'bcb9b0', roof: '555a62', base: '85827a', glass: '303a44', door: '3a3430' },
  mat: { wall: 'stone_granite', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-0.5,0,64.4,14.8,0] },
      h: 16,
      floors: [5,5.6,5.4],
      face: {
        style: 'classical',
        bay: 3.3,
        w: 1.55,
        h: 0.7,
        lights: [3,5],
        surround: 'flat',
        head: 'flat',
        frame: 'd8d6ce',
        rows: { "0": { head: 'round', h: 0.72, w: 1.9, surround: 'arch' } }
      },
      base: { h: 0.8, out: 0.2 },
      courses: true,
      quoins: 'bcb9b0',
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'hip', pitch: 38, over: 0.2 }
    },
    {
      of: { rect: [36.2,0,10,19.1,0] },
      h: 16.8,
      floors: [5,5.6,5.4],
      face: {
        style: 'classical',
        bay: 3.3,
        w: 1.55,
        h: 0.7,
        lights: [3,5],
        surround: 'flat',
        head: 'flat',
        frame: 'd8d6ce',
        rows: { "0": { head: 'round', h: 0.72, w: 1.9, surround: 'arch' } }
      },
      base: { h: 0.8, out: 0.2 },
      courses: true,
      quoins: 'bcb9b0',
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'hip', pitch: 38, over: 0.2 }
    },
    {
      of: { rect: [-37.2,0,9.4,18.4,0] },
      h: 16.8,
      floors: [5,5.6,5.4],
      face: {
        style: 'classical',
        bay: 3.3,
        w: 1.55,
        h: 0.7,
        lights: [3,5],
        surround: 'flat',
        head: 'flat',
        frame: 'd8d6ce',
        rows: { "0": { head: 'round', h: 0.72, w: 1.9, surround: 'arch' } }
      },
      base: { h: 0.8, out: 0.2 },
      courses: true,
      quoins: 'bcb9b0',
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'hip', pitch: 38, over: 0.2 }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 0, edges: [0,2], y: 16.35, d: -0.1, kind: 'stone' },
    { t: 'balustrade', mass: 1, edges: [0,1,2], y: 17.15, d: -0.1, kind: 'stone' },
    { t: 'balustrade', mass: 2, edges: [0,2,3], y: 17.15, d: -0.1, kind: 'stone' },
    {
      t: 'sheet',
      slot: 'roof',
      faces: [
        [[-33,19.6,-3.2],[32,19.6,-3.2],[32,23.4,0],[-33,23.4,0]],
        [[-33,19.6,3.2],[32,19.6,3.2],[32,23.4,0],[-33,23.4,0]],
        [[-33,19.6,-3.2],[-33,23.4,0],[-33,19.6,3.2]],
        [[32,19.6,-3.2],[32,23.4,0],[32,19.6,3.2]]
      ]
    },
    {
      near: 1,
      t: 'chimneys',
      slot: 'wall',
      pots: 4,
      at: [[36.2,-4.5,22.6,1.1,2.6],[36.2,4.5,22.6,1.1,2.6],[-37.2,-4.5,22.6,1.1,2.6],[-37.2,4.5,22.6,1.1,2.6]]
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
