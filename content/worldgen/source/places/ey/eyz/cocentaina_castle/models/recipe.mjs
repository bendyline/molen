// Cocentaina Castle: The keep of Cocentaina: a lone square tower of warm ochre stone with raised corner piers, few small arched windows and a flat battlemented top, on a bare rocky summit.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cocentaina_castle',
  title: 'Cocentaina Castle',
  anchor: [-0.44753299,38.74592211],
  heading: 33.69006753,
  description: 'The keep of Cocentaina: a lone square tower of warm ochre stone with raised corner piers, few small arched windows and a flat battlemented top, on a bare rocky summit.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 14,
  tone: { wall: 'c9ad80', trim: 'd8c398', roof: '9a8564', base: 'a8906a', glass: '262626', door: '3a2a1c' },
  mat: { wall: 'stone_drywall', roof: 'membrane', trim: 'stone_sandstone', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [0,0,13.6,13,0] },
      h: 14.5,
      floors: 3,
      face: {
        style: 'slits',
        bay: 6.5,
        w: 0.7,
        h: 0.3,
        n: 1,
        rows: { "1": { style: 'arched', w: 1.2, h: 0.42, n: 1 }, "2": { style: 'arched', w: 1.1, h: 0.38, n: 1 } }
      },
      cornice: 'simple',
      corniceColor: 'd8c398',
      quoins: 'a98a62',
      courses: [1,2],
      base: { h: 1.6, out: 0.35 },
      roof: { type: 'flat', parapet: 0.9 }
    }
  ],
  parts: [
    { t: 'boxes', slot: 'base', color: 'b89c74', at: [[-7,0,-6.6,1.7,15.8,1.7]] },
    { t: 'boxes', slot: 'trim', color: 'd8c398', at: [[-7,15.8,-6.6,1.9,0.45,1.9],[-7,16.25,-6.6,0.9,0.7,0.9]] },
    { t: 'boxes', slot: 'base', color: 'b89c74', at: [[7,0,-6.6,1.7,15.8,1.7]] },
    { t: 'boxes', slot: 'trim', color: 'd8c398', at: [[7,15.8,-6.6,1.9,0.45,1.9],[7,16.25,-6.6,0.9,0.7,0.9]] },
    { t: 'boxes', slot: 'base', color: 'b89c74', at: [[-7,0,6.6,1.7,15.8,1.7]] },
    { t: 'boxes', slot: 'trim', color: 'd8c398', at: [[-7,15.8,6.6,1.9,0.45,1.9],[-7,16.25,6.6,0.9,0.7,0.9]] },
    { t: 'boxes', slot: 'base', color: 'b89c74', at: [[7,0,6.6,1.7,15.8,1.7]] },
    { t: 'boxes', slot: 'trim', color: 'd8c398', at: [[7,15.8,6.6,1.9,0.45,1.9],[7,16.25,6.6,0.9,0.7,0.9]] },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: 'd8c398',
      at: [[0,15.4,-6.45,1.2,0.8,0.6],[0,15.4,6.45,1.2,0.8,0.6],[-6.75,15.4,0,0.6,0.8,1.2],[6.75,15.4,0,0.6,0.8,1.2]]
    },
    {
      t: 'door',
      mass: 0,
      edge: 0,
      u: 0.5,
      w: 1.2,
      h: 2.4,
      y: 1.6,
      steps: 0,
      head: 'round',
      surround: 'arch',
      color: '3a2a1c'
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
