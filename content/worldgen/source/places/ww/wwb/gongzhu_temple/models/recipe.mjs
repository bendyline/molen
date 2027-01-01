// Gongzhu Temple: Gongzhu Temple in Fanshi county: a walled courtyard of low halls with rose red walls and grey tile roofs, the great hall with its deep bracketed eaves and wooden doors at the south of the axis, and smaller halls round it. Which mapped hall is which is estimated.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'gongzhu_temple',
  title: 'Gongzhu Temple',
  anchor: [113.3739965,39.147863],
  heading: 0.131657,
  description: 'Gongzhu Temple in Fanshi county: a walled courtyard of low halls with rose red walls and grey tile roofs, the great hall with its deep bracketed eaves and wooden doors at the south of the axis, and smaller halls round it. Which mapped hall is which is estimated.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -32.4,
    z: -60.9,
    step: 6,
    nx: 12,
    h: [-4.9,-4.7,-4.8,-4.9,-4.7,-4.4,-4.2,-4.7,-5.2,-5.8,-6.4,-7.1,-4,-3.9,-4,-4.1,-3.8,-3.5,-3.4,-3.7,-4.1,-4.8,-5.5,-6.4,-3.2,-3.1,-3.2,-3.3,-3,-2.7,-2.5,-2.7,-2.9,-3.8,-4.6,-5.7,-2.3,-2.3,-2.4,-2.5,-2.4,-2.2,-2.1,-2,-2.1,-3,-3.9,-5,-1.7,-1.6,-1.6,-1.7,-1.7,-1.8,-1.5,-1.3,-1.4,-2.3,-3.2,-4.2,-1.6,-1.6,-1.6,-1.5,-1.4,-1.3,-1,-0.6,-0.8,-1.6,-2.5,-3.4,-1.6,-1.6,-1.6,-1.4,-1.1,-0.9,-0.6,-0.2,-0.4,-1.1,-1.8,-2.7,-1.6,-1.5,-1.4,-1.2,-0.8,-0.5,-0.1,0.2,0,-0.5,-1.1,-2,-1.5,-1.2,-1,-0.9,-0.7,-0.4,0,0.3,0.2,-0.1,-0.6,-1.4,-1.4,-1,-0.6,-0.6,-0.5,-0.4,0,0.4,0.3,0.1,-0.2,-0.9,-1.4,-0.9,-0.5,-0.4,-0.3,-0.1,0.1,0.4,0.4,0.4,0.2,-0.3,-1.3,-0.9,-0.5,-0.2,0,0.2,0.3,0.4,0.4,0.4,0.2,0,-1,-0.7,-0.4,0,0.3,0.4,0.4,0.4,0.4,0.4,0.3,0.2,-0.7,-0.6,-0.4,0,0.4,0.6,0.7,0.8,0.7,0.6,0.6,0.5,-0.4,-0.5,-0.3,0.1,0.4,0.8,1.1,1.2,1.1,1.1,1,1,0,-0.1,0.1,0.5,0.8,1.1,1.4,1.5,1.5,1.5,1.4,1.4,0.3,0.3,0.6,0.9,1.2,1.3,1.4,1.5,1.5,1.5,1.5,1.5]
  }
};

const design = {
  front: 0,
  eastern: 'cn',
  tone: { wall: 'aa5240', trim: '7a4830', roof: '787a78', base: 'a89c86', glass: '2e241e', door: '7a4830', gold: 'b8964a' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0,0,14.6,10.8,0] },
      h: 5.4,
      floors: 1,
      face: 'blank',
      base: { h: 0.7, out: 0.9, color: 'a89c86' },
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 29, over: 1.9, gablet: 0.5, gableColor: 'aa5240' }
    },
    {
      of: { rect: [0.7,-31,9.6,7.6,0] },
      h: 4.3,
      floors: 1,
      face: 'blank',
      base: { h: 0.45, out: 0.5, color: 'a89c86' },
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 28, over: 1.3, gablet: 0.5, gableColor: 'aa5240' }
    },
    {
      of: { rect: [-10.2,-15.7,4.6,13.6,0] },
      h: 3.2,
      floors: 1,
      face: 'blank',
      base: { h: 0.35, out: 0.25, color: 'a89c86' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.55, gableColor: '94928a' }
    },
    {
      of: { rect: [10,-15.7,4.6,13.6,0] },
      h: 3.2,
      floors: 1,
      face: 'blank',
      base: { h: 0.35, out: 0.25, color: 'a89c86' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.55, gableColor: '94928a' }
    },
    {
      of: { rect: [22.2,-15.1,4.6,13.8,0] },
      h: 3.2,
      floors: 1,
      face: 'blank',
      base: { h: 0.35, out: 0.25, color: 'a89c86' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.55, gableColor: '94928a' }
    },
    {
      of: { rect: [22.5,-36.2,4.8,17,0] },
      h: 3.2,
      floors: 1,
      face: 'blank',
      base: { h: 0.35, out: 0.25, color: 'a89c86' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.55, gableColor: '94928a' }
    },
    {
      of: { rect: [-24.3,-25.6,5.2,33,0] },
      h: 3.2,
      floors: 1,
      face: 'blank',
      base: { h: 0.35, out: 0.25, color: 'a89c86' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.55, gableColor: '94928a' }
    },
    {
      of: { rect: [14.6,-2.6,7.6,6.2,0] },
      h: 3.2,
      floors: 1,
      face: 'blank',
      base: { h: 0.35, out: 0.25, color: 'a89c86' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.55, gableColor: '94928a' }
    },
    {
      of: { rect: [-17.8,-2.8,8.2,5.8,0] },
      h: 3.2,
      floors: 1,
      face: 'blank',
      base: { h: 0.35, out: 0.25, color: 'a89c86' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.55, gableColor: '94928a' }
    },
    {
      of: { rect: [0.6,-49.4,14,6.4,0] },
      h: 3.8,
      floors: 1,
      face: 'blank',
      base: { h: 0.35, out: 0.25, color: 'a89c86' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.55, gableColor: '94928a' }
    },
    {
      of: { rect: [-16.5,-51,13.8,5.4,0] },
      h: 3.2,
      floors: 1,
      face: 'blank',
      base: { h: 0.35, out: 0.25, color: 'a89c86' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.55, gableColor: '94928a' }
    },
    {
      of: { rect: [16.9,-53.2,13.8,5.4,0] },
      h: 3.2,
      floors: 1,
      face: 'blank',
      base: { h: 0.35, out: 0.25, color: 'a89c86' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.55, gableColor: '94928a' }
    },
    {
      of: { rect: [-10.6,-38.8,5.6,6.4,0] },
      h: 3.2,
      floors: 1,
      face: 'blank',
      base: { h: 0.35, out: 0.25, color: 'a89c86' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.55, gableColor: '94928a' }
    },
    {
      of: { rect: [11,-39,5.4,6.4,0] },
      h: 3.2,
      floors: 1,
      face: 'blank',
      base: { h: 0.35, out: 0.25, color: 'a89c86' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.55, gableColor: '94928a' }
    },
    {
      of: { rect: [14.5,23.1,7.8,5.8,0] },
      h: 3.2,
      floors: 1,
      face: 'blank',
      base: { h: 0.35, out: 0.25, color: 'a89c86' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.55, gableColor: '94928a' }
    },
    {
      of: { rect: [-17.9,21.9,8.4,5.9,0] },
      h: 3.2,
      floors: 1,
      face: 'blank',
      base: { h: 0.35, out: 0.25, color: 'a89c86' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.55, gableColor: '94928a' }
    },
    {
      of: { rect: [-1.5,27.2,6.4,3.8,0] },
      h: 3.4,
      floors: 1,
      face: 'blank',
      base: { h: 0.3, out: 0.3, color: 'a89c86' },
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 30, over: 1, gablet: 0.55, gableColor: 'aa5240' }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, x: 6, w: 1.25, h: 3.2, color: '7a4830', near: 1 },
    { t: 'door', mass: 0, edge: 0, x: 7.3, w: 1.25, h: 3.2, color: '7a4830', near: 1 },
    { t: 'door', mass: 0, edge: 0, x: 8.6, w: 1.25, h: 3.2, color: '7a4830', near: 1 },
    { t: 'box', at: [-7.3,0.7,5.55], size: [0.36,4.7,0.3], color: '74402c' },
    { t: 'box', at: [-2.45,0.7,5.55], size: [0.36,4.7,0.3], color: '74402c' },
    { t: 'box', at: [2.45,0.7,5.55], size: [0.36,4.7,0.3], color: '74402c' },
    { t: 'box', at: [7.3,0.7,5.55], size: [0.36,4.7,0.3], color: '74402c' },
    { t: 'box', at: [0,4.65,5.5], size: [14.6,0.55,0.18], color: '50685c' },
    { t: 'steps', at: [0,7.25], deg: 0, w: 4.6, h: 0.7, n: 4, out: 0.3 },
    { t: 'door', mass: 0, edge: 2, x: 7.3, w: 2.2, h: 3, color: '7a4830', near: 1 },
    { t: 'door', mass: 1, edge: 0, x: 3.5999999999999996, w: 1.15, h: 2.8, color: '7a4830', near: 1 },
    { t: 'door', mass: 1, edge: 0, x: 4.8, w: 1.15, h: 2.8, color: '7a4830', near: 1 },
    { t: 'door', mass: 1, edge: 0, x: 6, w: 1.15, h: 2.8, color: '7a4830', near: 1 },
    { t: 'box', at: [0.7,3.65,-27.14], size: [9.6,0.45,0.15], color: '50685c' },
    { t: 'box', at: [-0.7,0,-23.9], size: [0.26,3.3,0.26], color: '8a3a30' },
    { t: 'box', at: [2.0999999999999996,0,-23.9], size: [0.26,3.3,0.26], color: '8a3a30' },
    {
      t: 'karahafu',
      mass: 1,
      edge: 0,
      w: 3.6,
      depth: 3,
      y: 3.3,
      rise: 0.8,
      posts: false,
      color: '787a78',
      trim: '7a4830'
    },
    { t: 'door', mass: 2, edge: 3, x: 2.8, w: 1.2, h: 2.2, color: '7a4830', near: 1 },
    { t: 'door', mass: 2, edge: 3, x: 6.8, w: 1.2, h: 2.2, color: '7a4830', near: 1 },
    { t: 'door', mass: 2, edge: 3, x: 10.8, w: 1.2, h: 2.2, color: '7a4830', near: 1 },
    { t: 'door', mass: 3, edge: 1, x: 2.8, w: 1.2, h: 2.2, color: '7a4830', near: 1 },
    { t: 'door', mass: 3, edge: 1, x: 6.8, w: 1.2, h: 2.2, color: '7a4830', near: 1 },
    { t: 'door', mass: 3, edge: 1, x: 10.8, w: 1.2, h: 2.2, color: '7a4830', near: 1 },
    { t: 'door', mass: 6, edge: 1, x: 5.5, w: 1.2, h: 2.2, color: '7a4830', near: 1 },
    { t: 'door', mass: 6, edge: 1, x: 13, w: 1.2, h: 2.2, color: '7a4830', near: 1 },
    { t: 'door', mass: 6, edge: 1, x: 20, w: 1.2, h: 2.2, color: '7a4830', near: 1 },
    { t: 'door', mass: 6, edge: 1, x: 27.5, w: 1.2, h: 2.2, color: '7a4830', near: 1 },
    { t: 'door', mass: 5, edge: 3, x: 4, w: 1.2, h: 2.2, color: '7a4830', near: 1 },
    { t: 'door', mass: 5, edge: 3, x: 8.5, w: 1.2, h: 2.2, color: '7a4830', near: 1 },
    { t: 'door', mass: 5, edge: 3, x: 13, w: 1.2, h: 2.2, color: '7a4830', near: 1 },
    { t: 'door', mass: 4, edge: 3, x: 3.4000000000000004, w: 1.2, h: 2.2, color: '7a4830', near: 1 },
    { t: 'door', mass: 4, edge: 3, x: 10.4, w: 1.2, h: 2.2, color: '7a4830', near: 1 },
    { t: 'door', mass: 9, edge: 0, x: 3, w: 1.3, h: 2.6, color: '7a4830', near: 1 },
    { t: 'door', mass: 9, edge: 0, x: 7, w: 1.3, h: 2.6, color: '7a4830', near: 1 },
    { t: 'door', mass: 9, edge: 0, x: 11, w: 1.3, h: 2.6, color: '7a4830', near: 1 },
    { t: 'door', mass: 16, edge: 0, x: 3.2, w: 1.9, h: 2.5, color: '7a4830', near: 1 },
    { t: 'wall', path: [[-4.7,27.2],[-28,27.2],[-28,-55.5],[-24,-55.5]], h: 2.7, thick: 0.6, color: 'aa5240' },
    { t: 'wall', path: [[1.7,27.2],[25.6,27.2],[25.6,-54]], h: 2.7, thick: 0.6, color: 'aa5240' },
    { t: 'box', at: [-16.35,2.7,27.2], size: [23.3,0.28,0.9], color: '787a78' },
    { t: 'box', at: [13.65,2.7,27.2], size: [23.900000000000002,0.28,0.9], color: '787a78' },
    { t: 'box', at: [-28,2.7,-14.15], size: [0.9,0.28,82.7], color: '787a78' },
    { t: 'box', at: [25.6,2.7,-13.4], size: [0.9,0.28,81.2], color: '787a78' }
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
