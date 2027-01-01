// Leach Pottery: The Leach Pottery on Higher Stennack in St Ives: a white roughcast cottage with its gable to the road, a low granite range with blue windows, a brick chimney and the flat-roofed museum entrance of 2008 with its timber-framed glazed front, behind a rubble stone wall. No outline is mapped; the position follows the mapped point and the open lidar heights, the sizes are estimates.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'leach_pottery',
  title: 'Leach Pottery',
  anchor: [-5.493198,50.206776],
  heading: 0.733,
  description: 'The Leach Pottery on Higher Stennack in St Ives: a white roughcast cottage with its gable to the road, a low granite range with blue windows, a brick chimney and the flat-roofed museum entrance of 2008 with its timber-framed glazed front, behind a rubble stone wall. No outline is mapped; the position follows the mapped point and the open lidar heights, the sizes are estimates.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  stack: false,
  tone: { wall: '8b847a', wall2: 'd9d9d6', trim: 'b9b5ab', roof: '74787b', base: '77706a', door: '5b7186', glass: '3c464c' },
  mat: { wall: 'stone_granite', wall2: 'stucco', trim: 'plaster_lime', roof: 'slate', base: 'stone_granite' },
  masses: [
    {
      of: { ring: [[7,3],[12.4,3],[12.4,-6.2],[7,-6.2]] },
      h: 5.1,
      floors: 2,
      slot: 'wall2',
      color: 'e9e7e0',
      face: { style: 'cottage', bay: 4.2, w: 1, h: 0.44, sillAt: 0.32, frame: '5b7186' },
      faces: { "2": 'blank' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 38, over: 0.12, gableColor: 'e9e7e0' }
    },
    {
      of: { ring: [[-1.6,0.4],[7.05,0.4],[7.05,-5.6],[-1.6,-5.6]] },
      y: 0.01,
      h: 2.7,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 34, over: 0.15, gableColor: '8b847a' }
    },
    {
      of: { ring: [[-9.5,6.9],[7.02,6.9],[7.02,0.3],[-9.5,0.3]] },
      y: 0.02,
      h: 3,
      floors: 1,
      face: { style: 'cottage', bay: 3.4, w: 1, h: 0.4, sillAt: 0.34, frame: '5b7186' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 36, over: 0.15, gableColor: '8b847a' }
    },
    {
      of: { ring: [[-8.9,0.35],[-2.6,0.35],[-2.6,-6.8],[-8.9,-6.8]] },
      y: 0.03,
      h: 3.1,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: '6d7073' }
    },
    {
      of: { ring: [[-2.6,0.35],[-1.55,0.35],[-1.55,-4.6],[-2.6,-4.6]] },
      y: 0.04,
      h: 2.6,
      floors: 1,
      slot: 'wall2',
      color: '8795a0',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: '6d7073' }
    }
  ],
  parts: [
    {
      t: 'sheet',
      slot: 'wall2',
      color: 'd9d9d6',
      faces: [
        [[-10.5,2.45,-6.84],[-10.5,3.75,-6.84],[-2.6,3.2,-6.84],[-2.6,2.45,-6.84]],
        [[-10.52,2.45,0.35],[-10.52,3.4,0.35],[-10.52,3.75,-6.84],[-10.52,2.45,-6.84]],
        [[-2.58,2.45,-6.84],[-2.58,3.2,-6.84],[-2.58,3,0.35],[-2.58,2.45,0.35]]
      ]
    },
    {
      t: 'sheet',
      slot: 'roof',
      color: '5a5e61',
      faces: [[[-10.6,3.78,-6.94],[-10.6,3.43,0.4],[-2.5,3.03,0.4],[-2.5,3.23,-6.94]]]
    },
    {
      t: 'boxes',
      slot: 'wall2',
      color: 'd9d9d6',
      at: [[-9.7,0,-6.68,1.62,2.5,0.3],[-9.7,0,0.2,1.62,2.5,0.3],[-9.7,2.42,-3.25,1.6,0.1,7.1]]
    },
    {
      t: 'window',
      at: [-8.94,-4.2],
      deg: 90,
      y: 0.08,
      w: 3.4,
      h: 2.25,
      head: 'flat',
      lights: [1,1],
      surround: 'none',
      frame: 'a3653a'
    },
    {
      t: 'window',
      at: [-8.94,-1.35],
      deg: 90,
      y: 0.05,
      w: 1.7,
      h: 2.28,
      head: 'flat',
      lights: [1,1],
      surround: 'none',
      frame: 'a3653a'
    },
    { t: 'boxes', slot: 'paint', color: 'a83a34', near: 1, at: [[-10.56,2.85,-1.75,0.04,0.42,0.42]] },
    { t: 'sign', text: 'LEACH POTTERY', at: [-10.54,-0.85], deg: 90, y: 2.95, h: 0.2, w: 1.15, color: '2f3336' },
    { t: 'boxes', slot: 'paint', color: '454f59', at: [[-6.6,1.1,-6.86,3.6,1.2,0.07]] },
    { t: 'boxes', slot: 'paint', color: 'a83a34', near: 1, at: [[-5.2,1.25,-6.91,0.8,0.9,0.04]] },
    { t: 'sign', text: 'LEACH POTTERY', at: [-7.05,-6.92], deg: 180, y: 1.5, h: 0.4, w: 2.4, color: 'eef0ee' },
    {
      t: 'window',
      at: [9.7,-6.22],
      deg: 180,
      y: 0.9,
      w: 1.25,
      h: 1.35,
      head: 'flat',
      lights: [4,4],
      surround: 'sill',
      frame: '5b7186',
      trim: '5b7186'
    },
    {
      t: 'window',
      at: [9.7,-6.22],
      deg: 180,
      y: 3.35,
      w: 1.25,
      h: 1.35,
      head: 'flat',
      lights: [4,4],
      surround: 'sill',
      frame: '5b7186',
      trim: '5b7186'
    },
    {
      t: 'window',
      at: [4.9,-5.62],
      deg: 180,
      y: 0.75,
      w: 1.15,
      h: 1.15,
      head: 'flat',
      lights: [4,4],
      surround: 'sill',
      frame: '5b7186',
      trim: '5b7186'
    },
    {
      t: 'window',
      at: [1.2,-5.62],
      deg: 180,
      y: 0.75,
      w: 1,
      h: 1.05,
      head: 'flat',
      lights: [4,4],
      surround: 'sill',
      frame: '5b7186',
      trim: '5b7186'
    },
    { t: 'door', at: [-2.07,-4.62], deg: 180, w: 0.8, h: 2.05, color: '5b7186' },
    { t: 'door', mass: 0, edge: 1, x: 6.4, w: 0.95, h: 2.05, color: '5b7186' },
    { t: 'chimneys', color: '8f5641', at: [[-1.9,0.6,5.7,0.9,0.9],[9.7,2.6,8.1,0.8,0.7],[-8.6,3.6,6.3,0.8,0.8]] },
    { t: 'wall', path: [[-10.6,-8.5],[13,-8.5]], thick: 0.5, h: 1.25, color: '86807a' },
    { t: 'boxes', slot: 'base', color: '9a958b', at: [[1.2,1.25,-8.5,23.6,0.14,0.56]] }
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
