// Louhisaari Manor: Louhisaari Manor, the 1655 stone house where Mannerheim was born: a tall white rendered block of four storeys with small dark windows, a steep gray roof with a central pediment, dormers, two tall chimneys and a sandstone portal round an arched door.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'louhisaari_manor',
  title: 'Louhisaari Manor',
  anchor: [21.83099892,60.57090765],
  heading: 33.69,
  description: 'Louhisaari Manor, the 1655 stone house where Mannerheim was born: a tall white rendered block of four storeys with small dark windows, a steep gray roof with a central pediment, dormers, two tall chimneys and a sandstone portal round an arched door.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[12.99,8.99],[13.11,-8.55],[-12.97,-8.79],[-13.09,8.74]]}], parts: [] };

const design = {
  ground: false,
  front: 3,
  tone: { wall: 'e6e4dc', trim: 'f0eee6', roof: '63686b', base: '7d776c', glass: '27333a', door: '3a2a20' },
  mat: { wall: 'plaster_lime', roof: 'slate', base: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 13.4,
      floors: [3.2,3.6,3.4,3.2],
      face: {
        style: 'georgian',
        n: 7,
        w: 1.15,
        h: 0.52,
        lights: [3,4],
        surround: 'none',
        frame: '3f4a44',
        edge: 1.4,
        rows: { "0": { style: 'georgian', n: 7, w: 1.1, h: 0.42, edge: 1.4 } }
      },
      faces: {
        "0": { style: 'georgian', n: 4, w: 1.15, h: 0.52, lights: [3,4], surround: 'none', frame: '3f4a44', edge: 1.4 },
        "2": { style: 'georgian', n: 4, w: 1.15, h: 0.52, lights: [3,4], surround: 'none', frame: '3f4a44', edge: 1.4 },
        "3": 'blank'
      },
      base: { h: 0.9, out: 0.12 },
      cornice: 'classical',
      dentils: true,
      roof: { type: 'hip', pitch: 44, over: 0.5 }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 3.1,
      y: 1.3,
      w: 1.15,
      h: 1.1,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: '3f4a44'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 6.45,
      y: 1.3,
      w: 1.15,
      h: 1.1,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: '3f4a44'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 9.8,
      y: 1.3,
      w: 1.15,
      h: 1.1,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: '3f4a44'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 16.4,
      y: 1.3,
      w: 1.15,
      h: 1.1,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: '3f4a44'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 19.75,
      y: 1.3,
      w: 1.15,
      h: 1.1,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: '3f4a44'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 23.1,
      y: 1.3,
      w: 1.15,
      h: 1.1,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: '3f4a44'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 3.1,
      y: 4.1,
      w: 1.15,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: '3f4a44'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 6.45,
      y: 4.1,
      w: 1.15,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: '3f4a44'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 9.8,
      y: 4.1,
      w: 1.15,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: '3f4a44'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 13.1,
      y: 4.1,
      w: 1.15,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: '3f4a44'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 16.4,
      y: 4.1,
      w: 1.15,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: '3f4a44'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 19.75,
      y: 4.1,
      w: 1.15,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: '3f4a44'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 23.1,
      y: 4.1,
      w: 1.15,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: '3f4a44'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 3.1,
      y: 7.6,
      w: 1.15,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: '3f4a44'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 6.45,
      y: 7.6,
      w: 1.15,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: '3f4a44'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 9.8,
      y: 7.6,
      w: 1.15,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: '3f4a44'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 13.1,
      y: 7.6,
      w: 1.15,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: '3f4a44'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 16.4,
      y: 7.6,
      w: 1.15,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: '3f4a44'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 19.75,
      y: 7.6,
      w: 1.15,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: '3f4a44'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 23.1,
      y: 7.6,
      w: 1.15,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: '3f4a44'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 3.1,
      y: 11,
      w: 1.15,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: '3f4a44'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 6.45,
      y: 11,
      w: 1.15,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: '3f4a44'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 9.8,
      y: 11,
      w: 1.15,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: '3f4a44'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 13.1,
      y: 11,
      w: 1.15,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: '3f4a44'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 16.4,
      y: 11,
      w: 1.15,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: '3f4a44'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 19.75,
      y: 11,
      w: 1.15,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: '3f4a44'
    },
    {
      t: 'window',
      mass: 0,
      edge: 3,
      x: 23.1,
      y: 11,
      w: 1.15,
      h: 1.7,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: '3f4a44'
    },
    { t: 'door', mass: 0, edge: 3, u: 0.5, y: 0.5, w: 1.7, h: 3, head: 'round', color: '1d1612' },
    { t: 'relief', mass: 0, edge: 3, x: 11.75, y: 0.5, w: 0.55, h: 3.3, d: 0.3, color: 'b08a58' },
    { t: 'relief', mass: 0, edge: 3, x: 14.45, y: 0.5, w: 0.55, h: 3.3, d: 0.3, color: 'b08a58' },
    { t: 'relief', mass: 0, edge: 3, x: 13.1, y: 3.75, w: 3.6, h: 0.45, d: 0.42, color: 'b08a58' },
    { t: 'relief', mass: 0, edge: 3, x: 13.1, y: 4.2, w: 1.5, h: 1.1, d: 0.2, color: '96604a' },
    { t: 'relief', mass: 0, edge: 3, x: 11.9, y: 4.2, w: 0.9, h: 0.5, d: 0.22, color: 'b08a58' },
    { t: 'relief', mass: 0, edge: 3, x: 14.299999999999999, y: 4.2, w: 0.9, h: 0.5, d: 0.22, color: 'b08a58' },
    { t: 'relief', mass: 0, edge: 3, x: 13.1, y: 5.3, w: 1.8, h: 0.3, d: 0.3, color: 'b08a58' },
    { t: 'steps', mass: 0, edge: 3, u: 0.5, w: 3, n: 3, h: 0.5, out: 0.35 },
    { t: 'gable', mass: 0, edge: 3, u: 0.5, w: 9, h: 3, out: 0.15, window: true },
    { t: 'dormers', mass: 0, edges: [3,1], n: 4, w: 1.3, h: 1.2, in: 1.3, roof: 'hip' },
    { t: 'chimneys', at: [[-4.2,0,24,1.5,1.2],[4.2,0,24,1.5,1.2]], color: 'd8d4c8' }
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
