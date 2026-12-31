// Cape Moreton Light: Cape Moreton Light on Moreton Island: a tapering sandstone tower with two broad red bands, an outside stair to its door, a railed gallery and dark domed lantern, among white green-roofed station houses.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cape_moreton_light',
  title: 'Cape Moreton Light',
  anchor: [153.46588402,-27.03183263],
  heading: 0,
  description: 'Cape Moreton Light on Moreton Island: a tapering sandstone tower with two broad red bands, an outside stair to its door, a railed gallery and dark domed lantern, among white green-roofed station houses.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -39,
    z: -41.1,
    step: 6,
    nx: 10,
    h: [-1.7,-0.3,1.1,1.9,2.6,3.2,3.2,3.3,3.2,2.8,-2.1,-0.7,0.8,1.5,2.2,2.8,3,3.2,3.2,2.8,-2.4,-1,0.4,1.1,1.8,2.5,2.8,3.1,3.2,2.8,-2.8,-1.5,-0.1,0.7,1.4,2.1,2.5,2.8,2.9,2.5,-3.3,-2,-0.8,0.1,1,1.8,2,2.2,2.2,1.6,-3.7,-2.6,-1.5,-0.5,0.5,1.5,1.5,1.6,1.4,0.7,-4.3,-3.1,-2,-1,0,0.9,0.8,0.8,0.5,-0.3,-4.9,-3.6,-2.4,-1.5,-0.6,0.1,0,-0.2,-0.6,-1.5,-5.5,-4.1,-2.8,-2,-1.3,-0.6,-0.9,-1.2,-1.7,-2.8,-6,-4.7,-3.4,-2.6,-1.9,-1.4,-1.8,-2.2,-2.9,-4.2]
  }
};

const design = {
  tone: { wall: 'a99576', trim: 'e8e6de', roof: '46685a', base: '9a876a', glass: '303c45', door: '3a3430' },
  mat: { wall: 'stone_sandstone', trim: 'stucco', roof: 'metal_standing_seam', base: 'stone_sandstone' },
  masses: [
    {
      of: { ring: [[-2,-6.6],[1.2,-6.1],[2.5,-13.8],[-0.7,-14.4]] },
      h: 2.7,
      floors: 1,
      color: 'eceae3',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 34, over: 0.3, color: '46685a', maxGable: 20 }
    },
    {
      of: { ring: [[-10.8,2.4],[-6.5,2.9],[-5.5,-5.6],[-9.7,-6.1]] },
      h: 2.8,
      floors: 1,
      color: 'eceae3',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 34, over: 0.3, color: '46685a', maxGable: 20 }
    },
    {
      of: { ring: [[-6.8,-22.9],[6,-21.8],[7,-35.6],[-5.5,-36.7]] },
      h: 3.4,
      floors: 1,
      color: 'eceae3',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 28, over: 0.3, color: 'b8bab8' }
    },
    {
      of: { ring: [[-33.1,6.9],[-23.8,4.8],[-25.1,-1.3],[-34.5,0.8]] },
      h: 3,
      floors: 1,
      color: 'eceae3',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 26, over: 0.3, color: '46685a' }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,0],
      h: 19.4,
      r: 3.4,
      top: 2.3,
      color: 'a99576',
      marks: [[10.6,13.7,"a9372d"],[15.3,18.1,"a9372d"]],
      door: { deg: 0, y: 2.2, w: 1, h: 2.2 },
      windows: { n: 3, deg: [0,90], from: 6, to: 16.5, w: 0.55, h: 0.9, frame: 'e2dfd6' },
      gallery: { out: 0.75, style: 'corbel', color: '3a3e42', deck: '9a876a' },
      lantern: {
        r: 1.55,
        h: 2.1,
        sill: 0.55,
        n: 12,
        color: 'd6d5cf',
        roof: '4a3c3c',
        top: 'dome',
        rise: 0.95,
        vane: true,
        ball: 0.25
      }
    },
    {
      t: 'boxes',
      slot: 'base',
      color: '9a876a',
      at: [[0,0,3.6,1.8,2.2,1.2,0],[0,0,4.5,1.6,1.6,0.6,0],[0,0,5,1.6,1.1,0.4,0],[0,0,5.4,1.6,0.6,0.4,0]]
    },
    {
      t: 'rods',
      color: 'a9372d',
      lines: [
        [[0.85,3.2,3],[0.85,1.1,5.6],0.05],
        [[-0.85,3.2,3],[-0.85,1.1,5.6],0.05],
        [[0.85,2.2,3],[0.85,3.2,3],0.05],
        [[-0.85,2.2,3],[-0.85,3.2,3],0.05],
        [[0.85,0,5.6],[0.85,1.1,5.6],0.05],
        [[-0.85,0,5.6],[-0.85,1.1,5.6],0.05]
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
