// Holy Forty Martyrs Church, Veliko Tarnovo: Holy Forty Martyrs Church in Veliko Tarnovo: a restored stone basilica with stepped red tile roofs, a long open arcade of round arches down one side, a gabled block with tall blind arches at one end and a raised nave with small arched windows and a cross.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'holy_forty_martyrs_church_veliko_tarnovo',
  title: 'Holy Forty Martyrs Church, Veliko Tarnovo',
  anchor: [25.6499385,43.0844894],
  heading: 88,
  description: 'Holy Forty Martyrs Church in Veliko Tarnovo: a restored stone basilica with stepped red tile roofs, a long open arcade of round arches down one side, a gabled block with tall blind arches at one end and a raised nave with small arched windows and a cross.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'b39a78', trim: 'c9b595', roof: 'a8583f', base: '93826a', glass: '2c2724', door: '4a3526' },
  mat: { wall: 'stone_sandstone', trim: 'stone_limestone', roof: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [-2,4,12.8,17.6,0] },
      h: 5.6,
      floors: 1,
      face: { style: 'romanesque', bay: 2.8, w: 0.8, h: 0.45, sillAt: 0.3, head: 'round', surround: 'arch', trim: '9a6b52' },
      faces: { "1": 'blank' },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 20, over: 0.35 }
    },
    {
      of: { rect: [-1.8,2.4,7.6,20,0] },
      h: 9,
      floors: [6.2,2.8],
      face: {
        style: 'romanesque',
        bay: 2.8,
        w: 0.8,
        h: 0.45,
        sillAt: 0.3,
        head: 'round',
        surround: 'arch',
        trim: '9a6b52',
        rows: { "0": 'blank' }
      },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 25, over: 0.45, dir: 90, color: 'a8583f' }
    },
    {
      of: { rect: [0,-9.6,17,8.8,0] },
      h: 6.6,
      floors: 1,
      face: { style: 'blank' },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 26, over: 0.45, dir: 0, color: 'a8583f' }
    },
    {
      of: { rect: [-1.8,-6.6,7.8,4.4,0] },
      h: 10.6,
      floors: [7.8,2.8],
      y: 0.02,
      face: {
        style: 'romanesque',
        bay: 2.8,
        w: 0.7,
        h: 0.45,
        sillAt: 0.3,
        head: 'round',
        surround: 'arch',
        trim: '9a6b52',
        n: 3,
        rows: { "0": 'blank' }
      },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 26, over: 0.45, dir: 0, color: 'a8583f' }
    }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 0,
      edges: [1],
      depth: 3.4,
      thick: 0.75,
      h: 4.9,
      bay: 2.9,
      w: 2.25,
      open: 3.9,
      head: 'round',
      color: 'b39a78',
      roofColor: 'a8583f',
      rise: 1.3
    },
    {
      t: 'window',
      mass: 2,
      edge: 1,
      u: 0.2,
      y: 0.9,
      w: 1.8,
      h: 4.6,
      head: 'round',
      surround: 'arch',
      glass: 'a98f6e',
      lights: [1,1]
    },
    {
      t: 'window',
      mass: 2,
      edge: 1,
      u: 0.5,
      y: 0.9,
      w: 1.8,
      h: 4.6,
      head: 'round',
      surround: 'arch',
      glass: 'a98f6e',
      lights: [1,1]
    },
    {
      t: 'window',
      mass: 2,
      edge: 1,
      u: 0.8,
      y: 0.9,
      w: 1.8,
      h: 4.6,
      head: 'round',
      surround: 'arch',
      glass: 'a98f6e',
      lights: [1,1]
    },
    { t: 'door', mass: 2, edge: 1, u: 0.5, w: 1.1, h: 2.2, head: 'flat', surround: 'lintel' },
    {
      t: 'rods',
      color: '33312e',
      lines: [[[1.9,12.4,-6.6],[1.9,14,-6.6],0.07],[[1.9,13.55,-7.05],[1.9,13.55,-6.15],0.07]]
    },
    { t: 'steps', mass: 0, edge: 1, w: 4, n: 5, h: 0.8, out: 5 }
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
