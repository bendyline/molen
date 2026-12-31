// Finlayson Church: Finlayson Church in Tampere: a red brick neo-Gothic church with a gabled front carrying four slim pinnacle turrets and a cross, a tall pointed window with a rose over the doors, buttressed sides with pointed windows, a steep grey metal roof and a many-sided apse.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'finlayson_church',
  title: 'Finlayson Church',
  anchor: [23.7549796,61.5022344],
  heading: 167,
  description: 'Finlayson Church in Tampere: a red brick neo-Gothic church with a gabled front carrying four slim pinnacle turrets and a cross, a tall pointed window with a rose over the doors, buttressed sides with pointed windows, a steep grey metal roof and a many-sided apse.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '9c5a40', trim: 'd2c4a8', roof: '62666a', base: '77706a', glass: '2e2826', door: '4a3426', gold: 'c9a33c' },
  mat: { wall: 'brick', roof: 'metal_standing_seam', trim: 'stone_limestone', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0.2,-3.6,14.6,25.8,-4] },
      h: 7.6,
      floors: 1,
      face: { style: 'gothic', bay: 3.7, w: 1.8, h: 0.66, sillAt: 0.2, trim: 'd2c4a8' },
      faces: { "0": 'blank', "2": 'blank' },
      cornice: 'corbel',
      roof: { type: 'gable', rise: 6.4, over: 0.35, verge: 'coped', dir: 90, gableColor: '9c5a40' }
    },
    {
      of: { rect: [0,-0.2,17,7.4,-4] },
      h: 8,
      y: 0.02,
      floors: 1,
      face: { style: 'gothic', bay: 4, w: 2.2, h: 0.6, sillAt: 0.22, trim: 'd2c4a8' },
      cornice: 'corbel',
      roof: { type: 'gable', rise: 4.4, over: 0.35, verge: 'coped', dir: 0, gableColor: '9c5a40' }
    },
    {
      of: { apse: [-0.6,9.3,5.4,94,5] },
      h: 7,
      floors: 1,
      face: { style: 'gothic', bay: 3, w: 1.4, h: 0.62, sillAt: 0.22, trim: 'd2c4a8' },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 4.6, over: 0.3 }
    },
    {
      of: { rect: [0.9,-16.4,16,1.8,-4] },
      h: 8.4,
      y: 0.04,
      floors: 1,
      face: 'blank',
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [0.9,-16.4,8.6,1.9,-4] },
      y: 8.4,
      h: 1.6,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'gable', rise: 4.6, over: 0.15, verge: 'coped', dir: 90, gableColor: '9c5a40' }
    }
  ],
  parts: [
    {
      t: 'sheet',
      slot: 'trim',
      color: 'd2c4a8',
      faces: [
        [[2.422,4.05,-17.463],[-0.531,4.05,-17.257],[-0.531,9.27,-17.257],[-0.309,9.8324,-17.272],[0.281,10.1876,-17.313],[0.946,10.453999999999999,-17.36],[1.61,10.1876,-17.406],[2.201,9.8324,-17.448],[2.422,9.27,-17.463]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'glass',
      color: '28303a',
      faces: [
        [[2.239,4.2,-17.5],[-0.355,4.2,-17.319],[-0.355,9.225,-17.319],[-0.16,9.719,-17.333],[0.359,10.030999999999999,-17.369],[0.942,10.265,-17.41],[1.526,10.030999999999999,-17.451],[2.045,9.719,-17.487],[2.239,9.225,-17.5]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'd2c4a8',
      faces: [
        [[-0.009,8.4,-17.393],[0.118,8.875,-17.402],[0.465,9.222724133595218,-17.426],[0.939,9.35,-17.46],[1.413,9.222724133595218,-17.493],[1.76,8.875,-17.517],[1.887,8.4,-17.526],[1.76,7.925000000000001,-17.517],[1.413,7.577275866404784,-17.493],[0.939,7.45,-17.46],[0.465,7.577275866404784,-17.426],[0.118,7.925,-17.402]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'glass',
      color: '28303a',
      faces: [
        [[0.278,8.4,-17.453],[0.366,8.73,-17.46],[0.607,8.97157676649773,-17.476],[0.936,9.06,-17.5],[1.265,8.97157676649773,-17.523],[1.506,8.73,-17.539],[1.594,8.4,-17.546],[1.506,8.07,-17.539],[1.265,7.828423233502271,-17.523],[0.936,7.74,-17.5],[0.607,7.828423233502271,-17.476],[0.366,8.07,-17.46]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'd2c4a8',
      faces: [
        [[7.46,3.15,-17.815],[5.604,3.15,-17.686],[5.604,5.3825,-17.686],[5.744,5.7359,-17.695],[6.115,5.9591,-17.721],[6.532,6.1265,-17.75],[6.95,5.9591,-17.78],[7.321,5.7359,-17.806],[7.46,5.3825,-17.815]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'glass',
      color: '28303a',
      faces: [
        [[7.277,3.3,-17.853],[5.781,3.3,-17.748],[5.781,5.3375,-17.748],[5.893,5.6225000000000005,-17.756],[6.192,5.8025,-17.777],[6.529,5.9375,-17.8],[6.865,5.8025,-17.824],[7.165,5.6225000000000005,-17.845],[7.277,5.3375,-17.853]]
      ],
      near: 1
    },
    { t: 'box', at: [6.532,0,-17.75], size: [2,2.7,0.14], color: 'd2c4a8', deg: 176, near: 1 },
    { t: 'box', at: [6.527,0,-17.83], size: [1.4,2.4,0.08], color: '4a3426', deg: 176, near: 1 },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'd2c4a8',
      faces: [
        [[-3.713,3.15,-17.034],[-5.568,3.15,-16.904],[-5.568,5.3825,-16.904],[-5.429,5.7359,-16.914],[-5.058,5.9591,-16.94],[-4.641,6.1265,-16.969],[-4.223,5.9591,-16.998],[-3.852,5.7359,-17.024],[-3.713,5.3825,-17.034]]
      ],
      near: 1
    },
    {
      t: 'sheet',
      slot: 'glass',
      color: '28303a',
      faces: [
        [[-3.896,3.3,-17.071],[-5.392,3.3,-16.967],[-5.392,5.3375,-16.967],[-5.28,5.6225000000000005,-16.975],[-4.981,5.8025,-16.996],[-4.644,5.9375,-17.019],[-4.307,5.8025,-17.043],[-4.008,5.6225000000000005,-17.064],[-3.896,5.3375,-17.071]]
      ],
      near: 1
    },
    { t: 'box', at: [-4.641,0,-16.969], size: [2,2.7,0.14], color: 'd2c4a8', deg: 176, near: 1 },
    { t: 'box', at: [-4.646,0,-17.049], size: [1.4,2.4,0.08], color: '4a3426', deg: 176, near: 1 },
    { t: 'box', at: [0.943,0,-17.4], size: [3.4,3.1,0.14], color: 'd2c4a8', deg: 176 },
    { t: 'box', at: [0.937,0,-17.49], size: [2.7,2.8,0.08], color: '4a3426', deg: 176, near: 1 },
    { t: 'box', at: [8.924,0,-17.958], size: [0.95,9.6,0.7], color: '9c5a40', deg: 176 },
    { t: 'box', at: [8.924,9.6,-17.958], size: [0.85,1.62,0.85], color: '9c5a40', deg: 176, near: 1 },
    {
      t: 'turned',
      at: [8.924,-17.958],
      layers: [[11.219999999999999,0.625],[11.58,0.475],[13.2,0.02]],
      color: 'd2c4a8',
      n: 4,
      near: 1
    },
    { t: 'box', at: [4.834,0,-17.672], size: [0.95,9.6,0.7], color: '9c5a40', deg: 176 },
    { t: 'box', at: [4.834,9.6,-17.672], size: [0.85,2.43,0.85], color: '9c5a40', deg: 176, near: 1 },
    { t: 'turned', at: [4.834,-17.672], layers: [[12.03,0.625],[12.57,0.475],[15,0.02]], color: 'd2c4a8', n: 4 },
    { t: 'box', at: [-2.947,0,-17.128], size: [0.95,9.6,0.7], color: '9c5a40', deg: 176 },
    { t: 'box', at: [-2.947,9.6,-17.128], size: [0.85,2.43,0.85], color: '9c5a40', deg: 176, near: 1 },
    { t: 'turned', at: [-2.947,-17.128], layers: [[12.03,0.625],[12.57,0.475],[15,0.02]], color: 'd2c4a8', n: 4 },
    { t: 'box', at: [-7.037,0,-16.842], size: [0.95,9.6,0.7], color: '9c5a40', deg: 176 },
    { t: 'box', at: [-7.037,9.6,-16.842], size: [0.85,1.62,0.85], color: '9c5a40', deg: 176, near: 1 },
    {
      t: 'turned',
      at: [-7.037,-16.842],
      layers: [[11.219999999999999,0.625],[11.58,0.475],[13.2,0.02]],
      color: 'd2c4a8',
      n: 4,
      near: 1
    },
    { t: 'box', at: [1.013,14.6,-16.402], size: [0.14,1.6,0.14], color: 'c9a33c', deg: 176, near: 1 },
    {
      t: 'box',
      at: [1.013,15.591999999999999,-16.402],
      size: [0.8800000000000001,0.14,0.14],
      color: 'c9a33c',
      deg: 176,
      near: 1
    },
    { t: 'box', at: [-8.169,0,-15.044], size: [0.8,6.6,0.8], color: '9c5a40', deg: -4 },
    { t: 'box', at: [6.895,0,-16.097], size: [0.8,6.6,0.8], color: '9c5a40', deg: -4 },
    { t: 'box', at: [-7.904,0,-11.253], size: [0.8,6.6,0.8], color: '9c5a40', deg: -4 },
    { t: 'box', at: [7.16,0,-12.307], size: [0.8,6.6,0.8], color: '9c5a40', deg: -4 },
    { t: 'box', at: [-7.025,0,1.316], size: [0.8,6.6,0.8], color: '9c5a40', deg: -4 },
    { t: 'box', at: [8.039,0,0.263], size: [0.8,6.6,0.8], color: '9c5a40', deg: -4 },
    { t: 'box', at: [-6.76,0,5.107], size: [0.8,6.6,0.8], color: '9c5a40', deg: -4 },
    { t: 'box', at: [8.304,0,4.053], size: [0.8,6.6,0.8], color: '9c5a40', deg: -4 }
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
