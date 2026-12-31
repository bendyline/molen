// Vilnius University Library: The library of Vilnius University on Universiteto street: a long pale plastered three-storey wing of the old university with buttresses on one side and a steep red tile roof, entered through a stone portal with a gilded bronze door of reliefs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'vilnius_university_library',
  title: 'Vilnius University Library',
  anchor: [25.28766798,54.68285117],
  heading: -1.332,
  description: 'The library of Vilnius University on Universiteto street: a long pale plastered three-storey wing of the old university with buttresses on one side and a steep red tile roof, entered through a stone portal with a gilded bronze door of reliefs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[21.35,9.93],[22.12,7.01],[16.1,5.67],[18.21,-3.27],[18.24,-4.65],[18.8,-6.18],[18.87,-9.12],[7.31,-9.22],[7.2,-4.56],[1.67,-4.51],[1.54,-6.25],[0.33,-6.27],[0.46,-4.54],[-5.59,-4.51],[-5.55,-6.24],[-6.76,-6.09],[-6.8,-4.54],[-8.87,-4.42],[-9,-6.14],[-10.21,-6.17],[-10.25,-4.45],[-15.6,-4.39],[-15.73,-6.13],[-16.94,-6.16],[-16.98,-4.43],[-22.16,-4.38],[-22.49,9.43]]
    }
  ],
  parts: []
};

const design = {
  front: 25,
  ground: false,
  tone: { wall: 'dfd3b6', trim: 'eee8d8', roof: 'a25b45', base: 'a89e8a', glass: '35424a', door: 'b08a3e', gold: 'c7a04a' },
  mat: { wall: 'stucco', roof: 'tile_ceramic', trim: 'stucco', base: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 12.6,
      floors: [4.6,4.2,3.8],
      face: { style: 'georgian', bay: 3.4, w: 1.4, h: 0.6, lights: [2,3], surround: 'hood', trim: 'eee8d8', frame: 'e8e4d6' },
      base: { h: 0.9, out: 0.12 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'gable', pitch: 38, over: 0.4, maxGable: 20 }
    }
  ],
  parts: [
    { t: 'relief', mass: 0, edge: 25, w: 5.2, y: 0, h: 5.4, d: 0.5, color: 'cfc4a8' },
    { t: 'front', mass: 0, edge: 25, shape: 'triangle', w: 5.6, h: 1.4, thick: 0.4, y: 5.4 },
    { t: 'relief', mass: 0, edge: 25, w: 3.2, y: 0.5, h: 4.3, d: 0.62, color: '2f2a24' },
    { t: 'relief', mass: 0, edge: 25, x: 6.24, w: 1.24, y: 0.5, h: 3.3, d: 0.72, color: 'a9822f' },
    { t: 'relief', near: 2, mass: 0, edge: 25, x: 6.24, w: 0.85, y: 0.75, h: 0.55, d: 0.8, color: 'd3ad55' },
    { t: 'relief', near: 2, mass: 0, edge: 25, x: 6.24, w: 0.85, y: 1.55, h: 0.55, d: 0.8, color: 'd3ad55' },
    { t: 'relief', near: 2, mass: 0, edge: 25, x: 6.24, w: 0.85, y: 2.35, h: 0.55, d: 0.8, color: 'd3ad55' },
    { t: 'relief', near: 2, mass: 0, edge: 25, x: 6.24, w: 0.85, y: 3, h: 0.55, d: 0.8, color: 'd3ad55' },
    { t: 'relief', mass: 0, edge: 25, x: 7.5600000000000005, w: 1.24, y: 0.5, h: 3.3, d: 0.72, color: 'a9822f' },
    {
      t: 'relief',
      near: 2,
      mass: 0,
      edge: 25,
      x: 7.5600000000000005,
      w: 0.85,
      y: 0.75,
      h: 0.55,
      d: 0.8,
      color: 'd3ad55'
    },
    {
      t: 'relief',
      near: 2,
      mass: 0,
      edge: 25,
      x: 7.5600000000000005,
      w: 0.85,
      y: 1.55,
      h: 0.55,
      d: 0.8,
      color: 'd3ad55'
    },
    {
      t: 'relief',
      near: 2,
      mass: 0,
      edge: 25,
      x: 7.5600000000000005,
      w: 0.85,
      y: 2.35,
      h: 0.55,
      d: 0.8,
      color: 'd3ad55'
    },
    { t: 'relief', near: 2, mass: 0, edge: 25, x: 7.5600000000000005, w: 0.85, y: 3, h: 0.55, d: 0.8, color: 'd3ad55' },
    { t: 'relief', mass: 0, edge: 25, w: 2.6, y: 3.9, h: 0.85, d: 0.74, color: 'c19a40' },
    { t: 'chimneys', at: [[-14,2,19,1,0.8],[-2,2,19,1,0.8],[10,2,19,1,0.8]], color: 'cfc4a8' }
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
