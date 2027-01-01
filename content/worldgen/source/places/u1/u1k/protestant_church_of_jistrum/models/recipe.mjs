// Protestant church of Jistrum: The church of Jistrum, a small medieval Frisian church of red brick with a rounded east end under red pantiles and a slim square west tower with a saddle roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'protestant_church_of_jistrum',
  title: 'Protestant church of Jistrum',
  anchor: [6.066845,53.2122539],
  heading: 77,
  description: 'The church of Jistrum, a small medieval Frisian church of red brick with a rounded east end under red pantiles and a slim square west tower with a saddle roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 13,
  tone: { wall: '9b5c49', trim: 'd8ccb4', roof: '96503c', base: '7c4c3e', glass: '3b4650', door: '3f2c22', gold: '3b3a36' },
  mat: { wall: 'brick', roof: 'tile_ceramic' },
  masses: [
    {
      of: {
        ring: [[1.7,7],[3.2,6.9],[3.9,-6.7],[3.2,-8.5],[2,-9.5],[0.8,-9.9],[-0.6,-9.9],[-2.3,-9.2],[-3,-8.6],[-3.5,-7.1],[-4.3,6.7],[-2.8,6.6]]
      },
      h: 5.6,
      floors: 1,
      face: 'blank',
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 50, over: 0.3 }
    },
    {
      of: { rect: [-0.65,8.6,4.6,4.2,0] },
      y: 0.02,
      h: 15.6,
      floors: [5.6,4,3,3],
      courses: [3],
      cornice: 'simple',
      face: 'blank',
      roof: { type: 'gable', pitch: 45, dir: 90, over: 0.15, verge: 'coped' }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 0,
      edge: 1,
      u: 0.3,
      w: 1.25,
      y: 1.4,
      h: 2.8,
      head: 'round',
      lights: [2,4],
      frame: 'e2dbc8',
      surround: 'arch'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      u: 0.55,
      w: 1.25,
      y: 1.4,
      h: 2.8,
      head: 'round',
      lights: [2,4],
      frame: 'e2dbc8',
      surround: 'arch'
    },
    {
      t: 'window',
      mass: 0,
      edge: 1,
      u: 0.8,
      w: 1.25,
      y: 1.4,
      h: 2.8,
      head: 'round',
      lights: [2,4],
      frame: 'e2dbc8',
      surround: 'arch'
    },
    {
      t: 'window',
      mass: 0,
      edge: 9,
      u: 0.25,
      w: 1.25,
      y: 1.4,
      h: 2.8,
      head: 'round',
      lights: [2,4],
      frame: 'e2dbc8',
      surround: 'arch'
    },
    {
      t: 'window',
      mass: 0,
      edge: 9,
      u: 0.5,
      w: 1.25,
      y: 1.4,
      h: 2.8,
      head: 'round',
      lights: [2,4],
      frame: 'e2dbc8',
      surround: 'arch'
    },
    {
      t: 'window',
      mass: 0,
      edge: 9,
      u: 0.75,
      w: 1.25,
      y: 1.4,
      h: 2.8,
      head: 'round',
      lights: [2,4],
      frame: 'e2dbc8',
      surround: 'arch'
    },
    { t: 'window', mass: 0, edge: 3, w: 0.6, y: 1.8, h: 1.5, head: 'round', surround: 'arch' },
    { t: 'window', mass: 0, edge: 5, w: 0.6, y: 1.8, h: 1.5, head: 'round', surround: 'arch' },
    { t: 'window', mass: 0, edge: 7, w: 0.6, y: 1.8, h: 1.5, head: 'round', surround: 'arch' },
    { t: 'window', mass: 0, edge: 9, w: 0.6, y: 1.8, h: 1.5, head: 'round', surround: 'arch' },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      x: 1.7499999999999998,
      w: 0.75,
      y: 11.6,
      h: 2,
      head: 'round',
      glass: '15100e',
      surround: 'arch'
    },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      x: 2.8499999999999996,
      w: 0.75,
      y: 11.6,
      h: 2,
      head: 'round',
      glass: '15100e',
      surround: 'arch'
    },
    { t: 'window', mass: 1, edge: 1, x: 1.55, w: 0.75, y: 11.6, h: 2, head: 'round', glass: '15100e', surround: 'arch' },
    {
      t: 'window',
      mass: 1,
      edge: 1,
      x: 2.6500000000000004,
      w: 0.75,
      y: 11.6,
      h: 2,
      head: 'round',
      glass: '15100e',
      surround: 'arch'
    },
    { t: 'window', mass: 1, edge: 3, x: 1.55, w: 0.75, y: 11.6, h: 2, head: 'round', glass: '15100e', surround: 'arch' },
    {
      t: 'window',
      mass: 1,
      edge: 3,
      x: 2.6500000000000004,
      w: 0.75,
      y: 11.6,
      h: 2,
      head: 'round',
      glass: '15100e',
      surround: 'arch'
    },
    { t: 'window', mass: 1, edge: 0, w: 0.6, y: 7.2, h: 1.2, head: 'round' },
    { t: 'door', mass: 1, edge: 0, w: 1.3, h: 2.4, head: 'round', surround: 'arch' },
    {
      t: 'rods',
      color: '3b3a36',
      lines: [
        [[-0.65,17.8,8.6],[-0.65,19.2,8.6],0.05],
        [[-0.65,19,8.2],[-0.65,19,9.1],0.1],
        [[-0.65,19.2,8.2],[-0.65,19.55,8],0.07],
        [[0,10.4,-6.4],[0,12.2,-6.4],0.05],
        [[0,11.9,-6.8],[0,11.9,-6],0.09],
        [[0,12.1,-6.8],[0,12.45,-7],0.07]
      ]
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
