// Booloominbah: Booloominbah at the University of New England, Armidale: a large 1880s house of warm brick with steep red tiled roofs, black and white gable ends, tall chimney stacks, a square brick tower and deep verandas with dark red iron roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'booloominbah',
  title: 'Booloominbah',
  anchor: [151.64405174,-30.48797601],
  heading: 6.34,
  description: 'Booloominbah at the University of New England, Armidale: a large 1880s house of warm brick with steep red tiled roofs, black and white gable ends, tall chimney stacks, a square brick tower and deep verandas with dark red iron roofs.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -42.8,
    z: -19.7,
    step: 6,
    nx: 15,
    h: [-3.9,-3.1,-2.2,-1.7,-1.3,-0.9,-0.6,-0.4,-0.3,-0.5,-0.7,-0.9,-0.9,-0.9,-1,-4,-3,-2,-1.4,-1,-0.6,-0.4,-0.3,-0.2,-0.6,-1,-1.2,-1.3,-1.3,-1.3,-4,-3,-1.9,-1.1,-0.7,-0.2,-0.1,-0.2,-0.2,-0.6,-1,-1.3,-1.3,-1.3,-1.3,-3.9,-2.8,-1.6,-0.7,-0.3,0.1,0.1,0,-0.2,-0.6,-0.9,-1.3,-1.3,-1.3,-1.3,-3.6,-2.5,-1.3,-0.4,0,0.4,0.4,0.2,-0.1,-0.5,-0.9,-1.3,-1.3,-1.4,-1.4,-3.4,-2.2,-1.2,-0.3,0.1,0.5,0.6,0.2,-0.1,-0.5,-0.9,-1.2,-1.4,-1.6,-1.8,-3.5,-2.5,-1.5,-0.7,-0.2,0.3,0.6,0.3,-0.1,-0.4,-0.8,-1.2,-1.5,-1.8,-2.1,-3.6,-2.7,-1.9,-1.1,-0.5,0.2,0.6,0.3,0,-0.4,-0.9,-1.3,-1.6,-1.9,-2.2]
  }
};

const design = {
  front: 0,
  tone: { wall: '9c7050', trim: 'd9cbab', roof: '8e4f3e', base: '6e5446', glass: '343c42', door: '4a2e22' },
  mat: { wall: 'brick', roof: 'tile_flat', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-0.09999999999999964,-1,48.2,14.8,0] },
      h: 8.2,
      floors: 2,
      face: {
        style: 'victorian',
        bay: 3.6,
        w: 1.25,
        h: 0.56,
        head: 'segment',
        surround: 'arch',
        trim: 'd9cbab',
        frame: 'e4ddca',
        rows: { "1": { head: 'round' } }
      },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 42, over: 0.6, color: '8e4f3e' }
    },
    {
      of: { rect: [-18,4.7,9,13.4,0] },
      h: 8.2,
      floors: 2,
      face: {
        style: 'victorian',
        bay: 3.6,
        w: 1.25,
        h: 0.56,
        head: 'segment',
        surround: 'arch',
        trim: 'd9cbab',
        frame: 'e4ddca',
        rows: { "1": { head: 'round' } }
      },
      roof: { type: 'gable', pitch: 44, over: 0.6, verge: 'board', gableColor: '6a564a', color: '8e4f3e', dir: 90 },
      y: 0.02
    },
    {
      of: { rect: [-7.45,3.5999999999999996,8.1,11.2,0] },
      h: 8.4,
      floors: 2,
      face: {
        style: 'victorian',
        bay: 3.6,
        w: 1.25,
        h: 0.56,
        head: 'segment',
        surround: 'arch',
        trim: 'd9cbab',
        frame: 'e4ddca',
        rows: { "1": { head: 'round' } }
      },
      roof: { type: 'gable', pitch: 44, over: 0.6, verge: 'board', gableColor: '6a564a', color: '8e4f3e', dir: 90 },
      y: 0.02
    },
    {
      of: { rect: [14,6.45,12,14.9,0] },
      h: 8.3,
      floors: 2,
      face: {
        style: 'victorian',
        bay: 3.6,
        w: 1.25,
        h: 0.56,
        head: 'segment',
        surround: 'arch',
        trim: 'd9cbab',
        frame: 'e4ddca',
        rows: { "1": { head: 'round' } }
      },
      roof: { type: 'gable', pitch: 44, over: 0.6, verge: 'board', gableColor: '6a564a', color: '8e4f3e', dir: 90 },
      y: 0.02
    },
    {
      of: { rect: [-17.5,-6.1,9,12.2,0] },
      h: 8.3,
      floors: 2,
      face: {
        style: 'victorian',
        bay: 3.6,
        w: 1.25,
        h: 0.56,
        head: 'segment',
        surround: 'arch',
        trim: 'd9cbab',
        frame: 'e4ddca',
        rows: { "1": { head: 'round' } }
      },
      roof: { type: 'gable', pitch: 44, over: 0.6, verge: 'board', gableColor: '6a564a', color: '8e4f3e', dir: 90 },
      y: 0.02
    },
    {
      of: { rect: [1,-6.9,8.4,13.8,0] },
      h: 8.6,
      floors: 2,
      face: {
        style: 'victorian',
        bay: 3.6,
        w: 1.25,
        h: 0.56,
        head: 'segment',
        surround: 'arch',
        trim: 'd9cbab',
        frame: 'e4ddca',
        rows: { "1": { head: 'round' } }
      },
      faces: { "2": 'blank' },
      roof: { type: 'gable', pitch: 44, over: 0.6, verge: 'board', gableColor: '6a564a', color: '8e4f3e', dir: 90 },
      y: 0.02
    },
    {
      of: { rect: [17.8,-6.75,11.600000000000001,13.5,0] },
      h: 8.1,
      floors: 2,
      face: {
        style: 'victorian',
        bay: 3.6,
        w: 1.25,
        h: 0.56,
        head: 'segment',
        surround: 'arch',
        trim: 'd9cbab',
        frame: 'e4ddca',
        rows: { "1": { head: 'round' } }
      },
      roof: { type: 'gable', pitch: 44, over: 0.6, verge: 'board', gableColor: '6a564a', color: '8e4f3e', dir: 90 },
      y: 0.02
    },
    {
      of: { rect: [29.1,-2.9000000000000004,11,13.8,0] },
      h: 8,
      floors: 2,
      face: {
        style: 'victorian',
        bay: 3.6,
        w: 1.25,
        h: 0.56,
        head: 'segment',
        surround: 'arch',
        trim: 'd9cbab',
        frame: 'e4ddca',
        rows: { "1": { head: 'round' } }
      },
      roof: { type: 'hip', pitch: 40, over: 0.5, color: '8e4f3e' },
      y: 0.02
    },
    {
      of: { rect: [31.3,6,10.600000000000001,12,0] },
      h: 7.6,
      floors: 2,
      face: {
        style: 'victorian',
        bay: 3.6,
        w: 1.25,
        h: 0.56,
        head: 'segment',
        surround: 'arch',
        trim: 'd9cbab',
        frame: 'e4ddca',
        rows: { "1": { head: 'round' } }
      },
      roof: { type: 'gable', pitch: 44, over: 0.6, verge: 'board', gableColor: '6a564a', color: '8e4f3e', dir: 0 },
      y: 0.02
    },
    {
      of: { rect: [-29.8,0.10000000000000009,11.600000000000001,11.8,0] },
      h: 5.2,
      floors: 1,
      face: {
        style: 'victorian',
        bay: 3.6,
        w: 1.25,
        h: 0.56,
        head: 'segment',
        surround: 'arch',
        trim: 'd9cbab',
        frame: 'e4ddca',
        rows: { "1": { head: 'round' } }
      },
      roof: { type: 'hip', pitch: 36, color: '8e4f3e' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'veranda', mass: 9, edges: [0,3], depth: 2.8, h: 3.7, bay: 2.9, r: 0.14, color: 'd9cbab', roofColor: '7c3440' },
    { t: 'veranda', mass: 1, edge: 0, depth: 2.6, h: 3.7, bay: 2.8, r: 0.14, color: 'd9cbab', roofColor: '7c3440' },
    { t: 'veranda', mass: 2, edge: 0, depth: 2.6, h: 3.7, bay: 2.8, r: 0.14, color: 'd9cbab', roofColor: '7c3440' },
    {
      t: 'rods',
      lines: [
        [[-21.06,9.575999999999999,11.52],[-14.94,9.575999999999999,11.52],0.1],
        [[-18,8.35,11.52],[-18,11.898,11.52],0.1],
        [[-19.8,8.35,11.52],[-19.8,10.565,11.52],0.1],
        [[-16.2,8.35,11.52],[-16.2,10.565,11.52],0.1]
      ],
      color: 'd9cbab',
      near: 1
    },
    {
      t: 'rods',
      lines: [
        [[-10.204,9.648,9.319999999999999],[-4.696,9.648,9.319999999999999],0.1],
        [[-7.45,8.55,9.319999999999999],[-7.45,11.754000000000001,9.319999999999999],0.1],
        [[-9.07,8.55,9.319999999999999],[-9.07,10.545,9.319999999999999],0.1],
        [[-5.83,8.55,9.319999999999999],[-5.83,10.545,9.319999999999999],0.1]
      ],
      color: 'd9cbab',
      near: 1
    },
    {
      t: 'rods',
      lines: [
        [[9.92,10.156,14.02],[18.08,10.156,14.02],0.1],
        [[14,8.450000000000001,14.02],[14,13.288,14.02],0.1],
        [[11.6,8.450000000000001,14.02],[11.6,11.49,14.02],0.1],
        [[16.4,8.450000000000001,14.02],[16.4,11.49,14.02],0.1]
      ],
      color: 'd9cbab',
      near: 1
    },
    {
      t: 'rods',
      lines: [
        [[-20.56,9.676,-12.319999999999999],[-14.44,9.676,-12.319999999999999],0.1],
        [[-17.5,8.450000000000001,-12.319999999999999],[-17.5,11.998000000000001,-12.319999999999999],0.1],
        [[-19.3,8.450000000000001,-12.319999999999999],[-19.3,10.665000000000001,-12.319999999999999],0.1],
        [[-15.7,8.450000000000001,-12.319999999999999],[-15.7,10.665000000000001,-12.319999999999999],0.1]
      ],
      color: 'd9cbab',
      near: 1
    },
    {
      t: 'rods',
      lines: [
        [[-1.8560000000000003,9.879999999999999,-13.92],[3.8560000000000003,9.879999999999999,-13.92],0.1],
        [[1,8.75,-13.92],[1,12.04,-13.92],0.1],
        [[-0.6800000000000002,8.75,-13.92],[-0.6800000000000002,10.8,-13.92],0.1],
        [[2.68,8.75,-13.92],[2.68,10.8,-13.92],0.1]
      ],
      color: 'd9cbab',
      near: 1
    },
    {
      t: 'rods',
      lines: [
        [[13.856000000000002,9.892,-13.62],[21.744,9.892,-13.62],0.1],
        [[17.8,8.25,-13.62],[17.8,12.916,-13.62],0.1],
        [[15.48,8.25,-13.62],[15.48,11.18,-13.62],0.1],
        [[20.12,8.25,-13.62],[20.12,11.18,-13.62],0.1]
      ],
      color: 'd9cbab',
      near: 1
    },
    {
      t: 'tower',
      at: [-9.6,-6],
      w: 6,
      h: 19,
      stages: [2.6,1],
      shrink: 0.96,
      belfry: { n: 2, w: 1.1, h: 0.6, head: 'round' },
      top: 'flat',
      crenel: true,
      color: '9c7050'
    },
    { t: 'box', at: [-12.3,19,-8.7], size: [0.9,1.3,0.9], color: '9c7050' },
    { t: 'box', at: [-12.3,19,-3.3], size: [0.9,1.3,0.9], color: '9c7050' },
    { t: 'box', at: [-6.8999999999999995,19,-8.7], size: [0.9,1.3,0.9], color: '9c7050' },
    { t: 'box', at: [-6.8999999999999995,19,-3.3], size: [0.9,1.3,0.9], color: '9c7050' },
    {
      t: 'portal',
      at: [1,-13.9],
      deg: 180,
      w: 5,
      h: 4.6,
      d: 1.6,
      doorW: 2.4,
      doorH: 3.4,
      rise: 1.6,
      head: 'round',
      color: '9c7050'
    },
    {
      t: 'window',
      at: [1,-13.93],
      deg: 180,
      y: 6.2,
      w: 2.6,
      h: 4,
      head: 'round',
      surround: 'arch',
      lights: [3,5],
      frame: 'eeeae0',
      trim: 'd9cbab'
    },
    {
      t: 'chimneys',
      at: [[-27,1,14.5,1.3,2.1],[-17,-2,17.5,1.3,2.1],[-2,4,16.5,1.3,2.1],[3,-5,16.5,1.3,2.1],[15,2,17,1.3,2.1],[27,-1,15.5,1.3,2.1],[33,5,13,1.3,2.1]],
      pots: 3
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
