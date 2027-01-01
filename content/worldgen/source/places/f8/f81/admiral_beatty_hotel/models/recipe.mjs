// Admiral Beatty Hotel: The Admiral Beatty in Saint John: a tall tan brick block on a two-storey pale stone base, with close rows of small sash windows and a pale parapet edged with green copper.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'admiral_beatty_hotel',
  title: 'Admiral Beatty Hotel',
  anchor: [-66.05820861,45.27267701],
  heading: -12.529,
  description: 'The Admiral Beatty in Saint John: a tall tan brick block on a two-storey pale stone base, with close rows of small sash windows and a pale parapet edged with green copper.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-24.41,22.87],[-9.12,22.83],[-9.07,7.12],[-7.8,7.19],[-7.98,6.07],[18.69,6.19],[18.75,-6.71],[20.9,-6.66],[20.98,-10.95],[23.8,-10.97],[23.87,-16.13],[20.8,-15.95],[20.78,-22.62],[-24.18,-22.71]]
    }
  ],
  parts: []
};

const design = {
  front: 12,
  ground: false,
  tone: { wall: 'a08a6c', trim: 'cfc7b4', base: 'b6ae9c', roof: '6e6a62', glass: '2a3238', door: '2c2a28' },
  mat: { wall: 'brick', trim: 'stone_limestone', base: 'stone_limestone', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 8,
      floors: [4.4,3.6],
      slot: 'base',
      face: { bay: 3.6, w: 1.8, h: 0.64, surround: 'flat', rows: { "0": { w: 2.5, h: 0.7 } } },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      y: 8,
      h: 20.4,
      floors: 7,
      face: { bay: 3, w: 1.05, h: 0.58, surround: 'lintel', trim: 'cfc7b4' },
      courses: [6],
      base: false,
      cornice: 'band',
      corniceColor: 'cfc7b4',
      roof: { type: 'flat', parapet: 1.6, coping: '6f9a86' }
    }
  ],
  parts: [
    { t: 'bands', mass: 1, ys: [20.9], h: 0.45, out: 0.3, color: '6f9a86' },
    { t: 'door', mass: 0, edge: 12, w: 3, h: 3.8, head: 'round', surround: 'arch' },
    { t: 'canopy', mass: 0, edge: 12, w: 6, depth: 2.4, y: 3.9, color: '2d3a52' },
    { t: 'flag', at: [0,-18], y: 30, h: 7, color: 'b0403a' }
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
