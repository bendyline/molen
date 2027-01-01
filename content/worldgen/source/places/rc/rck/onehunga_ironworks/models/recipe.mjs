// Onehunga Ironworks: The Onehunga iron works as photographed in 1889: a tall dark works hall with a raised roof vent, a tall brick stack and a row of pale gabled sheds. Closed in 1895; nothing of it stands today.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'onehunga_ironworks',
  title: 'Onehunga Ironworks',
  anchor: [174.7874,-36.9254],
  heading: 0,
  description: 'The Onehunga iron works as photographed in 1889: a tall dark works hall with a raised roof vent, a tall brick stack and a row of pale gabled sheds. Closed in 1895; nothing of it stands today.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '4a4540', trim: 'b9b2a4', roof: '6a6c6e', base: '5a5048', glass: '2a2e32', door: '3a2e26', wall2: 'a79f90' },
  mat: { wall: 'wood_vertical', wall2: 'wood_vertical', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [0,16.5,24,15,0] },
      h: 11,
      floors: 2,
      face: { style: 'modern', bay: 5, w: 1, h: 0.28 },
      roof: { type: 'gable', pitch: 22, dir: 0, over: 0.4 }
    },
    {
      of: { rect: [0,16.5,18,6,0] },
      y: 12,
      h: 2.4,
      floors: 1,
      face: { style: 'slits', bay: 2, w: 0.7, h: 0.6 },
      roof: { type: 'gable', pitch: 20, dir: 0, over: 0.4 }
    },
    {
      of: { rect: [-2,29.5,18,7,0] },
      h: 3.6,
      floors: 1,
      color: '55453c',
      face: { style: 'modern', bay: 3, w: 1, h: 0.55, frame: 'd8d2c4' },
      roof: { type: 'hip', pitch: 28, over: 0.35 },
      y: 0.02
    },
    {
      of: { rect: [20.4,20,5.800000000000001,16,0] },
      h: 7.2,
      floors: 2,
      slot: 'wall2',
      face: { style: 'modern', bay: 2.6, w: 0.8, h: 0.4 },
      roof: { type: 'gable', pitch: 34, dir: 90, over: 0.2 },
      y: 0.02
    },
    {
      of: { rect: [26.299999999999997,20,5.800000000000001,16,0] },
      h: 7.2,
      floors: 2,
      slot: 'wall2',
      face: { style: 'modern', bay: 2.6, w: 0.8, h: 0.4 },
      roof: { type: 'gable', pitch: 34, dir: 90, over: 0.2 },
      y: 0.04
    },
    {
      of: { rect: [34,21,8.799999999999997,16,0] },
      h: 5.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'modern', bay: 3, w: 0.9, h: 0.35 },
      roof: { type: 'hip', pitch: 30, over: 0.3 },
      y: 0.02
    },
    {
      of: { rect: [28,-1.5,10,19,0] },
      h: 5,
      floors: 1,
      face: { style: 'modern', bay: 4, w: 1, h: 0.4 },
      roof: { type: 'gable', pitch: 26, dir: 90 },
      y: 0.02
    },
    {
      of: { rect: [-5,4,14,8,0] },
      h: 6.5,
      floors: 1,
      face: 'blank',
      roof: { type: 'gable', pitch: 26, dir: 0 },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [15,22],
      layers: [[0,1.7],[5,1.6],[5.4,1.3],[23.5,1],[23.8,1.3],[25,1.25],[25.1,0.8]],
      color: '8a5a46',
      slot: 'base',
      n: 12
    },
    {
      t: 'turned',
      at: [33,9],
      layers: [[0,1.9],[9,1.9],[9.4,2.2],[10,2.2],[10.3,1.2]],
      color: '55504a',
      slot: 'paint',
      n: 12
    },
    {
      t: 'rods',
      lines: [
        [[35.4,0,8],[35.4,12,8],0.12],
        [[35.4,3,8],[37.4,3,8],0.08],
        [[35.4,6,8],[37.4,6,8],0.08],
        [[35.4,9,8],[37.4,9,8],0.08],
        [[35.4,12,8],[37.4,12,8],0.08],
        [[37.4,0,8],[37.4,12,8],0.12],
        [[37.4,3,8],[37.4,3,10],0.08],
        [[37.4,6,8],[37.4,6,10],0.08],
        [[37.4,9,8],[37.4,9,10],0.08],
        [[37.4,12,8],[37.4,12,10],0.08],
        [[37.4,0,10],[37.4,12,10],0.12],
        [[37.4,3,10],[35.4,3,10],0.08],
        [[37.4,6,10],[35.4,6,10],0.08],
        [[37.4,9,10],[35.4,9,10],0.08],
        [[37.4,12,10],[35.4,12,10],0.08],
        [[35.4,0,10],[35.4,12,10],0.12],
        [[35.4,3,10],[35.4,3,8],0.08],
        [[35.4,6,10],[35.4,6,8],0.08],
        [[35.4,9,10],[35.4,9,8],0.08],
        [[35.4,12,10],[35.4,12,8],0.08]
      ],
      color: '3c3834'
    },
    { t: 'chimneys', at: [[32,20,11.5,0.9,0.9,0],[36,17,10,0.8,0.8,0]] },
    { t: 'rods', lines: [[[-8,11,24.5],[-8,13,24.5],0.5]], color: '3c3834' },
    { t: 'door', at: [-2,33.04], w: 1.2, h: 2.3, color: '2e241e' },
    {
      t: 'rods',
      lines: [
        [[-12,0,37],[-12,1.3,37],0.07],
        [[-10.1,0,37],[-10.1,1.3,37],0.07],
        [[-8.2,0,37],[-8.2,1.3,37],0.07],
        [[-6.300000000000001,0,37],[-6.300000000000001,1.3,37],0.07],
        [[-4.4,0,37],[-4.4,1.3,37],0.07],
        [[-2.5,0,37],[-2.5,1.3,37],0.07],
        [[-0.6000000000000014,0,37],[-0.6000000000000014,1.3,37],0.07],
        [[1.299999999999999,0,37],[1.299999999999999,1.3,37],0.07],
        [[3.1999999999999993,0,37],[3.1999999999999993,1.3,37],0.07],
        [[5.099999999999998,0,37],[5.099999999999998,1.3,37],0.07],
        [[7,0,37],[7,1.3,37],0.07],
        [[8.899999999999999,0,37],[8.899999999999999,1.3,37],0.07],
        [[10.799999999999997,0,37],[10.799999999999997,1.3,37],0.07],
        [[12.7,0,37],[12.7,1.3,37],0.07],
        [[14.599999999999998,0,37],[14.599999999999998,1.3,37],0.07],
        [[16.5,0,37],[16.5,1.3,37],0.07],
        [[18.4,0,37],[18.4,1.3,37],0.07],
        [[20.299999999999997,0,37],[20.299999999999997,1.3,37],0.07],
        [[22.199999999999996,0,37],[22.199999999999996,1.3,37],0.07],
        [[24.1,0,37],[24.1,1.3,37],0.07],
        [[26,0,37],[26,1.3,37],0.07],
        [[27.9,0,37],[27.9,1.3,37],0.07],
        [[29.799999999999997,0,37],[29.799999999999997,1.3,37],0.07],
        [[31.699999999999996,0,37],[31.699999999999996,1.3,37],0.07],
        [[33.599999999999994,0,37],[33.599999999999994,1.3,37],0.07],
        [[35.5,0,37],[35.5,1.3,37],0.07],
        [[37.4,0,37],[37.4,1.3,37],0.07],
        [[-12,1.2,37],[37.4,1.2,37],0.06],
        [[-12,0.7,37],[37.4,0.7,37],0.06]
      ],
      color: '6a5a4a',
      near: 2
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
