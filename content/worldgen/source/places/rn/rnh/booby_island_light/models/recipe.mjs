// Booby Island Light: Booby Island Light in Torres Strait: a white metal-clad conical tower with a white gallery and red cap, beside the weathered white station houses on the bare rock island.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'booby_island_light',
  title: 'Booby Island Light',
  anchor: [141.91107,-10.60423],
  heading: 0,
  description: 'Booby Island Light in Torres Strait: a white metal-clad conical tower with a white gallery and red cap, beside the weathered white station houses on the bare rock island.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -37.4,
    z: -6.8,
    step: 6,
    nx: 14,
    h: [0.3,0.3,0.2,0.2,0.1,0.1,0,-0.2,-0.7,-1.1,-1.5,-2,-2.4,-2.9,0.3,0.2,0.2,0.2,0.1,0.1,0,-0.2,-0.7,-1.1,-1.5,-2,-2.4,-2.8,0.2,0.2,0.2,0.1,0.1,0,0,-0.2,-0.6,-1.1,-1.5,-1.9,-2.4,-2.8,0.2,0.2,0.1,0.1,0.1,0,0,-0.2,-0.6,-1.1,-1.5,-1.9,-2.3,-2.7,0.2,0.1,0.1,0.1,0.1,0,0,-0.2,-0.6,-1,-1.5,-1.9,-2.3,-2.7]
  }
};

const design = {
  tone: { wall: 'f0eee8', trim: 'e8e6de', roof: 'b9bcba', base: 'aaa598', glass: '303c45', door: '6a6258' },
  mat: { wall: 'metal_painted', trim: 'metal_painted', roof: 'metal_standing_seam', base: 'stone_granite' },
  masses: [
    {
      of: { ring: [[2.5,2],[13.5,2],[13.5,10],[2.5,10]] },
      h: 3.8,
      floors: 1,
      color: 'd9d6cc',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 27, over: 0.3, color: 'b9bcba' }
    },
    {
      of: { ring: [[22,0.5],[32,0.5],[32,7.5],[22,7.5]] },
      h: 3,
      floors: 1,
      color: 'e2e0d8',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 27, over: 0.3, color: 'b9bcba' }
    },
    {
      of: { ring: [[-33,-0.5],[-23,-0.5],[-23,6.5],[-33,6.5]] },
      h: 3,
      floors: 1,
      color: 'e2e0d8',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 27, over: 0.3, color: 'b9bcba' }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,0],
      h: 13.6,
      r: 2.8,
      top: 1.85,
      color: 'f0eee8',
      door: { deg: 270, w: 0.95, h: 2.1 },
      windows: { n: 2, deg: 270, from: 5, to: 10, w: 0.5, h: 0.8 },
      gallery: { out: 0.65, style: 'corbel', color: 'e6e5df' },
      lantern: { r: 1.45, h: 2.1, sill: 0.7, n: 12, color: 'dcdbd5', roof: 'a5352c', top: 'dome', rise: 1, ball: 0.25, vane: true }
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
