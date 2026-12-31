// The Octagon House: The Octagon House in Washington: a three-storey red brick town house on an odd-shaped corner, with a rounded bow at its front, a small white columned door porch with steps, pale stone sills and panels, a white parapet and tall brick chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'the_octagon_house',
  title: 'The Octagon House',
  anchor: [-77.04144806,38.8963539],
  heading: 71.565,
  description: 'The Octagon House in Washington: a three-storey red brick town house on an odd-shaped corner, with a rounded bow at its front, a small white columned door porch with steps, pale stone sills and panels, a white parapet and tall brick chimneys.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-0.56,8.96],[1.72,7.27],[2.97,7.92],[4.66,8],[6.34,7.34],[7.6,5.06],[7.74,3.15],[10.09,1.25],[10.02,-8.82],[2.08,-8.53],[-7.98,-1.11],[-10.11,6.02]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 2,
  tone: { wall: '96503f', trim: 'e8e2d4', roof: '55544f', base: '8c8478', glass: '26303a', door: '2e2a26' },
  mat: { wall: 'brick', roof: 'membrane', trim: 'stone_limestone', base: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 12.2,
      floors: [1.6,4,3.7,2.9],
      face: {
        style: 'georgian',
        bay: 2.9,
        w: 1.15,
        h: 0.62,
        lights: [3,4],
        surround: 'lintel',
        frame: 'eeeae0',
        rows: { "0": { style: 'georgian', bay: 2.9, w: 0.9, h: 0.5, surround: 'none' } }
      },
      faces: { "2": 'blank' },
      base: { h: 1.4, out: 0.1 },
      courses: [1],
      cornice: 'classical',
      dentils: true,
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 0, edges: 'all', kind: 'stone', y: 12.5, h: 0.9 },
    {
      t: 'portico',
      mass: 0,
      edge: 2,
      w: 3.2,
      depth: 1.6,
      h: 3.4,
      n: 2,
      r: 0.2,
      order: 'ionic',
      y: 1.6,
      ped: 0.7,
      rail: 0
    },
    { t: 'door', mass: 0, edge: 2, u: 0.5, y: 1.6, w: 1.5, h: 3.1, head: 'round', color: '2e2a26' },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 0.85,
      y: 6.3,
      w: 1.15,
      h: 2.4,
      head: 'flat',
      surround: 'flat',
      lights: [3,4],
      frame: 'eeeae0'
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 0.85,
      y: 10.1,
      w: 1.1,
      h: 1.5,
      head: 'flat',
      surround: 'flat',
      lights: [3,2],
      frame: 'eeeae0'
    },
    { t: 'steps', mass: 0, edge: 2, u: 0.5, w: 2.6, n: 9, h: 1.6, out: 0.32 },
    {
      t: 'rods',
      color: '222426',
      lines: [
        [[2.5,2.5,9],[2.5,0.9,11.2],0.045],
        [[2.5,0,11.2],[2.5,0.9,11.2],0.045],
        [[5.2,2.5,9],[5.2,0.9,11.2],0.045],
        [[5.2,0,11.2],[5.2,0.9,11.2],0.045]
      ],
      near: 1
    },
    { t: 'chimneys', at: [[-4.5,-3,16.6,1.7,0.9],[5.5,-3,16.6,1.7,0.9],[-4,4,15,1.2,0.8]], color: '8e4a3a' }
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
