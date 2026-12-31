// Republic of China Air Force Museum: The Republic of China Air Force Museum at Gangshan: a broad white hall with tall slender piers and blank framed panels under a wide, low red-tiled roof, a central entrance with a tablet and the air force emblem, and a flight of steps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'republic_of_china_air_force_museum',
  title: 'Republic of China Air Force Museum',
  anchor: [120.2726139,22.7850545],
  heading: -0.012223,
  description: 'The Republic of China Air Force Museum at Gangshan: a broad white hall with tall slender piers and blank framed panels under a wide, low red-tiled roof, a central entrance with a tablet and the air force emblem, and a flight of steps.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'e6e5de', trim: 'f8f7f2', roof: 'a8443a', base: 'b9b6ac', glass: '2e3438', door: '262a2e' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0.1,-0.1,49.2,44.4,0] },
      h: 11,
      floors: 1,
      face: 'blank',
      base: { h: 1.4, out: 0.6 },
      cornice: 'band',
      corniceColor: 'f8f7f2',
      roof: { type: 'hip', pitch: 7, over: 2.2 }
    }
  ],
  parts: [
    { t: 'bands', ys: [10.55], h: 0.45, out: 1.9, color: 'f8f7f2' },
    { t: 'fins', mass: 0, edges: [1,2,3], bay: 4.85, w: 0.75, depth: 1.1, h: 9.2, y: 1.4, color: 'f8f7f2' },
    {
      t: 'boxes',
      color: 'f8f7f2',
      at: [[-4.65,0,22.650000000000002,0.75,10.6,1.1],[-9.5,0,22.650000000000002,0.75,10.6,1.1],[-14.35,0,22.650000000000002,0.75,10.6,1.1],[-19.2,0,22.650000000000002,0.75,10.6,1.1],[-24.05,0,22.650000000000002,0.75,10.6,1.1],[4.85,0,22.650000000000002,0.75,10.6,1.1],[9.7,0,22.650000000000002,0.75,10.6,1.1],[14.55,0,22.650000000000002,0.75,10.6,1.1],[19.4,0,22.650000000000002,0.75,10.6,1.1],[24.25,0,22.650000000000002,0.75,10.6,1.1]]
    },
    {
      t: 'boxes',
      color: 'aeafa8',
      slot: 'trim',
      at: [[-7.07,1.9,22.18,3.9,8.2,0.12],[-11.92,1.9,22.18,3.9,8.2,0.12],[-16.77,1.9,22.18,3.9,8.2,0.12],[-21.62,1.9,22.18,3.9,8.2,0.12],[7.27,1.9,22.18,3.9,8.2,0.12],[12.12,1.9,22.18,3.9,8.2,0.12],[16.97,1.9,22.18,3.9,8.2,0.12],[21.82,1.9,22.18,3.9,8.2,0.12]]
    },
    {
      t: 'boxes',
      color: 'f1f0ea',
      slot: 'trim',
      at: [[-7.07,2.45,22.28,2.9,7.1,0.08],[-11.92,2.45,22.28,2.9,7.1,0.08],[-16.77,2.45,22.28,2.9,7.1,0.08],[-21.62,2.45,22.28,2.9,7.1,0.08],[7.27,2.45,22.28,2.9,7.1,0.08],[12.12,2.45,22.28,2.9,7.1,0.08],[16.97,2.45,22.28,2.9,7.1,0.08],[21.82,2.45,22.28,2.9,7.1,0.08]]
    },
    { t: 'boxes', color: 'aeafa8', slot: 'trim', at: [[0.1,1.4,22.18,8.3,8.9,0.12]] },
    { t: 'boxes', color: 'f1f0ea', slot: 'trim', at: [[0.1,1.5,22.28,7.6,8.5,0.08]] },
    { t: 'boxes', color: '24282c', slot: 'trim', at: [[0.1,1.4,22.380000000000003,6,2.9,0.08]] },
    {
      t: 'boxes',
      color: 'e8e6de',
      near: 2,
      at: [[-1.4,1.4,22.44,0.12,2.5,0.04],[0.1,1.4,22.44,0.12,2.5,0.04],[1.6,1.4,22.44,0.12,2.5,0.04]]
    },
    { t: 'boxes', color: '9a342c', slot: 'trim', at: [[0.1,3.85,22.450000000000003,4.6,0.45,0.06]] },
    { t: 'boxes', color: '8a7450', slot: 'trim', at: [[0.1,8.55,22.380000000000003,6.6,0.85,0.08]] },
    {
      t: 'rods',
      color: '7d8c9c',
      slot: 'paint',
      lines: [
        [[-0.7000000000000001,6.55,22.400000000000002],[-2.1999999999999997,6.95,22.400000000000002],0.16],
        [[-0.7000000000000001,6.25,22.400000000000002],[-1.7,6.4,22.400000000000002],0.14],
        [[0.9,6.55,22.400000000000002],[2.4,6.95,22.400000000000002],0.16],
        [[0.9,6.25,22.400000000000002],[1.9000000000000001,6.4,22.400000000000002],0.14]
      ]
    },
    { t: 'rods', color: '1f2a44', slot: 'paint', lines: [[[0.1,6.5,22.3],[0.1,6.5,22.42],0.75]] },
    { t: 'rods', color: 'eef0f2', slot: 'paint', lines: [[[0.1,6.5,22.400000000000002],[0.1,6.5,22.46],0.3]] },
    { t: 'box', at: [0.1,0,23.1], size: [15,1.38,0.45], color: 'c6c3b8', deg: 0 },
    { t: 'box', at: [0.1,0,23.55], size: [15,1.18,0.45], color: 'c6c3b8', deg: 0 },
    { t: 'box', at: [0.1,0,24], size: [15,0.98,0.45], color: 'c6c3b8', deg: 0 },
    { t: 'box', at: [0.1,0,24.45], size: [15,0.78,0.45], color: 'c6c3b8', deg: 0 },
    { t: 'box', at: [0.1,0,24.9], size: [15,0.58,0.45], color: 'c6c3b8', deg: 0 },
    { t: 'box', at: [0.1,0,25.35], size: [15,0.38,0.45], color: 'c6c3b8', deg: 0 },
    { t: 'box', at: [0.1,0,25.8], size: [15,0.18,0.45], color: 'c6c3b8', deg: 0 },
    {
      t: 'rods',
      color: 'f8f7f2',
      near: 1,
      lines: [
        [[-7.8,2.4,22.8],[-7.8,1.1,26.3],0.12],
        [[-7.8,0,22.9],[-7.8,2.4,22.9],0.09],
        [[-7.8,0,23.75],[-7.8,2.08,23.75],0.09],
        [[-7.8,0,24.6],[-7.8,1.76,24.6],0.09],
        [[-7.8,0,25.45],[-7.8,1.44,25.45],0.09],
        [[-7.8,0,26.3],[-7.8,1.12,26.3],0.09],
        [[7.8,2.4,22.8],[7.8,1.1,26.3],0.12],
        [[7.8,0,22.9],[7.8,2.4,22.9],0.09],
        [[7.8,0,23.75],[7.8,2.08,23.75],0.09],
        [[7.8,0,24.6],[7.8,1.76,24.6],0.09],
        [[7.8,0,25.45],[7.8,1.44,25.45],0.09],
        [[7.8,0,26.3],[7.8,1.12,26.3],0.09]
      ]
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
