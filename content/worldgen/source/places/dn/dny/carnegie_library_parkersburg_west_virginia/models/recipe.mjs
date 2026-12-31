// Carnegie Library: The Carnegie library in Parkersburg: a two-storey buff brick block on a raised stone basement, with a pedimented front on four giant stone columns, stone quoins, a heavy cornice and a parapet.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'carnegie_library_parkersburg_west_virginia',
  title: 'Carnegie Library',
  anchor: [-81.55598326,39.26560818],
  heading: -34.38,
  description: 'The Carnegie library in Parkersburg: a two-storey buff brick block on a raised stone basement, with a pedimented front on four giant stone columns, stone quoins, a heavy cornice and a parapet.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[6.45,-1.09],[6.57,-11.09],[-6.25,-11.18],[-6.33,-4.51],[-8.83,-4.54],[-8.8,-1.72],[-11.3,-1.74],[-11.52,11.26],[11.62,11.42],[11.77,-1.09]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 6,
  tone: { wall: 'b0926a', trim: 'd3c8ae', roof: '67625c', base: '9c9280', glass: '343f49', door: '4a3524' },
  mat: { wall: 'brick', roof: 'membrane', base: 'stone_sandstone', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 11.2,
      floors: [2.4,4.6,4.2],
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 1.6,
        h: 0.64,
        surround: 'lintel',
        frame: 'e6e0d0',
        rows: { "0": { h: 0.45, surround: 'none' } }
      },
      faces: { "6": 'blank' },
      base: { h: 2.4, out: 0.16 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.4,
      corniceColor: 'd3c8ae',
      dentils: true,
      quoins: 'd3c8ae',
      roof: { type: 'flat', parapet: 1, coping: true }
    }
  ],
  parts: [
    {
      t: 'portico',
      mass: 0,
      edge: 6,
      w: 9.6,
      depth: 1.5,
      h: 8.6,
      n: 4,
      r: 0.46,
      order: 'ionic',
      ped: 2.6,
      y: 2.4,
      color: 'd3c8ae',
      back: 0
    },
    { t: 'door', mass: 0, edge: 6, y: 2.4, w: 2, h: 3.4, head: 'round' },
    { t: 'window', mass: 0, edge: 6, y: 7.4, w: 2.2, h: 2.4, head: 'flat', surround: 'lintel', frame: 'e6e0d0' },
    { t: 'window', mass: 0, edge: 6, u: 0.15, y: 3.4, w: 1.3, h: 2.6, head: 'flat', surround: 'lintel', frame: 'e6e0d0' },
    { t: 'window', mass: 0, edge: 6, u: 0.15, y: 7.6, w: 1.3, h: 2.2, head: 'flat', surround: 'lintel', frame: 'e6e0d0' },
    { t: 'window', mass: 0, edge: 6, u: 0.85, y: 3.4, w: 1.3, h: 2.6, head: 'flat', surround: 'lintel', frame: 'e6e0d0' },
    { t: 'window', mass: 0, edge: 6, u: 0.85, y: 7.6, w: 1.3, h: 2.2, head: 'flat', surround: 'lintel', frame: 'e6e0d0' },
    { t: 'steps', mass: 0, edge: 6, w: 4.2, n: 12, h: 2.4, out: 0.34 },
    { t: 'chimneys', at: [[5,-8,13.6,0.9,1.6,0]], color: 'a8895f' }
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
