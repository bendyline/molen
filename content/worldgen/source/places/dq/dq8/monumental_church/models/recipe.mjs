// Monumental Church: Monumental Church in Richmond by Robert Mills: a cream stuccoed octagon under a low grey dome with a glazed octagonal lantern, and a square temple porch with two columns and a plain pediment toward Broad Street.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'monumental_church',
  title: 'Monumental Church',
  anchor: [-77.4298414,37.53888889],
  heading: 33.69006753,
  description: 'Monumental Church in Richmond by Robert Mills: a cream stuccoed octagon under a low grey dome with a glazed octagonal lantern, and a square temple porch with two columns and a plain pediment toward Broad Street.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'd9d5c9', roof: 'a9a7a0', trim: 'e6e2d6', base: 'b9b3a6', glass: '3c4652', door: '4a4038' },
  mat: { wall: 'stucco', roof: 'metal_painted' },
  masses: [
    {
      of: { circle: [0,-1.7,13.6,8,22.5] },
      h: 10.2,
      floors: 1,
      face: { style: 'georgian', bay: 4.2, w: 1.5, h: 0.62, sillAt: 0.2, frame: 'e6e2d6', surround: 'lintel' },
      base: { h: 1, out: 0.2 },
      cornice: 'classical',
      corniceColor: 'e6e2d6',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { circle: [0,-1.7,11.6,8,22.5] },
      y: 10.2,
      h: 1.9,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      corniceColor: 'e6e2d6',
      roof: { type: 'saucer', rise: 3.6 }
    },
    {
      of: { rect: [-0.3,-16.6,10.8,7.6,0] },
      y: 0.02,
      h: 7.6,
      floors: 2,
      face: { style: 'georgian', bay: 4.2, w: 1.5, h: 0.62, sillAt: 0.2, frame: 'e6e2d6', surround: 'lintel' },
      base: { h: 1, out: 0.2 },
      cornice: 'simple',
      corniceColor: 'e6e2d6',
      roof: { type: 'hip', pitch: 20, over: 0.4 }
    },
    {
      of: { rect: [-1.6,11.5,11.8,7,0] },
      y: 0.03,
      h: 9,
      floors: 2,
      face: { style: 'georgian', bay: 4.2, w: 1.5, h: 0.62, sillAt: 0.2, frame: 'e6e2d6', surround: 'lintel' },
      faces: { "0": 'blank' },
      base: { h: 1, out: 0.2 },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-1.6,17.2,12,4.4,0] },
      y: 7.6,
      h: 1.4,
      floors: 1,
      face: 'blank',
      cornice: 'classical',
      corniceColor: 'e6e2d6',
      roof: { type: 'gable', pitch: 22, dir: 90, over: 0.45, gableColor: 'd9d5c9' }
    }
  ],
  parts: [
    { t: 'box', at: [-6.3,0,17.6], size: [2.6,7.6,3.4], color: 'd9d5c9' },
    { t: 'box', at: [3.1,0,17.6], size: [2.6,7.6,3.4], color: 'd9d5c9' },
    { t: 'column', at: [-3.4,18.5], y: 1, h: 6.6, r: 0.48, order: 'doric', color: 'e6e2d6' },
    { t: 'column', at: [0.2,18.5], y: 1, h: 6.6, r: 0.48, order: 'doric', color: 'e6e2d6' },
    { t: 'box', at: [-1.6,0,17.4], size: [6.8,1,3.8], color: 'b9b3a6' },
    { t: 'steps', at: [-1.6,19.8], w: 6.6, n: 5, h: 1, out: 0.4 },
    { t: 'door', mass: 3, edge: 0, w: 2.4, h: 3.8, y: 1 },
    { t: 'prism', of: { circle: [0,-1.7,3.7,8,22.5] }, y: 14.6, h: 1, inset: 0, color: 'e6e2d6', top: 'a9a7a0' },
    {
      t: 'dome',
      at: [0,-1.7],
      y: 15.6,
      r: 3,
      n: 8,
      drum: 2.2,
      rise: 1.1,
      shape: 'saucer',
      wins: 8,
      finial: 'ball',
      lantern: 0,
      color: 'e6e2d6',
      dome: 'a9a7a0',
      roofSlot: 'wall'
    },
    { t: 'box', at: [-9.5,0,22.4], size: [8,1.6,0.4], color: 'a89c8a' },
    { t: 'box', at: [9.5,0,22.4], size: [8,1.6,0.4], color: 'a89c8a' }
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
