// Hedared Stave Church: Small medieval stave church of dark vertical boards with very steep shingled roofs, a lower chancel, a gabled side porch and a boarded bell tower beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hedared_stave_church',
  title: 'Hedared Stave Church',
  anchor: [12.746372,57.8088619],
  heading: 82,
  description: 'Small medieval stave church of dark vertical boards with very steep shingled roofs, a lower chancel, a gabled side porch and a boarded bell tower beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  gutter: false,
  tone: { wall: '5b3f2c', roof: '6c6258', trim: '4a3426', base: '77726a', door: '2e2119', glass: '30383c' },
  mat: { wall: 'wood_vertical', roof: 'shingle_cedar', trim: 'wood_vertical', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [-0.4,2.2,6.6,7.4,0] },
      h: 3.7,
      face: 'blank',
      pilasters: { bay: 0.42, w: 0.13, d: 0.05, caps: false },
      base: { h: 0.25, out: 0.1 },
      roof: { type: 'gable', pitch: 56, dir: 90, over: 0.3, verge: 'board' }
    },
    {
      of: { rect: [-0.7,-3,3.9,3.3,0] },
      h: 3,
      face: 'blank',
      pilasters: { bay: 0.42, w: 0.13, d: 0.05, caps: false },
      base: { h: 0.25, out: 0.1 },
      roof: { type: 'gable', pitch: 56, dir: 90, over: 0.28, verge: 'board' },
      y: 0.02
    },
    {
      of: { rect: [3.7,3.8,1.8,3,0] },
      h: 2.1,
      face: 'blank',
      roof: { type: 'gable', pitch: 50, dir: 0, over: 0.25, verge: 'board' },
      y: 0.03
    },
    { of: { rect: [7.6,4.6,3.3,3.3,0] }, h: 0.3, face: 'blank', slot: 'base', roof: { type: 'none' }, y: 0.04 }
  ],
  parts: [
    { t: 'door', at: [4.62,3.8], deg: -90, w: 0.95, h: 1.75, head: 'round', surround: 'flat', trim: '3a2a1e' },
    {
      t: 'window',
      w: 0.5,
      h: 0.55,
      lights: [2,2],
      surround: 'flat',
      trim: 'e8e4da',
      frame: 'e8e4da',
      mass: 0,
      edge: 1,
      x: 3.9,
      y: 2.05
    },
    {
      t: 'window',
      w: 0.5,
      h: 0.55,
      lights: [2,2],
      surround: 'flat',
      trim: 'e8e4da',
      frame: 'e8e4da',
      mass: 1,
      edge: 1,
      x: 1.2,
      y: 1.6
    },
    {
      t: 'window',
      w: 0.5,
      h: 0.55,
      lights: [2,2],
      surround: 'flat',
      trim: 'e8e4da',
      frame: 'e8e4da',
      mass: 1,
      edge: 1,
      x: 2.1,
      y: 1.6
    },
    {
      t: 'window',
      w: 0.5,
      h: 0.55,
      lights: [2,2],
      surround: 'flat',
      trim: 'e8e4da',
      frame: 'e8e4da',
      mass: 0,
      edge: 3,
      x: 3.6,
      y: 2.05
    },
    { t: 'prism', of: { rect: [7.6,4.6,3.3,3.3,0] }, h: 6.6, y: 0.4, inset: 0.75, slot: 'wall' },
    { t: 'prism', of: { rect: [7.6,4.6,2.1,2.1,0] }, h: 1.3, y: 6.9, inset: 0, slot: 'wall', color: '4a3224' },
    { t: 'turned', at: [7.6,4.6], layers: [[8.2,1.75],[9.9,0.08]], n: 4, deg: 45, slot: 'roof' },
    { t: 'box', at: [7.6,7.2,5.67], size: [0.7,0.7,0.05], color: '241a14' },
    { t: 'finial', at: [-0.4,5.8], y: 8.6, kind: 'cross', h: 0.9 },
    { t: 'finial', at: [-0.7,-4.5], y: 5.9, kind: 'spire', h: 0.7 }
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
