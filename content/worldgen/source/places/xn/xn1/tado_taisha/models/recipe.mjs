// Tado Taisha: The sanctuary of Tado Taisha: small shrine halls of pale plain timber under dark gabled roofs with crossed end beams and billets on the ridge, raised on a stone base behind a wooden fence, with a stair in front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tado_taisha',
  title: 'Tado Taisha',
  anchor: [136.62275296,35.13548272],
  heading: 33.69006753,
  description: 'The sanctuary of Tado Taisha: small shrine halls of pale plain timber under dark gabled roofs with crossed end beams and billets on the ridge, raised on a stone base behind a wooden fence, with a stair in front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'b29c78', trim: '7d6a4e', roof: '57534b', base: '8d8a82', glass: '4a4032', door: '6b5436' },
  mat: { wall: 'wood_vertical', roof: 'metal_painted', base: 'stone_drywall', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { rect: [0.2,0.2,12.4,8.6,0] },
      h: 1.3,
      floors: 1,
      face: 'blank',
      color: '8d8a82',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-2.5,-0.8,4.6,3.2,0] },
      y: 1.3,
      h: 2.7,
      floors: 1,
      face: 'blank',
      faces: { "0": { style: 'shoji', bay: 1.25, w: 0.85, h: 0.74, n: 3, frame: '6b5436', trim: '6b5436', glass: '5a4a34' } },
      base: false,
      cornice: 'band',
      corniceColor: '7d6a4e',
      roof: { type: 'gable', pitch: 34, over: 1, dir: 0, gableColor: 'b29c78' }
    },
    {
      of: { rect: [3.6,-0.8,3.4,2.8,0] },
      y: 1.3,
      h: 2.7,
      floors: 1,
      face: 'blank',
      faces: { "0": { style: 'shoji', bay: 1.25, w: 0.85, h: 0.74, n: 3, frame: '6b5436', trim: '6b5436', glass: '5a4a34' } },
      base: false,
      cornice: 'band',
      corniceColor: '7d6a4e',
      roof: { type: 'gable', pitch: 34, over: 1, dir: 0, gableColor: 'b29c78' }
    },
    {
      of: { rect: [13,-12.2,4.2,3.4,0] },
      y: 0.02,
      h: 3.4,
      floors: 1,
      face: 'blank',
      faces: { "0": { style: 'shoji', bay: 1.2, w: 0.85, h: 0.66, frame: '6b5436', trim: '6b5436', glass: '5a4a34' } },
      cornice: 'band',
      corniceColor: '7d6a4e',
      roof: { type: 'gable', pitch: 36, over: 0.9, dir: 0, gableColor: 'b29c78' }
    }
  ],
  parts: [
    {
      t: 'boxes',
      at: [[-4.42,5.2,-0.8,0.28,0.28,1.1,0],[-3.4600000000000004,5.2,-0.8,0.28,0.28,1.1,0],[-2.5000000000000004,5.2,-0.8,0.28,0.28,1.1,0],[-1.54,5.2,-0.8,0.28,0.28,1.1,0],[-0.580000000000001,5.2,-0.8,0.28,0.28,1.1,0]],
      color: 'b89a5e'
    },
    {
      t: 'boxes',
      at: [[2.466666666666667,5.05,-0.8,0.28,0.28,1.1,0],[3.6,5.05,-0.8,0.28,0.28,1.1,0],[4.733333333333333,5.05,-0.8,0.28,0.28,1.1,0]],
      color: 'b89a5e'
    },
    {
      t: 'rods',
      color: '6b5436',
      near: 0,
      lines: [
        [[-5,4.8,-0.10000000000000009],[-5,6.3999999999999995,-1.6],0.09],
        [[-5,4.8,-1.5],[-5,6.3999999999999995,0],0.09]
      ]
    },
    {
      t: 'rods',
      color: '6b5436',
      near: 0,
      lines: [
        [[0,4.8,-0.10000000000000009],[0,6.3999999999999995,-1.6],0.09],
        [[0,4.8,-1.5],[0,6.3999999999999995,0],0.09]
      ]
    },
    {
      t: 'rods',
      color: '6b5436',
      near: 0,
      lines: [[[1.8,4.7,-0.10000000000000009],[1.8,6.1,-1.6],0.09],[[1.8,4.7,-1.5],[1.8,6.1,0],0.09]]
    },
    {
      t: 'rods',
      color: '6b5436',
      near: 0,
      lines: [[[5.4,4.7,-0.10000000000000009],[5.4,6.1,-1.6],0.09],[[5.4,4.7,-1.5],[5.4,6.1,0],0.09]]
    },
    {
      t: 'boxes',
      at: [[-4.4,1.3,1.45,0.2,2.7,0.2,0],[-3.2,1.3,1.45,0.2,2.7,0.2,0],[-1.8,1.3,1.45,0.2,2.7,0.2,0],[-0.6,1.3,1.45,0.2,2.7,0.2,0]],
      color: '7d6a4e'
    },
    { t: 'wall', path: [[-6,2],[-6,-3.8],[5.9,-3.8],[5.9,2]], h: 1.9, thick: 0.12, y: 1.3 },
    { t: 'wall', path: [[-6,4.3],[-4.4,4.3]], h: 0.9, thick: 0.1, y: 1.3, color: '7d6a4e' },
    {
      t: 'boxes',
      at: [[-6,1.3,4.3,0.14,0.9,0.1,0],[-5.54,1.3,4.3,0.14,0.9,0.1,0],[-5.08,1.3,4.3,0.14,0.9,0.1,0],[-4.62,1.3,4.3,0.14,0.9,0.1,0],[-4.16,1.3,4.3,0.14,0.9,0.1,0],[-0.9399999999999995,1.3,4.3,0.14,0.9,0.1,0],[-0.47999999999999954,1.3,4.3,0.14,0.9,0.1,0],[-0.019999999999999574,1.3,4.3,0.14,0.9,0.1,0],[0.4400000000000004,1.3,4.3,0.14,0.9,0.1,0],[0.9000000000000004,1.3,4.3,0.14,0.9,0.1,0],[1.3600000000000003,1.3,4.3,0.14,0.9,0.1,0],[1.8200000000000003,1.3,4.3,0.14,0.9,0.1,0],[2.280000000000001,1.3,4.3,0.14,0.9,0.1,0],[2.74,1.3,4.3,0.14,0.9,0.1,0],[3.200000000000001,1.3,4.3,0.14,0.9,0.1,0],[3.66,1.3,4.3,0.14,0.9,0.1,0],[4.120000000000001,1.3,4.3,0.14,0.9,0.1,0],[4.58,1.3,4.3,0.14,0.9,0.1,0],[5.040000000000001,1.3,4.3,0.14,0.9,0.1,0],[5.5,1.3,4.3,0.14,0.9,0.1,0],[5.960000000000001,1.3,4.3,0.14,0.9,0.1,0]],
      color: 'b29c78',
      near: 2
    },
    { t: 'boxes', at: [[-4.9,1.9,4.3,2.2,0.12,0.12,0],[2.7,1.9,4.3,7.2,0.12,0.12,0]], color: '7d6a4e' },
    {
      t: 'boxes',
      at: [[-2.5,0,6.6,3.4,0.22,0.44,0],[-2.5,0,6.18,3.4,0.44,0.44,0],[-2.5,0,5.76,3.4,0.66,0.44,0],[-2.5,0,5.34,3.4,0.88,0.44,0],[-2.5,0,4.92,3.4,1.1,0.44,0],[-2.5,0,4.5,3.4,1.32,0.44,0]],
      color: '98958c'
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
