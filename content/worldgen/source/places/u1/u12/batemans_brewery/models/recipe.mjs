// Batemans Brewery: Batemans Brewery in Wainfleet: the red brick former windmill tower with a battlement top, flagpole and bottle weathervane, the brick Salem Bridge brewery house, a house with a veranda on Mill Lane and brewery sheds.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'batemans_brewery',
  title: 'Batemans Brewery',
  anchor: [0.232483,53.1041735],
  heading: -0.2792526803190927,
  description: 'Batemans Brewery in Wainfleet: the red brick former windmill tower with a battlement top, flagpole and bottle weathervane, the brick Salem Bridge brewery house, a house with a veranda on Mill Lane and brewery sheds.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '9c6650', wall2: 'b0a996', roof: '57585a', roof2: '93553f', trim: 'e4e0d4', base: '7d6458', door: '3d4a40' },
  mat: { wall: 'brick', wall2: 'stucco', roof: 'slate', roof2: 'tile_flat' },
  front: 0,
  masses: [
    {
      of: { rect: [-14.4,18.4,13,8,13] },
      h: 8.2,
      floors: 3,
      face: { style: 'georgian', bay: 2.8, w: 1.1 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 34 }
    },
    {
      of: { rect: [-4,-6.6,19,7.6,13] },
      h: 6.4,
      floors: 2,
      slot: 'wall2',
      face: { style: 'georgian', bay: 3.1, w: 1.2 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 28 }
    },
    {
      of: { rect: [12,-23,18,12,13] },
      h: 8.5,
      floors: 2,
      face: { style: 'mill', bay: 3.2 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 32 }
    },
    {
      of: { rect: [8,-36,14,11,13] },
      y: 0.02,
      h: 11,
      floors: 3,
      face: { style: 'mill', bay: 3.4 },
      roof: { type: 'gable', pitch: 26 }
    },
    {
      of: { rect: [-13,-24,13,10,13] },
      y: 0.03,
      h: 5.5,
      floors: 1,
      face: { style: 'mill', bay: 3.5 },
      roof: { type: 'gable', pitch: 28, color: '6f7274' }
    },
    {
      of: { rect: [12,20,15,7,13] },
      h: 3.4,
      floors: 1,
      face: { style: 'cottage', bay: 3 },
      roof: { type: 'gable', pitch: 38, slot: 'roof2', color: '93553f' }
    },
    {
      of: { rect: [8,29,9,6,103] },
      y: 0.02,
      h: 3,
      floors: 1,
      face: { style: 'cottage', bay: 3 },
      roof: { type: 'gable', pitch: 38, slot: 'roof2', color: '93553f' }
    }
  ],
  parts: [
    { t: 'turned', at: [-2.4,20.5], layers: [[0,4.1],[17,2.6]], color: '9c6650', n: 24, slot: 'wall' },
    { t: 'turned', at: [-2.4,20.5], layers: [[16.9,2.65],[17.3,2.95],[18.2,2.95]], color: '8c5a48', n: 24, slot: 'wall' },
    {
      t: 'boxes',
      color: '8c5a48',
      at: [[-2.4,18.2,23.25,1,0.7,0.4,0],[-0.784,18.2,22.725,1,0.7,0.4,-36],[0.215,18.2,21.35,1,0.7,0.4,-72],[0.215,18.2,19.65,1,0.7,0.4,-108],[-0.784,18.2,18.275,1,0.7,0.4,-144],[-2.4,18.2,17.75,1,0.7,0.4,180],[-4.016,18.2,18.275,1,0.7,0.4,-216],[-5.015,18.2,19.65,1,0.7,0.4,-252],[-5.015,18.2,21.35,1,0.7,0.4,-288],[-4.016,18.2,22.725,1,0.7,0.4,-324]]
    },
    { t: 'box', at: [-2.4,2.2,24.393], size: [0.85,1.15,0.2], color: 'e4e0d4', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-2.4,2.3000000000000003,24.493],
      size: [0.62,0.92,0.08],
      color: '28303a',
      deg: 0,
      slot: 'glass',
      bars: false,
      near: 1
    },
    { t: 'box', at: [-2.4,5.6,24.093], size: [0.85,1.15,0.2], color: 'e4e0d4', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-2.4,5.699999999999999,24.193],
      size: [0.62,0.92,0.08],
      color: '28303a',
      deg: 0,
      slot: 'glass',
      bars: false,
      near: 1
    },
    { t: 'box', at: [-2.4,9,23.793], size: [0.85,1.15,0.2], color: 'e4e0d4', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-2.4,9.1,23.893],
      size: [0.62,0.92,0.08],
      color: '28303a',
      deg: 0,
      slot: 'glass',
      bars: false,
      near: 1
    },
    { t: 'box', at: [-2.4,12.4,23.493], size: [0.85,1.15,0.2], color: 'e4e0d4', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-2.4,12.5,23.593],
      size: [0.62,0.92,0.08],
      color: '28303a',
      deg: 0,
      slot: 'glass',
      bars: false,
      near: 1
    },
    { t: 'box', at: [-2.4,15.4,23.228], size: [0.85,1.15,0.2], color: 'e4e0d4', deg: 0, near: 1 },
    {
      t: 'box',
      at: [-2.4,15.5,23.328],
      size: [0.62,0.92,0.08],
      color: '28303a',
      deg: 0,
      slot: 'glass',
      bars: false,
      near: 1
    },
    { t: 'box', at: [1.109,4,19.223], size: [0.85,1.15,0.2], color: 'e4e0d4', deg: -110, near: 1 },
    {
      t: 'box',
      at: [1.203,4.1,19.189],
      size: [0.62,0.92,0.08],
      color: '28303a',
      deg: -110,
      slot: 'glass',
      bars: false,
      near: 1
    },
    { t: 'box', at: [0.562,10.6,19.422], size: [0.85,1.15,0.2], color: 'e4e0d4', deg: -110, near: 1 },
    {
      t: 'box',
      at: [0.656,10.7,19.388],
      size: [0.62,0.92,0.08],
      color: '28303a',
      deg: -110,
      slot: 'glass',
      bars: false,
      near: 1
    },
    { t: 'box', at: [-5.627,7.4,19.325], size: [0.85,1.15,0.2], color: 'e4e0d4', deg: -250, near: 1 },
    {
      t: 'box',
      at: [-5.721,7.5,19.291],
      size: [0.62,0.92,0.08],
      color: '28303a',
      deg: -250,
      slot: 'glass',
      bars: false,
      near: 1
    },
    { t: 'box', at: [-5.096,13.8,19.519], size: [0.85,1.15,0.2], color: 'e4e0d4', deg: -250, near: 1 },
    {
      t: 'box',
      at: [-5.19,13.9,19.485],
      size: [0.62,0.92,0.08],
      color: '28303a',
      deg: -250,
      slot: 'glass',
      bars: false,
      near: 1
    },
    { t: 'box', at: [-2.4,5,16.854], size: [0.85,1.15,0.2], color: 'e4e0d4', deg: -180, near: 1 },
    {
      t: 'box',
      at: [-2.4,5.1,16.754],
      size: [0.62,0.92,0.08],
      color: '28303a',
      deg: -180,
      slot: 'glass',
      bars: false,
      near: 1
    },
    { t: 'box', at: [-2.4,11,17.384], size: [0.85,1.15,0.2], color: 'e4e0d4', deg: -180, near: 1 },
    {
      t: 'box',
      at: [-2.4,11.1,17.284],
      size: [0.62,0.92,0.08],
      color: '28303a',
      deg: -180,
      slot: 'glass',
      bars: false,
      near: 1
    },
    {
      t: 'rods',
      color: 'e8e6e0',
      lines: [[[-4.4,18,20.5],[-4.4,24.5,20.5],0.07],[[-0.3999999999999999,18,20.5],[-0.3999999999999999,23.5,20.5],0.06]]
    },
    {
      t: 'rods',
      color: '2c2a28',
      lines: [
        [[-2.4,18,20.5],[-2.4,22,20.5],0.09],
        [[-3.3,20.4,20.5],[-1.5,20.4,20.5],0.04],
        [[-2.4,20.4,19.6],[-2.4,20.4,21.4],0.04]
      ]
    },
    {
      t: 'rods',
      color: '7a3b28',
      lines: [
        [[-3.5999999999999996,22.2,20.5],[-1.9,22.2,20.5],0.36],
        [[-1.9,22.2,20.5],[-1.0999999999999999,22.2,20.5],0.14]
      ]
    },
    { t: 'door', at: [-3.304,24.417], deg: 13, w: 1.2, h: 2.3, head: 'segment', color: '3d4a40', near: 1 },
    {
      t: 'sign',
      at: [-15.318,22.375],
      deg: 13,
      text: 'BATEMANS BREWERY',
      h: 0.7,
      w: 9,
      y: 5.45,
      color: 'f2ede0',
      board: 'a52a22',
      near: 1
    },
    { t: 'balcony', mass: 1, edge: 0, w: 16, depth: 0.9, y: 3.2, near: 1 },
    {
      t: 'portico',
      mass: 1,
      edge: 0,
      w: 2.8,
      depth: 1.2,
      h: 2.8,
      n: 2,
      order: 'doric',
      ped: 0,
      color: 'e4e0d4',
      near: 1
    },
    { t: 'ivy', mass: 1, edge: 0, u: 0.1, w: 3.4, h: 5.2, y: 0, seed: 3, near: 1 },
    { t: 'ivy', mass: 1, edge: 0, u: 0.92, w: 3, h: 4, y: 0, seed: 5, near: 1 },
    {
      t: 'chimneys',
      at: [[-11.5,-8.3,9.8,0.8,1.2,13],[-3.5,-6.5,9.8,0.8,1.2,13],[4,-4.8,9.8,0.8,1.2,13],[-19.5,17.2,13,0.8,1.2,13],[-9.5,19.5,13,0.8,1.2,13]]
    },
    { t: 'turned', at: [22.5,-28], layers: [[0,1.6],[6.5,1.6],[7.4,0.5]], color: 'b9bfc2', n: 14 },
    { t: 'turned', at: [23.5,-23.5], layers: [[0,1.6],[6.5,1.6],[7.4,0.5]], color: 'b9bfc2', n: 14 },
    { t: 'turned', at: [24.5,-19], layers: [[0,1.6],[6.5,1.6],[7.4,0.5]], color: 'b9bfc2', n: 14 }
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
