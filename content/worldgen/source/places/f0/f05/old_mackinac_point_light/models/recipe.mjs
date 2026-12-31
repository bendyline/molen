// Old Mackinac Point Light: The 1892 light station at the Straits of Mackinac: a buff stone house like a small castle, with a round stone tower carrying a black lantern at its east end, a square battlemented block beside it, red metal roofs, tall chimneys, a white-columned porch and a picket fence.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'old_mackinac_point_light',
  title: 'Old Mackinac Point Light',
  anchor: [-84.72936715,45.78750898],
  heading: 0,
  description: 'The 1892 light station at the Straits of Mackinac: a buff stone house like a small castle, with a round stone tower carrying a black lantern at its east end, a square battlemented block beside it, red metal roofs, tall chimneys, a white-columned porch and a picket fence.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'bea980', wall2: 'bea980', trim: 'e9e6dc', roof: 'b8262c', base: '8d877c', glass: '37424a', door: '5a3a2c' },
  mat: {
    wall: 'stone_sandstone',
    wall2: 'stone_sandstone',
    trim: 'wood_painted_lap',
    roof: 'metal_painted',
    base: 'stone_granite'
  },
  masses: [
    {
      of: { rect: [-12,-1.4,9.6,8,0] },
      h: 4.1,
      floors: 1,
      face: { style: 'victorian', bay: 2.6, w: 0.95, h: 0.56, surround: 'lintel', trim: 'e9e6dc', lights: [1,2] },
      base: { h: 0.9, out: 0.08 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 40, over: 0.35 }
    },
    {
      of: { rect: [-15.1,2.6,4.2,6.4,1] },
      h: 3.6,
      floors: 1,
      face: { style: 'victorian', bay: 2.6, w: 0.95, h: 0.56, surround: 'lintel', trim: 'e9e6dc', lights: [1,2] },
      base: { h: 0.9, out: 0.08 },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 34, over: 0.3 }
    },
    {
      of: { rect: [-10.4,-3.2,5,4.4,0] },
      h: 6.6,
      floors: 2,
      face: { style: 'victorian', bay: 2.6, w: 0.95, h: 0.56, surround: 'lintel', trim: 'e9e6dc', lights: [1,2] },
      base: { h: 0.9 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 44, dir: 90, over: 0.1, verge: 'coped' }
    },
    {
      of: { rect: [-4.5,0.9,5.6,6,0] },
      y: 0.02,
      h: 8.4,
      floors: [4.2,4.2],
      face: { style: 'victorian', bay: 2.1, w: 0.7, h: 0.56, surround: 'lintel', trim: 'e9e6dc', lights: [1,2], n: 2 },
      base: { h: 1, out: 0.1 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.75, crenel: { w: 0.55, gap: 0.4, h: 0.45 }, coping: 'a9966f' }
    },
    {
      of: { rect: [-0.3,-2.5,4.4,5.4,0] },
      y: 0.03,
      h: 5.4,
      floors: 2,
      face: { style: 'victorian', bay: 2.6, w: 0.95, h: 0.56, surround: 'lintel', trim: 'e9e6dc', lights: [1,2] },
      base: { h: 0.9 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 40, dir: 0, over: 0.25, verge: 'coped' }
    },
    {
      of: { rect: [-1.1,1.9,2.2,3.4,0] },
      y: 0.04,
      h: 5.8,
      floors: 1,
      face: 'blank',
      base: { h: 0.9 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    { t: 'door', mass: 5, edge: 0, w: 1.3, h: 2.6, y: 0.9, head: 'round', steps: 4, color: '5a3a2c' },
    {
      t: 'beacon',
      at: [2.2,2.2],
      h: 13.2,
      r: 2.35,
      top: 2.05,
      curve: 0.25,
      color: 'c2ad84',
      door: false,
      windows: { n: 4, from: 3, to: 10.5, w: 0.6, h: 1.1, deg: [20] },
      gallery: { out: 0.65, style: 'corbel', color: '23272c' },
      iron: '23272c',
      lantern: { r: 1.3, h: 1.6, color: '23272c', sillColor: '23272c', roof: '23272c', top: 'dome', rise: 0.9, vane: true }
    },
    { t: 'turned', at: [2.2,2.2], n: 20, slot: 'base', layers: [[-0.9,2.75],[1.1,2.7],[1.3,2.4]] },
    {
      t: 'colonnade',
      mass: 0,
      edge: 0,
      depth: 2.6,
      h: 3.4,
      bay: 2.3,
      r: 0.17,
      order: 'doric',
      rise: 1,
      rail: true,
      y: 0.7
    },
    { t: 'box', slot: 'base', at: [-10.1,-0.2,3.9], size: [7.4,0.9,2.7] },
    { t: 'chimneys', at: [[-12.2,-5,9.6,1.1,1.1,0],[-2.2,-3.2,10.2,0.8,1.1,0]], color: 'bea980' },
    { t: 'dormers', mass: 0, edge: 0, n: 1, w: 2.4, h: 1.3, in: 0.9, roof: 'hip' },
    { t: 'flag', at: [-7,-2], h: 15, near: 1 },
    { t: 'wall', path: [[-19,10],[9,10],[9,-3]], h: 1, thick: 0.09, color: 'f0eee6', slot: 'trim' }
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
