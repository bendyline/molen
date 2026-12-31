// Museo Botero: The Museo Botero in La Candelaria, Bogota: a colonial mansion with white walls, a golden stone portal on the street, red tile roofs and a courtyard ringed by two floors of white arches on slim columns.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museo_botero',
  title: 'Museo Botero',
  anchor: [-74.07322221,4.59667559],
  heading: -56.31,
  description: 'The Museo Botero in La Candelaria, Bogota: a colonial mansion with white walls, a golden stone portal on the street, red tile roofs and a courtyard ringed by two floors of white arches on slim columns.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 5,
  ground: false,
  tone: { wall: 'eeebe2', trim: 'f6f3ea', roof: 'a85438', base: 'a89878', glass: '2c2824', door: '3a2418' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [0,-12,44,16,0] },
      h: 8.6,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 4.4,
        w: 1.3,
        h: 0.5,
        sillAt: 0.25,
        surround: 'flat',
        trim: '3a2a20',
        frame: '3a2a20',
        lights: [2,3]
      },
      base: { h: 0.6, color: 'a89878' },
      courses: [1],
      cornice: 'eaves',
      corniceColor: '5a3a28',
      roof: { type: 'hip', pitch: 23, over: 0.8 }
    },
    {
      of: { rect: [0,13.3,43,14.6,0] },
      h: 8.6,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 4.4,
        w: 1.3,
        h: 0.5,
        sillAt: 0.25,
        surround: 'flat',
        trim: '3a2a20',
        frame: '3a2a20',
        lights: [2,3]
      },
      base: { h: 0.6, color: 'a89878' },
      courses: [1],
      cornice: 'eaves',
      corniceColor: '5a3a28',
      roof: { type: 'hip', pitch: 23, over: 0.8 },
      y: 0.02
    },
    {
      of: { rect: [-15.5,1,13,11,0] },
      h: 8.6,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 4.4,
        w: 1.3,
        h: 0.5,
        sillAt: 0.25,
        surround: 'flat',
        trim: '3a2a20',
        frame: '3a2a20',
        lights: [2,3]
      },
      base: { h: 0.6, color: 'a89878' },
      courses: [1],
      cornice: 'eaves',
      corniceColor: '5a3a28',
      roof: { type: 'hip', pitch: 23, over: 0.8, dir: 90 },
      y: 0.04
    },
    {
      of: { rect: [13,1,18,11,0] },
      h: 8.6,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 4.4,
        w: 1.3,
        h: 0.5,
        sillAt: 0.25,
        surround: 'flat',
        trim: '3a2a20',
        frame: '3a2a20',
        lights: [2,3]
      },
      base: { h: 0.6, color: 'a89878' },
      courses: [1],
      cornice: 'eaves',
      corniceColor: '5a3a28',
      roof: { type: 'hip', pitch: 23, over: 0.8, dir: 90 },
      y: 0.06
    },
    { of: { rect: [-2.5,-3.88,12.8,0.1,0] }, h: 8.6, hidden: true },
    { of: { rect: [-2.5,5.88,12.8,0.1,0] }, h: 8.6, hidden: true },
    { of: { rect: [-8.88,1,0.1,9.6,0] }, h: 8.6, hidden: true },
    { of: { rect: [3.88,1,0.1,9.6,0] }, h: 8.6, hidden: true }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 4,
      edge: 0,
      depth: 0,
      y: 0,
      h: 4,
      bay: 2.6,
      w: 2.1,
      open: 3.4,
      thick: 0.35,
      color: 'f6f3ea',
      roof: 0
    },
    {
      t: 'arcade',
      mass: 4,
      edge: 0,
      depth: 0,
      y: 4.3,
      h: 4,
      bay: 2.6,
      w: 2.1,
      open: 3.4,
      thick: 0.35,
      color: 'f6f3ea',
      roof: 0
    },
    {
      t: 'arcade',
      mass: 5,
      edge: 2,
      depth: 0,
      y: 0,
      h: 4,
      bay: 2.6,
      w: 2.1,
      open: 3.4,
      thick: 0.35,
      color: 'f6f3ea',
      roof: 0
    },
    {
      t: 'arcade',
      mass: 5,
      edge: 2,
      depth: 0,
      y: 4.3,
      h: 4,
      bay: 2.6,
      w: 2.1,
      open: 3.4,
      thick: 0.35,
      color: 'f6f3ea',
      roof: 0
    },
    {
      t: 'arcade',
      mass: 6,
      edge: 1,
      depth: 0,
      y: 0,
      h: 4,
      bay: 2.6,
      w: 2.1,
      open: 3.4,
      thick: 0.35,
      color: 'f6f3ea',
      roof: 0
    },
    {
      t: 'arcade',
      mass: 6,
      edge: 1,
      depth: 0,
      y: 4.3,
      h: 4,
      bay: 2.6,
      w: 2.1,
      open: 3.4,
      thick: 0.35,
      color: 'f6f3ea',
      roof: 0
    },
    {
      t: 'arcade',
      mass: 7,
      edge: 3,
      depth: 0,
      y: 0,
      h: 4,
      bay: 2.6,
      w: 2.1,
      open: 3.4,
      thick: 0.35,
      color: 'f6f3ea',
      roof: 0
    },
    {
      t: 'arcade',
      mass: 7,
      edge: 3,
      depth: 0,
      y: 4.3,
      h: 4,
      bay: 2.6,
      w: 2.1,
      open: 3.4,
      thick: 0.35,
      color: 'f6f3ea',
      roof: 0
    },
    { t: 'relief', mass: 3, edge: 1, w: 9, y: 0, h: 8.5, d: 0.14, color: 'bc9860', slot: 'trim' },
    { t: 'door', mass: 3, edge: 1, w: 2.4, h: 4, color: '3a2418', surround: 'flat' },
    { t: 'window', mass: 3, edge: 1, y: 5, w: 1.7, h: 2.3, head: 'flat' },
    { t: 'relief', mass: 3, edge: 1, w: 4, y: 4.3, h: 0.35, d: 0.34, color: 'bc9860' }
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
