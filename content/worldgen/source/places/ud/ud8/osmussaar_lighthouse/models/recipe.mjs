// Osmussaar Lighthouse: Osmussaar Lighthouse in Estonia: a 35 m round tower banded black and white on a square white stone base with an arched door, with a black drum, two galleries and a black lantern at the top, beside the island’s old station houses.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'osmussaar_lighthouse',
  title: 'Osmussaar Lighthouse',
  anchor: [23.36113054,59.30361797],
  heading: 0,
  description: 'Osmussaar Lighthouse in Estonia: a 35 m round tower banded black and white on a square white stone base with an arched door, with a black drum, two galleries and a black lantern at the top, beside the island’s old station houses.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[-0.72,4.51],[4.77,-0.22],[0.8,-4.64],[-4.53,0.09]]}],
  parts: [],
  ground: {
    x: -39.1,
    z: -31.7,
    step: 6,
    nx: 10,
    h: [1.5,-1.2,-1.2,-1.3,-1.3,-1.2,-1.1,-1.1,-1.1,-1,-0.6,-1,-1.1,-1.1,-1,-1,-0.9,-0.8,-0.8,-0.8,-0.6,-0.8,-0.8,-0.8,-0.8,-0.8,-0.8,-0.7,-0.6,-0.6,-0.4,-0.6,-0.6,-0.6,-0.6,-0.6,-0.5,-0.5,-0.4,-0.4,-0.2,-0.3,-0.4,-0.4,-0.4,-0.3,-0.3,-0.2,-0.2,-0.2,0,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,-0.1,0,0,0.2,0.1,0.1,0.1,0.1,0.1,0.1,0.1,0.2,0.3,0.5,0.4,0.4,0.4,0.4,0.5,0.5,0.5,0.6,0.7,0.8,0.8,0.8,0.8,0.8,0.9,0.9,1,1,1.1,1.3,1.3,1.3,1.3,1.3,1.3,1.4,1.5,1.5,1.6,1.7,1.7,1.7,1.7,1.8,1.8,1.9,2,2.1,2.2,2.2,2.2,2.2,2.2,2.3,2.4,2.4,2.6,2.7,2.8,2.5,2.6,2.6,2.7,2.8,2.9,2.9,3.1,3.2,3.4]
  }
};

const design = {
  tone: { wall: 'efede6', trim: 'e8e6de', roof: '8a5142', base: 'c9c5ba', glass: '303c45', door: '6a6258' },
  mat: { wall: 'plaster_lime', trim: 'stone_limestone', roof: 'metal_painted', base: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 6.2,
      floors: 1,
      face: 'blank',
      base: { h: 0.6 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.25 }
    },
    {
      of: { ring: [[-15.3,22],[-8,14],[1.1,22.2],[-6.2,30.4]] },
      h: 4,
      floors: 1,
      color: 'ecebe4',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 28, over: 0.3, color: '8f9395' }
    },
    {
      of: { ring: [[-34.6,-20.8],[-30.6,-27.2],[-16,-17.8],[-19.9,-11.2]] },
      h: 4.4,
      floors: 1,
      color: 'b9ad98',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.3, color: '8a5142' }
    },
    {
      of: { rect: [-25.3,-19.2,5,4.4,33] },
      y: 4.4,
      h: 2.8,
      floors: 1,
      color: 'b9ad98',
      face: { style: 'cottage', bay: 1.8, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: false,
      roof: { type: 'hip', pitch: 16, color: '9a9a94' }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, w: 1.4, h: 3, head: 'round' },
    {
      t: 'beacon',
      at: [0,0],
      y: 6.2,
      h: 18.6,
      r: 2.45,
      top: 2.15,
      curve: 0,
      color: '23252a',
      marks: [[3.1,6.2,"f0eee7"],[9.3,12.4,"f0eee7"],[15.5,18.6,"f0eee7"]],
      door: false,
      windows: { n: 3, deg: 40, from: 4.6, to: 17, w: 0.4, h: 0.75, frame: false },
      gallery: { out: 0.85, style: 'corbel', color: '23252a', deck: '23252a' },
      watch: { r: 1.75, h: 3.4, out: 0.55, color: '23252a' },
      lantern: { r: 1.4, h: 2, sill: 0.45, n: 10, color: '23252a', roof: '2c2e32', top: 'dome', rise: 0.9, vane: true }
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
