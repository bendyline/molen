// Kerimäki Church: Kerimaki Church, the large wooden church of 1847: yellow boarded cross arms with broad white corner boards and white-bordered gables, two storeys of arched windows, dark roofs and a green dome on an eight-sided drum over the crossing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kerimaki_church',
  title: 'Kerimäki Church',
  anchor: [29.2850382,61.9126161],
  heading: 73,
  description: 'Kerimaki Church, the large wooden church of 1847: yellow boarded cross arms with broad white corner boards and white-bordered gables, two storeys of arched windows, dark roofs and a green dome on an eight-sided drum over the crossing.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'd2a550', trim: 'ece8dc', roof: '4e5156', base: '8c8880', glass: '39434e', door: '4a3a2c' },
  mat: { wall: 'wood_painted_lap', roof: 'metal_standing_seam', trim: 'wood_painted_lap', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [-0.1,-1,31.6,46.6,0] },
      h: 15,
      floors: [7.5,7.5],
      face: {
        style: 'arched',
        bay: 5,
        w: 2.2,
        h: 0.66,
        sillAt: 0.2,
        frame: 'ece8dc',
        surround: 'flat',
        trim: 'ece8dc',
        lights: [4,5]
      },
      faces: {
        "0": {
          style: 'arched',
          bay: 5,
          w: 2.2,
          h: 0.66,
          sillAt: 0.2,
          frame: 'ece8dc',
          surround: 'flat',
          trim: 'ece8dc',
          lights: [4,5],
          n: 3,
          skip: [1]
        }
      },
      base: { h: 1, out: 0.15, color: '8c8880' },
      cornice: 'classical',
      corniceColor: 'ece8dc',
      quoins: false,
      roof: { type: 'gable', pitch: 30, dir: 90, over: 0.6, gableColor: 'd2a550', verge: 'board' }
    },
    {
      of: { rect: [-0.8,-1.2,44.4,30.4,0] },
      h: 15,
      floors: [7.5,7.5],
      face: {
        style: 'arched',
        bay: 5,
        w: 2.2,
        h: 0.66,
        sillAt: 0.2,
        frame: 'ece8dc',
        surround: 'flat',
        trim: 'ece8dc',
        lights: [4,5]
      },
      faces: {  },
      base: { h: 1, out: 0.15, color: '8c8880' },
      cornice: 'classical',
      corniceColor: 'ece8dc',
      quoins: false,
      roof: { type: 'gable', pitch: 30, dir: 0, over: 0.6, gableColor: 'd2a550', verge: 'board' }
    },
    {
      of: { rect: [-1.4,-36,13.5,22.4,0] },
      h: 6,
      floors: 1,
      face: {
        style: 'arched',
        bay: 4.4,
        w: 1.4,
        h: 0.55,
        sillAt: 0.2,
        frame: 'ece8dc',
        surround: 'flat',
        trim: 'ece8dc',
        lights: [4,5]
      },
      cornice: 'classical',
      corniceColor: 'ece8dc',
      roof: { type: 'gable', pitch: 28, dir: 90, over: 0.4, gableColor: 'd2a550' }
    },
    { of: { circle: [-0.8,-1.2,7,8,22.5] }, h: 27.5, floors: 1, face: 'blank', cornice: 'none', roof: { type: 'flat' } }
  ],
  parts: [
    {
      t: 'tower',
      at: [-0.8,-1.2],
      r: 6.4,
      n: 8,
      y: 27.4,
      h: 3.6,
      color: 'd2a550',
      belfry: { n: 3, w: 0.9, h: 0.62, head: 'round' },
      cornice: 'classical',
      top: 'dome',
      topH: 5.8,
      topColor: '4f7a5c'
    },
    {
      t: 'tower',
      at: [-0.8,-1.2],
      r: 1.3,
      n: 8,
      y: 36.4,
      h: 2.2,
      color: 'ece8dc',
      belfry: { n: 1, w: 0.6, h: 0.65 },
      top: 'dome',
      topH: 1.2,
      topColor: '4f7a5c',
      finial: 'cross'
    },
    { t: 'box', at: [-8.8,0.9,22.42], size: [1.4,14.1,0.24], color: 'ece8dc' },
    { t: 'box', at: [8.600000000000001,0.9,22.42], size: [1.4,14.1,0.24], color: 'ece8dc' },
    {
      t: 'rods',
      color: 'ece8dc',
      lines: [
        [[-9.5,14.7,22.48],[-0.1,20.12709253038248,22.48],0.55],
        [[-0.1,20.12709253038248,22.48],[9.3,14.7,22.48],0.55]
      ]
    },
    { t: 'box', at: [-0.1,14.3,22.42], size: [18.8,0.7,0.24], color: 'ece8dc' },
    { t: 'box', at: [21.52,0.9,-9.9], size: [0.24,14.1,1.4], color: 'ece8dc' },
    { t: 'box', at: [21.52,0.9,7.500000000000001], size: [0.24,14.1,1.4], color: 'ece8dc' },
    {
      t: 'rods',
      color: 'ece8dc',
      lines: [
        [[21.58,14.7,-10.6],[21.58,20.12709253038248,-1.2],0.55],
        [[21.58,20.12709253038248,-1.2],[21.58,14.7,8.200000000000001],0.55]
      ]
    },
    { t: 'box', at: [21.52,14.3,-1.2], size: [0.24,0.7,18.8], color: 'ece8dc' },
    { t: 'box', at: [-23.12,0.9,-9.9], size: [0.24,14.1,1.4], color: 'ece8dc' },
    { t: 'box', at: [-23.12,0.9,7.500000000000001], size: [0.24,14.1,1.4], color: 'ece8dc' },
    {
      t: 'rods',
      color: 'ece8dc',
      lines: [
        [[-23.18,14.7,-10.6],[-23.18,20.12709253038248,-1.2],0.55],
        [[-23.18,20.12709253038248,-1.2],[-23.18,14.7,8.200000000000001],0.55]
      ]
    },
    { t: 'box', at: [-23.12,14.3,-1.2], size: [0.24,0.7,18.8], color: 'ece8dc' },
    { t: 'window', mass: 0, edge: 0, y: 8, w: 3, h: 6, head: 'round', lights: [4,6], frame: 'ece8dc' },
    { t: 'door', mass: 0, edge: 0, w: 2.6, h: 4, color: '4a3a2c', surround: 'ece8dc' },
    {
      t: 'boxes',
      at: [[-0.1,0,23.3,8,1,0.45],[-0.1,0,23.75,8,0.76,0.45],[-0.1,0,24.2,8,0.52,0.45],[-0.1,0,24.650000000000002,8,0.28,0.45]],
      color: 'a09c92'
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
