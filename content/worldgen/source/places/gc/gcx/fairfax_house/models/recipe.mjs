// Fairfax House: Fairfax House on Castlegate, York: a Georgian town house of red brick, three storeys of white sash windows with stone quoins and a modillion cornice, beside the pale stone entrance front with its columns, arched window and steps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fairfax_house',
  title: 'Fairfax House',
  anchor: [-1.08003193,53.95674395],
  heading: -37.569,
  description: 'Fairfax House on Castlegate, York: a Georgian town house of red brick, three storeys of white sash windows with stone quoins and a modillion cornice, beside the pale stone entrance front with its columns, arched window and steps.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[0.2,-8.01],[-8.94,-7.94],[-9.1,8.11],[3.77,6.94],[3.74,3.81],[8.6,3.55],[8.52,-7.59]] },
    {
      ring: [[25.59,-15.95],[24.74,-29.25],[-6.09,-31.24],[-5.38,-17.17],[-7.63,-17.14],[-7.43,-7.89],[0.2,-8.01],[-0.08,-16.87],[15.04,-18.09],[16.65,-8.65],[20.5,-5.02],[24.5,-9.93],[23.25,-10.89]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 1,
  tone: { wall: '9c5040', trim: 'd8cfba', roof: '5c6066', base: 'b0a48e', glass: '303c46', door: '3a4a5a' },
  mat: { wall: 'brick', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 11.4,
      floors: [4.2,4,3.2],
      face: { style: 'georgian', bay: 3.1, w: 1.3, h: 0.68, lights: [3,4], frame: 'f4f1e8', surround: 'lintel', trim: 'd8cfba' },
      base: { h: 0.7, out: 0.08 },
      courses: [1],
      quoins: 'd8cfba',
      cornice: 'classical',
      corniceScale: 1.3,
      dentils: true,
      roof: { type: 'hip', pitch: 30, over: 0.3 }
    },
    {
      of: 'plan:1',
      y: 0.02,
      h: 9.6,
      floors: [4.4,2.6,2.6],
      face: { style: 'georgian', bay: 3, w: 1.2, h: 0.66, frame: 'f4f1e8', surround: 'lintel', trim: 'd8cfba' },
      base: false,
      cornice: 'band',
      roof: { type: 'hip', pitch: 24, over: 0.2 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 1, u: 0.5, w: 1.4, h: 2.9, steps: 3, hood: 'pediment' },
    { t: 'box', at: [-7.75,0,-12.55], size: [0.3,4.3,9.1], color: 'ddd5c2' },
    { t: 'box', at: [-8,4.3,-12.55], size: [0.5,0.55,9.4], color: 'e6dfce' },
    { t: 'box', at: [-7.93,0.7,-11.4], size: [0.08,3,3.6], color: '4a3c34' },
    { t: 'box', at: [-8,0.9,-11.4], size: [0.08,2.4,1.2], color: '3a4a5a' },
    {
      t: 'rods',
      color: 'e8e2d2',
      lines: [[[-8.4,0.4,-13.6],[-8.4,4.3,-13.6],0.26],[[-8.4,0.4,-9.2],[-8.4,4.3,-9.2],0.26]]
    },
    { t: 'box', at: [-7.98,1.3,-15.3], size: [0.1,2,1.9], color: '303c46', slot: 'glass' },
    {
      t: 'rods',
      color: 'e8e2d2',
      lines: [
        [[-8.05,3.3,-16.3],[-8.05,3.9,-15.95],0.12],
        [[-8.05,3.9,-15.95],[-8.05,4.1,-15.3],0.12],
        [[-8.05,4.1,-15.3],[-8.05,3.9,-14.65],0.12],
        [[-8.05,3.9,-14.65],[-8.05,3.3,-14.3],0.12]
      ]
    },
    { t: 'box', at: [-8.5,0,-11.4], size: [0.9,0.24,3.8], color: 'c9b990' },
    { t: 'box', at: [-8.2,0.24,-11.4], size: [0.6,0.24,3.6], color: 'c9b990' },
    { t: 'chimneys', at: [[-2,-6.5,15.4,1.8,0.8],[-2,5.5,15.4,1.8,0.8]], pots: true, color: '8a4a3a' }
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
