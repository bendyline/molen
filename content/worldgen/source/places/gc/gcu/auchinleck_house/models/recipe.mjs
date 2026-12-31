// Auchinleck House: Auchinleck House, the Boswells’ Adam-period mansion in Ayrshire: a gray-brown ashlar block with a central pediment full of carving on four giant Ionic pilasters, balustraded parapets with urns, tall chimneys and a flight of steps to the door.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'auchinleck_house',
  title: 'Auchinleck House',
  anchor: [-4.36340367,55.47810251],
  heading: -82.405,
  description: 'Auchinleck House, the Boswells’ Adam-period mansion in Ayrshire: a gray-brown ashlar block with a central pediment full of carving on four giant Ionic pilasters, balustraded parapets with urns, tall chimneys and a flight of steps to the door.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[6.55,-7.23],[6.56,-8.42],[-7.12,-8.64],[-7.09,-7.11],[-14.65,-7.47],[-14.18,7.49],[-8.08,7.19],[-8.05,8.72],[7.13,8.57],[7.13,6.01],[14.18,6.44],[14.24,-7.23]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 7,
  tone: { wall: 'ada08a', trim: 'bdb19b', roof: '555a60', base: '968a76', glass: '2b343b', door: 'e8e4da' },
  mat: { wall: 'stone_sandstone', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: 'plan',
      h: 11.6,
      floors: [2.2,5,4.4],
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 1.2,
        h: 0.56,
        lights: [3,4],
        surround: 'flat',
        frame: 'e8e4da',
        rows: { "0": { style: 'georgian', w: 1, h: 0.45, surround: 'none' } }
      },
      base: { h: 0.5, out: 0.12 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.3,
      dentils: true,
      roof: { type: 'flat', parapet: 0.25 },
      faces: { "7": 'blank' }
    },
    {
      of: { rect: [-0.5,3.875,15.2,9.75,0] },
      y: 0.02,
      h: 11.6,
      floors: [2.2,5,4.4],
      face: 'blank',
      base: { h: 0.5, out: 0.12 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.3,
      dentils: true,
      roof: { type: 'flat', parapet: 0.25 }
    },
    {
      of: { rect: [-0.5,-0.5,17,9,0] },
      y: 11.4,
      h: 0.5,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 24 }
    }
  ],
  parts: [
    { t: 'front', mass: 1, edge: 0, shape: 'triangle', w: 15.6, h: 3.6, thick: 0.6, finial: 'ball' },
    { t: 'relief', mass: 1, edge: 0, x: 7.6, y: 12, w: 4.5, h: 1.5, d: 0.2, color: 'c6bba6' },
    { t: 'window', mass: 1, edge: 0, x: 7.6, y: 12.4, w: 0.9, h: 0.9, head: 'round', frame: 'e8e4da' },
    { t: 'relief', mass: 1, edge: 0, x: 0.35, y: 2.2, w: 0.7, h: 9, d: 0.3, color: 'b9ad97' },
    { t: 'relief', mass: 1, edge: 0, x: 5.05, y: 2.2, w: 0.7, h: 9, d: 0.3, color: 'b9ad97' },
    { t: 'relief', mass: 1, edge: 0, x: 10.15, y: 2.2, w: 0.7, h: 9, d: 0.3, color: 'b9ad97' },
    { t: 'relief', mass: 1, edge: 0, x: 14.85, y: 2.2, w: 0.7, h: 9, d: 0.3, color: 'b9ad97' },
    { t: 'relief', mass: 1, edge: 0, x: 0.35, y: 10.6, w: 1.05, h: 0.45, d: 0.42, color: 'c6bba6' },
    { t: 'relief', mass: 1, edge: 0, x: 5.05, y: 10.6, w: 1.05, h: 0.45, d: 0.42, color: 'c6bba6' },
    { t: 'relief', mass: 1, edge: 0, x: 10.15, y: 10.6, w: 1.05, h: 0.45, d: 0.42, color: 'c6bba6' },
    { t: 'relief', mass: 1, edge: 0, x: 14.85, y: 10.6, w: 1.05, h: 0.45, d: 0.42, color: 'c6bba6' },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      x: 2.6,
      y: 7.7,
      w: 1.2,
      h: 2.3,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'eeeae0'
    },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      x: 7.6,
      y: 7.7,
      w: 1.2,
      h: 2.3,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'eeeae0'
    },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      x: 12.6,
      y: 7.7,
      w: 1.2,
      h: 2.3,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'eeeae0'
    },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      x: 2.6,
      y: 3.2,
      w: 1.25,
      h: 2.6,
      head: 'flat',
      surround: 'pediment',
      lights: [3,4],
      frame: 'eeeae0'
    },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      x: 12.6,
      y: 3.2,
      w: 1.25,
      h: 2.6,
      head: 'flat',
      surround: 'pediment',
      lights: [3,4],
      frame: 'eeeae0'
    },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      x: 2.6,
      y: 0.7,
      w: 1,
      h: 0.9,
      head: 'flat',
      surround: 'flat',
      lights: [3,2],
      frame: 'eeeae0'
    },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      x: 12.6,
      y: 0.7,
      w: 1,
      h: 0.9,
      head: 'flat',
      surround: 'flat',
      lights: [3,2],
      frame: 'eeeae0'
    },
    { t: 'door', mass: 1, edge: 0, x: 7.6, y: 2.3, w: 1.4, h: 3, color: 'e8e4da', hood: 'pediment' },
    { t: 'steps', mass: 1, edge: 0, x: 7.6, w: 3.4, n: 13, h: 2.3, out: 0.33 },
    {
      t: 'rods',
      color: '33332f',
      lines: [
        [[-2.25,3.2,8.8],[-2.25,0.9,13],0.05],
        [[-2.25,2.3,8.8],[-2.25,3.2,8.8],0.05],
        [[-2.25,0,13],[-2.25,0.9,13],0.05],
        [[1.25,3.2,8.8],[1.25,0.9,13],0.05],
        [[1.25,2.3,8.8],[1.25,3.2,8.8],0.05],
        [[1.25,0,13],[1.25,0.9,13],0.05]
      ],
      near: 1
    },
    { t: 'balustrade', mass: 0, edges: [4,5,9,10,11,3,1], kind: 'stone', y: 11.85, h: 0.9 },
    { t: 'finial', at: [-14.5,7.3], y: 12.75, kind: 'ball', h: 1 },
    { t: 'finial', at: [-8.5,8.6], y: 12.75, kind: 'ball', h: 1 },
    { t: 'finial', at: [7.5,8.6], y: 12.75, kind: 'ball', h: 1 },
    { t: 'finial', at: [14,6.2], y: 12.75, kind: 'ball', h: 1 },
    { t: 'finial', at: [-14.5,-7.3], y: 12.75, kind: 'ball', h: 1 },
    { t: 'finial', at: [14,-7], y: 12.75, kind: 'ball', h: 1 },
    { t: 'finial', at: [-0.5,8.8], y: 15.4, kind: 'ball', h: 1 },
    { t: 'chimneys', at: [[-6.3,1,17,1.5,1.2],[5.3,1,17,1.5,1.2],[-9,-5,15.4,1.2,1]], color: 'a89b86' }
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
