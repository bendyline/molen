// Hong Kong China Temple: Six-storey white stone temple on a cross-shaped plan: a great arched window of tall stone ribs on each arm, a row of small arched windows above and a stepped attic.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hong_kong_china_temple',
  title: 'Hong Kong China Temple',
  anchor: [114.17733861,22.34039503],
  heading: -90,
  description: 'Six-storey white stone temple on a cross-shaped plan: a great arched window of tall stone ribs on each arm, a row of small arched windows above and a stepped attic.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-3.24,7.14],[-3.51,11.83],[7.26,12.11],[7.53,6.58],[9.19,6.86],[9.19,4.93],[11.4,4.93],[11.4,2.72],[13.89,2.99],[14.16,-2.25],[11.68,-2.25],[11.68,-4.46],[9.74,-4.46],[9.74,-6.12],[8.09,-6.12],[8.36,-11.37],[-2.13,-11.64],[-2.13,-6.67],[-14.28,-7.22],[-14.84,6.58]]
    }
  ],
  parts: []
};

const design = {
  deg: 0,
  front: 1,
  ground: false,
  tone: { wall: 'ddd6c2', trim: 'ece7d8', roof: 'bdb6a4', base: '8e8274', glass: '3a4a52', door: '5a4030' },
  mat: { wall: 'stone_granite', trim: 'stone_granite', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 17.2,
      floors: [4.4,8.4,4.4],
      color: 'ddd6c2',
      face: {
        style: 'arched',
        bay: 2.6,
        w: 0.8,
        h: 0.6,
        sillAt: 0.2,
        surround: 'none',
        glass: '36444c',
        rows: { "0": { h: 0.55, head: 'flat' } }
      },
      faces: { "1": 'blank', "8": 'blank', "15": 'blank', "18": 'blank' },
      base: { h: 1.3, color: '8e8274' },
      cornice: 'classical',
      corniceScale: 1.2,
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: 'plan',
      grow: -1.1,
      y: 17.2,
      h: 3.6,
      floors: 1,
      color: 'ddd6c2',
      face: { style: 'arched', bay: 2.1, w: 0.85, h: 0.62, sillAt: 0.2, surround: 'flat' },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [-1,0,13.5,12,0] },
      y: 20.8,
      h: 2.9,
      floors: 1,
      color: 'ddd6c2',
      face: { style: 'arched', bay: 3, w: 0.7, h: 0.45, surround: 'none' },
      cornice: 'classical',
      corniceScale: 0.9,
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [-1,0,9,8,0] },
      y: 23.7,
      h: 1.2,
      floors: 1,
      color: 'ddd6c2',
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'hip', rise: 0.9, over: 0.2, color: 'cfc8b4' }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 2.143,
      y: 3.4,
      w: 0.597,
      h: 8.644,
      head: 'round',
      surround: 'none',
      lights: [1,4],
      frame: 'ece7d8'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 3.229,
      y: 3.4,
      w: 0.597,
      h: 9.62,
      head: 'round',
      surround: 'none',
      lights: [1,4],
      frame: 'ece7d8'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 4.314,
      y: 3.4,
      w: 0.597,
      h: 10.059,
      head: 'round',
      surround: 'none',
      lights: [1,4],
      frame: 'ece7d8'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 5.4,
      y: 3.4,
      w: 0.597,
      h: 10.192,
      head: 'round',
      surround: 'none',
      lights: [1,4],
      frame: 'ece7d8'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 6.486,
      y: 3.4,
      w: 0.597,
      h: 10.059,
      head: 'round',
      surround: 'none',
      lights: [1,4],
      frame: 'ece7d8'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 7.571,
      y: 3.4,
      w: 0.597,
      h: 9.62,
      head: 'round',
      surround: 'none',
      lights: [1,4],
      frame: 'ece7d8'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      x: 8.657,
      y: 3.4,
      w: 0.597,
      h: 8.644,
      head: 'round',
      surround: 'none',
      lights: [1,4],
      frame: 'ece7d8'
    },
    { t: 'relief', mass: 0, edge: 1, x: 5.4, y: 2.7, w: 8.5, h: 0.5, d: 0.3, color: 'ece7d8' },
    { t: 'relief', mass: 0, edge: 1, x: 1.3, y: 3.2, w: 0.45, h: 7.2, d: 0.25, color: 'ece7d8' },
    { t: 'relief', mass: 0, edge: 1, x: 9.5, y: 3.2, w: 0.45, h: 7.2, d: 0.25, color: 'ece7d8' },
    { t: 'window', mass: 0, edge: 1, x: 3.7, y: 13.9, w: 0.8, h: 2, head: 'round', surround: 'flat', lights: [1,2] },
    { t: 'window', mass: 0, edge: 1, x: 5.4, y: 13.9, w: 0.8, h: 2, head: 'round', surround: 'flat', lights: [1,2] },
    { t: 'window', mass: 0, edge: 1, x: 7.1, y: 13.9, w: 0.8, h: 2, head: 'round', surround: 'flat', lights: [1,2] },
    { t: 'relief', mass: 0, edge: 1, x: 5.4, y: 12.8, w: 10.2, h: 0.35, d: 0.25, color: 'ece7d8' },
    {
      t: 'window',
      mass: 0,
      edge: 15,
      x: 1.993,
      y: 3.4,
      w: 0.597,
      h: 8.644,
      head: 'round',
      surround: 'none',
      lights: [1,4],
      frame: 'ece7d8'
    },
    {
      t: 'window',
      mass: 0,
      edge: 15,
      x: 3.079,
      y: 3.4,
      w: 0.597,
      h: 9.62,
      head: 'round',
      surround: 'none',
      lights: [1,4],
      frame: 'ece7d8'
    },
    {
      t: 'window',
      mass: 0,
      edge: 15,
      x: 4.164,
      y: 3.4,
      w: 0.597,
      h: 10.059,
      head: 'round',
      surround: 'none',
      lights: [1,4],
      frame: 'ece7d8'
    },
    {
      t: 'window',
      mass: 0,
      edge: 15,
      x: 5.25,
      y: 3.4,
      w: 0.597,
      h: 10.192,
      head: 'round',
      surround: 'none',
      lights: [1,4],
      frame: 'ece7d8'
    },
    {
      t: 'window',
      mass: 0,
      edge: 15,
      x: 6.336,
      y: 3.4,
      w: 0.597,
      h: 10.059,
      head: 'round',
      surround: 'none',
      lights: [1,4],
      frame: 'ece7d8'
    },
    {
      t: 'window',
      mass: 0,
      edge: 15,
      x: 7.421,
      y: 3.4,
      w: 0.597,
      h: 9.62,
      head: 'round',
      surround: 'none',
      lights: [1,4],
      frame: 'ece7d8'
    },
    {
      t: 'window',
      mass: 0,
      edge: 15,
      x: 8.507,
      y: 3.4,
      w: 0.597,
      h: 8.644,
      head: 'round',
      surround: 'none',
      lights: [1,4],
      frame: 'ece7d8'
    },
    { t: 'relief', mass: 0, edge: 15, x: 5.25, y: 2.7, w: 8.5, h: 0.5, d: 0.3, color: 'ece7d8' },
    { t: 'relief', mass: 0, edge: 15, x: 1.15, y: 3.2, w: 0.45, h: 7.2, d: 0.25, color: 'ece7d8' },
    { t: 'relief', mass: 0, edge: 15, x: 9.35, y: 3.2, w: 0.45, h: 7.2, d: 0.25, color: 'ece7d8' },
    { t: 'window', mass: 0, edge: 15, x: 3.55, y: 13.9, w: 0.8, h: 2, head: 'round', surround: 'flat', lights: [1,2] },
    { t: 'window', mass: 0, edge: 15, x: 5.25, y: 13.9, w: 0.8, h: 2, head: 'round', surround: 'flat', lights: [1,2] },
    { t: 'window', mass: 0, edge: 15, x: 6.95, y: 13.9, w: 0.8, h: 2, head: 'round', surround: 'flat', lights: [1,2] },
    { t: 'relief', mass: 0, edge: 15, x: 5.25, y: 12.8, w: 9.9, h: 0.35, d: 0.25, color: 'ece7d8' },
    {
      t: 'window',
      mass: 0,
      edge: 18,
      x: 3.643,
      y: 3.4,
      w: 0.597,
      h: 8.644,
      head: 'round',
      surround: 'none',
      lights: [1,4],
      frame: 'ece7d8'
    },
    {
      t: 'window',
      mass: 0,
      edge: 18,
      x: 4.729,
      y: 3.4,
      w: 0.597,
      h: 9.62,
      head: 'round',
      surround: 'none',
      lights: [1,4],
      frame: 'ece7d8'
    },
    {
      t: 'window',
      mass: 0,
      edge: 18,
      x: 5.814,
      y: 3.4,
      w: 0.597,
      h: 10.059,
      head: 'round',
      surround: 'none',
      lights: [1,4],
      frame: 'ece7d8'
    },
    {
      t: 'window',
      mass: 0,
      edge: 18,
      x: 6.9,
      y: 3.4,
      w: 0.597,
      h: 10.192,
      head: 'round',
      surround: 'none',
      lights: [1,4],
      frame: 'ece7d8'
    },
    {
      t: 'window',
      mass: 0,
      edge: 18,
      x: 7.986,
      y: 3.4,
      w: 0.597,
      h: 10.059,
      head: 'round',
      surround: 'none',
      lights: [1,4],
      frame: 'ece7d8'
    },
    {
      t: 'window',
      mass: 0,
      edge: 18,
      x: 9.071,
      y: 3.4,
      w: 0.597,
      h: 9.62,
      head: 'round',
      surround: 'none',
      lights: [1,4],
      frame: 'ece7d8'
    },
    {
      t: 'window',
      mass: 0,
      edge: 18,
      x: 10.157,
      y: 3.4,
      w: 0.597,
      h: 8.644,
      head: 'round',
      surround: 'none',
      lights: [1,4],
      frame: 'ece7d8'
    },
    { t: 'relief', mass: 0, edge: 18, x: 6.9, y: 2.7, w: 8.5, h: 0.5, d: 0.3, color: 'ece7d8' },
    { t: 'relief', mass: 0, edge: 18, x: 2.8, y: 3.2, w: 0.45, h: 7.2, d: 0.25, color: 'ece7d8' },
    { t: 'relief', mass: 0, edge: 18, x: 11, y: 3.2, w: 0.45, h: 7.2, d: 0.25, color: 'ece7d8' },
    { t: 'window', mass: 0, edge: 18, x: 5.2, y: 13.9, w: 0.8, h: 2, head: 'round', surround: 'flat', lights: [1,2] },
    { t: 'window', mass: 0, edge: 18, x: 6.9, y: 13.9, w: 0.8, h: 2, head: 'round', surround: 'flat', lights: [1,2] },
    { t: 'window', mass: 0, edge: 18, x: 8.6, y: 13.9, w: 0.8, h: 2, head: 'round', surround: 'flat', lights: [1,2] },
    { t: 'relief', mass: 0, edge: 18, x: 6.9, y: 12.8, w: 13.2, h: 0.35, d: 0.25, color: 'ece7d8' },
    {
      t: 'window',
      mass: 0,
      edge: 8,
      x: 1.175,
      y: 3.4,
      w: 0.523,
      h: 8.056,
      head: 'round',
      surround: 'none',
      lights: [1,4],
      frame: 'ece7d8'
    },
    {
      t: 'window',
      mass: 0,
      edge: 8,
      x: 2.125,
      y: 3.4,
      w: 0.523,
      h: 8.545,
      head: 'round',
      surround: 'none',
      lights: [1,4],
      frame: 'ece7d8'
    },
    {
      t: 'window',
      mass: 0,
      edge: 8,
      x: 3.075,
      y: 3.4,
      w: 0.523,
      h: 8.545,
      head: 'round',
      surround: 'none',
      lights: [1,4],
      frame: 'ece7d8'
    },
    {
      t: 'window',
      mass: 0,
      edge: 8,
      x: 4.025,
      y: 3.4,
      w: 0.523,
      h: 8.056,
      head: 'round',
      surround: 'none',
      lights: [1,4],
      frame: 'ece7d8'
    },
    { t: 'relief', mass: 0, edge: 8, x: 2.6, y: 2.7, w: 4.7, h: 0.5, d: 0.3, color: 'ece7d8' },
    { t: 'relief', mass: 0, edge: 8, x: 0.4, y: 3.2, w: 0.45, h: 7.2, d: 0.25, color: 'ece7d8' },
    { t: 'relief', mass: 0, edge: 8, x: 4.8, y: 3.2, w: 0.45, h: 7.2, d: 0.25, color: 'ece7d8' },
    { t: 'window', mass: 0, edge: 8, x: 0.9, y: 13.9, w: 0.8, h: 2, head: 'round', surround: 'flat', lights: [1,2] },
    { t: 'window', mass: 0, edge: 8, x: 2.6, y: 13.9, w: 0.8, h: 2, head: 'round', surround: 'flat', lights: [1,2] },
    { t: 'window', mass: 0, edge: 8, x: 4.3, y: 13.9, w: 0.8, h: 2, head: 'round', surround: 'flat', lights: [1,2] },
    { t: 'relief', mass: 0, edge: 8, x: 2.6, y: 12.8, w: 4.6, h: 0.35, d: 0.25, color: 'ece7d8' },
    { t: 'door', mass: 0, edge: 1, w: 2.2, h: 2.4, head: 'flat', color: '5a4030' }
  ],
  bury: 1.24
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
