// Cape Cleveland Light: Cape Cleveland Light near Townsville: a short white conical iron tower with a red base ring, black gallery and red dome, with the yellow weatherboard keeper’s house on stumps below it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cape_cleveland_light',
  title: 'Cape Cleveland Light',
  anchor: [147.0154028,-19.1829667],
  heading: 0,
  description: 'Cape Cleveland Light near Townsville: a short white conical iron tower with a red base ring, black gallery and red dome, with the yellow weatherboard keeper’s house on stumps below it.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -37.7,
    z: -25.1,
    step: 6,
    nx: 12,
    h: [-3,-2.5,-2.7,-2.9,-3.2,-4.4,-5.5,-6.6,-7.5,-8.3,-9.2,-10.7,-2.6,-2,-2,-1.9,-2,-2.9,-3.8,-4.7,-5.3,-5.9,-6.6,-8,-2.9,-2.3,-2,-1.8,-1.6,-2.1,-2.5,-3,-3.4,-3.8,-4.3,-5.5,-3.2,-2.6,-2.1,-1.6,-1.2,-1.3,-1.3,-1.4,-1.6,-1.7,-2,-3.1,-3.6,-2.9,-2.3,-1.6,-0.9,-0.5,-0.2,0.1,0.2,0.2,0.1,-0.9,-4.7,-3.9,-3,-2.1,-1.2,-0.5,0.2,0.9,1,1.1,1.1,0.3,-5.8,-4.9,-3.8,-2.7,-1.5,-0.5,0.6,1.6,1.8,2,2.1,1.4,-7,-6,-4.7,-3.3,-2,-0.6,0.8,2.1,2.4,2.7,2.9,2.3,-8.7,-7.7,-6.2,-4.8,-3.3,-1.7,-0.1,1.4,1.7,2,2.3,1.7,-10.4,-9.3,-7.8,-6.2,-4.6,-2.8,-1,0.7,1,1.4,1.6,1.2]
  }
};

const design = {
  tone: { wall: 'f1f0ea', trim: 'e8e6de', roof: 'c4c6c2', base: 'aaa598', glass: '303c45', door: '8c332c' },
  mat: { wall: 'metal_painted', trim: 'metal_painted', roof: 'metal_standing_seam', base: 'stone_granite' },
  masses: [
    {
      of: { ring: [[7.4,19.2],[17.3,23.4],[19.5,18],[9.9,13.8]] },
      h: 4.8,
      floors: [3,4],
      color: 'd8cf9a',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 22, over: 0.3, color: 'c4c6c2' }
    },
    {
      of: { ring: [[-29.3,-9.6],[-21.7,-15],[-25.9,-20.6],[-33.2,-15.2]] },
      h: 3,
      floors: 1,
      color: 'e6e3d6',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 22, over: 0.3, color: 'c4c6c2' }
    },
    {
      of: { ring: [[-2.8,-2.8],[2,-1.1],[3.7,-5.4],[-1.1,-7.4]] },
      h: 2.4,
      floors: 1,
      color: 'e8e6df',
      face: { style: 'cottage', bay: 3, w: 0.95, h: 0.48, lights: [2,2], surround: 'flat', trim: 'd8d4ca' },
      base: { h: 0.3 },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,0],
      h: 7,
      r: 2.05,
      top: 1.4,
      color: 'f1f0ea',
      marks: [[0,0.6,"a5352c"]],
      door: { deg: 90, w: 0.85, h: 2 },
      windows: false,
      gallery: { out: 0.75, style: 'brackets', color: '23262a' },
      lantern: { r: 1.2, h: 1.7, sill: 0.6, n: 10, color: '23262a', roof: 'ad2e28', top: 'dome', rise: 0.9, ball: 0.24, vane: true }
    },
    { t: 'boxes', at: [[-2.35,7.6,0,0.12,1.1,1.5,0],[2.35,7.6,0,0.12,1.1,1.5,0]], slot: 'glass' }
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
