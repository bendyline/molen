// Swan Theatre, Stratford-upon-Avon: The Swan Theatre in Stratford-upon-Avon: the round end of the Gothic theatre of 1879, red brick with pale stone bands and pointed windows, the brick arcade and the tall ribbed metal roof with small pointed dormers and two spiky finials of 1986; beside it the brick stair tower, the bridge and the gabled wing of the old library and gallery. The Royal Shakespeare Theatre behind it has its own model. The wing is simplified; its heights are estimates from the photograph.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'swan_theatre_stratford_upon_avon',
  title: 'Swan Theatre, Stratford-upon-Avon',
  anchor: [-1.7041464,52.1902466],
  heading: -0.22680553629666309,
  description: 'The Swan Theatre in Stratford-upon-Avon: the round end of the Gothic theatre of 1879, red brick with pale stone bands and pointed windows, the brick arcade and the tall ribbed metal roof with small pointed dormers and two spiky finials of 1986; beside it the brick stair tower, the bridge and the gabled wing of the old library and gallery. The Royal Shakespeare Theatre behind it has its own model. The wing is simplified; its heights are estimates from the photograph.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-34.86,8.65],[-23.78,10.23],[-22.8,2.3],[-33.73,0.51]]}], parts: [] };

const design = {
  front: 4,
  bury: 1.6,
  tone: {
    wall: 'b4664a',
    wall2: 'e4dcc6',
    trim: 'd9c8a4',
    roof: '8f989d',
    roof2: '6a6d70',
    base: '985541',
    glass: '3f484c',
    door: '4a3a2e'
  },
  mat: {
    wall: 'brick',
    wall2: 'stucco',
    trim: 'stone_limestone',
    roof: 'metal_standing_seam',
    roof2: 'slate',
    base: 'brick'
  },
  masses: [
    {
      of: {
        ring: [[-9.5,0.6],[-10.1,3.4],[-9.2,6.2],[-7.4,8.3],[-4.9,9.8],[-2.3,10.5],[0.4,10.5],[2.8,9.5],[4.8,7.4],[6.2,4],[9.3,-6.6],[-5.6,-11.8],[-7.6,-5.8]]
      },
      h: 9.4,
      floors: [5,4.4],
      face: {
        style: 'gothic',
        bay: 3.05,
        w: 1.35,
        h: 0.62,
        head: 'pointed',
        lights: [2,2],
        surround: 'hood',
        trim: 'd9c8a4',
        frame: 'd9c8a4'
      },
      faces: {
        "9": {
          style: 'gothic',
          bay: 3.6,
          w: 1.35,
          h: 0.62,
          head: 'pointed',
          lights: [2,2],
          surround: 'hood',
          trim: 'd9c8a4',
          frame: 'd9c8a4'
        },
        "10": 'blank',
        "11": 'blank'
      },
      base: { h: 1, color: '985541' },
      courses: true,
      cornice: 'corbel',
      corniceColor: 'd9c8a4',
      roof: { type: 'flat', color: '8a8480' }
    },
    {
      of: {
        ring: [[-9.5,0.6],[-10.1,3.4],[-9.2,6.2],[-7.4,8.3],[-4.9,9.8],[-2.3,10.5],[0.4,10.5],[2.8,9.5],[4.8,7.4],[6.2,4],[9.3,-6.6],[-5.6,-11.8],[-7.6,-5.8]]
      },
      grow: -0.35,
      y: 9.4,
      h: 3.9,
      floors: 1,
      face: { style: 'romanesque', bay: 1.5, w: 0.85, h: 0.72, head: 'round', lights: [1,2], surround: 'none', edge: 0.2 },
      base: { h: 0.5, color: '985541' },
      cornice: 'corbel',
      corniceColor: '985541',
      roof: { type: 'gable', gables: [10], maxGable: 24, rise: 9.2, over: 0.5, color: '8f989d' }
    },
    {
      of: { ring: [[-13.6,-2.6],[-8.9,-1.8],[-6.5,-9.2],[-12.3,-10.7]] },
      h: 19.4,
      floors: 5,
      face: { style: 'slits', bay: 2.4, w: 0.4, h: 0.6 },
      base: { h: 1, color: '985541' },
      cornice: 'corbel',
      corniceColor: '985541',
      roof: { type: 'flat', parapet: 0.5, color: '8a8480' }
    },
    {
      of: { ring: [[-19.3,-3.6],[-13.2,-2.9],[-12.2,-10.7],[-18.4,-11.4]] },
      y: 4.2,
      h: 5.4,
      floors: 1,
      slot: 'wall2',
      color: 'e4dcc6',
      face: { style: 'tudor', bay: 2, w: 1.2, h: 0.4, frame: '4a3a2e', surround: 'none' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 45, slot: 'roof2', color: '6a6d70', over: 0.3, maxGable: 10 }
    },
    {
      of: { ring: [[-28.8,-9.6],[-18.6,-8.8],[-16.9,-25.8],[-27.1,-26.8]] },
      h: 9,
      floors: [4.6,4.4],
      face: {
        style: 'gothic',
        bay: 3.2,
        w: 1.6,
        h: 0.5,
        head: 'flat',
        lights: [3,2],
        surround: 'hood',
        trim: 'd9c8a4',
        frame: 'd9c8a4'
      },
      base: { h: 1, color: '985541' },
      courses: true,
      cornice: 'none',
      roof: { type: 'gable', pitch: 48, slot: 'roof2', color: '6a6d70', over: 0.4, gableColor: 'e4dcc6', maxGable: 14 }
    },
    {
      of: { ring: [[-29.5,-2.6],[-19,-1.8],[-18.2,-10.6],[-28.9,-11.4]] },
      h: 11.4,
      floors: [4.6,3.6,3.2],
      face: {
        style: 'gothic',
        bay: 3.2,
        w: 1.35,
        h: 0.62,
        head: 'pointed',
        lights: [2,2],
        surround: 'hood',
        trim: 'd9c8a4',
        frame: 'd9c8a4',
        rows: { "0": { h: 0.66 }, "2": { head: 'flat', h: 0.5 } }
      },
      base: { h: 1, color: '985541' },
      courses: true,
      cornice: 'corbel',
      corniceColor: 'd9c8a4',
      roof: { type: 'hip', rise: 8.2, over: 0.4, slot: 'roof2', color: '6a6d70' }
    },
    { of: 'plan', grow: 1, hidden: true, h: 0.5, y: 0.02 }
  ],
  parts: [
    {
      near: 1,
      t: 'sheet',
      slot: 'roof',
      color: 'a3abaf',
      faces: [
        [[-8.09,14.6,5.09],[-7.45,17,5.8],[-5.74,17,4.26]],
        [[-7.45,17,5.8],[-6.82,14.6,6.5],[-5.74,17,4.26]],
        [[-8.09,14.6,5.09],[-5.74,17,4.26],[-7.2,14.6,4.29]],
        [[-6.82,14.6,6.5],[-5.93,14.6,5.7],[-5.74,17,4.26]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '3f484c',
      faces: [[[-7.93,14.75,5.33],[-7.04,14.75,6.32],[-7.48,16.5,5.83]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'roof',
      color: 'a3abaf',
      faces: [
        [[-4.36,14.6,8.17],[-3.44,17,8.42],[-2.85,17,6.2]],
        [[-3.44,17,8.42],[-2.53,14.6,8.67],[-2.85,17,6.2]],
        [[-4.36,14.6,8.17],[-2.85,17,6.2],[-4.05,14.6,7.02]],
        [[-2.53,14.6,8.67],[-2.22,14.6,7.51],[-2.85,17,6.2]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '3f484c',
      faces: [[[-4.09,14.75,8.29],[-2.82,14.75,8.63],[-3.46,16.5,8.46]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'roof',
      color: 'a3abaf',
      faces: [
        [[0.33,14.6,8.75],[1.25,17,8.52],[0.7,17,6.29]],
        [[1.25,17,8.52],[2.18,14.6,8.29],[0.7,17,6.29]],
        [[0.33,14.6,8.75],[0.7,17,6.29],[0.04,14.6,7.58]],
        [[2.18,14.6,8.29],[1.89,14.6,7.12],[0.7,17,6.29]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '3f484c',
      faces: [[[0.62,14.75,8.72],[1.9,14.75,8.4],[1.26,16.5,8.56]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'roof',
      color: 'a3abaf',
      faces: [
        [[4.01,14.6,5.42],[4.48,17,4.6],[2.49,17,3.45]],
        [[4.48,17,4.6],[4.96,14.6,3.78],[2.49,17,3.45]],
        [[4.01,14.6,5.42],[2.49,17,3.45],[2.97,14.6,4.82]],
        [[4.96,14.6,3.78],[3.92,14.6,3.18],[2.49,17,3.45]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '3f484c',
      faces: [[[4.19,14.75,5.19],[4.85,14.75,4.05],[4.52,16.5,4.62]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'roof',
      color: 'a3abaf',
      faces: [
        [[-6.31,14.6,-1.09],[-6.64,17,-0.19],[-4.47,17,0.59]],
        [[-6.64,17,-0.19],[-6.96,14.6,0.7],[-4.47,17,0.59]],
        [[-6.31,14.6,-1.09],[-4.47,17,0.59],[-5.18,14.6,-0.68]],
        [[-6.96,14.6,0.7],[-5.83,14.6,1.11],[-4.47,17,0.59]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '3f484c',
      faces: [[[-6.45,14.75,-0.83],[-6.9,14.75,0.41],[-6.67,16.5,-0.21]]]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'roof',
      color: 'a3abaf',
      faces: [
        [[6.05,14.6,-0.87],[6.33,17,-1.78],[4.13,17,-2.45]],
        [[6.33,17,-1.78],[6.6,14.6,-2.68],[4.13,17,-2.45]],
        [[6.05,14.6,-0.87],[4.13,17,-2.45],[4.9,14.6,-1.22]],
        [[6.6,14.6,-2.68],[5.46,14.6,-3.03],[4.13,17,-2.45]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'glass',
      color: '3f484c',
      faces: [[[6.17,14.75,-1.13],[6.56,14.75,-2.39],[6.36,16.5,-1.76]]]
    },
    { near: 1, t: 'rods', slot: 'trim', color: 'c8ced2', lines: [[[-1.2,21.4,1.6],[-1.2,26.4,1.6],0.09]] },
    {
      near: 1,
      t: 'rods',
      slot: 'trim',
      color: 'd8dde0',
      lines: [
        [[-1.2,24.6,1.6],[-0.2,24.700000000000003,1.6],0.045],
        [[-1.2,24.6,1.6],[-0.49,25.1,2.31],0.045],
        [[-1.2,24.6,1.6],[-1.2,24.700000000000003,2.6],0.045],
        [[-1.2,24.6,1.6],[-1.91,25.1,2.31],0.045],
        [[-1.2,24.6,1.6],[-2.2,24.700000000000003,1.6],0.045],
        [[-1.2,24.6,1.6],[-1.91,25.1,0.89],0.045],
        [[-1.2,24.6,1.6],[-1.2,24.700000000000003,0.6],0.045],
        [[-1.2,24.6,1.6],[-0.49,25.1,0.89],0.045]
      ]
    },
    { near: 1, t: 'rods', slot: 'trim', color: 'c8ced2', lines: [[[1.6,21.4,-8.2],[1.6,26.4,-8.2],0.09]] },
    {
      near: 1,
      t: 'rods',
      slot: 'trim',
      color: 'd8dde0',
      lines: [
        [[1.6,24.6,-8.2],[2.6,24.700000000000003,-8.2],0.045],
        [[1.6,24.6,-8.2],[2.31,25.1,-7.49],0.045],
        [[1.6,24.6,-8.2],[1.6,24.700000000000003,-7.2],0.045],
        [[1.6,24.6,-8.2],[0.89,25.1,-7.49],0.045],
        [[1.6,24.6,-8.2],[0.6,24.700000000000003,-8.2],0.045],
        [[1.6,24.6,-8.2],[0.89,25.1,-8.91],0.045],
        [[1.6,24.6,-8.2],[1.6,24.700000000000003,-9.2],0.045],
        [[1.6,24.6,-8.2],[2.31,25.1,-8.91],0.045]
      ]
    },
    {
      t: 'tower',
      at: [-22.8,-13.2],
      w: 2.4,
      d: 2.4,
      y: 12,
      h: 6.4,
      n: 4,
      slot: 'wall2',
      color: 'e4dcc6',
      belfry: { n: 2, w: 0.5, h: 1.4 },
      top: 'pyramid',
      topH: 3.4,
      topColor: '6a6d70',
      near: 1
    },
    {
      near: 1,
      t: 'gable',
      mass: 5,
      edge: 0,
      w: 4.6,
      h: 1.6,
      rise: 3.4,
      out: 0.3,
      color: 'e4dcc6',
      window: { w: 1.4, h: 1.4 }
    },
    {
      near: 1,
      t: 'gable',
      mass: 4,
      edge: 3,
      u: 0.5,
      w: 4.4,
      h: 1.2,
      rise: 3.2,
      out: 0.3,
      color: 'e4dcc6',
      window: { w: 1.4, h: 1.4 }
    },
    {
      near: 1,
      t: 'gable',
      mass: 4,
      edge: 1,
      u: 0.55,
      w: 4.4,
      h: 1.2,
      rise: 3.2,
      out: 0.3,
      color: 'e4dcc6',
      window: { w: 1.4, h: 1.4 }
    },
    { near: 2, t: 'chimneys', at: [[-27.6,-19,18.4,1.4,0.9],[-17.8,-17.4,18.4,1.4,0.9]], color: '985541' },
    { near: 1, t: 'door', mass: 0, edge: 0, w: 1.4, h: 2.6, head: 'pointed' },
    { near: 1, t: 'door', mass: 5, edge: 0, w: 1.6, h: 2.8, head: 'pointed' }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
