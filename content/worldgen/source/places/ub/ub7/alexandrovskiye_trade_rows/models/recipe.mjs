// Alexandrovskiye Trade Rows: A long curving row of shops with yellow walls, a white column gallery, round arched openings and a low metal roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'alexandrovskiye_trade_rows',
  title: 'Alexandrovskiye Trade Rows',
  anchor: [38.92237437,47.21157754],
  heading: 45,
  description: 'A long curving row of shops with yellow walls, a white column gallery, round arched openings and a low metal roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[25.98,-5.02],[13.64,-6.74],[0.45,-7.03],[-12.88,-6.02],[-25.8,-3.44],[-21.64,7.31],[-11.17,5.45],[0.74,4.45],[12.64,4.88],[24.54,6.46]]
    },
    {
      ring: [[-15.32,-5.59],[-4.86,-6.88],[5.76,-7.17],[16.23,-6.46],[25.98,-5.02],[26.7,-9.46],[16.65,-10.9],[5.61,-11.61],[-5.29,-11.33],[-16.04,-10.03]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 6,
  tone: { wall: 'dcb869', trim: 'f2eee0', roof: '6d6f70', base: 'a9a294', glass: '333b42', door: '6a4a30' },
  mat: { wall: 'stucco', roof: 'metal_painted' },
  masses: [
    {
      of: 'plan',
      h: 5.6,
      floors: 1,
      face: { style: 'arched', bay: 2.9, w: 1.7, h: 0.7, sillAt: 0.06, surround: 'arch' },
      base: { h: 0.4, out: 0.08 },
      cornice: 'classical',
      corniceColor: 'f2eee0',
      roof: { type: 'hip', pitch: 15, over: 0.3 }
    },
    {
      of: 'plan:1',
      h: 4.4,
      floors: 1,
      face: { style: 'arched', bay: 4, w: 1.3 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 15 }
    }
  ],
  parts: [
    {
      t: 'colonnade',
      edges: [5,6,7,8,9],
      depth: 2.1,
      h: 4.6,
      bay: 2.9,
      r: 0.3,
      order: 'doric',
      beam: 0.7,
      rise: 0.35,
      rail: false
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
