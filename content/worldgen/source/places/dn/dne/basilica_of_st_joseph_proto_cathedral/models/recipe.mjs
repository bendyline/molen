// Basilica of St. Joseph Proto-Cathedral: The Basilica of St. Joseph Proto-Cathedral in Bardstown: a red brick church behind a white portico of tall columns and a wide pediment, with a white clock tower, an arched lantern and a dark pointed spire.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'basilica_of_st_joseph_proto_cathedral',
  title: 'Basilica of St. Joseph Proto-Cathedral',
  anchor: [-85.4713315,37.810692],
  heading: -0.243344,
  description: 'The Basilica of St. Joseph Proto-Cathedral in Bardstown: a red brick church behind a white portico of tall columns and a wide pediment, with a white clock tower, an arched lantern and a dark pointed spire.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '9c4634', trim: 'ece9e0', roof: '555a62', base: 'a8a398', glass: '303a46', door: '4a2a1c' },
  mat: { wall: 'brick', roof: 'slate', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [-1.1,-2.6,20.8,43.4,0] },
      h: 11.5,
      floors: 1,
      face: { style: 'arched', bay: 5.6, w: 1.8, h: 0.7, sillAt: 0.15, frame: 'ece9e0', surround: 'arch', trim: 'ece9e0' },
      faces: { "0": 'blank' },
      base: { h: 1.2, out: 0.15 },
      cornice: 'classical',
      corniceColor: 'ece9e0',
      roof: { type: 'gable', pitch: 25, dir: 90, over: 0.4, gableColor: 'ece9e0' }
    },
    {
      of: { rect: [-13.8,15.5,4.6,5.4,0] },
      h: 5.4,
      floors: 1,
      face: { style: 'arched', bay: 4, w: 1.6, h: 0.6, sillAt: 0.15, frame: 'ece9e0', surround: 'arch', trim: 'ece9e0' },
      cornice: 'classical',
      corniceColor: 'ece9e0',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [11.2,15.4,3.8,5.4,0] },
      h: 5.4,
      floors: 1,
      face: { style: 'arched', bay: 3.4, w: 1.4, h: 0.6, sillAt: 0.15, frame: 'ece9e0', surround: 'arch', trim: 'ece9e0' },
      cornice: 'classical',
      corniceColor: 'ece9e0',
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    { t: 'portico', mass: 0, edge: 0, w: 20.4, depth: 5.6, h: 11.2, n: 6, r: 0.62, order: 'ionic', ped: 4.4, y: 1.2 },
    { t: 'door', mass: 0, edge: 0, x: 4.4, y: 1.2, w: 2, h: 4, head: 'round' },
    { t: 'door', mass: 0, edge: 0, x: 10.4, y: 1.2, w: 2, h: 4, head: 'round' },
    { t: 'door', mass: 0, edge: 0, x: 16.4, y: 1.2, w: 2, h: 4, head: 'round' },
    { t: 'window', mass: 0, edge: 0, x: 4.4, y: 6.4, w: 1.6, h: 3.2, head: 'round', frame: 'ece9e0' },
    { t: 'window', mass: 0, edge: 0, x: 10.4, y: 6.4, w: 1.6, h: 3.2, head: 'round', frame: 'ece9e0' },
    { t: 'window', mass: 0, edge: 0, x: 16.4, y: 6.4, w: 1.6, h: 3.2, head: 'round', frame: 'ece9e0' },
    { t: 'steps', mass: 0, edge: 0, w: 20, h: 1.2, n: 6, out: 7 },
    {
      t: 'tower',
      at: [-1.1,14],
      w: 6.4,
      h: 21,
      stages: [2.6,1],
      belfry: false,
      top: 'none',
      color: 'ece9e0',
      clock: { r: 1.3 }
    },
    {
      t: 'tower',
      at: [-1.1,14],
      r: 2.8,
      n: 8,
      y: 20.8,
      h: 5.6,
      belfry: { n: 1, w: 1.2, h: 0.68, head: 'round' },
      top: 'saucer',
      topH: 1,
      topColor: 'ece9e0',
      color: 'ece9e0'
    },
    {
      t: 'tower',
      at: [-1.1,14],
      r: 1.7,
      n: 8,
      y: 27,
      h: 2.2,
      belfry: false,
      top: 'spire',
      topH: 13,
      topColor: '40444c',
      color: 'ece9e0',
      finial: 'cross'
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
