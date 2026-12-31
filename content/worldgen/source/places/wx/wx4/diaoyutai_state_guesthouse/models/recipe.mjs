// Diaoyutai State Guesthouse: Diaoyutai State Guesthouse in Beijing: a guest hall with tiered yellow glazed roofs with upturned corners, red columns and painted eaves, and marble balustrades.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'diaoyutai_state_guesthouse',
  title: 'Diaoyutai State Guesthouse',
  anchor: [116.32366254,39.91816711],
  heading: 0,
  description: 'Diaoyutai State Guesthouse in Beijing: a guest hall with tiered yellow glazed roofs with upturned corners, red columns and painted eaves, and marble balustrades.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-35.89,19.94],[5.33,20.4],[5.33,24.29],[35.56,24.75],[35.79,0.93],[26.86,0.93],[27.09,-24.49],[1.21,-24.72],[0.98,-7.77],[-4.06,-8],[-4.29,0.02],[-8.64,-0.21],[-8.87,5.51],[-15.97,5.28],[-15.74,1.39],[-21.69,1.16],[-21.46,-9.14],[-35.66,-9.37]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: {
    wall: 'c9b9a0',
    wall2: '8e3326',
    trim: '2f6b58',
    roof: 'c49a48',
    roof2: '4d7a62',
    base: 'e6e2d8',
    glass: '2c3a40',
    door: '7a2a20'
  },
  mat: { wall: 'plaster_lime', roof: 'tile_glazed', roof2: 'tile_glazed' },
  masses: [
    {
      of: 'plan',
      h: 8,
      floors: 2,
      color: 'b9a58a',
      face: { style: 'modern', bay: 3.4, w: 2, h: 0.55, frame: '7a2a20' },
      base: { h: 1.2, out: 0.4, color: 'e6e2d8' },
      cornice: 'eaves',
      corniceColor: '2f6b58',
      roof: { type: 'hip', pitch: 25, over: 1.3, top: 10.6 }
    },
    {
      of: { rect: [14,0,25,38,0] },
      y: 8,
      h: 5.6,
      color: '8e3326',
      face: { style: 'modern', bay: 3, w: 2.2, h: 0.5 },
      base: false,
      cornice: 'eaves',
      corniceColor: '2f6b58',
      roof: { type: 'irimoya', pitch: 33, dir: 90, over: 2, lift: 1, gablet: 0.5 }
    },
    {
      of: { rect: [-20,11,27,15,0] },
      y: 8,
      h: 3.4,
      color: '8e3326',
      face: { style: 'modern', bay: 3, w: 2.2, h: 0.5 },
      base: false,
      cornice: 'eaves',
      corniceColor: '2f6b58',
      roof: { type: 'irimoya', pitch: 30, over: 1.6, lift: 0.8 }
    }
  ],
  parts: [
    { t: 'portico', edge: 2, u: 0.45, w: 13, depth: 5, h: 5.6, n: 4, r: 0.3, order: 'square', ped: 0, color: '8e3326' },
    { t: 'colonnade', edges: [0], depth: 1.6, h: 6.6, bay: 3.4, r: 0.25, roof: 0, color: '8e3326' },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'e6e2d8',
      near: 1,
      at: [[-15,0,27,28,1,0.25,0],[33,0,30,8,1,0.25,0],[8,0,30,8,1,0.25,0]]
    }
  ],
  eastern: 'cn',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
