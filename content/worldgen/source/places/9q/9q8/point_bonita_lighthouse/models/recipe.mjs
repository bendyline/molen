// Point Bonita Lighthouse: Point Bonita Lighthouse at the Golden Gate: a low white fog signal building on a dark rock with a short six-sided white tower and black domed lantern rising from its roof, a red-roofed outbuilding beside it and a white suspension footbridge leading to it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'point_bonita_lighthouse',
  title: 'Point Bonita Lighthouse',
  anchor: [-122.52969497,37.81557798],
  heading: -30,
  description: 'Point Bonita Lighthouse at the Golden Gate: a low white fog signal building on a dark rock with a short six-sided white tower and black domed lantern rising from its roof, a red-roofed outbuilding beside it and a white suspension footbridge leading to it.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -18,
    z: -10.1,
    step: 6,
    nx: 11,
    h: [-6.5,-1.1,3,4.3,6.1,7.4,7.7,6.9,3.8,0.3,-1.9,-8.6,-3.9,-0.2,3.7,5.8,5.6,5.8,5.9,3.3,-0.4,-3.5,-11.9,-8.6,-5.4,-1.7,1.5,3.5,3.5,1.8,-0.9,-3.5,-6.3,-14.6,-13.1,-10.9,-7.6,-4.7,-2.2,-0.8,-2.5,-5.1,-7.8,-10.6,-17.8,-16.4,-14.8,-13,-10.4,-7.7,-7,-7.7,-9.5,-12.1,-14.8,-21,-19.7,-18.1,-16,-14.2,-13.1,-12.2,-12.3,-13.4,-15.6,-18.8]
  }
};

const design = {
  bury: 2,
  tone: { wall: 'f0efe9', trim: 'e8e6df', roof: 'a4503e', base: '62564a', glass: '2e3a40', door: '3d5a4c' },
  mat: { wall: 'brick', trim: 'wood_painted_lap', roof: 'shingle_asphalt', base: 'concrete_plain' },
  masses: [
    {
      of: { ring: [[-5.5,-5.8],[-5.4,4.3],[4,4.3],[3.8,-5.9]] },
      h: 3.8,
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 1, h: 0.56, sillAt: 0.22, lights: [2,2], surround: 'lintel' },
      base: { h: 0.35 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5, coping: 'dad8d0' }
    },
    {
      of: { rect: [2.9,6.4,5.2,4.6,0] },
      h: 3,
      floors: 1,
      face: { style: 'cottage', bay: 2.6, w: 0.9, h: 0.5, lights: [2,2], surround: 'lintel' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [-9.6,-0.8,8,6,0] },
      h: 3.9,
      floors: 1,
      face: { style: 'cottage', bay: 2.6, w: 0.9, h: 0.55, sillAt: 0.22, lights: [2,2], surround: 'arch' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 30, over: 0.3 }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [-0.9,-1],
      y: 3.8,
      h: 2.7,
      r: 1.85,
      top: 1.75,
      n: 6,
      curve: 0,
      color: 'f0efe9',
      door: false,
      windows: { n: 1, deg: 180, from: 0.6, to: 2, w: 0.5, h: 0.8 },
      gallery: { out: 0.75, style: 'plain', color: '22262a' },
      lantern: { r: 1.5, h: 2.5, sill: 0.6, n: 12, color: '1f2327', roof: '1f2327', top: 'dome', rise: 1.15, rod: 0.8, ball: 0.3 }
    },
    { t: 'door', mass: 0, edge: 3, u: 0.62, w: 1.1, h: 2.5 },
    { t: 'chimneys', at: [[-9.6,-0.8,6.8,0.7,0.7,0]], color: '8c5042' },
    {
      t: 'rods',
      slot: 'trim',
      color: 'ece9e0',
      lines: [
        [[9,-5,-2.6],[9,6.4,-2],0.24],
        [[9,-5,1],[9,6.4,0.4],0.24],
        [[9,6.4,-2],[9,6.4,0.4],0.18],
        [[9,2.6,-2.2],[9,6.4,0.4],0.1],
        [[9,2.6,0.6000000000000001],[9,6.4,-2],0.1],
        [[31,-5,-2.6],[31,6.4,-2],0.24],
        [[31,-5,1],[31,6.4,0.4],0.24],
        [[31,6.4,-2],[31,6.4,0.4],0.18],
        [[31,2.6,-2.2],[31,6.4,0.4],0.1],
        [[31,2.6,0.6000000000000001],[31,6.4,-2],0.1],
        [[5,0.15,-2],[34,0.15,-2],0.18],
        [[5,1.15,-2],[34,1.15,-2],0.07],
        [[9,6.4,-2],[5.2,0.4,-2],0.09],
        [[31,6.4,-2],[34.5,0,-2],0.09],
        [[9,6.4,-2],[11.2,4.960000000000001,-2],0.09],
        [[11.2,4.960000000000001,-2],[13.4,3.8400000000000003,-2],0.09],
        [[11.2,4.960000000000001,-2],[11.2,0.15,-2],0.045],
        [[13.4,3.8400000000000003,-2],[15.6,3.0400000000000005,-2],0.09],
        [[13.4,3.8400000000000003,-2],[13.4,0.15,-2],0.045],
        [[15.6,3.0400000000000005,-2],[17.8,2.5600000000000005,-2],0.09],
        [[15.6,3.0400000000000005,-2],[15.6,0.15,-2],0.045],
        [[17.8,2.5600000000000005,-2],[20,2.4000000000000004,-2],0.09],
        [[17.8,2.5600000000000005,-2],[17.8,0.15,-2],0.045],
        [[20,2.4000000000000004,-2],[22.2,2.5600000000000005,-2],0.09],
        [[20,2.4000000000000004,-2],[20,0.15,-2],0.045],
        [[22.2,2.5600000000000005,-2],[24.4,3.0400000000000005,-2],0.09],
        [[22.2,2.5600000000000005,-2],[22.2,0.15,-2],0.045],
        [[24.4,3.0400000000000005,-2],[26.6,3.8400000000000003,-2],0.09],
        [[24.4,3.0400000000000005,-2],[24.4,0.15,-2],0.045],
        [[26.6,3.8400000000000003,-2],[28.8,4.960000000000001,-2],0.09],
        [[26.6,3.8400000000000003,-2],[26.6,0.15,-2],0.045],
        [[28.8,4.960000000000001,-2],[31,6.4,-2],0.09],
        [[28.8,4.960000000000001,-2],[28.8,0.15,-2],0.045],
        [[5,0.15,0.4],[34,0.15,0.4],0.18],
        [[5,1.15,0.4],[34,1.15,0.4],0.07],
        [[9,6.4,0.4],[5.2,0.4,0.4],0.09],
        [[31,6.4,0.4],[34.5,0,0.4],0.09],
        [[9,6.4,0.4],[11.2,4.960000000000001,0.4],0.09],
        [[11.2,4.960000000000001,0.4],[13.4,3.8400000000000003,0.4],0.09],
        [[11.2,4.960000000000001,0.4],[11.2,0.15,0.4],0.045],
        [[13.4,3.8400000000000003,0.4],[15.6,3.0400000000000005,0.4],0.09],
        [[13.4,3.8400000000000003,0.4],[13.4,0.15,0.4],0.045],
        [[15.6,3.0400000000000005,0.4],[17.8,2.5600000000000005,0.4],0.09],
        [[15.6,3.0400000000000005,0.4],[15.6,0.15,0.4],0.045],
        [[17.8,2.5600000000000005,0.4],[20,2.4000000000000004,0.4],0.09],
        [[17.8,2.5600000000000005,0.4],[17.8,0.15,0.4],0.045],
        [[20,2.4000000000000004,0.4],[22.2,2.5600000000000005,0.4],0.09],
        [[20,2.4000000000000004,0.4],[20,0.15,0.4],0.045],
        [[22.2,2.5600000000000005,0.4],[24.4,3.0400000000000005,0.4],0.09],
        [[22.2,2.5600000000000005,0.4],[22.2,0.15,0.4],0.045],
        [[24.4,3.0400000000000005,0.4],[26.6,3.8400000000000003,0.4],0.09],
        [[24.4,3.0400000000000005,0.4],[24.4,0.15,0.4],0.045],
        [[26.6,3.8400000000000003,0.4],[28.8,4.960000000000001,0.4],0.09],
        [[26.6,3.8400000000000003,0.4],[26.6,0.15,0.4],0.045],
        [[28.8,4.960000000000001,0.4],[31,6.4,0.4],0.09],
        [[28.8,4.960000000000001,0.4],[28.8,0.15,0.4],0.045]
      ]
    },
    { near: 1, t: 'box', at: [20,-0.05,-0.8], size: [30,0.2,2.3], slot: 'trim', color: 'b4aa98' },
    { t: 'wall', path: [[-13,4.8],[-6,5.8],[0,9.8]], h: 1, thick: 0.45, color: 'e8e6df', slot: 'trim', near: 1 }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
