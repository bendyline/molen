// Low Isles Light: Low Isles Light off Port Douglas: a slim tapering white metal-clad tower with a white gallery, white lantern and red dome rising above the island’s trees, with the station houses below.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'low_isles_light',
  title: 'Low Isles Light',
  anchor: [145.5598833,-16.3840556],
  heading: 0,
  description: 'Low Isles Light off Port Douglas: a slim tapering white metal-clad tower with a white gallery, white lantern and red dome rising above the island’s trees, with the station houses below.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -32.9,
    z: -22.4,
    step: 6,
    nx: 14,
    h: [-0.8,-0.9,-1,-1,-1.1,-1.2,-1.4,-1.4,-1.5,-1.6,-1.8,-2.1,-2.4,-3.1,-0.8,-0.8,-0.8,-0.8,-0.8,-0.7,-0.7,-0.7,-0.7,-0.7,-0.9,-1.2,-1.5,-2.3,-0.8,-0.8,-0.8,-0.8,-0.7,-0.5,-0.4,-0.3,-0.3,-0.3,-0.6,-0.9,-1.2,-1.9,-0.9,-0.8,-0.8,-0.8,-0.6,-0.3,0,0,0,0,-0.3,-0.6,-0.9,-1.6,-1,-0.9,-0.8,-0.7,-0.4,-0.1,0.2,0.2,0.2,0.2,-0.1,-0.5,-0.8,-1.4,-1.3,-1,-0.7,-0.4,-0.2,0,0.2,0.2,0.2,0.2,-0.1,-0.6,-1.1,-1.6,-1.6,-1.1,-0.6,-0.1,0.1,0.1,0.2,0.2,0.2,0.2,-0.2,-0.8,-1.4,-1.9,-1.9,-1.2,-0.6,0,0.2,0.2,0.2,0.2,0.2,0.1,-0.4,-1,-1.7,-2.1,-2.2,-1.6,-1,-0.3,-0.1,0.1,0.2,0.1,0,-0.2,-0.7,-1.4,-2,-2.6,-2.6,-1.9,-1.3,-0.7,-0.3,-0.1,0.2,0,-0.3,-0.5,-1.1,-1.7,-2.4,-3,-3,-2.4,-1.7,-1.1,-0.7,-0.3,0,-0.2,-0.5,-0.8,-1.4,-2.1,-2.7,-3.4,-3.7,-3,-2.4,-1.7,-1.3,-1,-0.6,-0.8,-1,-1.2,-1.7,-2.4,-3,-3.7]
  }
};

const design = {
  tone: { wall: 'f1f0eb', trim: 'e8e6de', roof: '8d9092', base: 'aaa598', glass: '303c45', door: '8c332c' },
  mat: { wall: 'metal_painted', trim: 'metal_painted', roof: 'metal_standing_seam', base: 'stone_granite' },
  masses: [
    {
      of: { ring: [[-28.6,-8.1],[-13.7,-6.4],[-12.6,-16.4],[-27.5,-18.1]] },
      h: 3.2,
      floors: 1,
      color: 'e8e6df',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.3, color: '8d9092' }
    },
    {
      of: { ring: [[21.2,6.5],[37.9,10.3],[40.2,0.2],[23.5,-3.5]] },
      h: 3.2,
      floors: 1,
      color: 'e8e6df',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.3, color: '8d9092' }
    },
    {
      of: { ring: [[-15.4,24],[-2.2,25.4],[-3.2,34.5],[-16,33]] },
      h: 3,
      floors: 1,
      color: 'e8e6df',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.3, color: '8d9092' }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,0],
      h: 13.8,
      r: 2.95,
      top: 1.6,
      color: 'f1f0eb',
      door: { deg: 0, w: 0.9, h: 2 },
      windows: { n: 4, deg: 0, from: 3, to: 11.5, w: 0.45, h: 0.65, step: 24 },
      gallery: { out: 0.6, style: 'brackets', color: 'eeede7' },
      lantern: { r: 1.25, h: 2, sill: 0.6, n: 10, color: 'e8e7e1', roof: 'a5352c', top: 'dome', rise: 0.95, vane: true, ball: 0.22 }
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
