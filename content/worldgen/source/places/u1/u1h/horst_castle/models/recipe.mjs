// Horst Castle: Schloss Horst in Gelsenkirchen: the surviving dark red brick wing with sandstone bands, a Renaissance gable and square end pavilions under steep slate roofs with red shutters, next to a modern glass hall that closes the lost wings and the court.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'horst_castle',
  title: 'Horst Castle',
  anchor: [7.0263294,51.5364056],
  heading: 117,
  description: 'Schloss Horst in Gelsenkirchen: the surviving dark red brick wing with sandstone bands, a Renaissance gable and square end pavilions under steep slate roofs with red shutters, next to a modern glass hall that closes the lost wings and the court.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '84564a', trim: 'c9b394', roof: '474d57', base: '6d4a42', glass: '33404a', door: '3d2c22', roof2: '8a9398' },
  mat: { wall: 'brick', roof: 'slate', trim: 'stone_sandstone', base: 'brick', roof2: 'metal_painted' },
  masses: [
    {
      of: { rect: [-18,0.3,10.2,29,0] },
      h: 12,
      floors: 3,
      face: {
        bay: 3,
        w: 1.5,
        h: 0.55,
        lights: [2,2],
        surround: 'flat',
        trim: 'c9b394',
        frame: 'e6dfd0',
        shutters: { color: '9a2c26', kind: 'board' }
      },
      base: { h: 1 },
      courses: [1,2],
      cornice: 'classical',
      corniceColor: 'c9b394',
      roof: { type: 'gable', pitch: 52, dir: 90, over: 0.3 }
    },
    {
      of: { rect: [-19.9,21.9,14,14,0] },
      h: 13.4,
      floors: 3,
      face: {
        bay: 3,
        w: 1.5,
        h: 0.55,
        lights: [2,2],
        surround: 'flat',
        trim: 'c9b394',
        frame: 'e6dfd0',
        shutters: { color: '9a2c26', kind: 'board' }
      },
      base: { h: 1 },
      courses: [1,2],
      cornice: 'simple',
      corniceColor: 'c9b394',
      roof: { type: 'hip', pitch: 56, over: 0.4 },
      y: 0.02
    },
    {
      of: { rect: [-19.8,-21.2,13.6,14.6,0] },
      h: 13.4,
      floors: 3,
      face: {
        bay: 3,
        w: 1.5,
        h: 0.55,
        lights: [2,2],
        surround: 'flat',
        trim: 'c9b394',
        frame: 'e6dfd0',
        shutters: { color: '9a2c26', kind: 'board' }
      },
      base: { h: 1 },
      courses: [1,2],
      cornice: 'simple',
      corniceColor: 'c9b394',
      roof: { type: 'hip', pitch: 56, over: 0.4 },
      y: 0.02
    },
    {
      of: { ring: [[-13,24.6],[26.4,26.2],[23.1,14.6],[23.1,-16],[26.4,-29],[13.7,-29],[14,-26],[-13,-25.3]] },
      h: 5,
      floors: 1,
      face: { bay: 5, w: 1.6, h: 0.45, trim: 'c9b394' },
      cornice: 'band',
      corniceColor: '5a4038',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { ring: [[-12.9,23],[21.5,23.8],[21.5,-24],[-12.9,-23.4]] },
      y: 4.6,
      h: 6.4,
      floors: 2,
      face: { style: 'curtain', bay: 2.6, glass: '56707c', frame: '3a3f44', trim: '3a3f44' },
      color: '4a5258',
      base: false,
      cornice: 'modern',
      corniceColor: '3a3f44',
      roof: { type: 'flat', parapet: 0.3, color: '8b959b' }
    }
  ],
  parts: [
    { t: 'box', at: [-23.3,0,0.3], size: [0.8,12,6.4], color: '84564a', deg: 0 },
    {
      t: 'sheet',
      color: '84564a',
      faces: [[[-23.72,12,-2.9],[-23.72,12,3.5],[-23.72,16.4,0.3]],[[-22.9,12,3.5],[-22.9,12,-2.9],[-22.9,16.4,0.3]]]
    },
    {
      t: 'sheet',
      color: 'c9b394',
      faces: [
        [[-23.75,16.4,0.3],[-22.85,16.4,0.3],[-22.85,12,3.8],[-23.75,12,3.8]],
        [[-22.85,16.4,0.3],[-23.75,16.4,0.3],[-23.75,12,-3.2],[-22.85,12,-3.2]]
      ]
    },
    { t: 'box', at: [-23.72,1.6,-1.2], size: [0.1,2.5,1.7], color: 'c9b394', deg: 0, near: 1 },
    { t: 'box', at: [-23.76,1.8,-1.2], size: [0.1,2.1,1.3], deg: 0, near: 1, slot: 'glass' },
    { t: 'box', at: [-23.72,1.6,1.8], size: [0.1,2.5,1.7], color: 'c9b394', deg: 0, near: 1 },
    { t: 'box', at: [-23.76,1.8,1.8], size: [0.1,2.1,1.3], deg: 0, near: 1, slot: 'glass' },
    { t: 'box', at: [-23.72,5.3,-1.2], size: [0.1,2.5,1.7], color: 'c9b394', deg: 0, near: 1 },
    { t: 'box', at: [-23.76,5.5,-1.2], size: [0.1,2.1,1.3], deg: 0, near: 1, slot: 'glass' },
    { t: 'box', at: [-23.72,5.3,1.8], size: [0.1,2.5,1.7], color: 'c9b394', deg: 0, near: 1 },
    { t: 'box', at: [-23.76,5.5,1.8], size: [0.1,2.1,1.3], deg: 0, near: 1, slot: 'glass' },
    { t: 'box', at: [-23.72,9,-1.2], size: [0.1,2.5,1.7], color: 'c9b394', deg: 0, near: 1 },
    { t: 'box', at: [-23.76,9.2,-1.2], size: [0.1,2.1,1.3], deg: 0, near: 1, slot: 'glass' },
    { t: 'box', at: [-23.72,9,1.8], size: [0.1,2.5,1.7], color: 'c9b394', deg: 0, near: 1 },
    { t: 'box', at: [-23.76,9.2,1.8], size: [0.1,2.1,1.3], deg: 0, near: 1, slot: 'glass' },
    { t: 'box', at: [-23.45,1,0.3], size: [0.7,0.35,6.8], color: 'c9b394', deg: 0, near: 1 },
    { t: 'box', at: [-23.45,4.6,0.3], size: [0.7,0.35,6.8], color: 'c9b394', deg: 0, near: 1 },
    { t: 'box', at: [-23.45,8.3,0.3], size: [0.7,0.35,6.8], color: 'c9b394', deg: 0, near: 1 },
    { t: 'box', at: [-23.45,11.8,0.3], size: [0.7,0.35,6.8], color: 'c9b394', deg: 0, near: 1 },
    { t: 'box', at: [-23.72,13,0.3], size: [0.1,1.6,1.3], deg: 0, near: 1, slot: 'glass' },
    { t: 'box', at: [-27.03,2,16.516666666666666], size: [0.1,1.9,0.5], color: 'a03c2c', deg: 0, near: 2 },
    {
      t: 'box',
      at: [-27.060000000000002,2.55,16.516666666666666],
      size: [0.1,0.8,0.5],
      color: 'd69a34',
      deg: 0,
      near: 2
    },
    { t: 'box', at: [-27.03,2,18.616666666666667], size: [0.1,1.9,0.5], color: 'a03c2c', deg: 0, near: 2 },
    {
      t: 'box',
      at: [-27.060000000000002,2.55,18.616666666666667],
      size: [0.1,0.8,0.5],
      color: 'd69a34',
      deg: 0,
      near: 2
    },
    { t: 'box', at: [-27.03,6,16.516666666666666], size: [0.1,1.9,0.5], color: 'a03c2c', deg: 0, near: 2 },
    {
      t: 'box',
      at: [-27.060000000000002,6.55,16.516666666666666],
      size: [0.1,0.8,0.5],
      color: 'd69a34',
      deg: 0,
      near: 2
    },
    { t: 'box', at: [-27.03,6,18.616666666666667], size: [0.1,1.9,0.5], color: 'a03c2c', deg: 0, near: 2 },
    {
      t: 'box',
      at: [-27.060000000000002,6.55,18.616666666666667],
      size: [0.1,0.8,0.5],
      color: 'd69a34',
      deg: 0,
      near: 2
    },
    { t: 'box', at: [-27.03,10,16.516666666666666], size: [0.1,1.9,0.5], color: 'a03c2c', deg: 0, near: 2 },
    {
      t: 'box',
      at: [-27.060000000000002,10.55,16.516666666666666],
      size: [0.1,0.8,0.5],
      color: 'd69a34',
      deg: 0,
      near: 2
    },
    { t: 'box', at: [-27.03,10,18.616666666666667], size: [0.1,1.9,0.5], color: 'a03c2c', deg: 0, near: 2 },
    {
      t: 'box',
      at: [-27.060000000000002,10.55,18.616666666666667],
      size: [0.1,0.8,0.5],
      color: 'd69a34',
      deg: 0,
      near: 2
    },
    { t: 'box', at: [-27.03,2,20.849999999999998], size: [0.1,1.9,0.5], color: 'a03c2c', deg: 0, near: 2 },
    {
      t: 'box',
      at: [-27.060000000000002,2.55,20.849999999999998],
      size: [0.1,0.8,0.5],
      color: 'd69a34',
      deg: 0,
      near: 2
    },
    { t: 'box', at: [-27.03,2,22.95], size: [0.1,1.9,0.5], color: 'a03c2c', deg: 0, near: 2 },
    { t: 'box', at: [-27.060000000000002,2.55,22.95], size: [0.1,0.8,0.5], color: 'd69a34', deg: 0, near: 2 },
    { t: 'box', at: [-27.03,6,20.849999999999998], size: [0.1,1.9,0.5], color: 'a03c2c', deg: 0, near: 2 },
    {
      t: 'box',
      at: [-27.060000000000002,6.55,20.849999999999998],
      size: [0.1,0.8,0.5],
      color: 'd69a34',
      deg: 0,
      near: 2
    },
    { t: 'box', at: [-27.03,6,22.95], size: [0.1,1.9,0.5], color: 'a03c2c', deg: 0, near: 2 },
    { t: 'box', at: [-27.060000000000002,6.55,22.95], size: [0.1,0.8,0.5], color: 'd69a34', deg: 0, near: 2 },
    { t: 'box', at: [-27.03,10,20.849999999999998], size: [0.1,1.9,0.5], color: 'a03c2c', deg: 0, near: 2 },
    {
      t: 'box',
      at: [-27.060000000000002,10.55,20.849999999999998],
      size: [0.1,0.8,0.5],
      color: 'd69a34',
      deg: 0,
      near: 2
    },
    { t: 'box', at: [-27.03,10,22.95], size: [0.1,1.9,0.5], color: 'a03c2c', deg: 0, near: 2 },
    { t: 'box', at: [-27.060000000000002,10.55,22.95], size: [0.1,0.8,0.5], color: 'd69a34', deg: 0, near: 2 },
    { t: 'box', at: [-27.03,2,25.18333333333333], size: [0.1,1.9,0.5], color: 'a03c2c', deg: 0, near: 2 },
    { t: 'box', at: [-27.060000000000002,2.55,25.18333333333333], size: [0.1,0.8,0.5], color: 'd69a34', deg: 0, near: 2 },
    { t: 'box', at: [-27.03,2,27.28333333333333], size: [0.1,1.9,0.5], color: 'a03c2c', deg: 0, near: 2 },
    { t: 'box', at: [-27.060000000000002,2.55,27.28333333333333], size: [0.1,0.8,0.5], color: 'd69a34', deg: 0, near: 2 },
    { t: 'box', at: [-27.03,6,25.18333333333333], size: [0.1,1.9,0.5], color: 'a03c2c', deg: 0, near: 2 },
    { t: 'box', at: [-27.060000000000002,6.55,25.18333333333333], size: [0.1,0.8,0.5], color: 'd69a34', deg: 0, near: 2 },
    { t: 'box', at: [-27.03,6,27.28333333333333], size: [0.1,1.9,0.5], color: 'a03c2c', deg: 0, near: 2 },
    { t: 'box', at: [-27.060000000000002,6.55,27.28333333333333], size: [0.1,0.8,0.5], color: 'd69a34', deg: 0, near: 2 },
    { t: 'box', at: [-27.03,10,25.18333333333333], size: [0.1,1.9,0.5], color: 'a03c2c', deg: 0, near: 2 },
    {
      t: 'box',
      at: [-27.060000000000002,10.55,25.18333333333333],
      size: [0.1,0.8,0.5],
      color: 'd69a34',
      deg: 0,
      near: 2
    },
    { t: 'box', at: [-27.03,10,27.28333333333333], size: [0.1,1.9,0.5], color: 'a03c2c', deg: 0, near: 2 },
    {
      t: 'box',
      at: [-27.060000000000002,10.55,27.28333333333333],
      size: [0.1,0.8,0.5],
      color: 'd69a34',
      deg: 0,
      near: 2
    },
    { t: 'turned', near: 1, at: [-19.9,21.9], n: 8, color: '3c424c', layers: [[23.2,0.5],[24.4,0.15],[25.4,0.05]] },
    { t: 'turned', near: 1, at: [-19.8,-21.2], n: 8, color: '3c424c', layers: [[23.2,0.5],[24.4,0.15],[25.4,0.05]] },
    { t: 'dormers', mass: 0, edges: [1,3], n: 3, w: 1.3, h: 1.4, roof: 'gable', near: 1 },
    { t: 'chimneys', at: [[-18,-9,21,1.1,1.1],[-18,9.5,21,1.1,1.1],[-16,-23,21.5,1.1,1.1]], color: '84564a' }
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
