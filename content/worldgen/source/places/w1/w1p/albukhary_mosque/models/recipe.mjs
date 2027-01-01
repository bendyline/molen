// Albukhary Mosque: Albukhary Mosque in Alor Setar: a white mosque with a large pointed blue dome over the prayer hall, two slender minarets beside it, blue domes on square corner pavilions and long arcaded wings with tall arched windows.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'albukhary_mosque',
  title: 'Albukhary Mosque',
  anchor: [100.3875042,6.1322944],
  heading: 291,
  description: 'Albukhary Mosque in Alor Setar: a white mosque with a large pointed blue dome over the prayer hall, two slender minarets beside it, blue domes on square corner pavilions and long arcaded wings with tall arched windows.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[19.32,36.71],[19.29,6.82],[29.16,6.84],[29.35,-10.08],[35.74,-9.98],[35.79,-25.58],[29.67,-25.79],[29.7,-31.52],[19.55,-31.44],[19.51,-36.51],[-18.09,-36.71],[-18.08,-32.57],[-28.62,-32.66],[-28.75,-27.2],[-34.87,-27.41],[-35.13,-8.22],[-29.12,-8.31],[-29.15,5.71],[-18.07,5.59],[-18.28,36.51]]
    }
  ],
  parts: []
};

const design = {
  front: 19,
  ground: false,
  tone: { wall: 'ece9e2', trim: 'f6f3ea', roof: 'c9c5bb', roof2: '3f6f8e', base: 'bdb6a8', glass: '2a3644', door: '39485a' },
  mat: { wall: 'stucco', roof: 'membrane', roof2: 'tile_glazed' },
  masses: [
    {
      of: 'plan',
      h: 9,
      floors: [4.5,4.5],
      face: { style: 'arched', bay: 5.2, w: 1.9, h: 0.55, sillAt: 0.2, surround: 'arch', trim: 'd8d2c2' },
      base: { h: 1 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { rect: [0.5,-10,30,30,0] },
      h: 15.5,
      floors: 1,
      face: { style: 'arched', bay: 4.2, w: 1.6, h: 0.2, sillAt: 0.7 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.8 },
      y: 0.02
    },
    {
      of: { rect: [-12.3,30.8,11.4,11.4,0] },
      h: 14,
      floors: [5,9],
      face: { style: 'arched', bay: 3.4, w: 1.5, h: 0.6, surround: 'arch', trim: 'd8d2c2' },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.8 },
      y: 0.02
    },
    {
      of: { rect: [13.4,30.8,11.4,11.4,0] },
      h: 14,
      floors: [5,9],
      face: { style: 'arched', bay: 3.4, w: 1.5, h: 0.6, surround: 'arch', trim: 'd8d2c2' },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.8 },
      y: 0.02
    },
    {
      of: { rect: [-28.5,-21,11,11,0] },
      h: 12.5,
      floors: [5,7.5],
      face: { style: 'arched', bay: 3.4, w: 1.5, h: 0.6, surround: 'arch', trim: 'd8d2c2' },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.8 },
      y: 0.02
    },
    {
      of: { rect: [29.5,-20,11,11,0] },
      h: 12.5,
      floors: [5,7.5],
      face: { style: 'arched', bay: 3.4, w: 1.5, h: 0.6, surround: 'arch', trim: 'd8d2c2' },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.8 },
      y: 0.02
    },
    {
      of: { rect: [0.5,9,13,6,0] },
      h: 17,
      floors: 1,
      face: 'blank',
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.8 },
      y: 0.03
    }
  ],
  parts: [
    {
      t: 'dome',
      at: [0.5,-10],
      y: 15.5,
      r: 8.8,
      n: 'round',
      drum: 4.6,
      rise: 11,
      shape: 'pointed',
      dome: '3f6f8e',
      roofSlot: 'roof2',
      color: 'ece9e2',
      wins: 16,
      finial: 'crescent',
      finialH: 3.9600000000000004
    },
    {
      t: 'dome',
      at: [-12.3,30.8],
      y: 14,
      r: 5,
      n: 8,
      drum: 2.25,
      rise: 6.25,
      shape: 'pointed',
      dome: '3f6f8e',
      roofSlot: 'roof2',
      color: 'ece9e2',
      wins: 8,
      finial: 'crescent',
      finialH: 2.25
    },
    {
      t: 'dome',
      at: [13.4,30.8],
      y: 14,
      r: 5,
      n: 8,
      drum: 2.25,
      rise: 6.25,
      shape: 'pointed',
      dome: '3f6f8e',
      roofSlot: 'roof2',
      color: 'ece9e2',
      wins: 8,
      finial: 'crescent',
      finialH: 2.25
    },
    {
      t: 'dome',
      at: [-28.5,-21],
      y: 12.5,
      r: 4.6,
      n: 8,
      drum: 2.07,
      rise: 5.75,
      shape: 'pointed',
      dome: '3f6f8e',
      roofSlot: 'roof2',
      color: 'ece9e2',
      wins: 8,
      finial: 'crescent',
      finialH: 2.07
    },
    {
      t: 'dome',
      at: [29.5,-20],
      y: 12.5,
      r: 4.6,
      n: 8,
      drum: 2.07,
      rise: 5.75,
      shape: 'pointed',
      dome: '3f6f8e',
      roofSlot: 'roof2',
      color: 'ece9e2',
      wins: 8,
      finial: 'crescent',
      finialH: 2.07
    },
    {
      t: 'dome',
      at: [-11.5,-22],
      y: 15.5,
      r: 2.6,
      n: 8,
      drum: 1.6,
      rise: 3.25,
      shape: 'pointed',
      dome: '3f6f8e',
      roofSlot: 'roof2',
      color: 'ece9e2',
      wins: 8,
      finial: 'crescent',
      finialH: 1.1700000000000002,
      near: 1
    },
    {
      t: 'dome',
      at: [12.5,-22],
      y: 15.5,
      r: 2.6,
      n: 8,
      drum: 1.6,
      rise: 3.25,
      shape: 'pointed',
      dome: '3f6f8e',
      roofSlot: 'roof2',
      color: 'ece9e2',
      wins: 8,
      finial: 'crescent',
      finialH: 1.1700000000000002,
      near: 1
    },
    {
      t: 'dome',
      at: [-11.5,2],
      y: 15.5,
      r: 2.6,
      n: 8,
      drum: 1.6,
      rise: 3.25,
      shape: 'pointed',
      dome: '3f6f8e',
      roofSlot: 'roof2',
      color: 'ece9e2',
      wins: 8,
      finial: 'crescent',
      finialH: 1.1700000000000002,
      near: 1
    },
    {
      t: 'dome',
      at: [12.5,2],
      y: 15.5,
      r: 2.6,
      n: 8,
      drum: 1.6,
      rise: 3.25,
      shape: 'pointed',
      dome: '3f6f8e',
      roofSlot: 'roof2',
      color: 'ece9e2',
      wins: 8,
      finial: 'crescent',
      finialH: 1.1700000000000002,
      near: 1
    },
    { t: 'minaret', at: [-13.5,6.5], r: 1.35, h: 36, balconies: 1, top: 'cone', topColor: '3f6f8e', color: 'ece9e2' },
    { t: 'minaret', at: [14.5,6.5], r: 1.35, h: 36, balconies: 1, top: 'cone', topColor: '3f6f8e', color: 'ece9e2' },
    {
      t: 'window',
      near: 1,
      mass: 6,
      edge: 0,
      y: 1,
      w: 7,
      h: 13.5,
      head: 'pointed',
      glass: '7b8894',
      trim: 'c9a86a',
      lights: [3,4]
    },
    {
      t: 'arcade',
      mass: 0,
      edges: [0,18],
      near: 1,
      depth: 0,
      thick: 0.5,
      h: 9,
      bay: 5.2,
      w: 3.8,
      open: 8,
      head: 'pointed',
      color: 'f6f3ea',
      roof: 0
    },
    { t: 'steps', near: 1, mass: 6, edge: 0, n: 5, w: 12, h: 1, out: 3 }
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
