// Stirling Smith Art Gallery and Museum: The Smith Art Gallery and Museum in Stirling: a long single-storey Victorian gallery of weathered sandstone, with a central portico of four columns under a carved pediment, a blue arched door, tall blue-framed windows and red lamp posts on the forecourt.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'stirling_smith_art_gallery_and_museum',
  title: 'Stirling Smith Art Gallery and Museum',
  anchor: [-3.94612799,56.1192],
  heading: -69.444,
  description: 'The Smith Art Gallery and Museum in Stirling: a long single-storey Victorian gallery of weathered sandstone, with a central portico of four columns under a carved pediment, a blue arched door, tall blue-framed windows and red lamp posts on the forecourt.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[30.62,-9.49],[-15.23,-9.9],[-15.17,-14.02],[-30.49,-14.13],[-30.64,7.78],[-20.1,7.92],[-20.25,13.66],[30.38,14.06]]
    }
  ],
  parts: []
};

const design = {
  front: 6,
  ground: false,
  tone: { wall: '9a8466', roof: '5a5e64', base: '7e7060', trim: 'ac9878', glass: '35424a', door: '2f5e90' },
  mat: { wall: 'stone_sandstone', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 6.6,
      floors: 1,
      face: {
        style: 'blank',
        bay: 5.2,
        w: 1.9,
        h: 3.4,
        sillAt: 0.24,
        lights: [3,4],
        frame: '2f5e90',
        trim: 'ac9878',
        surround: 'lintel',
        edge: 1.6
      },
      faces: {
        "3": {
          style: 'georgian',
          bay: 7,
          w: 1.9,
          h: 3.4,
          sillAt: 0.24,
          lights: [3,4],
          frame: '2f5e90',
          trim: 'ac9878',
          surround: 'lintel',
          edge: 1.6
        },
        "4": {
          style: 'georgian',
          bay: 5.2,
          w: 1.9,
          h: 3.4,
          sillAt: 0.24,
          lights: [3,4],
          frame: '2f5e90',
          trim: 'ac9878',
          surround: 'lintel',
          edge: 1.6
        },
        "6": {
          style: 'georgian',
          bay: 5.2,
          w: 1.9,
          h: 3.4,
          sillAt: 0.24,
          lights: [3,4],
          frame: '2f5e90',
          trim: 'ac9878',
          surround: 'lintel',
          edge: 1.6
        }
      },
      base: { h: 1.1, out: 0.12, color: '7e7060' },
      cornice: 'classical',
      corniceColor: 'ac9878',
      roof: { type: 'flat', parapet: 0.8, coping: 'ac9878', color: '54565a' }
    },
    {
      of: { rect: [-12.5,-3,27,16,0] },
      y: 6.6,
      h: 0.5,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 22, over: 0.1, color: '5a5e64' }
    },
    {
      of: { rect: [15.5,1,25,16,0] },
      y: 6.62,
      h: 0.5,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 22, over: 0.1, color: '5a5e64' }
    },
    {
      of: { rect: [5,13.75,14,1.5999999999999996,0] },
      h: 7.2,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'portico', mass: 3, edge: 0, w: 14, depth: 3.4, h: 6.2, n: 4, r: 0.42, order: 'doric', ped: 2.9, y: 1.1 },
    { t: 'door', mass: 3, edge: 0, y: 1.1, w: 1.9, h: 3.6, head: 'round', color: '2f5e90', surround: 'arch' },
    {
      t: 'window',
      mass: 3,
      edge: 0,
      x: 2.4000000000000004,
      y: 2.2,
      w: 1.7,
      h: 3.2,
      frame: '2f5e90',
      lights: [3,4],
      head: 'flat',
      surround: 'lintel'
    },
    {
      t: 'window',
      mass: 3,
      edge: 0,
      x: 11.6,
      y: 2.2,
      w: 1.7,
      h: 3.2,
      frame: '2f5e90',
      lights: [3,4],
      head: 'flat',
      surround: 'lintel'
    },
    { t: 'steps', at: [5,18.049999999999997], deg: 0, w: 8, n: 6, h: 1.1, out: 0.4 },
    { t: 'turned', at: [5,17.5], color: '7a684e', layers: [[8.9,0.02],[8.95,0.7],[9.05,0.02]] },
    { t: 'rods', lines: [[[-6,0,22.95],[-6,4.2,22.95],0.1]], color: '9a2c28' },
    { t: 'rods', lines: [[[-6,0,22.95],[-6,0.7,22.95],0.22]], color: '9a2c28' },
    { t: 'box', at: [-6,4.2,22.95], size: [0.45,0.55,0.45], color: 'e8e4d0' },
    { t: 'box', at: [-6,4.75,22.95], size: [0.62,0.14,0.62], color: '9a2c28' },
    { t: 'rods', lines: [[[16,0,22.95],[16,4.2,22.95],0.1]], color: '9a2c28' },
    { t: 'rods', lines: [[[16,0,22.95],[16,0.7,22.95],0.22]], color: '9a2c28' },
    { t: 'box', at: [16,4.2,22.95], size: [0.45,0.55,0.45], color: 'e8e4d0' },
    { t: 'box', at: [16,4.75,22.95], size: [0.62,0.14,0.62], color: '9a2c28' }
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
