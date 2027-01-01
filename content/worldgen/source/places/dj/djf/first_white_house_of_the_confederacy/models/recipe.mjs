// First White House of the Confederacy: Italianate clapboard house: two white storeys on a low brick basement, deep bracketed eaves under a low hip roof, dark green shutters, a porch on square posts and red brick chimneys on the end walls.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'first_white_house_of_the_confederacy',
  title: 'First White House of the Confederacy',
  anchor: [-86.29993495,32.37613953],
  heading: 0,
  description: 'Italianate clapboard house: two white storeys on a low brick basement, deep bracketed eaves under a low hip roof, dark green shutters, a porch on square posts and red brick chimneys on the end walls.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'eeeade', trim: 'f6f4ec', base: '93483a', roof: '6f7d70', glass: '303a40', door: '23302c' },
  mat: { wall: 'wood_painted_lap', roof: 'metal_standing_seam', base: 'brick', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { ring: [[9.5,-8.2],[-2.5,-8.2],[-2.5,8.2],[9.5,8.2]] },
      h: 8.4,
      floors: [4.4,3.6],
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 1.1,
        h: 0.62,
        sillAt: 0.14,
        lights: [2,3],
        surround: 'flat',
        frame: 'f6f4ec',
        trim: 'f6f4ec',
        glass: '303a40',
        n: 4,
        shutters: { color: '26402f', kind: 'louvre' }
      },
      faces: {
        "0": {
          style: 'georgian',
          bay: 3.2,
          w: 1.1,
          h: 0.62,
          sillAt: 0.14,
          lights: [2,3],
          surround: 'flat',
          frame: 'f6f4ec',
          trim: 'f6f4ec',
          glass: '303a40',
          n: 2,
          shutters: { color: '26402f', kind: 'louvre' }
        },
        "2": {
          style: 'georgian',
          bay: 3.2,
          w: 1.1,
          h: 0.62,
          sillAt: 0.14,
          lights: [2,3],
          surround: 'flat',
          frame: 'f6f4ec',
          trim: 'f6f4ec',
          glass: '303a40',
          n: 2,
          shutters: { color: '26402f', kind: 'louvre' }
        }
      },
      base: { h: 1.1, out: 0.12 },
      cornice: 'classical',
      corniceScale: 1.1,
      roof: { type: 'hip', pitch: 17, over: 0.9 }
    },
    {
      of: { ring: [[-2.5,-7.4],[-10.8,-7.4],[-10.8,6],[-2.5,6]] },
      h: 5.4,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 1.1,
        h: 0.55,
        sillAt: 0.14,
        lights: [2,3],
        surround: 'flat',
        frame: 'f6f4ec',
        trim: 'f6f4ec',
        glass: '303a40',
        shutters: { color: '26402f', kind: 'louvre' }
      },
      base: { h: 1.1, out: 0.12 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 16, over: 0.7 }
    }
  ],
  parts: [
    {
      t: 'boxes',
      slot: 'trim',
      color: 'f6f4ec',
      at: [[9.95,7.65,-7.8,0.75,0.6,0.22],[9.95,7.65,-6.5,0.75,0.6,0.22],[9.95,7.65,-5.199999999999999,0.75,0.6,0.22],[9.95,7.65,-3.8999999999999995,0.75,0.6,0.22],[9.95,7.65,-2.5999999999999996,0.75,0.6,0.22],[9.95,7.65,-1.2999999999999998,0.75,0.6,0.22],[9.95,7.65,8.881784197001252e-16,0.75,0.6,0.22],[9.95,7.65,1.2999999999999998,0.75,0.6,0.22],[9.95,7.65,2.6000000000000005,0.75,0.6,0.22],[9.95,7.65,3.9000000000000012,0.75,0.6,0.22],[9.95,7.65,5.2,0.75,0.6,0.22],[9.95,7.65,6.500000000000001,0.75,0.6,0.22],[9.95,7.65,7.800000000000002,0.75,0.6,0.22]],
      near: 2
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'f6f4ec',
      at: [[-2,7.65,-8.65,0.22,0.6,0.75],[-0.6200000000000001,7.65,-8.65,0.22,0.6,0.75],[0.7599999999999998,7.65,-8.65,0.22,0.6,0.75],[2.1399999999999997,7.65,-8.65,0.22,0.6,0.75],[3.5199999999999996,7.65,-8.65,0.22,0.6,0.75],[4.8999999999999995,7.65,-8.65,0.22,0.6,0.75],[6.279999999999999,7.65,-8.65,0.22,0.6,0.75],[7.66,7.65,-8.65,0.22,0.6,0.75],[9.04,7.65,-8.65,0.22,0.6,0.75],[-2,7.65,8.65,0.22,0.6,0.75],[-0.6200000000000001,7.65,8.65,0.22,0.6,0.75],[0.7599999999999998,7.65,8.65,0.22,0.6,0.75],[2.1399999999999997,7.65,8.65,0.22,0.6,0.75],[3.5199999999999996,7.65,8.65,0.22,0.6,0.75],[4.8999999999999995,7.65,8.65,0.22,0.6,0.75],[6.279999999999999,7.65,8.65,0.22,0.6,0.75],[7.66,7.65,8.65,0.22,0.6,0.75],[9.04,7.65,8.65,0.22,0.6,0.75]],
      near: 2
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '2f443c',
      at: [[9.56,1.75,-6.78,0.08,1.95,0.42],[9.56,1.75,-5.22,0.08,1.95,0.42],[9.56,6,-6.78,0.08,1.95,0.42],[9.56,6,-5.22,0.08,1.95,0.42],[9.56,1.75,-3.6799999999999997,0.08,1.95,0.42],[9.56,1.75,-2.12,0.08,1.95,0.42],[9.56,6,-3.6799999999999997,0.08,1.95,0.42],[9.56,6,-2.12,0.08,1.95,0.42],[9.56,1.75,2.12,0.08,1.95,0.42],[9.56,1.75,3.6799999999999997,0.08,1.95,0.42],[9.56,6,2.12,0.08,1.95,0.42],[9.56,6,3.6799999999999997,0.08,1.95,0.42],[9.56,1.75,5.22,0.08,1.95,0.42],[9.56,1.75,6.78,0.08,1.95,0.42],[9.56,6,5.22,0.08,1.95,0.42],[9.56,6,6.78,0.08,1.95,0.42]]
    },
    {
      t: 'portico',
      mass: 0,
      edge: 3,
      w: 9.4,
      depth: 2.8,
      y: 1.1,
      h: 3.3,
      n: 6,
      r: 0.11,
      order: 'square',
      ped: 0,
      rail: 'f6f4ec',
      entab: 0.55,
      color: 'f6f4ec'
    },
    { t: 'door', mass: 0, edge: 3, y: 1.1, w: 1.5, h: 2.8, head: 'flat', surround: 'flat' },
    { t: 'steps', mass: 0, edge: 3, n: 6, w: 2.8, h: 1.1, out: 4.6 },
    { t: 'boxes', slot: 'base', color: '93483a', at: [[1,0,-8.55,1.5,9,0.7],[1,0,8.55,1.5,9,0.7],[-7,0,-7.7,1.3,6,0.6]] },
    {
      t: 'boxes',
      slot: 'base',
      color: '93483a',
      at: [[1,9,-8.5,0.85,2.6,0.6],[1,9,8.5,0.85,2.6,0.6],[-7,6,-7.65,0.8,1.8,0.5]]
    },
    { t: 'flag', at: [13,-6], h: 9, color: 'b22234' }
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
