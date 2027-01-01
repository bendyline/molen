// Ardgowan Castle: Ardgowan Castle by Inverkip: a small square tower house of grey rubble on a wooded bank, four storeys of plain square openings, a corbelled course under a broken parapet, a stone outside stair to the first floor and ivy up one side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ardgowan_castle',
  title: 'Ardgowan Castle',
  anchor: [-4.8726976,55.9158],
  heading: 0,
  description: 'Ardgowan Castle by Inverkip: a small square tower house of grey rubble on a wooded bank, four storeys of plain square openings, a corbelled course under a broken parapet, a stone outside stair to the first floor and ivy up one side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '807e76', roof: '56544c', base: '6e6c64', trim: '96928a', glass: '181614', door: '24201c' },
  mat: { wall: 'stone_drywall', roof: 'gravel' },
  masses: [],
  parts: [
    {
      t: 'wall',
      path: [[-4.4,3.6],[4.4,3.6]],
      h: 12.6,
      thick: 1.5,
      color: '807e76',
      ragged: 0.01,
      holes: [
        { edge: 0, at: 2.4, sill: 9.2, w: 1, h: 1.9, head: 'flat' },
        { edge: 0, at: 4.3, sill: 10.2, w: 0.55, h: 0.9, head: 'flat' },
        { edge: 0, at: 6, sill: 9.9, w: 0.7, h: 1.3, head: 'flat' },
        { edge: 0, at: 2.2, sill: 3.8, w: 0.8, h: 2.3, head: 'flat' },
        { edge: 0, at: 4.6, sill: 5.6, w: 0.8, h: 1.4, head: 'flat' },
        { edge: 0, at: 3.6, sill: 2.9, w: 0.55, h: 1.2, head: 'flat' }
      ]
    },
    {
      t: 'wall',
      path: [[4.4,2.85],[4.4,-2.85]],
      h: 12.6,
      thick: 1.5,
      color: '807e76',
      ragged: 0.01,
      holes: [
        { edge: 0, at: 2.6, sill: 8.6, w: 1.6, h: 2.2, head: 'flat' },
        { edge: 0, at: 2.6, sill: 4.5, w: 1.5, h: 1.9, head: 'flat' }
      ]
    },
    {
      t: 'wall',
      path: [[4.4,-3.6],[-4.4,-3.6]],
      h: 12.6,
      thick: 1.5,
      color: '807e76',
      ragged: 0.01,
      holes: [
        { edge: 0, at: 4.4, sill: 8, w: 0.8, h: 1.4, head: 'flat' },
        { edge: 0, at: 2.4, sill: 4, w: 0.5, h: 1, head: 'flat' }
      ]
    },
    {
      t: 'wall',
      path: [[-4.4,-2.85],[-4.4,2.85]],
      h: 12.6,
      thick: 1.5,
      color: '807e76',
      ragged: 0.01,
      holes: [
        { edge: 0, at: 2.6, sill: 8.4, w: 0.8, h: 1.4, head: 'flat' },
        { edge: 0, at: 3.4, sill: 3.4, w: 0.5, h: 1, head: 'flat' }
      ]
    },
    { t: 'box', at: [0,0,0], size: [7.250000000000001,12,5.65], color: '1e1c19' },
    {
      t: 'boxes',
      color: '96928a',
      at: [[-4.4,12.3,4.55,0.38,0.55,0.5],[-3.5200000000000005,12.3,4.55,0.38,0.55,0.5],[-2.6400000000000006,12.3,4.55,0.38,0.55,0.5],[-1.7600000000000002,12.3,4.55,0.38,0.55,0.5],[-0.8800000000000003,12.3,4.55,0.38,0.55,0.5],[0,12.3,4.55,0.38,0.55,0.5],[0.8799999999999999,12.3,4.55,0.38,0.55,0.5],[1.7599999999999998,12.3,4.55,0.38,0.55,0.5],[2.6399999999999997,12.3,4.55,0.38,0.55,0.5],[3.5199999999999996,12.3,4.55,0.38,0.55,0.5],[4.4,12.3,4.55,0.38,0.55,0.5],[-4.4,12.3,-4.55,0.38,0.55,0.5],[-3.5200000000000005,12.3,-4.55,0.38,0.55,0.5],[-2.6400000000000006,12.3,-4.55,0.38,0.55,0.5],[-1.7600000000000002,12.3,-4.55,0.38,0.55,0.5],[-0.8800000000000003,12.3,-4.55,0.38,0.55,0.5],[0,12.3,-4.55,0.38,0.55,0.5],[0.8799999999999999,12.3,-4.55,0.38,0.55,0.5],[1.7599999999999998,12.3,-4.55,0.38,0.55,0.5],[2.6399999999999997,12.3,-4.55,0.38,0.55,0.5],[3.5199999999999996,12.3,-4.55,0.38,0.55,0.5],[4.4,12.3,-4.55,0.38,0.55,0.5],[5.3500000000000005,12.3,-3.4,0.5,0.55,0.38],[5.3500000000000005,12.3,-2.4299999999999997,0.5,0.55,0.38],[5.3500000000000005,12.3,-1.46,0.5,0.55,0.38],[5.3500000000000005,12.3,-0.48999999999999977,0.5,0.55,0.38],[5.3500000000000005,12.3,0.48,0.5,0.55,0.38],[5.3500000000000005,12.3,1.4499999999999997,0.5,0.55,0.38],[5.3500000000000005,12.3,2.4200000000000004,0.5,0.55,0.38],[5.3500000000000005,12.3,3.39,0.5,0.55,0.38],[-5.3500000000000005,12.3,-3.4,0.5,0.55,0.38],[-5.3500000000000005,12.3,-2.4299999999999997,0.5,0.55,0.38],[-5.3500000000000005,12.3,-1.46,0.5,0.55,0.38],[-5.3500000000000005,12.3,-0.48999999999999977,0.5,0.55,0.38],[-5.3500000000000005,12.3,0.48,0.5,0.55,0.38],[-5.3500000000000005,12.3,1.4499999999999997,0.5,0.55,0.38],[-5.3500000000000005,12.3,2.4200000000000004,0.5,0.55,0.38],[-5.3500000000000005,12.3,3.39,0.5,0.55,0.38]]
    },
    { t: 'box', at: [0,12.85,4.35], size: [10.9,0.35,0.9], color: '96928a' },
    { t: 'box', at: [0,12.85,-4.35], size: [10.9,0.35,0.9], color: '96928a' },
    { t: 'box', at: [5.15,12.85,0], size: [0.9,0.34,7.76], color: '96928a' },
    { t: 'box', at: [-5.15,12.85,0], size: [0.9,0.34,7.76], color: '96928a' },
    {
      t: 'wall',
      path: [[-5.300000000000001,4.5],[5.300000000000001,4.5]],
      h: [1.5,1.3],
      thick: 0.6,
      color: '807e76',
      ragged: 0.12,
      step: 0.8,
      y: 13.95
    },
    {
      t: 'wall',
      path: [[5.300000000000001,4.15],[5.300000000000001,-4.15]],
      h: [1.6,1.9],
      thick: 0.6,
      color: '807e76',
      ragged: 0.15,
      step: 0.8,
      y: 13.93
    },
    {
      t: 'wall',
      path: [[5.300000000000001,-4.5],[-5.300000000000001,-4.5]],
      h: [1.1,1.4],
      thick: 0.6,
      color: '807e76',
      ragged: 0.2,
      step: 0.8,
      y: 13.95
    },
    {
      t: 'wall',
      path: [[-5.300000000000001,-4.15],[-5.300000000000001,4.15]],
      h: [1.5,0.8],
      thick: 0.6,
      color: '807e76',
      ragged: 0.2,
      step: 0.8,
      y: 13.93
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: '96928a',
      faces: [
        [[5.1000000000000005,0,-6],[6.7,0,-6],[6.7,4.2,-0.8],[5.1000000000000005,4.2,-0.8]],
        [[5.1000000000000005,4.2,-0.8],[6.7,4.2,-0.8],[6.7,4.2,1.6],[5.1000000000000005,4.2,1.6]]
      ]
    },
    {
      t: 'wall',
      path: [[6.800000000000001,1.7],[6.800000000000001,-0.8],[6.800000000000001,-6]],
      h: [3.4,3.2,0.4],
      thick: 0.4,
      color: '807e76',
      ragged: 0.03,
      step: 1.4
    },
    { t: 'ivy', path: [[5.2,-1.7000000000000002],[5.2,-3.4]], w: 1.7, h: 11.5, y: 0.5, color: '56663a', thick: 0.7 },
    { t: 'ivy', path: [[3.0000000000000004,-4.45],[-4,-4.45]], w: 5, h: 9, y: 1, color: '4e5e36', thick: 0.6 }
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
