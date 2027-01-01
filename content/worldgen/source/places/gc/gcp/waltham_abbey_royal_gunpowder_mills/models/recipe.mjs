// Waltham Abbey Royal Gunpowder Mills: A steam-driven incorporating mill at the Royal Gunpowder Mills, Waltham Abbey, facing the Queensmead field: a square yellow-brick engine house with an arched window between two wings of mill bays, which have glazed fronts and long roofs divided by raised parapet walls.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'waltham_abbey_royal_gunpowder_mills',
  title: 'Waltham Abbey Royal Gunpowder Mills',
  anchor: [-0.00890218,51.6930247],
  heading: 71.565,
  description: 'A steam-driven incorporating mill at the Royal Gunpowder Mills, Waltham Abbey, facing the Queensmead field: a square yellow-brick engine house with an arched window between two wings of mill bays, which have glazed fronts and long roofs divided by raised parapet walls.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: 'a98f6c', base: 'a0675a', roof: '8d9193', trim: 'edebe4' },
  mat: { wall: 'brick', base: 'brick', roof: 'metal_standing_seam', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { rect: [14.509,8.421,18.6,5.5,-3.6] },
      h: 3.9,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: 'a98f6c',
      roof: { type: 'shed', pitch: 42, down: 86.4, over: 0, color: '8d9193' },
      grow: 0
    },
    {
      of: { rect: [14.255,4.379,18.6,2.6,-3.6] },
      h: 6.511171728463735,
      floors: 1,
      face: {
        style: 'arched',
        bay: 3.1,
        w: 1.15,
        h: 2.5,
        sillAt: 0.22,
        trim: 'c9b48c',
        frame: 'edebe4',
        glass: '4b5960',
        lights: [2,4]
      },
      faces: { "0": 'blank', "1": 'blank', "3": 'blank' },
      color: 'a98f6c',
      base: false,
      cornice: 'none',
      roof: { type: 'shed', pitch: 42, down: -93.6, over: 0, color: '8d9193' },
      grow: -0.045
    },
    {
      of: { rect: [-13.251,9.883,22.4,5.5,-3.7] },
      h: 3.9,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: 'a98f6c',
      roof: { type: 'shed', pitch: 42, down: 86.3, over: 0, color: '8d9193' },
      grow: -0.09
    },
    {
      of: { rect: [-13.512,5.841,22.4,2.6,-3.7] },
      h: 6.511171728463735,
      floors: 1,
      face: {
        style: 'arched',
        bay: 3.1,
        w: 1.15,
        h: 2.5,
        sillAt: 0.22,
        trim: 'c9b48c',
        frame: 'edebe4',
        glass: '4b5960',
        lights: [2,4]
      },
      faces: { "0": 'blank', "1": 'blank', "3": 'blank' },
      color: 'a98f6c',
      base: false,
      cornice: 'none',
      roof: { type: 'shed', pitch: 42, down: -93.7, over: 0, color: '8d9193' },
      grow: -0.135
    },
    {
      of: { rect: [1.675,8.53,7.15,7.4,-2.8] },
      h: 11.6,
      floors: [6.6,5],
      face: 'blank',
      color: 'a98f6c',
      base: false,
      cornice: 'corbel',
      corniceColor: 'b9a07a',
      roof: { type: 'hip', pitch: 24, over: 0.45, color: '8f908e' },
      grow: -0.18
    },
    {
      of: { rect: [1.929,13.723,7.15,3.1,-2.8] },
      h: 3.9,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: 'a98f6c',
      roof: { type: 'shed', pitch: 38, down: 87.2, over: 0.25, color: '8d9193' },
      grow: -0.225
    },
    {
      of: { ring: [[-3.35,4.3],[3.9,4.1],[2.59,-15.52],[-3.97,-15.17]] },
      h: 5.6,
      floors: 1,
      face: {
        style: 'arched',
        bay: 3.2,
        w: 1.25,
        h: 2.9,
        sillAt: 0.2,
        trim: 'c9b48c',
        frame: 'edebe4',
        glass: '4b5960',
        lights: [2,4]
      },
      faces: { "2": 'blank' },
      color: 'a98f6c',
      base: { h: 0.5, out: 0.08, color: '8f7a5e' },
      cornice: 'corbel',
      corniceColor: 'b9a07a',
      roof: { type: 'gable', pitch: 38, dir: 87, over: 0.15, verge: 'coped', color: '7e7f80', gableColor: 'a98f6c' },
      grow: -0.27
    },
    {
      of: { rect: [-5.2,-12.1,2.7,4,0] },
      h: 3,
      floors: 1,
      face: { style: 'arched', bay: 2, w: 0.9, h: 1.6, trim: 'c9b48c', frame: 'edebe4', glass: '4b5960' },
      color: 'a98f6c',
      base: false,
      cornice: 'none',
      roof: { type: 'shed', pitch: 24, down: 180, over: 0.15, color: '7e7f80' },
      grow: -0.315
    }
  ],
  parts: [
    { t: 'box', at: [14.685,0.02,11.216], size: [18.5,1.5,0.16], color: 'a0675a', deg: -3.6, slot: 'base' },
    {
      t: 'boxes',
      color: 'edebe4',
      at: [[14.688,1.5,11.266,18.6,0.14,0.3,-3.6],[14.69,3.6799999999999997,11.306,18.700000000000003,0.24,0.42,-3.6]],
      slot: 'trim',
      near: 1
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 1.55,
      y: 1.66,
      w: 2.74,
      h: 1.95,
      head: 'flat',
      surround: 'flat',
      lights: [4,2],
      frame: 'edebe4',
      trim: 'edebe4',
      glass: '4b5960'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 4.65,
      y: 1.66,
      w: 2.74,
      h: 1.95,
      head: 'flat',
      surround: 'flat',
      lights: [4,2],
      frame: 'edebe4',
      trim: 'edebe4',
      glass: '4b5960'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 7.75,
      y: 1.66,
      w: 2.74,
      h: 1.95,
      head: 'flat',
      surround: 'flat',
      lights: [4,2],
      frame: 'edebe4',
      trim: 'edebe4',
      glass: '4b5960'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 10.85,
      y: 1.66,
      w: 2.74,
      h: 1.95,
      head: 'flat',
      surround: 'flat',
      lights: [4,2],
      frame: 'edebe4',
      trim: 'edebe4',
      glass: '4b5960'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 13.950000000000001,
      y: 1.66,
      w: 2.74,
      h: 1.95,
      head: 'flat',
      surround: 'flat',
      lights: [4,2],
      frame: 'edebe4',
      trim: 'edebe4',
      glass: '4b5960'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 17.05,
      y: 1.66,
      w: 2.74,
      h: 1.95,
      head: 'flat',
      surround: 'flat',
      lights: [4,2],
      frame: 'edebe4',
      trim: 'edebe4',
      glass: '4b5960'
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'a98f6c',
      faces: [
        [[5.414,3.4,11.97],[5.414,4.6,11.97],[5.055,9.702222243638118,6.261],[5.055,8.25222224363812,6.261]],
        [[5.833,3.4,11.943],[5.833,4.6,11.943],[5.474,9.702222243638118,6.234],[5.474,8.25222224363812,6.234]],
        [[5.055,8.25222224363812,6.261],[5.055,9.702222243638118,6.261],[4.884,7.211171728463734,3.546],[4.884,6.011171728463735,3.546]],
        [[5.474,8.25222224363812,6.234],[5.474,9.702222243638118,6.234],[5.303,7.211171728463734,3.52],[5.303,6.011171728463735,3.52]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'b5b0a4',
      faces: [
        [[5.335,4.6499999999999995,11.995],[5.914,4.6499999999999995,11.958],[5.554,9.75222224363812,6.229],[4.975,9.75222224363812,6.266]],
        [[4.975,9.75222224363812,6.266],[5.554,9.75222224363812,6.229],[5.382,7.261171728463734,3.495],[4.803,7.261171728463734,3.531]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'a98f6c',
      faces: [[[5.414,3.4,11.97],[5.833,3.4,11.943],[5.833,4.65,11.943],[5.414,4.65,11.97]]]
    },
    { t: 'box', at: [5.616,0.02,11.837], size: [0.42,3.9,0.32], color: 'a98f6c', deg: -3.6, slot: 'wall' },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'a98f6c',
      faces: [
        [[11.392,3.4,11.593],[11.392,4.6,11.593],[11.033,9.702222243638118,5.885],[11.033,8.25222224363812,5.885]],
        [[11.811,3.4,11.567],[11.811,4.6,11.567],[11.452,9.702222243638118,5.858],[11.452,8.25222224363812,5.858]],
        [[11.033,8.25222224363812,5.885],[11.033,9.702222243638118,5.885],[10.862,7.211171728463734,3.17],[10.862,6.011171728463735,3.17]],
        [[11.452,8.25222224363812,5.858],[11.452,9.702222243638118,5.858],[11.281,7.211171728463734,3.144],[11.281,6.011171728463735,3.144]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'b5b0a4',
      faces: [
        [[11.313,4.6499999999999995,11.618],[11.892,4.6499999999999995,11.582],[11.532,9.75222224363812,5.853],[10.953,9.75222224363812,5.89]],
        [[10.953,9.75222224363812,5.89],[11.532,9.75222224363812,5.853],[11.36,7.261171728463734,3.119],[10.781,7.261171728463734,3.155]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'a98f6c',
      faces: [[[11.392,3.4,11.593],[11.811,3.4,11.567],[11.811,4.65,11.567],[11.392,4.65,11.593]]]
    },
    { t: 'box', at: [11.594,0.02,11.461], size: [0.42,3.9,0.32], color: 'a98f6c', deg: -3.6, slot: 'wall' },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'a98f6c',
      faces: [
        [[17.58,3.4,11.204],[17.58,4.6,11.204],[17.221,9.702222243638118,5.495],[17.221,8.25222224363812,5.495]],
        [[17.999,3.4,11.178],[17.999,4.6,11.178],[17.64,9.702222243638118,5.469],[17.64,8.25222224363812,5.469]],
        [[17.221,8.25222224363812,5.495],[17.221,9.702222243638118,5.495],[17.05,7.211171728463734,2.781],[17.05,6.011171728463735,2.781]],
        [[17.64,8.25222224363812,5.469],[17.64,9.702222243638118,5.469],[17.469,7.211171728463734,2.754],[17.469,6.011171728463735,2.754]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'b5b0a4',
      faces: [
        [[17.501,4.6499999999999995,11.229],[18.08,4.6499999999999995,11.193],[17.72,9.75222224363812,5.464],[17.141,9.75222224363812,5.5]],
        [[17.141,9.75222224363812,5.5],[17.72,9.75222224363812,5.464],[17.548,7.261171728463734,2.729],[16.969,7.261171728463734,2.766]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'a98f6c',
      faces: [[[17.58,3.4,11.204],[17.999,3.4,11.178],[17.999,4.65,11.178],[17.58,4.65,11.204]]]
    },
    { t: 'box', at: [17.782,0.02,11.071], size: [0.42,3.9,0.32], color: 'a98f6c', deg: -3.6, slot: 'wall' },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'a98f6c',
      faces: [
        [[23.558,3.4,10.828],[23.558,4.6,10.828],[23.199,9.702222243638118,5.119],[23.199,8.25222224363812,5.119]],
        [[23.977,3.4,10.802],[23.977,4.6,10.802],[23.618,9.702222243638118,5.093],[23.618,8.25222224363812,5.093]],
        [[23.199,8.25222224363812,5.119],[23.199,9.702222243638118,5.119],[23.028,7.211171728463734,2.405],[23.028,6.011171728463735,2.405]],
        [[23.618,8.25222224363812,5.093],[23.618,9.702222243638118,5.093],[23.447,7.211171728463734,2.378],[23.447,6.011171728463735,2.378]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'b5b0a4',
      faces: [
        [[23.479,4.6499999999999995,10.853],[24.058,4.6499999999999995,10.817],[23.698,9.75222224363812,5.088],[23.119,9.75222224363812,5.124]],
        [[23.119,9.75222224363812,5.124],[23.698,9.75222224363812,5.088],[23.526,7.261171728463734,2.353],[22.947,7.261171728463734,2.39]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'a98f6c',
      faces: [[[23.558,3.4,10.828],[23.977,3.4,10.802],[23.977,4.65,10.802],[23.558,4.65,10.828]]]
    },
    { t: 'box', at: [23.76,0.02,10.695], size: [0.42,3.9,0.32], color: 'a98f6c', deg: -3.6, slot: 'wall' },
    { t: 'box', at: [-13.07,0.02,12.677], size: [22.299999999999997,1.5,0.16], color: 'a0675a', deg: -3.7, slot: 'base' },
    {
      t: 'boxes',
      color: 'edebe4',
      at: [[-13.067,1.5,12.727,22.4,0.14,0.3,-3.7],[-13.064,3.6799999999999997,12.767,22.5,0.24,0.42,-3.7]],
      slot: 'trim',
      near: 1
    },
    {
      t: 'window',
      mass: 2,
      edge: 0,
      x: 1.8666666666666665,
      y: 1.66,
      w: 3.373333333333333,
      h: 1.95,
      head: 'flat',
      surround: 'flat',
      lights: [4,2],
      frame: 'edebe4',
      trim: 'edebe4',
      glass: '4b5960'
    },
    {
      t: 'window',
      mass: 2,
      edge: 0,
      x: 5.6,
      y: 1.66,
      w: 3.373333333333333,
      h: 1.95,
      head: 'flat',
      surround: 'flat',
      lights: [4,2],
      frame: 'edebe4',
      trim: 'edebe4',
      glass: '4b5960'
    },
    {
      t: 'window',
      mass: 2,
      edge: 0,
      x: 9.333333333333332,
      y: 1.66,
      w: 3.373333333333333,
      h: 1.95,
      head: 'flat',
      surround: 'flat',
      lights: [4,2],
      frame: 'edebe4',
      trim: 'edebe4',
      glass: '4b5960'
    },
    {
      t: 'window',
      mass: 2,
      edge: 0,
      x: 13.066666666666665,
      y: 1.66,
      w: 3.373333333333333,
      h: 1.95,
      head: 'flat',
      surround: 'flat',
      lights: [4,2],
      frame: 'edebe4',
      trim: 'edebe4',
      glass: '4b5960'
    },
    {
      t: 'window',
      mass: 2,
      edge: 0,
      x: 16.799999999999997,
      y: 1.66,
      w: 3.373333333333333,
      h: 1.95,
      head: 'flat',
      surround: 'flat',
      lights: [4,2],
      frame: 'edebe4',
      trim: 'edebe4',
      glass: '4b5960'
    },
    {
      t: 'window',
      mass: 2,
      edge: 0,
      x: 20.53333333333333,
      y: 1.66,
      w: 3.373333333333333,
      h: 1.95,
      head: 'flat',
      surround: 'flat',
      lights: [4,2],
      frame: 'edebe4',
      trim: 'edebe4',
      glass: '4b5960'
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'a98f6c',
      faces: [
        [[-24.236,3.4,13.57],[-24.236,4.6,13.57],[-24.605,9.702222243638118,7.861],[-24.605,8.25222224363812,7.861]],
        [[-23.817,3.4,13.542],[-23.817,4.6,13.542],[-24.186,9.702222243638118,7.834],[-24.186,8.25222224363812,7.834]],
        [[-24.605,8.25222224363812,7.861],[-24.605,9.702222243638118,7.861],[-24.78,7.211171728463734,5.147],[-24.78,6.011171728463735,5.147]],
        [[-24.186,8.25222224363812,7.834],[-24.186,9.702222243638118,7.834],[-24.361,7.211171728463734,5.12],[-24.361,6.011171728463735,5.12]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'b5b0a4',
      faces: [
        [[-24.314,4.6499999999999995,13.595],[-23.736,4.6499999999999995,13.557],[-24.106,9.75222224363812,7.829],[-24.685,9.75222224363812,7.867]],
        [[-24.685,9.75222224363812,7.867],[-24.106,9.75222224363812,7.829],[-24.283,7.261171728463734,5.095],[-24.862,7.261171728463734,5.132]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'a98f6c',
      faces: [[[-24.236,3.4,13.57],[-23.817,3.4,13.542],[-23.817,4.65,13.542],[-24.236,4.65,13.57]]]
    },
    { t: 'box', at: [-24.034,0.02,13.436], size: [0.42,3.9,0.32], color: 'a98f6c', deg: -3.7, slot: 'wall' },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'a98f6c',
      faces: [
        [[-16.994,3.4,13.101],[-16.994,4.6,13.101],[-17.363,9.702222243638118,7.393],[-17.363,8.25222224363812,7.393]],
        [[-16.575,3.4,13.074],[-16.575,4.6,13.074],[-16.944,9.702222243638118,7.366],[-16.944,8.25222224363812,7.366]],
        [[-17.363,8.25222224363812,7.393],[-17.363,9.702222243638118,7.393],[-17.539,7.211171728463734,4.679],[-17.539,6.011171728463735,4.679]],
        [[-16.944,8.25222224363812,7.366],[-16.944,9.702222243638118,7.366],[-17.12,7.211171728463734,4.652],[-17.12,6.011171728463735,4.652]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'b5b0a4',
      faces: [
        [[-17.073,4.6499999999999995,13.126],[-16.494,4.6499999999999995,13.089],[-16.864,9.75222224363812,7.361],[-17.443,9.75222224363812,7.398]],
        [[-17.443,9.75222224363812,7.398],[-16.864,9.75222224363812,7.361],[-17.041,7.261171728463734,4.627],[-17.62,7.261171728463734,4.664]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'a98f6c',
      faces: [[[-16.994,3.4,13.101],[-16.575,3.4,13.074],[-16.575,4.65,13.074],[-16.994,4.65,13.101]]]
    },
    { t: 'box', at: [-16.792,0.02,12.968], size: [0.42,3.9,0.32], color: 'a98f6c', deg: -3.7, slot: 'wall' },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'a98f6c',
      faces: [
        [[-9.543,3.4,12.619],[-9.543,4.6,12.619],[-9.912,9.702222243638118,6.911],[-9.912,8.25222224363812,6.911]],
        [[-9.124,3.4,12.592],[-9.124,4.6,12.592],[-9.493,9.702222243638118,6.884],[-9.493,8.25222224363812,6.884]],
        [[-9.912,8.25222224363812,6.911],[-9.912,9.702222243638118,6.911],[-10.088,7.211171728463734,4.197],[-10.088,6.011171728463735,4.197]],
        [[-9.493,8.25222224363812,6.884],[-9.493,9.702222243638118,6.884],[-9.669,7.211171728463734,4.17],[-9.669,6.011171728463735,4.17]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'b5b0a4',
      faces: [
        [[-9.622,4.6499999999999995,12.645],[-9.043,4.6499999999999995,12.607],[-9.413,9.75222224363812,6.879],[-9.992,9.75222224363812,6.916]],
        [[-9.992,9.75222224363812,6.916],[-9.413,9.75222224363812,6.879],[-9.59,7.261171728463734,4.145],[-10.169,7.261171728463734,4.182]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'a98f6c',
      faces: [[[-9.543,3.4,12.619],[-9.124,3.4,12.592],[-9.124,4.65,12.592],[-9.543,4.65,12.619]]]
    },
    { t: 'box', at: [-9.341,0.02,12.486], size: [0.42,3.9,0.32], color: 'a98f6c', deg: -3.7, slot: 'wall' },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'a98f6c',
      faces: [
        [[-2.302,3.4,12.151],[-2.302,4.6,12.151],[-2.671,9.702222243638118,6.443],[-2.671,8.25222224363812,6.443]],
        [[-1.882,3.4,12.124],[-1.882,4.6,12.124],[-2.252,9.702222243638118,6.416],[-2.252,8.25222224363812,6.416]],
        [[-2.671,8.25222224363812,6.443],[-2.671,9.702222243638118,6.443],[-2.846,7.211171728463734,3.729],[-2.846,6.011171728463735,3.729]],
        [[-2.252,8.25222224363812,6.416],[-2.252,9.702222243638118,6.416],[-2.427,7.211171728463734,3.702],[-2.427,6.011171728463735,3.702]]
      ]
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'b5b0a4',
      faces: [
        [[-2.38,4.6499999999999995,12.176],[-1.801,4.6499999999999995,12.139],[-2.172,9.75222224363812,6.411],[-2.751,9.75222224363812,6.448]],
        [[-2.751,9.75222224363812,6.448],[-2.172,9.75222224363812,6.411],[-2.349,7.261171728463734,3.676],[-2.927,7.261171728463734,3.714]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall',
      color: 'a98f6c',
      faces: [[[-2.302,3.4,12.151],[-1.882,3.4,12.124],[-1.882,4.65,12.124],[-2.302,4.65,12.151]]]
    },
    { t: 'box', at: [-2.1,0.02,12.018], size: [0.42,3.9,0.32], color: 'a98f6c', deg: -3.7, slot: 'wall' },
    {
      t: 'window',
      mass: 4,
      edge: 0,
      x: 3.58,
      y: 7,
      w: 1.75,
      h: 3,
      head: 'round',
      surround: 'arch',
      lights: [2,3],
      trim: 'c9b48c',
      frame: 'edebe4',
      glass: '4b5960'
    },
    {
      t: 'window',
      mass: 4,
      edge: 1,
      x: 3.7,
      y: 7,
      w: 1.75,
      h: 3,
      head: 'round',
      surround: 'arch',
      lights: [2,3],
      trim: 'c9b48c',
      frame: 'edebe4',
      glass: '4b5960'
    },
    {
      t: 'window',
      mass: 4,
      edge: 3,
      x: 3.7,
      y: 7,
      w: 1.75,
      h: 3,
      head: 'round',
      surround: 'arch',
      lights: [2,3],
      trim: 'c9b48c',
      frame: 'edebe4',
      glass: '4b5960'
    },
    {
      t: 'window',
      mass: 4,
      edge: 2,
      x: 3.58,
      y: 7.6,
      w: 1.75,
      h: 2.6,
      head: 'round',
      surround: 'arch',
      lights: [2,3],
      trim: 'c9b48c',
      frame: 'edebe4',
      glass: '4b5960'
    },
    {
      t: 'boxes',
      color: 'c9b48c',
      at: [[1.859,6.35,12.285,2.2,0.55,0.12,-2.8],[1.861,6.9,12.325,2.3,0.14,0.24,-2.8]],
      slot: 'trim',
      near: 1
    },
    { t: 'box', at: [2.007,0.02,15.321], size: [7,1.5,0.12], color: 'a0675a', deg: -2.8, slot: 'base' },
    {
      t: 'window',
      mass: 5,
      edge: 0,
      x: 1.3,
      y: 1.66,
      w: 1.9,
      h: 1.95,
      head: 'flat',
      surround: 'flat',
      lights: [3,2],
      frame: 'edebe4',
      trim: 'edebe4',
      glass: '4b5960'
    },
    {
      t: 'window',
      mass: 5,
      edge: 0,
      x: 5.85,
      y: 1.66,
      w: 1.9,
      h: 1.95,
      head: 'flat',
      surround: 'flat',
      lights: [3,2],
      frame: 'edebe4',
      trim: 'edebe4',
      glass: '4b5960'
    },
    {
      t: 'door',
      mass: 5,
      edge: 0,
      x: 3.58,
      w: 1.7,
      h: 2.7,
      color: '3e4b46',
      surround: 'flat',
      trim: 'edebe4',
      lights: [2,2]
    },
    { t: 'boxes', color: 'edebe4', at: [[2.01,3.6799999999999997,15.381,7.3,0.22,0.3,-2.8]], slot: 'trim', near: 1 },
    {
      t: 'window',
      mass: 6,
      edge: 2,
      x: 1.45,
      y: 1.2,
      w: 1,
      h: 2.6,
      head: 'round',
      surround: 'arch',
      lights: [2,4],
      trim: 'c9b48c',
      frame: 'edebe4',
      glass: '4b5960'
    },
    {
      t: 'window',
      mass: 6,
      edge: 2,
      x: 3.28,
      y: 1.2,
      w: 1.3,
      h: 3.6,
      head: 'round',
      surround: 'arch',
      lights: [2,5],
      trim: 'c9b48c',
      frame: 'edebe4',
      glass: '4b5960'
    },
    {
      t: 'window',
      mass: 6,
      edge: 2,
      x: 5.1,
      y: 1.2,
      w: 1,
      h: 2.6,
      head: 'round',
      surround: 'arch',
      lights: [2,4],
      trim: 'c9b48c',
      frame: 'edebe4',
      glass: '4b5960'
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
