// Bacon's Castle: Bacon’s Castle of 1665 in Surry County, the oldest brick house in Virginia: a cross-shaped Jacobean house with curved gables, stair and porch towers and triple chimney stacks set cornerwise at both ends, joined by a low link to a Greek Revival wing of about 1850.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bacon_s_castle',
  title: 'Bacon\'s Castle',
  anchor: [-76.7223615,37.1090539],
  heading: 356,
  description: 'Bacon’s Castle of 1665 in Surry County, the oldest brick house in Virginia: a cross-shaped Jacobean house with curved gables, stair and porch towers and triple chimney stacks set cornerwise at both ends, joined by a low link to a Greek Revival wing of about 1850.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'a5634a', trim: 'e2dac2', roof: '57504a', roof2: '648f7e', base: '8f5a45', glass: '414a4c', door: '3e4a40' },
  mat: { wall: 'brick', roof: 'shingle_cedar', roof2: 'metal_standing_seam', trim: 'plaster_lime', base: 'brick' },
  masses: [
    {
      of: { rect: [-7.6,0.2,14.9,8.3,0] },
      h: 7,
      floors: [4,3],
      face: { bay: 3.7, w: 1.2, h: 0.56, lights: [2,4], surround: 'flat', trim: 'd3c9ae', frame: 'e8e2d0', head: 'flat' },
      base: { h: 1.1, out: 0.1, color: 'a5634a' },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 49, dir: 0, over: 0.15, verge: 'none', color: '57504a' }
    },
    {
      of: { rect: [-7.55,5.4,4.7,3.9,0] },
      h: 7.6,
      floors: [4.3,3.3],
      face: { bay: 4, w: 1.1, h: 0.56, lights: [2,4], surround: 'flat', trim: 'd3c9ae', frame: 'e8e2d0', head: 'flat' },
      base: { h: 1.1, out: 0.1, color: 'a5634a' },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'gable', dir: 90, pitch: 47, over: 0.2, verge: 'board', gableColor: 'dcd5bf', color: '57504a' }
    },
    {
      of: { rect: [-6.8,-5.4,4.7,3.6,0] },
      h: 7.6,
      floors: [4.3,3.3],
      face: { bay: 4, w: 1.1, h: 0.56, lights: [2,4], surround: 'flat', trim: 'd3c9ae', frame: 'e8e2d0', head: 'flat' },
      base: { h: 1.1, out: 0.1, color: 'a5634a' },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'gable', dir: 90, pitch: 47, over: 0.2, verge: 'board', gableColor: 'dcd5bf', color: '57504a' }
    },
    {
      of: { rect: [1.5,0.6,3.6,7.6,0] },
      h: 6.8,
      floors: [4,2.8],
      face: { bay: 5, w: 0.9, h: 0.46, lights: [2,4], surround: 'flat', trim: 'd3c9ae', frame: 'e8e2d0', head: 'flat' },
      base: { h: 1.1, out: 0.1, color: 'a5634a' },
      cornice: 'classical',
      corniceScale: 0.5,
      roof: { type: 'hip', pitch: 10, over: 0.1, color: '648f7e', slot: 'roof2', cap: '648f7e' }
    },
    {
      of: { ring: [[3.1,8.6],[14.1,8.6],[14.1,-4.4],[10.9,-4.4],[10.8,-9.5],[1.8,-9.4],[1.8,-3.3],[3.1,-3.3]] },
      h: 8.6,
      floors: [4.4,4.2],
      face: { bay: 3.4, w: 1.3, h: 0.58, lights: [2,4], surround: 'lintel', trim: 'd3c9ae', frame: 'e8e2d0', head: 'flat' },
      base: { h: 1.2, out: 0.1, color: 'a5634a' },
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'hip', pitch: 16, over: 0.35, color: '648f7e', slot: 'roof2', cap: '648f7e' }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 0,
      edge: 1,
      shape: [[0,1],[0.13,1],[0.15,0.86],[0.27,0.76],[0.34,0.6],[0.5,0.56],[0.52,0.47],[0.66,0.37],[0.72,0.22],[0.86,0.17],[0.88,0.06],[1,0]],
      h: 6.1,
      w: 8.8,
      thick: 0.4,
      out: 0.02
    },
    {
      t: 'front',
      mass: 0,
      edge: 3,
      shape: [[0,1],[0.13,1],[0.15,0.86],[0.27,0.76],[0.34,0.6],[0.5,0.56],[0.52,0.47],[0.66,0.37],[0.72,0.22],[0.86,0.17],[0.88,0.06],[1,0]],
      h: 6.1,
      w: 8.8,
      thick: 0.4,
      out: 0.02
    },
    { t: 'boxes', slot: 'wall', color: 'a5634a', at: [[0.55,0.01,0.2,1.5,8.6,3.7,0],[0.55,8.5,0.2,1.3,2,3.2,0]] },
    {
      t: 'boxes',
      slot: 'wall',
      color: 'a5634a',
      at: [[0.55,10.4,-0.8500000000000001,0.74,3.3,0.74,45],[0.55,10.4,0.2,0.74,3.3,0.74,45],[0.55,10.4,1.25,0.74,3.3,0.74,45]]
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'wall',
      color: '94553f',
      at: [[0.55,10.35,0.2,1.5,0.3,3.4,0],[0.55,13.5,-0.8500000000000001,0.98,0.4,0.98,45],[0.55,13.5,0.2,0.98,0.4,0.98,45],[0.55,13.5,1.25,0.98,0.4,0.98,45]]
    },
    { near: 2, t: 'boxes', slot: 'trim', color: '8b7a68', at: [[0.55,8.45,0.2,1.62,0.16,3.8,0]] },
    { t: 'boxes', slot: 'wall', color: 'a5634a', at: [[-15.75,0.01,0.2,1.5,8.6,3.7,0],[-15.75,8.5,0.2,1.3,2,3.2,0]] },
    {
      t: 'boxes',
      slot: 'wall',
      color: 'a5634a',
      at: [[-15.75,10.4,-0.8500000000000001,0.74,3.3,0.74,45],[-15.75,10.4,0.2,0.74,3.3,0.74,45],[-15.75,10.4,1.25,0.74,3.3,0.74,45]]
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'wall',
      color: '94553f',
      at: [[-15.75,10.35,0.2,1.5,0.3,3.4,0],[-15.75,13.5,-0.8500000000000001,0.98,0.4,0.98,45],[-15.75,13.5,0.2,0.98,0.4,0.98,45],[-15.75,13.5,1.25,0.98,0.4,0.98,45]]
    },
    { near: 2, t: 'boxes', slot: 'trim', color: '8b7a68', at: [[-15.75,8.45,0.2,1.62,0.16,3.8,0]] },
    { t: 'chimneys', color: 'a5634a', at: [[8.4,-2.6,13,0.9,1.4,0],[12.9,0.8,13.2,0.9,1.4,0]], pots: 0 },
    {
      t: 'door',
      mass: 3,
      edge: 0,
      u: 0.5,
      y: 1.1,
      w: 1.25,
      h: 2.7,
      head: 'round',
      steps: 6,
      stepColor: 'b5ad9c',
      lights: [1,1],
      color: 'd8cfb4'
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'c9bfa6',
      faces: [
        [[-8.4,4.95,7.42],[-8.29,5.33,7.42],[-7.97,5.6,7.42],[-7.55,5.7,7.42],[-7.13,5.6,7.42],[-6.81,5.33,7.42],[-6.7,4.95,7.42]],
        [[-8.4,4.96,7.44],[-6.7,4.96,7.44],[-6.9,4.4,7.44],[-8.2,4.4,7.44]]
      ]
    },
    {
      near: 2,
      t: 'boxes',
      slot: 'trim',
      color: 'c8bfa9',
      at: [[-13.4,0.35,4.42,1.3,0.55,0.1,0],[-11,0.35,4.42,1.3,0.55,0.1,0],[-4,0.35,4.42,1.3,0.55,0.1,0],[-1.6,0.35,4.42,1.3,0.55,0.1,0]]
    },
    {
      near: 2,
      t: 'rods',
      color: '3b3d3c',
      lines: [
        [[2.4,1.1,5.2],[2.4,2,5.2],0.04],
        [[2.4,2,5.2],[2.4,1,7.4],0.04],
        [[0.6,1.1,5.2],[0.6,2,5.2],0.04],
        [[0.6,2,5.2],[0.6,1,7.4],0.04]
      ]
    },
    {
      near: 2,
      t: 'sheet',
      slot: 'trim',
      color: 'c4bba2',
      faces: [
        [[-9.45,8.1,7.52],[-5.65,8.1,7.52],[-5.65,8.17,7.52],[-9.45,8.17,7.52]],
        [[-8.969999999999999,8.6,7.52],[-6.13,8.6,7.52],[-6.13,8.67,7.52],[-8.969999999999999,8.67,7.52]],
        [[-8.49,9.1,7.52],[-6.609999999999999,9.1,7.52],[-6.609999999999999,9.17,7.52],[-8.49,9.17,7.52]],
        [[-8.01,9.6,7.52],[-7.09,9.6,7.52],[-7.09,9.67,7.52],[-8.01,9.67,7.52]]
      ]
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
