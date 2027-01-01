// Opium War Museum: The Opium War Museum in Humen: a pale stone front with fort-like battlements and red Chinese lettering over the dark entrance, and behind it a raised block with four square openings.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'opium_war_museum_humen',
  title: 'Opium War Museum',
  anchor: [113.65455991,22.82814411],
  heading: -38,
  description: 'The Opium War Museum in Humen: a pale stone front with fort-like battlements and red Chinese lettering over the dark entrance, and behind it a raised block with four square openings.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-15.53,14.91],[14.29,15.16],[14.78,-14.5],[-15.28,-14.92]]}], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'c2ad97', trim: 'd2c3ae', roof: '8a8278', base: '9c8c7a', glass: '2e3030', door: '4a2c22' },
  mat: { wall: 'stone_granite', roof: 'membrane', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 9.4,
      floors: 2,
      face: { bay: 5, w: 1.3, h: 0.45 },
      faces: { "0": 'blank' },
      base: { h: 0.5 },
      courses: false,
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 1.5, gap: 0.9, h: 1 } }
    },
    {
      of: { ring: [[-10.2,7],[10.2,7],[10.2,-9],[-10.2,-9]] },
      y: 9.4,
      h: 4.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5, crenel: { w: 1.2, gap: 0.8, h: 0.7 } }
    },
    {
      of: { ring: [[-12,8],[12,8],[12,-10],[-12,-10]] },
      y: 9.4,
      h: 1,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[-5.5,16.2],[5.5,16.2],[5.5,14.9],[-5.5,14.9]] },
      y: 0.02,
      h: 4.7,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'band',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 1,
      edge: 0,
      x: 4.199999999999999,
      y: 2,
      w: 1.6,
      h: 1.6,
      head: 'flat',
      surround: 'flat',
      lights: [1,1]
    },
    { t: 'window', mass: 1, edge: 0, x: 8.2, y: 2, w: 1.6, h: 1.6, head: 'flat', surround: 'flat', lights: [1,1] },
    { t: 'window', mass: 1, edge: 0, x: 12.2, y: 2, w: 1.6, h: 1.6, head: 'flat', surround: 'flat', lights: [1,1] },
    { t: 'window', mass: 1, edge: 0, x: 16.2, y: 2, w: 1.6, h: 1.6, head: 'flat', surround: 'flat', lights: [1,1] },
    {
      t: 'boxes',
      at: [[-9,6.2,15.35,1.5,1.5,0.1],[-9,6.9,15.4,1.1,0.18,0.14],[-9.1,6.3,15.4,0.18,1.2,0.14]],
      color: 'a83a30',
      near: 1
    },
    {
      t: 'boxes',
      at: [[-6,6.2,15.35,1.5,1.5,0.1],[-6,6.9,15.4,1.1,0.18,0.14],[-6.1,6.3,15.4,0.18,1.2,0.14]],
      color: 'a83a30',
      near: 1
    },
    {
      t: 'boxes',
      at: [[-3,6.2,15.35,1.5,1.5,0.1],[-3,6.9,15.4,1.1,0.18,0.14],[-3.1,6.3,15.4,0.18,1.2,0.14]],
      color: 'a83a30',
      near: 1
    },
    {
      t: 'boxes',
      at: [[0,6.2,15.35,1.5,1.5,0.1],[0,6.9,15.4,1.1,0.18,0.14],[-0.1,6.3,15.4,0.18,1.2,0.14]],
      color: 'a83a30',
      near: 1
    },
    {
      t: 'boxes',
      at: [[3,6.2,15.35,1.5,1.5,0.1],[3,6.9,15.4,1.1,0.18,0.14],[2.9,6.3,15.4,0.18,1.2,0.14]],
      color: 'a83a30',
      near: 1
    },
    {
      t: 'boxes',
      at: [[6,6.2,15.35,1.5,1.5,0.1],[6,6.9,15.4,1.1,0.18,0.14],[5.9,6.3,15.4,0.18,1.2,0.14]],
      color: 'a83a30',
      near: 1
    },
    {
      t: 'boxes',
      at: [[9,6.2,15.35,1.5,1.5,0.1],[9,6.9,15.4,1.1,0.18,0.14],[8.9,6.3,15.4,0.18,1.2,0.14]],
      color: 'a83a30',
      near: 1
    },
    { t: 'door', mass: 3, edge: 0, w: 6, h: 3.7, color: '3a2a22' },
    { t: 'box', at: [0,3.9,16.25], size: [4,0.6,0.2], color: '5a2a22' },
    { t: 'statue', at: [-6.5,19], h: 2, pedestal: [1.2,1.2] },
    { t: 'statue', at: [6.5,19], h: 2, pedestal: [1.2,1.2] }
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
