// Pocahontas County Opera House: Pocahontas County Opera House in Marlinton, 1910: a broad gabled hall of painted brick, three arched doors above steps with red railings, a row of upper windows, a dark bracketed eave and a pale boarded gable.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'pocahontas_county_opera_house',
  title: 'Pocahontas County Opera House',
  anchor: [-80.0944868,38.2225707],
  heading: -0.67005,
  description: 'Pocahontas County Opera House in Marlinton, 1910: a broad gabled hall of painted brick, three arched doors above steps with red railings, a row of upper windows, a dark bracketed eave and a pale boarded gable.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[18.13,8.52],[18.1,-8.51],[-18.13,-8.54],[-18.1,8.5]]}], parts: [] };

const design = {
  front: 0,
  tone: {
    wall: 'd8ccab',
    wall2: 'd9dcdc',
    trim: '5c5a58',
    roof: '8b8f90',
    base: 'c4b797',
    glass: '5a6367',
    door: 'e4e2d8',
    metal: '8a2a30'
  },
  mat: { wall: 'brick', wall2: 'wood_painted_lap', trim: 'wood_painted_lap', roof: 'metal_standing_seam', base: 'brick' },
  masses: [
    {
      of: 'plan',
      h: 8.8,
      floors: [5,3.8],
      face: {
        style: 'mill',
        bay: 6,
        w: 1.1,
        h: 0.5,
        lights: [2,2],
        surround: 'none',
        glass: '5a6367',
        frame: 'e4e2d8',
        rows: { "0": { none: true } }
      },
      faces: {
        "0": {
          style: 'georgian',
          n: 6,
          w: 1.05,
          h: 0.62,
          lights: [2,2],
          surround: 'none',
          glass: '5a6367',
          frame: 'e4e2d8',
          rows: { "0": { none: true } }
        },
        "1": 'blank',
        "2": 'blank'
      },
      base: { h: 0.7, out: 0.08 },
      cornice: 'corbel',
      corniceScale: 0.9,
      roof: { type: 'gable', pitch: 33, gables: [0,2], maxGable: 18, over: 0.5, gableColor: 'd5d9da' }
    }
  ],
  parts: [
    {
      t: 'door',
      mass: 0,
      edge: 0,
      u: 0.3,
      w: 1.9,
      h: 3.5,
      y: 0.9,
      head: 'round',
      surround: 'arch',
      lights: [2,3],
      color: 'e4e2d8',
      glass: '5a6367'
    },
    {
      t: 'door',
      mass: 0,
      edge: 0,
      u: 0.5,
      w: 1.9,
      h: 3.5,
      y: 0.9,
      head: 'round',
      surround: 'arch',
      lights: [2,3],
      color: 'e4e2d8',
      glass: '5a6367'
    },
    {
      t: 'door',
      mass: 0,
      edge: 0,
      u: 0.7,
      w: 1.9,
      h: 3.5,
      y: 0.9,
      head: 'round',
      surround: 'arch',
      lights: [2,3],
      color: 'e4e2d8',
      glass: '5a6367'
    },
    { t: 'window', mass: 0, edge: 0, u: 0.1, y: 1.8, w: 1.5, h: 2.6, head: 'round', surround: 'arch', lights: [2,3] },
    { t: 'window', mass: 0, edge: 0, u: 0.9, y: 1.8, w: 1.5, h: 2.6, head: 'round', surround: 'arch', lights: [2,3] },
    { t: 'boxes', slot: 'base', at: [[19.5,0,0,2.8,0.84,10,0],[21.2,0,0,0.7,0.6,10,0],[21.8,0,0,0.7,0.3,10,0]] },
    {
      t: 'rods',
      near: 1,
      slot: 'door',
      color: '8e2b32',
      lines: [
        [[18.3,1.8,-4.9],[20.8,1.8,-4.9],0.05],
        [[20.8,1.8,-4.9],[22,1,-4.9],0.05],
        [[18.3,1.35,-4.9],[20.8,1.35,-4.9],0.04],
        [[20.8,0.8,-4.9],[20.8,1.8,-4.9],0.05],
        [[22,0.1,-4.9],[22,1,-4.9],0.05],
        [[19.4,0.8,-4.9],[19.4,1.8,-4.9],0.04],
        [[18.3,1.8,-1.7],[20.8,1.8,-1.7],0.05],
        [[20.8,1.8,-1.7],[22,1,-1.7],0.05],
        [[18.3,1.35,-1.7],[20.8,1.35,-1.7],0.04],
        [[20.8,0.8,-1.7],[20.8,1.8,-1.7],0.05],
        [[22,0.1,-1.7],[22,1,-1.7],0.05],
        [[19.4,0.8,-1.7],[19.4,1.8,-1.7],0.04],
        [[18.3,1.8,1.7],[20.8,1.8,1.7],0.05],
        [[20.8,1.8,1.7],[22,1,1.7],0.05],
        [[18.3,1.35,1.7],[20.8,1.35,1.7],0.04],
        [[20.8,0.8,1.7],[20.8,1.8,1.7],0.05],
        [[22,0.1,1.7],[22,1,1.7],0.05],
        [[19.4,0.8,1.7],[19.4,1.8,1.7],0.04],
        [[18.3,1.8,4.9],[20.8,1.8,4.9],0.05],
        [[20.8,1.8,4.9],[22,1,4.9],0.05],
        [[18.3,1.35,4.9],[20.8,1.35,4.9],0.04],
        [[20.8,0.8,4.9],[20.8,1.8,4.9],0.05],
        [[22,0.1,4.9],[22,1,4.9],0.05],
        [[19.4,0.8,4.9],[19.4,1.8,4.9],0.04]
      ]
    },
    { t: 'window', near: 1, mass: 0, edge: 0, y: 10, w: 1.2, h: 1.9, lights: [2,2] },
    { t: 'relief', near: 2, mass: 0, edge: 0, u: 0.4, w: 1.3, y: 5.4, h: 1.6, d: 0.12, color: 'efe9d8' }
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
