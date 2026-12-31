// Cape Capricorn Light: Cape Capricorn Light on Curtis Island: a short white round concrete tower rising from a flat-roofed white engine house, now topped by a railed deck with solar panels instead of a lantern, with green-roofed cottages along the headland.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cape_capricorn_light',
  title: 'Cape Capricorn Light',
  anchor: [151.2363528,-23.48645],
  heading: 0,
  description: 'Cape Capricorn Light on Curtis Island: a short white round concrete tower rising from a flat-roofed white engine house, now topped by a railed deck with solar panels instead of a lantern, with green-roofed cottages along the headland.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -54,
    z: -39.3,
    step: 6,
    nx: 12,
    h: [-3.3,-2,-1.2,-0.8,-0.4,-0.7,-1.2,-1.8,-3.2,-4.8,-6.3,-8.6,-3.5,-2.3,-1.5,-0.8,-0.1,-0.1,-0.3,-0.5,-1.6,-3,-4.3,-6.6,-3.7,-2.6,-1.7,-0.8,0.1,0.5,0.7,0.9,0,-1.2,-2.3,-4.6,-4.2,-3.1,-2.1,-1,0,0.6,1.1,1.6,1,0,-0.9,-3,-5,-3.9,-2.8,-1.7,-0.7,0.1,0.8,1.5,1.1,0.4,-0.3,-2.2,-5.9,-4.6,-3.4,-2.4,-1.4,-0.4,0.5,1.5,1.3,0.8,0.4,-1.3,-7,-5.6,-4.5,-3.4,-2.4,-1.3,-0.3,0.7,0.8,0.5,0.3,-1.1,-8.4,-7,-5.8,-4.8,-3.7,-2.7,-1.7,-0.7,-0.4,-0.4,-0.4,-1.6,-9.7,-8.4,-7.2,-6.1,-5.1,-4.1,-3.1,-2.1,-1.7,-1.4,-1.1,-2.1,-11.6,-10.1,-8.9,-7.8,-6.7,-5.7,-4.8,-3.9,-3.4,-3,-2.6,-3.3]
  }
};

const design = {
  tone: { wall: 'f1f0eb', trim: 'e8e6de', roof: '4f7560', base: 'aaa598', glass: '303c45', door: '2f4a3c' },
  mat: { wall: 'stucco', trim: 'stucco', roof: 'metal_standing_seam', base: 'stone_granite' },
  masses: [
    {
      of: { ring: [[-5.4,0.10000000000000009],[3,0.10000000000000009],[3,5.1],[-5.4,5.1]] },
      h: 3.3,
      floors: 1,
      color: 'f1f0eb',
      face: { style: 'cottage', bay: 2.6, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca', head: 'round' },
      base: { h: 0.3 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.2 }
    },
    {
      of: { ring: [[-27.1,-5.4],[-16.2,2.3],[-9.9,-6.7],[-20.8,-14.4]] },
      h: 3,
      floors: 1,
      color: 'eceae3',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.3, color: '4f7560' }
    },
    {
      of: { ring: [[-49.5,-27],[-40.5,-20.7],[-35,-28.5],[-44,-34.8]] },
      h: 3,
      floors: 1,
      color: 'eceae3',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.3, color: '4f7560' }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [1.2,-0.6],
      h: 6.4,
      r: 2,
      top: 1.8,
      color: 'f1f0eb',
      door: false,
      windows: { n: 1, deg: 0, from: 4.8, to: 5, w: 0.5, h: 0.7 },
      gallery: { out: 0.55, style: 'corbel', color: 'e8e6de' },
      lantern: false
    },
    {
      t: 'rods',
      color: 'd4d6d8',
      lines: [
        [[1.2,6.4,-0.6],[1.2,10.6,-0.6],0.07],
        [[0.4,6.4,-0.6],[0.4,8.4,-0.6],0.05],
        [[2.3,6.4,-0.9],[2.3,7.9,-0.9],0.05]
      ]
    },
    { t: 'boxes', slot: 'trim', color: '2b3a52', at: [[2.2,7.7,-0.2,1.9,0.12,1.2,0],[0.2,7.7,-1.5,1.4,0.12,0.9,0]] },
    { t: 'boxes', slot: 'trim', color: 'b02f28', at: [[0.8,9.6,-0.6,0.9,0.6,0.06,0]] }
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
