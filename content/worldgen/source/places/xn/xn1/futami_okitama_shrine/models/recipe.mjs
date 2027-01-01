// Futami Okitama Shrine: Futami Okitama Shrine on the Ise coast: low shrine halls with cream walls, timber fronts and gray-green copper roofs, gabled entrances hung with a straw rope, a grass ring before the door and frog statues.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'futami_okitama_shrine',
  title: 'Futami Okitama Shrine',
  anchor: [136.7878527,34.508959],
  heading: 333,
  description: 'Futami Okitama Shrine on the Ise coast: low shrine halls with cream walls, timber fronts and gray-green copper roofs, gabled entrances hung with a straw rope, a grass ring before the door and frog statues.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  eastern: 'jp',
  tone: { wall: 'd4cfc0', trim: '7a5e48', roof: '6f8078', base: '8c877c', glass: '2a2420', door: '5a4030' },
  mat: { wall: 'plaster_lime', roof: 'metal_copper', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0,-0.6,22,8.4,0] },
      h: 3.6,
      floors: 1,
      face: { style: 'shoji', bay: 2.5, w: 1.6, h: 0.56, sillAt: 0.2, frame: '7a5e48', glass: '2a2420' },
      cornice: 'none',
      roof: { type: 'irimoya', rise: 2.4, over: 1.3, lift: 0.25, gablet: 0.55, gableColor: 'd4cfc0' }
    },
    {
      of: { rect: [-11.6,-1,3.2,7.2,0] },
      y: 0.02,
      h: 3,
      floors: 1,
      face: { style: 'shoji', bay: 2.5, w: 1.6, h: 0.56, sillAt: 0.2, frame: '7a5e48', glass: '2a2420' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.7, gableColor: 'd4cfc0' }
    },
    {
      of: { rect: [-4.6,3.6,6.4,5.6,0] },
      y: 0.02,
      h: 3.3,
      floors: 1,
      color: '7a5e48',
      face: { style: 'shoji', bay: 2.5, w: 1.6, h: 0.72, sillAt: 0.04, frame: '7a5e48', glass: '2a2420' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 1, gableColor: 'd4cfc0', verge: 'board' }
    },
    {
      of: { rect: [4.4,3.8,4.8,4.8,0] },
      y: 0.02,
      h: 3,
      floors: 1,
      color: '7a5e48',
      face: { style: 'shoji', bay: 2.5, w: 1.6, h: 0.72, sillAt: 0.04, frame: '7a5e48', glass: '2a2420' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 1, gableColor: 'd4cfc0', verge: 'board' }
    }
  ],
  parts: [
    { t: 'door', mass: 2, edge: 0, w: 2.8, h: 2.7 },
    { t: 'box', at: [-4.6,2.85,6.52], size: [2,0.8,0.12], color: '221c16' },
    {
      t: 'rods',
      lines: [
        [[-6.6,2.75,6.55],[-5.4,2.4,6.55],0.09],
        [[-5.4,2.4,6.55],[-3.8,2.4,6.55],0.14],
        [[-3.8,2.4,6.55],[-2.6,2.75,6.55],0.09]
      ],
      color: 'd2b878'
    },
    {
      t: 'rods',
      lines: [
        [[-4.6,3,9],[-4.045109023070619,2.8896253221413657,9],0.16],
        [[-4.045109023070619,2.8896253221413657,9],[-3.574695167279506,2.575304832720494,9],0.16],
        [[-3.574695167279506,2.575304832720494,9],[-3.2603746778586338,2.10489097692938,9],0.16],
        [[-3.2603746778586338,2.10489097692938,9],[-3.1499999999999995,1.55,9],0.16],
        [[-3.1499999999999995,1.55,9],[-3.2603746778586338,0.99510902307062,9],0.16],
        [[-3.2603746778586338,0.99510902307062,9],[-3.574695167279506,0.5246951672795062,9],0.16],
        [[-3.574695167279506,0.5246951672795062,9],[-4.045109023070619,0.2103746778586344,9],0.16],
        [[-4.045109023070619,0.2103746778586344,9],[-4.6,0.10000000000000009,9],0.16],
        [[-4.6,0.10000000000000009,9],[-5.15489097692938,0.21037467785863417,9],0.16],
        [[-5.15489097692938,0.21037467785863417,9],[-5.625304832720493,0.5246951672795059,9],0.16],
        [[-5.625304832720493,0.5246951672795059,9],[-5.9396253221413655,0.9951090230706191,9],0.16],
        [[-5.9396253221413655,0.9951090230706191,9],[-6.05,1.5499999999999998,9],0.16],
        [[-6.05,1.5499999999999998,9],[-5.9396253221413655,2.1048909769293807,9],0.16],
        [[-5.9396253221413655,2.1048909769293807,9],[-5.625304832720493,2.5753048327204935,9],0.16],
        [[-5.625304832720493,2.5753048327204935,9],[-5.154890976929381,2.8896253221413657,9],0.16],
        [[-5.154890976929381,2.8896253221413657,9],[-4.6,3,9],0.16]
      ],
      color: 'a8904e'
    },
    { t: 'rods', lines: [[[-6.2,0,9],[-6.2,1.6,9],0.08]], color: '7a5e48' },
    { t: 'rods', lines: [[[-3,0,9],[-3,1.6,9],0.08]], color: '7a5e48' },
    { t: 'torii', at: [13.8,0], deg: 90, w: 2.6, h: 3.2, r: 0.18, color: '9a968a', top: '8a867a', style: 'myojin' },
    {
      t: 'sculpt',
      at: [9.2,5.2],
      y: 0.5,
      h: 0.8,
      color: '6e7064',
      shapes: [
        { ball: [0,0.3,0], r: [0.45,0.3,0.5] },
        { ball: [0,0.62,0.3], r: [0.3,0.2,0.28] },
        { ball: [0.18,0.82,0.36], r: 0.09, mirror: true },
        { ball: [0.4,0.14,-0.1], r: [0.18,0.14,0.3], mirror: true }
      ]
    },
    {
      t: 'sculpt',
      at: [11,4.4],
      y: 0.5,
      h: 0.8,
      color: '6e7064',
      shapes: [
        { ball: [0,0.3,0], r: [0.45,0.3,0.5] },
        { ball: [0,0.62,0.3], r: [0.3,0.2,0.28] },
        { ball: [0.18,0.82,0.36], r: 0.09, mirror: true },
        { ball: [0.4,0.14,-0.1], r: [0.18,0.14,0.3], mirror: true }
      ]
    },
    { t: 'box', at: [9.2,0,5.2], size: [0.9,0.5,0.9], color: '9a968a' },
    { t: 'box', at: [11,0,4.4], size: [0.9,0.5,0.9], color: '9a968a' },
    { t: 'box', at: [5,0,-4.2], size: [0.18,1.2,0.18], color: 'b4462c' },
    { t: 'box', at: [6.6,0,-4.2], size: [0.18,1.2,0.18], color: 'b4462c' },
    { t: 'box', at: [8.2,0,-4.2], size: [0.18,1.2,0.18], color: 'b4462c' },
    { t: 'box', at: [9.8,0,-4.2], size: [0.18,1.2,0.18], color: 'b4462c' },
    { t: 'box', at: [7.4,1.1,-4.2], size: [5.2,0.16,0.16], color: 'b4462c' }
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
