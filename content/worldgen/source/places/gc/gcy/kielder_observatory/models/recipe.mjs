// Kielder Observatory: Timber observatory on a raised deck with two square telescope turrets, a ramp and a small wind turbine.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kielder_observatory',
  title: 'Kielder Observatory',
  anchor: [-2.61582468,55.23202576],
  heading: 54,
  description: 'Timber observatory on a raised deck with two square telescope turrets, a ramp and a small wind turbine.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '9a8a66', trim: '7c6c4c', base: '6d6250', roof: '55534c', glass: '2c343a', door: '5a4a34' },
  mat: { wall: 'wood_vertical', roof: 'membrane' },
  masses: [
    {
      of: { ring: [[-3,-3.2],[-19.8,-3.2],[-19.8,3],[-3,3]] },
      y: 1.3,
      h: 2.9,
      floors: 1,
      base: false,
      face: 'blank',
      cornice: 'band',
      corniceColor: '8a7a58',
      roof: { type: 'flat', parapet: 0.25 }
    },
    {
      of: { ring: [[-6.5,-3.2],[-12.5,-3.2],[-12.5,3],[-6.5,3]] },
      y: 4.55,
      h: 2.1,
      floors: 1,
      base: false,
      face: 'blank',
      cornice: 'band',
      corniceColor: '8a7a58',
      roof: { type: 'flat', parapet: 0.25 }
    },
    {
      of: { ring: [[19.8,-3.2],[11.5,-3.2],[11.5,3],[19.8,3]] },
      y: 1.3,
      h: 2.9,
      floors: 1,
      base: false,
      face: 'blank',
      cornice: 'band',
      corniceColor: '8a7a58',
      roof: { type: 'flat', parapet: 0.25 }
    },
    {
      of: { ring: [[18.6,-3.2],[13,-3.2],[13,3],[18.6,3]] },
      y: 4.55,
      h: 2.1,
      floors: 1,
      base: false,
      face: 'blank',
      cornice: 'band',
      corniceColor: '8a7a58',
      roof: { type: 'flat', parapet: 0.25 }
    }
  ],
  parts: [
    { t: 'boxes', slot: 'trim', color: '8c7a58', at: [[8.5,1,-0.1,23,0.3,6.2]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '5e5240',
      at: [[-19,0,-2.6,0.35,1.3,0.35],[-19,0,2.4,0.35,1.3,0.35],[-13,0,-2.6,0.3,1.05,0.3],[-13,0,2.4,0.3,1.05,0.3],[-7,0,-2.6,0.3,1.05,0.3],[-7,0,2.4,0.3,1.05,0.3],[-1,0,-2.6,0.3,1.05,0.3],[-1,0,2.4,0.3,1.05,0.3],[5,0,-2.6,0.3,1.05,0.3],[5,0,2.4,0.3,1.05,0.3],[11,0,-2.6,0.3,1.05,0.3],[11,0,2.4,0.3,1.05,0.3],[19,0,-2.6,0.3,1.05,0.3],[19,0,2.4,0.3,1.05,0.3]]
    },
    { t: 'boxes', slot: 'trim', color: '9a8a66', at: [[4.2,1.3,-2.7,14.4,1.1,0.18]] },
    {
      t: 'rods',
      slot: 'trim',
      color: '8c7a58',
      lines: [
        [[-3,1.3,2.95],[-3,2.55,2.95],0.09],
        [[0,1.3,2.95],[0,2.55,2.95],0.09],
        [[3,1.3,2.95],[3,2.55,2.95],0.09],
        [[6,1.3,2.95],[6,2.55,2.95],0.09],
        [[9,1.3,2.95],[9,2.55,2.95],0.09],
        [[11.4,1.3,2.95],[11.4,2.55,2.95],0.09],
        [[-3,2.5,2.95],[11.5,2.5,2.95],0.08],
        [[-3,1.9,2.95],[11.5,1.9,2.95],0.05]
      ]
    },
    { t: 'sheet', slot: 'trim', color: '8c7a58', faces: [[[19.8,1.25,-0.8],[19.8,1.25,1],[27,0,1],[27,0,-0.8]]] },
    { t: 'boxes', slot: 'trim', color: '5a4a34', at: [[-9.5,1.4,3.03,1.1,2.2,0.08],[15.8,1.4,3.03,1.1,2.2,0.08]] },
    { t: 'rods', slot: 'trim', color: 'e4e4e0', lines: [[[-27,0,3],[-27,11,3],0.18]] },
    {
      t: 'rods',
      slot: 'trim',
      color: 'eeeeea',
      lines: [
        [[-27,11,3.25],[-27,14.4,3.25],0.1],
        [[-27,11,3.25],[-29.9,9.3,3.25],0.1],
        [[-27,11,3.25],[-24.1,9.3,3.25],0.1]
      ],
      near: 1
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
