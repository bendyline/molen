// Orihuela Cathedral: Orihuela Cathedral: a low Gothic church of honey-coloured stone with a deep pointed portal and, at its side, a much taller square bell tower with cornices, arched bell openings and a small domed cap.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'orihuela_cathedral',
  title: 'Orihuela Cathedral',
  anchor: [-0.9460369,38.08582241],
  heading: 66.80140949,
  description: 'Orihuela Cathedral: a low Gothic church of honey-coloured stone with a deep pointed portal and, at its side, a much taller square bell tower with cornices, arched bell openings and a small domed cap.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-13.3,-5.98],[-14.45,24.72],[-15.34,38.14],[-11.51,38.76],[-12.44,46.28],[-5.13,47.12],[-4.32,41.07],[7.65,42.37],[11.17,19.84],[10.77,16.61],[14.93,-9.22],[16.6,-22.06],[15.65,-25.79],[13.95,-27.8],[12.52,-28.66],[11.66,-43.36],[10.19,-45.27],[-4.04,-45.49],[-15.9,-46.47],[-17.37,-44.81],[-15.18,-21.88]],
      holes: [[[-0.52,-32.21],[8.73,-32.33],[8.52,-41.38],[-0.89,-42.09]]]
    }
  ],
  parts: []
};

const design = {
  front: 6,
  ground: false,
  tone: { wall: 'c59a66', trim: 'd2ab76', roof: 'a86c50', base: '9d7c57', glass: '30343a', door: '3a2a20' },
  mat: { wall: 'stone_sandstone', trim: 'stone_sandstone', roof: 'tile_ceramic' },
  masses: [
    {
      of: 'plan',
      h: 11,
      floors: 1,
      face: { style: 'lancet', bay: 8, w: 1, h: 0.34, sillAt: 0.5, surround: 'arch' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [-0.6,2,13.5,70,0] },
      h: 17.5,
      floors: [11,6.5],
      face: { style: 'gothic', bay: 7, w: 1.6, h: 0.6, rows: { "0": 'blank' } },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 17, over: 0.3, dir: 90 }
    },
    {
      of: { rect: [-0.5,-9,29,11,0] },
      h: 17.4,
      floors: [11,6.4],
      face: { style: 'gothic', bay: 9, w: 1.8, rows: { "0": 'blank' } },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 17, over: 0.3, dir: 0 }
    },
    {
      of: { circle: [-0.6,-9,5,8,22.5] },
      h: 23,
      floors: [18,5],
      face: { style: 'gothic', bay: 4, w: 1.3, h: 0.66, rows: { "0": 'blank' } },
      cornice: 'simple',
      roof: { type: 'pyramid', rise: 3.2 }
    }
  ],
  parts: [
    { t: 'buttresses', mass: 1, edges: [1,3], bay: 7, w: 1.1, d: 1.5, h: 16 },
    { t: 'rose', mass: 1, edge: 0, y: 14.2, r: 1.9, petals: 10 },
    {
      t: 'arcade',
      mass: 0,
      edges: [6],
      n: 1,
      depth: 0.95,
      thick: 0.45,
      h: 9.2,
      w: 6.4,
      open: 8.2,
      head: 'pointed',
      color: 'd2ab76',
      roof: 0,
      u0: 2,
      u1: 10
    },
    {
      t: 'arcade',
      mass: 0,
      edges: [6],
      n: 1,
      depth: 0.45,
      thick: 0.45,
      h: 9.1,
      w: 4.8,
      open: 7,
      head: 'pointed',
      color: 'b68c5c',
      roof: 0,
      u0: 2.2,
      u1: 9.8
    },
    { t: 'door', mass: 0, edge: 6, w: 3.2, h: 5.6, head: 'pointed', surround: 'arch' },
    {
      t: 'tower',
      at: [-8.7,43.2],
      w: 8.2,
      d: 7.8,
      deg: 4,
      h: 31,
      stages: [9,8,7,7],
      shrink: 0.985,
      belfry: { n: 1, w: 2, h: 0.66 },
      faces: [
        null,
        { bay: 99, n: 1, w: 1, h: 0.34, head: 'round', surround: 'arch' },
        { bay: 99, n: 1, w: 1.5, h: 0.5, head: 'round', surround: 'arch' }
      ],
      cornice: 'classical',
      top: 'flat',
      parapet: 1,
      clock: { r: 0.9, at: 0.66, sides: [0,1] },
      y: 0.02
    },
    {
      t: 'tower',
      at: [-8.7,43.2],
      w: 4.6,
      n: 8,
      deg: 4,
      h: 5.4,
      stages: 1,
      belfry: { n: 1, w: 0.9, h: 0.6 },
      y: 31,
      top: 'dome',
      topH: 2.4,
      topColor: 'b9935f',
      finial: 'cross',
      finialH: 1.6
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
