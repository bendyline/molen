// Georgia State Railroad Museum: The Central of Georgia roundhouse in Savannah: a long curved engine shed of old red brick, open on timber and brick posts towards the turntable, with a raised clerestory along its flat dark roof and a two-storey brick block at one end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'georgia_state_railroad_museum',
  title: 'Georgia State Railroad Museum',
  anchor: [-81.10114767,32.07536642],
  heading: -57.995,
  description: 'The Central of Georgia roundhouse in Savannah: a long curved engine shed of old red brick, open on timber and brick posts towards the turntable, with a raised clerestory along its flat dark roof and a two-storey brick block at one end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: '8c5443', trim: 'b9a98e', roof: '625d58', base: '77736c', glass: '2c3942', door: '2c2622' },
  mat: { wall: 'brick', roof: 'membrane' },
  masses: [
    {
      of: {
        ring: [[-45.8,2.8],[-40.2,9.4],[-32.9,14.4],[-29.3,11],[-21.7,15.5],[-6.7,20.1],[2.1,20.3],[11,19.2],[18.8,17.3],[27.4,13.4],[34.5,9],[40.8,3],[46,-2.7],[44.3,-13.9],[43.67651428313736,-14.218222502140055],[45.43731067055783,-3.1163901037872064],[40.30002589405674,2.5100756248294678],[34.081999091255945,8.438506241985593],[27.07006942961323,12.78262991753385],[18.578266891352136,16.63604636567803],[10.875219446274542,18.51121134343547],[2.0863258779421567,19.600133571039482],[-6.604813985488988,19.406501894276914],[-21.41766621963067,14.85946300929426],[-28.920710798687146,10.411663615125278],[-32.50931959233495,13.819165411613023],[-39.72958387370447,8.881628831703472],[-45.261114232934794,2.3532314580741494]]
      },
      h: 6.4,
      floors: 1,
      face: { style: 'arched', bay: 3.8, w: 1.8, h: 0.65, sillAt: 0.16, lights: [4,4], surround: 'arch' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: {
        ring: [[-45.8,2.8],[-40.2,9.4],[-32.9,14.4],[-29.3,11],[-21.7,15.5],[-6.7,20.1],[2.1,20.3],[11,19.2],[18.8,17.3],[27.4,13.4],[34.5,9],[40.8,3],[46,-2.7],[44.3,-13.9],[36.1,-18.9],[32.2,-12.8],[21.6,-20.2],[18.5,-16.5],[12.3,-11.7],[5.4,-9.3],[-1.6,-9],[-8.7,-11.4],[-16.1,-15.5],[-18.8,-18.9],[-31.8,-9.6],[-45.6,-6]]
      },
      grow: 0.2,
      y: 6.4,
      h: 0.65,
      face: 'blank',
      color: 'b9a98e',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: '625d58' }
    },
    {
      of: {
        ring: [[-38,1],[-28,7],[-15,11.5],[0,13],[14,11],[25,7],[35,0],[40,-6],[35,-10],[29,-3],[18,1.5],[6,4],[-6,4],[-18,1],[-30,-4]]
      },
      y: 6.8,
      h: 1.7,
      floors: 1,
      face: { style: 'ribbon', bay: 2, w: 1.3, h: 0.55 },
      color: 'b9a98e',
      base: false,
      cornice: 'eaves',
      roof: { type: 'flat', color: '514d49' }
    },
    {
      of: { rect: [-41,-1.5,9,9,-30] },
      y: 0.02,
      h: 8.6,
      floors: 2,
      face: { style: 'georgian', bay: 1.9, w: 1, h: 0.55, lights: [3,3], surround: 'lintel' },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.7 }
    }
  ],
  parts: [
    {
      t: 'rods',
      color: '6d4a3a',
      lines: [
        [[21.6,0,-20.2],[21.6,6.2,-20.2],0.26],
        [[20.05,0,-18.35],[20.05,6.2,-18.35],0.26],
        [[18.5,0,-16.5],[18.5,6.2,-16.5],0.26],
        [[15.4,0,-14.1],[15.4,6.2,-14.1],0.26],
        [[12.3,0,-11.7],[12.3,6.2,-11.7],0.26],
        [[8.850000000000001,0,-10.5],[8.850000000000001,6.2,-10.5],0.26],
        [[5.4,0,-9.3],[5.4,6.2,-9.3],0.26],
        [[1.9000000000000004,0,-9.15],[1.9000000000000004,6.2,-9.15],0.26],
        [[-1.6,0,-9],[-1.6,6.2,-9],0.26],
        [[-5.15,0,-10.2],[-5.15,6.2,-10.2],0.26],
        [[-8.7,0,-11.4],[-8.7,6.2,-11.4],0.26],
        [[-12.4,0,-13.45],[-12.4,6.2,-13.45],0.26],
        [[-16.1,0,-15.5],[-16.1,6.2,-15.5],0.26],
        [[-17.450000000000003,0,-17.2],[-17.450000000000003,6.2,-17.2],0.26],
        [[-18.8,0,-18.9],[-18.8,6.2,-18.9],0.26],
        [[-25.3,0,-14.25],[-25.3,6.2,-14.25],0.26]
      ]
    },
    { t: 'turned', at: [1,-36], layers: [[0,12.4],[0.12,12.4]], n: 28, color: '7a756c' },
    { t: 'box', at: [1,0.28,-36], size: [3.4,0.3,24], color: '4a4540' },
    { t: 'rods', color: '55453a', lines: [[[0.25,0.5,-48],[0.25,0.5,-24],0.09],[[1.75,0.5,-48],[1.75,0.5,-24],0.09]] },
    {
      near: 1,
      t: 'rods',
      color: '55453a',
      lines: [
        [[10.839181167831624,0.15,-28.4534435703039],[21.6,0.15,-20.2],0.09],
        [[9.282080798037981,0.15,-26.77139568218625],[18.5,0.15,-16.5],0.09],
        [[6.228576604720074,0.15,-24.756246770380727],[12.3,0.15,-11.7],0.09],
        [[3.0162513513396005,0.15,-23.765020208916518],[5.4,0.15,-9.3],0.09],
        [[-0.18857597196975662,0.15,-23.657095675698685],[-1.6,0.15,-9],0.09],
        [[-3.548594081234156,0.15,-24.464390268210284],[-8.7,0.15,-11.4],0.09],
        [[-6.942854440302794,0.15,-26.47786455987092],[-16.1,0.15,-15.5],0.09],
        [[-8.384605296337577,0.15,-27.895113607708456],[-18.8,0.15,-18.9],0.09]
      ]
    },
    { t: 'box', at: [23,1.7,9.5], size: [10,3,2.8], color: '7e3f32', deg: 30 }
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
