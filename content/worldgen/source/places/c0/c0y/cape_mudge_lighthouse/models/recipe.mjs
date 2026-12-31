// Cape Mudge Lighthouse: Cape Mudge Lighthouse on Quadra Island: a white octagonal concrete tower with a red gallery and red lantern on a pebble shore, with lattice masts beside it and a long red-roofed white station building to the north.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cape_mudge_lighthouse',
  title: 'Cape Mudge Lighthouse',
  anchor: [-125.196,49.9986],
  heading: 0,
  description: 'Cape Mudge Lighthouse on Quadra Island: a white octagonal concrete tower with a red gallery and red lantern on a pebble shore, with lattice masts beside it and a long red-roofed white station building to the north.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: 16.7,
    z: -27.3,
    step: 6,
    nx: 6,
    h: [2.7,3.1,3.5,4,4.5,5,2.4,2.7,3.1,3.5,4,4.5,2.3,2.5,2.7,3.1,3.5,3.9,2.2,2.4,2.4,2.7,3.1,3.3,2.1,2.4,2.4,2.7,3.1,3.3,2,2.4,2.4,2.7,3.1,3.3,1.6,2,2.3,2.7,3.1,3.5,1.1,1.6,2.2,2.7,3.1,3.6,0.7,1.3,2.1,2.7,3.1,3.6,0.2,1,2,2.6,3.1,3.6]
  }
};

const design = {
  tone: { wall: 'f0efea', trim: 'e8e6de', roof: 'a5362c', base: 'aaa598', glass: '303c45', door: '8c332c' },
  mat: { wall: 'concrete_plain', trim: 'concrete_plain', roof: 'metal_standing_seam', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [31,-17,20,12,0] },
      h: 3.2,
      color: 'eceae3',
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 26, over: 0.3, color: 'a5362c', maxGable: 20 }
    },
    {
      of: { rect: [33,-0.5,6,5,0] },
      h: 2.6,
      color: 'eceae3',
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 34, over: 0.3, color: 'a5362c', maxGable: 20 }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [33,4],
      h: 10.4,
      r: 2.4,
      top: 1.55,
      n: 8,
      color: 'f0efea',
      door: { deg: 270, w: 0.9, h: 2 },
      windows: { n: 2, deg: 270, from: 4, to: 7.5, w: 0.5, h: 0.75 },
      gallery: { out: 0.65, style: 'corbel', color: 'a5362c', deck: 'f0efea' },
      lantern: { r: 1.35, h: 1.8, sill: 0.6, n: 8, color: 'a5362c', roof: 'a5362c', top: 'dome', rise: 0.75, vane: true }
    },
    {
      near: 1,
      t: 'turned',
      at: [33,4],
      n: 8,
      slot: 'trim',
      color: 'a5362c',
      layers: [[10.15,2.13],[10.17,2.28],[10.370000000000001,2.28],[10.39,2.13]]
    },
    {
      t: 'rods',
      slot: 'trim',
      color: '9a9da0',
      near: 1,
      lines: [
        [[36.6,0,4.8],[36.6,6.5,4.8],0.07],
        [[37.9,0,4.8],[37.9,6.5,4.8],0.07],
        [[36.6,0,6.1],[36.6,6.5,6.1],0.07],
        [[37.9,0,6.1],[37.9,6.5,6.1],0.07],
        [[36.6,1.59,6.1],[37.9,1.59,6.1],0.05],
        [[36.6,0,6.1],[37.9,1.59,6.1],0.04],
        [[37.9,1.59,4.8],[37.9,1.59,6.1],0.05],
        [[36.6,3.17,6.1],[37.9,3.17,6.1],0.05],
        [[36.6,1.59,6.1],[37.9,3.17,6.1],0.04],
        [[37.9,3.17,4.8],[37.9,3.17,6.1],0.05],
        [[36.6,4.76,6.1],[37.9,4.76,6.1],0.05],
        [[36.6,3.17,6.1],[37.9,4.76,6.1],0.04],
        [[37.9,4.76,4.8],[37.9,4.76,6.1],0.05],
        [[36.6,6.34,6.1],[37.9,6.34,6.1],0.05],
        [[36.6,4.76,6.1],[37.9,6.34,6.1],0.04],
        [[37.9,6.34,4.8],[37.9,6.34,6.1],0.05]
      ]
    },
    {
      t: 'rods',
      slot: 'trim',
      color: '9a9da0',
      near: 1,
      lines: [
        [[39.4,0,5.2],[39.4,4.2,5.2],0.07],
        [[40.7,0,5.2],[40.7,4.2,5.2],0.07],
        [[39.4,0,6.5],[39.4,4.2,6.5],0.07],
        [[40.7,0,6.5],[40.7,4.2,6.5],0.07],
        [[39.4,1.02,6.5],[40.7,1.02,6.5],0.05],
        [[39.4,0,6.5],[40.7,1.02,6.5],0.04],
        [[40.7,1.02,5.2],[40.7,1.02,6.5],0.05],
        [[39.4,2.05,6.5],[40.7,2.05,6.5],0.05],
        [[39.4,1.02,6.5],[40.7,2.05,6.5],0.04],
        [[40.7,2.05,5.2],[40.7,2.05,6.5],0.05],
        [[39.4,3.07,6.5],[40.7,3.07,6.5],0.05],
        [[39.4,2.05,6.5],[40.7,3.07,6.5],0.04],
        [[40.7,3.07,5.2],[40.7,3.07,6.5],0.05],
        [[39.4,4.1,6.5],[40.7,4.1,6.5],0.05],
        [[39.4,3.07,6.5],[40.7,4.1,6.5],0.04],
        [[40.7,4.1,5.2],[40.7,4.1,6.5],0.05]
      ]
    },
    { t: 'box', at: [40.1,0,7.4], size: [2,1.8,1.6], slot: 'trim', color: '8f9396' },
    { t: 'flag', at: [32,17], h: 9 }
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
