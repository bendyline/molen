// Rein Abbey, Norway: Rein Abbey on the Fosen peninsula: the rubble-stone ruin wall of the convent church with one pointed doorway, low remains of the other walls, and the red timber farm buildings of Rein Kloster beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'rein_abbey_norway',
  title: 'Rein Abbey, Norway',
  anchor: [9.9220383,63.5646728],
  heading: 0.137233,
  description: 'Rein Abbey on the Fosen peninsula: the rubble-stone ruin wall of the convent church with one pointed doorway, low remains of the other walls, and the red timber farm buildings of Rein Kloster beside it.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -36.7,
    z: -41.6,
    step: 6,
    nx: 11,
    h: [0.9,1,1,0.9,0.9,0.9,0.8,0.7,0.3,0,-0.4,1.7,1.7,1.6,1.6,1.5,1.4,1.3,1.1,0.7,0.3,-0.1,2.2,2.3,2.2,2.2,2.1,1.9,1.8,1.5,1.1,0.6,0.1,2.5,2.4,2.3,2.2,2.1,2,1.9,1.7,1.3,0.9,0.3,2.7,2.5,2.4,2.2,2.1,1.9,1.7,1.4,1,0.5,0,2.6,2.4,2.3,2.1,1.9,1.7,1.5,1.1,0.7,0.2,-0.4,2.2,1.9,1.7,1.5,1.3,1,0.8,0.5,0.1,-0.2,-0.8,1.7,1.4,1.1,0.8,0.5,0.2,0,-0.4,-0.7,-1.1,-1.7,1,0.7,0.4,0,-0.3,-0.6,-0.9,-1.2,-1.6,-2,-2.5,0.2,-0.2,-0.6,-1,-1.3,-1.6,-2,-2.3,-2.6,-2.9,-3.3,-0.7,-1.2,-1.6,-2,-2.4,-2.7,-3.1,-3.4,-3.7,-4,-4.3]
  }
};

const design = {
  tone: { wall: '8d3b30', roof: '9c5540', trim: 'e8e4da', base: 'a39a86', door: '7a2c24', wall2: '8d3b30' },
  mat: { wall: 'wood_vertical', roof: 'tile_ceramic', base: 'stone_drywall' },
  front: 0,
  masses: [
    {
      of: { ring: [[-31.7,7.1],[-23.4,7],[-23.7,-20.1],[-32,-20.2]] },
      h: 5.4,
      floors: 2,
      face: {
        style: 'cottage',
        bay: 3.6,
        w: 1.2,
        h: 0.5,
        frame: 'e8e4da',
        surround: 'flat',
        trim: 'e8e4da',
        rows: { "0": 'blank' }
      },
      quoins: 'e8e4da',
      cornice: 'eaves',
      corniceColor: 'e8e4da',
      roof: { type: 'gable', pitch: 40 }
    },
    {
      of: { ring: [[-32,-20.2],[-23.7,-20.1],[-15.5,-25],[-15.1,-32.6],[-18,-32.7],[-27.6,-25.7]] },
      y: 0.02,
      h: 5.2,
      floors: 2,
      face: { style: 'cottage', bay: 3, w: 1.1, h: 0.5, frame: 'e8e4da', surround: 'flat', trim: 'e8e4da' },
      cornice: 'eaves',
      corniceColor: 'e8e4da',
      roof: { type: 'hip', pitch: 36 }
    },
    {
      of: { ring: [[-4.5,-29.5],[-4,-37.2],[6.5,-36.5],[5.9,-28.8]] },
      h: 3.4,
      floors: 1,
      face: { style: 'cottage', bay: 3, frame: 'e8e4da' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 38 }
    }
  ],
  parts: [
    {
      t: 'wall',
      slot: 'base',
      path: [[14.5,-9.3],[14.5,-6.5],[14.4,5.5],[14.3,7.6]],
      thick: 1.5,
      h: [6.6,8.6,8.4,5.8],
      ragged: 0.1,
      step: 1.1,
      holes: [{"edge":1,"at":0.54,"w":2.3,"h":4.8,"sill":0,"head":"pointed"}]
    },
    { t: 'box', at: [15.28,7,-0.3], size: [0.14,0.22,12.6], color: '6f6a5f', deg: 0 },
    { t: 'box', at: [14.35,0,-0.02], size: [0.12,3.5,1.8], color: '7a2c24', deg: 0 },
    {
      t: 'rods',
      color: 'e8e4da',
      lines: [
        [[14.55,0,-0.55],[14.55,2.1,-0.55],0.04],
        [[14.55,0,-0.25],[14.55,2.1,-0.25],0.04],
        [[14.55,0,0.05],[14.55,2.1,0.05],0.04],
        [[14.55,0,0.35],[14.55,2.1,0.35],0.04],
        [[14.55,0,0.65],[14.55,2.1,0.65],0.04]
      ],
      near: 1
    },
    {
      t: 'rods',
      color: 'e8e4da',
      lines: [[[14.55,2.1,-0.65],[14.55,2.1,0.75],0.06],[[14.55,0.4,-0.65],[14.55,0.4,0.75],0.05]],
      near: 1
    },
    {
      t: 'rods',
      color: '736d60',
      lines: [
        [[15.3,0,-1.3],[15.3,2.9,-1.3],0.18],
        [[15.3,2.9,-1.3],[15.3,4.2,-0.8],0.18],
        [[15.3,4.2,-0.8],[15.3,4.95,-0.02],0.18],
        [[15.3,4.95,-0.02],[15.3,4.2,0.76],0.18],
        [[15.3,4.2,0.76],[15.3,2.9,1.26],0.18],
        [[15.3,2.9,1.26],[15.3,0,1.26],0.18]
      ],
      near: 1
    },
    {
      t: 'wall',
      slot: 'base',
      path: [[13.7,-9.2],[4.4,-9.4],[4.4,-4],[-13.2,-3.8],[-13.3,1.4]],
      thick: 1.1,
      h: [3.4,1.8,2.4,1.2,1.6],
      ragged: 0.45,
      step: 1.3
    },
    {
      t: 'wall',
      slot: 'base',
      path: [[-14.2,9.3],[-8.4,9.3],[-8.3,7],[-0.7,7],[-0.8,9.3],[4.9,9.2],[5,7.5],[13.5,7.5]],
      thick: 1.1,
      h: [1.4,1.2,1.6,1.1,1.3,1.5,2,3.2],
      ragged: 0.4,
      step: 1.3
    },
    {
      t: 'wall',
      slot: 'base',
      path: [[-13.5,1.8],[-15.6,3.1],[-15.6,4.6],[-14.4,6],[-14.2,8.6]],
      thick: 1,
      h: 2,
      ragged: 0.45
    },
    {
      t: 'boxes',
      color: 'eceae4',
      near: 1,
      at: [[16.6,0.45,-4.2,0.5,0.1,1.9,0],[16.35,0.55,-4.2,0.08,0.55,1.9,0],[16.65,0,-5,0.45,0.45,0.08,0],[16.65,0,-3.4000000000000004,0.45,0.45,0.08,0],[16.6,0.45,3.9,0.5,0.1,1.9,0],[16.35,0.55,3.9,0.08,0.55,1.9,0],[16.65,0,3.0999999999999996,0.45,0.45,0.08,0],[16.65,0,4.7,0.45,0.45,0.08,0]]
    },
    { t: 'veranda', mass: 0, edges: [1], depth: 1.6, h: 2.3, bay: 2.4, r: 0.11, rail: true, color: '8d3b30' },
    { t: 'chimneys', at: [[-27.7,-2,9.6,0.9,0.9,0],[-27.8,-14,9.6,0.9,0.9,0]] }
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
