// Strathisla Distillery: The distillery at Keith: two tall slate kiln roofs side by side, each with a louvred pagoda cowl and weather vane, rubble stone walls with a water wheel, and a long three-storey stone block beside them.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'strathisla_distillery',
  title: 'Strathisla Distillery',
  anchor: [-2.954969,57.5467814],
  heading: -21.251,
  description: 'The distillery at Keith: two tall slate kiln roofs side by side, each with a louvred pagoda cowl and weather vane, rubble stone walls with a water wheel, and a long three-storey stone block beside them.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '7e776a', wall2: '5a5c60', trim: 'e4e2da', roof: '50545a', base: '5c564c', glass: '37424a', door: '7a5a38' },
  mat: { wall: 'stone_drywall', wall2: 'wood_vertical', roof: 'slate' },
  masses: [
    {
      of: { rect: [-9.6,3,18.400000000000002,9.2,0] },
      h: 4.9,
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 1, h: 0.35, sillAt: 0.55 },
      faces: { "0": 'blank' },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [10.25,-2.55,18.1,14.299999999999999,0] },
      y: 0.02,
      h: 9,
      floors: 3,
      face: { style: 'georgian', bay: 3, w: 1.05, h: 0.55, surround: 'flat' },
      base: { h: 0.4 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 32, over: 0.25 }
    },
    {
      of: { rect: [-8.8,-5.6499999999999995,20,8.1,0] },
      h: 5.2,
      floors: 2,
      face: { style: 'cottage', bay: 3.2 },
      roof: { type: 'gable', pitch: 36 }
    },
    {
      of: { rect: [-15.7,14.75,6.6,10.5,0] },
      h: 3.2,
      floors: 1,
      face: { style: 'cottage', bay: 3 },
      faces: { "0": 'blank' },
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.35 }
    },
    {
      of: { rect: [7.75,15.55,11.5,8.9,0] },
      y: 0.02,
      h: 3,
      floors: 1,
      face: { style: 'cottage', bay: 3 },
      roof: { type: 'gable', pitch: 40 }
    }
  ],
  parts: [
    { t: 'boxes', slot: 'wall2', color: '4a4c50', at: [[-14,12.2,3,2.7,2.2,2.7]] },
    {
      t: 'turned',
      slot: 'roof',
      at: [-14,3],
      n: 4,
      deg: 45,
      color: '50545a',
      layers: [[4.9,6.45],[6.4,4.9],[9,3.3],[12.3,1.9]]
    },
    {
      t: 'turned',
      slot: 'roof',
      at: [-14,3],
      n: 4,
      deg: 45,
      color: '45494f',
      layers: [[14.3,2.9],[14.75,2],[15.5,1.45]]
    },
    { t: 'boxes', slot: 'trim', color: '50545a', at: [[-14,15.4,3,1.5,1,1.5]] },
    {
      t: 'turned',
      slot: 'roof',
      at: [-14,3],
      n: 4,
      deg: 45,
      color: '45494f',
      layers: [[16.3,2.1],[16.7,1.3],[17.7,0.5],[18.4,0.08]]
    },
    { t: 'rods', color: '33363a', lines: [[[-14,18.3,3],[-14,19.8,3],0.06],[[-14.5,19.4,3],[-13.5,19.4,3],0.05]] },
    { t: 'boxes', slot: 'wall2', color: '4a4c50', at: [[-4.8,12.2,3,2.7,2.2,2.7]] },
    {
      t: 'turned',
      slot: 'roof',
      at: [-4.8,3],
      n: 4,
      deg: 45,
      color: '50545a',
      layers: [[4.9,6.45],[6.4,4.9],[9,3.3],[12.3,1.9]]
    },
    {
      t: 'turned',
      slot: 'roof',
      at: [-4.8,3],
      n: 4,
      deg: 45,
      color: '45494f',
      layers: [[14.3,2.9],[14.75,2],[15.5,1.45]]
    },
    { t: 'boxes', slot: 'trim', color: '50545a', at: [[-4.8,15.4,3,1.5,1,1.5]] },
    {
      t: 'turned',
      slot: 'roof',
      at: [-4.8,3],
      n: 4,
      deg: 45,
      color: '45494f',
      layers: [[16.3,2.1],[16.7,1.3],[17.7,0.5],[18.4,0.08]]
    },
    { t: 'rods', color: '33363a', lines: [[[-4.8,18.3,3],[-4.8,19.8,3],0.06],[[-5.3,19.4,3],[-4.3,19.4,3],0.05]] },
    { t: 'window', mass: 3, edge: 0, w: 2.8, y: 0.25, h: 2.7, head: 'flat', lights: [4,3], frame: '8a6a42' },
    { t: 'boxes', slot: 'trim', color: '1f2022', at: [[-9.4,0,7.62,5.4,3.6,0.08]] },
    {
      t: 'rods',
      color: '6e5038',
      lines: [
        [[-9.3,2,8.1],[-7.3,2,8.1],0.08],
        [[-7.3,2,8.1],[-7.581,3.05,8.1],0.13],
        [[-7.3,2,7.7],[-7.3,2,8.2],0.09],
        [[-9.313,2.05,8.1],[-7.581,3.05,8.1],0.08],
        [[-7.581,3.05,8.1],[-8.35,3.819,8.1],0.13],
        [[-7.581,3.05,7.7],[-7.581,3.05,8.2],0.09],
        [[-9.35,2.087,8.1],[-8.35,3.819,8.1],0.08],
        [[-8.35,3.819,8.1],[-9.4,4.1,8.1],0.13],
        [[-8.35,3.819,7.7],[-8.35,3.819,8.2],0.09],
        [[-9.4,2.1,8.1],[-9.4,4.1,8.1],0.08],
        [[-9.4,4.1,8.1],[-10.45,3.819,8.1],0.13],
        [[-9.4,4.1,7.7],[-9.4,4.1,8.2],0.09],
        [[-9.45,2.087,8.1],[-10.45,3.819,8.1],0.08],
        [[-10.45,3.819,8.1],[-11.219,3.05,8.1],0.13],
        [[-10.45,3.819,7.7],[-10.45,3.819,8.2],0.09],
        [[-9.487,2.05,8.1],[-11.219,3.05,8.1],0.08],
        [[-11.219,3.05,8.1],[-11.5,2,8.1],0.13],
        [[-11.219,3.05,7.7],[-11.219,3.05,8.2],0.09],
        [[-9.5,2,8.1],[-11.5,2,8.1],0.08],
        [[-11.5,2,8.1],[-11.219,0.95,8.1],0.13],
        [[-11.5,2,7.7],[-11.5,2,8.2],0.09],
        [[-9.487,1.95,8.1],[-11.219,0.95,8.1],0.08],
        [[-11.219,0.95,8.1],[-10.45,0.181,8.1],0.13],
        [[-11.219,0.95,7.7],[-11.219,0.95,8.2],0.09],
        [[-9.45,1.913,8.1],[-10.45,0.181,8.1],0.08],
        [[-10.45,0.181,8.1],[-9.4,-0.1,8.1],0.13],
        [[-10.45,0.181,7.7],[-10.45,0.181,8.2],0.09],
        [[-9.4,1.9,8.1],[-9.4,-0.1,8.1],0.08],
        [[-9.4,-0.1,8.1],[-8.35,0.181,8.1],0.13],
        [[-9.4,-0.1,7.7],[-9.4,-0.1,8.2],0.09],
        [[-9.35,1.913,8.1],[-8.35,0.181,8.1],0.08],
        [[-8.35,0.181,8.1],[-7.581,0.95,8.1],0.13],
        [[-8.35,0.181,7.7],[-8.35,0.181,8.2],0.09],
        [[-9.313,1.95,8.1],[-7.581,0.95,8.1],0.08],
        [[-7.581,0.95,8.1],[-7.3,2,8.1],0.13],
        [[-7.581,0.95,7.7],[-7.581,0.95,8.2],0.09]
      ]
    },
    { t: 'chimneys', at: [[2.2,-2.5,14.4,0.9,1.3],[18.3,-2.5,14.4,0.9,1.3]] }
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
