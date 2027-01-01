// Pusading: Pusading (Bodhisattva Peak) on its hilltop at Mount Wutai: a walled monastery of halls along one axis, the main halls roofed in golden yellow glazed tile with red walls and columns, side ranges in gray tile, a red gate house at the top of a long stone stair and a timber archway at its foot.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'pusading',
  title: 'Pusading',
  anchor: [113.58853165,39.01224932],
  heading: -11.7,
  description: 'Pusading (Bodhisattva Peak) on its hilltop at Mount Wutai: a walled monastery of halls along one axis, the main halls roofed in golden yellow glazed tile with red walls and columns, side ranges in gray tile, a red gate house at the top of a long stone stair and a timber archway at its foot.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -45.2,
    z: -71.4,
    step: 8,
    nx: 11,
    h: [-19,-17.6,-16.8,-16.6,-17.5,-19.2,-22.2,-26.2,-29.7,-33.1,-36.5,-18.6,-16.9,-16,-15.6,-16.5,-17.9,-20.6,-23.8,-26.8,-29.9,-33.3,-18,-16,-15.1,-14.4,-14.9,-15.8,-18.2,-20.9,-23.7,-26.8,-30.2,-17,-14.8,-13.7,-13,-12.9,-13.4,-15.2,-17.6,-20.5,-23.5,-26.7,-15.8,-13.3,-11.6,-10.7,-10.7,-11.1,-12.3,-14.5,-17.2,-20.1,-23,-14.4,-11.6,-9.6,-8.7,-8.4,-8.7,-9.3,-11.5,-13.9,-17.1,-20.1,-12.9,-9.9,-7.6,-6.7,-6.2,-6.3,-6.7,-8.7,-10.9,-14.2,-17.5,-12,-9,-6.3,-5,-4.1,-4,-4.3,-6,-8.2,-11.2,-14.5,-11.6,-8.1,-5.3,-3.6,-2.4,-1.9,-2.3,-3.9,-6,-8.6,-11.7,-12.2,-7.9,-4.7,-2.4,-0.9,0.1,-0.4,-2,-4.5,-7.4,-10.5,-12.6,-7.5,-4,-1.5,-0.2,0.8,-0.1,-1.3,-4,-6.7,-9.4,-12.9,-7.6,-4.2,-1.2,0.1,1.1,0.1,-1.2,-4,-6.7,-9.5,-13.3,-7.9,-4.4,-1.5,-0.2,0.4,-0.6,-2.2,-4.7,-7.3,-9.8,-13.8,-8.8,-5.3,-2.7,-1.4,-1,-1.6,-3.3,-5.8,-8.3,-10.8,-14.8,-10.1,-6.4,-4.2,-3.3,-3.1,-3.4,-4.9,-6.9,-9.4,-11.9,-16.2,-12.3,-8.9,-7,-5.7,-5.2,-5.1,-6.4,-7.9,-10.5,-12.9,-18.5,-14.8,-11.5,-9.7,-8.1,-7.3,-7,-8,-9.4,-11.7,-13.8,-21.4,-17.6,-14.3,-12,-10.2,-9.3,-8.9,-9.5,-10.8,-12.8,-14.5,-23.7,-20,-16.7,-14.1,-12.3,-11.3,-10.8,-10.8,-12.1,-13.8,-15.3,-25.7,-22,-18.9,-16.2,-14.4,-13,-12.5,-12.2,-13.3,-14.7,-16.2,-27.7,-24,-21,-18.3,-16.3,-14.4,-14.1,-14,-14.9,-16.1,-17.6,-29.6,-25.9,-22.9,-20.1,-18.1,-16.4,-16,-16,-16.6,-17.7,-19.4,-31.6,-28,-25,-22.3,-20,-18.5,-18.1,-18.5,-19.4,-20.9,-22.6,-33.6,-30.3,-27.6,-25.3,-23.3,-22.1,-21.3,-21.8,-22.6,-24.3,-26.2]
  }
};

const design = {
  front: 0,
  eastern: 'cn',
  rafters: '35606a',
  brackets: '3f6a5a',
  tone: { wall: '8e3a30', trim: '93332a', base: 'c4beb0', roof: 'bc8c30', glass: '2e1e1a', door: '4a1a14' },
  mat: { wall: 'plaster_lime', base: 'stone_limestone', roof: 'tile_glazed', roof2: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [0,0,19.2,15.2,0] },
      h: 5.6,
      face: { style: 'shoji', bay: 2.8, w: 2, h: 0.62, frame: '6a2a22' },
      color: '8e3a30',
      base: { h: 0.7, color: 'c4beb0' },
      cornice: 'none',
      roof: { type: 'irimoya', rise: 4.6, over: 1.7, lift: 1, color: 'bc8c30', cap: 'c9a040', gableColor: '8e3a30' }
    },
    {
      of: { rect: [-0.5,27.4,17.8,14,0] },
      h: 4.8,
      face: { style: 'shoji', bay: 2.8, w: 2, h: 0.62, frame: '6a2a22' },
      color: '8e3a30',
      base: { h: 0.7, color: 'c4beb0' },
      cornice: 'none',
      roof: { type: 'irimoya', rise: 4.2, over: 1.7, lift: 1, color: 'bc8c30', cap: 'c9a040', gableColor: '8e3a30' }
    },
    {
      of: { rect: [-2.5,-29.5,23,14,0] },
      h: 5.4,
      face: { style: 'shoji', bay: 2.8, w: 2, h: 0.62, frame: '6a2a22' },
      color: '8e3a30',
      base: { h: 0.7, color: 'c4beb0' },
      cornice: 'none',
      roof: { type: 'irimoya', rise: 4.4, over: 1.7, lift: 1, color: 'bc8c30', cap: 'c9a040', gableColor: '8e3a30' }
    },
    {
      of: { rect: [-11.7,-61.3,22.6,8.599999999999994,0] },
      h: 4,
      face: { style: 'shoji', bay: 2.8, w: 2, h: 0.62, frame: '6a2a22' },
      color: '8e3a30',
      base: { h: 0.7, color: 'c4beb0' },
      cornice: 'none',
      roof: { type: 'irimoya', rise: 3, over: 1.7, lift: 1, color: 'bc8c30', cap: 'c9a040', gableColor: '8e3a30' }
    },
    {
      of: { rect: [-7.6,-46.3,22.8,10.199999999999996,0] },
      h: 4.2,
      face: { style: 'shoji', bay: 2.8, w: 2, h: 0.62, frame: '6a2a22' },
      color: '8e3a30',
      base: { h: 0.7, color: 'c4beb0' },
      cornice: 'none',
      roof: { type: 'gable', rise: 3.2, over: 0.8, color: '64645f', cap: '4c4c48', gableColor: '7a7872', slot: 'roof2' }
    },
    {
      of: { rect: [-16.8,-6.2,8,21.6,0] },
      h: 3.6,
      face: { style: 'shoji', bay: 2.8, w: 2, h: 0.62, frame: '6a2a22' },
      color: '8e3a30',
      base: { h: 0.7, color: 'c4beb0' },
      cornice: 'none',
      roof: { type: 'gable', rise: 2.6, over: 0.8, color: '64645f', cap: '4c4c48', gableColor: '7a7872', slot: 'roof2' }
    },
    {
      of: { rect: [16,-6.8999999999999995,6.799999999999999,23,0] },
      h: 3.6,
      face: { style: 'shoji', bay: 2.8, w: 2, h: 0.62, frame: '6a2a22' },
      color: '8e3a30',
      base: { h: 0.7, color: 'c4beb0' },
      cornice: 'none',
      roof: { type: 'gable', rise: 2.6, over: 0.8, color: '64645f', cap: '4c4c48', gableColor: '7a7872', slot: 'roof2' }
    },
    {
      of: { rect: [-15.8,14.9,8,15.400000000000002,0] },
      h: 3.4,
      face: { style: 'shoji', bay: 2.8, w: 2, h: 0.62, frame: '6a2a22' },
      color: '8e3a30',
      base: { h: 0.7, color: 'c4beb0' },
      cornice: 'none',
      roof: { type: 'gable', rise: 2.4, over: 0.8, color: '64645f', cap: '4c4c48', gableColor: '7a7872', slot: 'roof2' }
    },
    {
      of: { rect: [-15.600000000000001,31,8.000000000000002,14,0] },
      h: 3.4,
      face: { style: 'shoji', bay: 2.8, w: 2, h: 0.62, frame: '6a2a22' },
      color: '8e3a30',
      base: { h: 0.7, color: 'c4beb0' },
      cornice: 'none',
      roof: { type: 'gable', rise: 2.4, over: 0.8, color: '64645f', cap: '4c4c48', gableColor: '7a7872', slot: 'roof2' }
    },
    {
      of: { rect: [15.7,13.9,9,11.8,0] },
      h: 3.4,
      face: { style: 'shoji', bay: 2.8, w: 2, h: 0.62, frame: '6a2a22' },
      color: '8e3a30',
      base: { h: 0.7, color: 'c4beb0' },
      cornice: 'none',
      roof: { type: 'gable', rise: 2.4, over: 0.8, color: '64645f', cap: '4c4c48', gableColor: '7a7872', slot: 'roof2' }
    },
    {
      of: { rect: [13.8,29.1,6.4,16.200000000000003,0] },
      h: 3.4,
      face: { style: 'shoji', bay: 2.8, w: 2, h: 0.62, frame: '6a2a22' },
      color: '8e3a30',
      base: { h: 0.7, color: 'c4beb0' },
      cornice: 'none',
      roof: { type: 'gable', rise: 2.4, over: 0.8, color: '64645f', cap: '4c4c48', gableColor: '7a7872', slot: 'roof2' }
    },
    {
      of: { rect: [22.200000000000003,24.3,8.8,7.399999999999999,0] },
      h: 3.2,
      face: { style: 'shoji', bay: 2.8, w: 2, h: 0.62, frame: '6a2a22' },
      color: '8e3a30',
      base: { h: 0.7, color: 'c4beb0' },
      cornice: 'none',
      roof: { type: 'gable', rise: 2.2, over: 0.8, color: '64645f', cap: '4c4c48', gableColor: '7a7872', slot: 'roof2' }
    },
    {
      of: { rect: [20.799999999999997,43.2,13.2,9.600000000000001,0] },
      h: 3.4,
      face: { style: 'shoji', bay: 2.8, w: 2, h: 0.62, frame: '6a2a22' },
      color: '8e3a30',
      base: { h: 0.7, color: 'c4beb0' },
      cornice: 'none',
      roof: { type: 'gable', rise: 2.6, over: 0.8, color: '64645f', cap: '4c4c48', gableColor: '7a7872', slot: 'roof2' }
    },
    {
      of: { rect: [-21,42.5,11.200000000000001,8.200000000000003,0] },
      h: 3.4,
      face: { style: 'shoji', bay: 2.8, w: 2, h: 0.62, frame: '6a2a22' },
      color: '8e3a30',
      base: { h: 0.7, color: 'c4beb0' },
      cornice: 'none',
      roof: { type: 'gable', rise: 2.4, over: 0.8, color: '64645f', cap: '4c4c48', gableColor: '7a7872', slot: 'roof2' }
    },
    {
      of: { rect: [-33.9,-30,11.799999999999997,50,0] },
      h: 3.8,
      face: { style: 'shoji', bay: 2.8, w: 2, h: 0.62, frame: '6a2a22' },
      color: '8e3a30',
      base: { h: 0.7, color: 'c4beb0' },
      cornice: 'none',
      roof: { type: 'gable', rise: 3, over: 0.8, color: '64645f', cap: '4c4c48', gableColor: '7a7872', slot: 'roof2' }
    },
    {
      of: { rect: [-0.34999999999999964,59.9,16.7,6.200000000000003,0] },
      h: 5.2,
      face: { style: 'shoji', bay: 3.4, w: 1.6, h: 0.6, frame: '5a201a' },
      color: '8e3a30',
      base: { h: 0.7, color: 'c4beb0' },
      cornice: 'none',
      roof: { type: 'gable', rise: 2.8, over: 0.8, color: '64645f', cap: '4c4c48', gableColor: '7a7872', slot: 'roof2' }
    },
    {
      of: { rect: [-18.1,57.5,16.2,8.200000000000003,0] },
      h: 4.4,
      face: 'blank',
      color: '8e3a30',
      base: { h: 0.7, color: 'c4beb0' },
      cornice: 'none',
      roof: { type: 'gable', rise: 2.2, over: 0.8, color: '64645f', cap: '4c4c48', gableColor: '7a7872', slot: 'roof2' }
    },
    {
      of: { rect: [16.2,59.8,13.6,6.399999999999999,0] },
      h: 4.4,
      face: 'blank',
      color: '8e3a30',
      base: { h: 0.7, color: 'c4beb0' },
      cornice: 'none',
      roof: { type: 'gable', rise: 2.2, over: 0.8, color: '64645f', cap: '4c4c48', gableColor: '7a7872', slot: 'roof2' }
    },
    {
      of: { rect: [-4.9,103,4.4,2,0] },
      y: 5.9,
      h: 0.5,
      color: '2c4a60',
      face: 'blank',
      base: false,
      cornice: 'none',
      near: 1,
      roof: { type: 'irimoya', rise: 1.3, over: 0.8, lift: 0.7, color: 'bc8c30', cap: 'c9a040' }
    },
    {
      of: { rect: [-1,103,5.4,2,0] },
      y: 7,
      h: 0.5,
      color: '2c4a60',
      face: 'blank',
      base: false,
      cornice: 'none',
      near: 1,
      roof: { type: 'irimoya', rise: 1.3, over: 0.8, lift: 0.7, color: 'bc8c30', cap: 'c9a040' }
    },
    {
      of: { rect: [3,103,4.4,2,0] },
      y: 5.9,
      h: 0.5,
      color: '2c4a60',
      face: 'blank',
      base: false,
      cornice: 'none',
      near: 1,
      roof: { type: 'irimoya', rise: 1.3, over: 0.8, lift: 0.7, color: 'bc8c30', cap: 'c9a040' }
    }
  ],
  parts: [
    {
      t: 'colonnade',
      mass: 0,
      edges: [0],
      depth: 2.2,
      h: 5.4,
      bay: 3.2,
      r: 0.22,
      order: 'doric',
      beam: 0.8,
      roof: 0,
      color: '93332a'
    },
    { t: 'box', at: [0,4.2,10.45], size: [4.2,1.3,0.15], color: 'bc8c30', near: 1 },
    { t: 'box', at: [0,4.35,10.55], size: [3.8,1,0.1], color: '2c4a60', near: 1 },
    { t: 'boxes', at: [[-5.8,0,13.5,1.4,0.8,1],[5.8,0,13.5,1.4,0.8,1]], color: 'c4beb0', near: 1 },
    {
      t: 'boxes',
      at: [[-5.8,0.8,13.5,0.95,3.4,0.4],[5.8,0.8,13.5,0.95,3.4,0.4],[-5.8,4.2,13.5,1.3,1,0.6],[5.8,4.2,13.5,1.3,1,0.6]],
      color: 'c4beb0',
      near: 1
    },
    {
      t: 'turned',
      at: [0,15],
      color: '3e3a34',
      near: 1,
      layers: [[0,0.9],[0.6,0.6],[1.6,1],[2.1,0.5],[2.8,0.8],[3.2,0.35],[3.9,0.55],[4.6,0.05]]
    },
    { t: 'finial', at: [0,-0.1], y: 9.6, kind: 'spire', h: 1.6, color: 'bc8c30', near: 1 },
    {
      t: 'boxes',
      at: [[-1,0,64.3,6,0.32,0.8],[-1,0,65.39999999999999,6,0.32,0.8],[-1,0,66.49999999999999,6,0.32,0.8],[-1,0,67.59999999999998,6,0.32,0.8],[-1,0,68.69999999999997,6,0.32,0.8],[-1,0,69.79999999999997,6,0.32,0.8],[-1,0,70.89999999999996,6,0.32,0.8],[-1,0,71.99999999999996,6,0.32,0.8],[-1,0,73.09999999999995,6,0.32,0.8],[-1,0,74.19999999999995,6,0.32,0.8],[-1,0,75.29999999999994,6,0.32,0.8],[-1,0,76.39999999999993,6,0.32,0.8],[-1,0,77.49999999999993,6,0.32,0.8],[-1,0,78.59999999999992,6,0.32,0.8],[-1,0,79.69999999999992,6,0.32,0.8],[-1,0,80.79999999999991,6,0.32,0.8],[-1,0,81.8999999999999,6,0.32,0.8],[-1,0,82.9999999999999,6,0.32,0.8],[-1,0,84.0999999999999,6,0.32,0.8],[-1,0,85.19999999999989,6,0.32,0.8],[-1,0,86.29999999999988,6,0.32,0.8],[-1,0,87.39999999999988,6,0.32,0.8],[-1,0,88.49999999999987,6,0.32,0.8],[-1,0,89.59999999999987,6,0.32,0.8],[-1,0,90.69999999999986,6,0.32,0.8],[-1,0,91.79999999999986,6,0.32,0.8],[-1,0,92.89999999999985,6,0.32,0.8],[-1,0,93.99999999999984,6,0.32,0.8],[-1,0,95.09999999999984,6,0.32,0.8],[-1,0,96.19999999999983,6,0.32,0.8],[-1,0,97.29999999999983,6,0.32,0.8],[-1,0,98.39999999999982,6,0.32,0.8],[-1,0,99.49999999999982,6,0.32,0.8]],
      color: 'c4beb0',
      near: 1
    },
    { t: 'wall', path: [[-4.6,63.5],[-4.6,100]], h: 1, thick: 0.45, color: '8e3a30', near: 1 },
    { t: 'wall', path: [[2.6,63.5],[2.6,100]], h: 1, thick: 0.45, color: '8e3a30', near: 1 },
    {
      t: 'boxes',
      at: [[-6.6,0,103,0.5,6,0.5],[-3.2,0,103,0.5,6,0.5],[1.2,0,103,0.5,6,0.5],[4.6,0,103,0.5,6,0.5]],
      color: '93332a',
      near: 1
    },
    { t: 'boxes', at: [[-1,4.3,103,11.8,0.55,0.4],[-1,5.2,103,4.8,0.8,0.45]], color: '2c4a60', near: 1 }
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
