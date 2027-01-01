// Ebstorf Abbey: Ebstorf Abbey church: a tall Brick Gothic hall under a huge red tiled roof with buttressed sides, pointed windows, a three-sided east end, a stepped west gable and a square brick tower with a steep red pyramid roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ebstorf_abbey',
  title: 'Ebstorf Abbey',
  anchor: [10.4125884,53.0302856],
  heading: 94,
  description: 'Ebstorf Abbey church: a tall Brick Gothic hall under a huge red tiled roof with buttressed sides, pointed windows, a three-sided east end, a stepped west gable and a square brick tower with a steep red pyramid roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'a44e38', trim: 'c4735a', roof: 'bb5134', base: '6a4a40', glass: '2c3034', door: '2a2a28' },
  mat: { wall: 'brick', roof: 'tile_ceramic', trim: 'brick' },
  masses: [
    {
      of: { rect: [1,4.5,17.4,46,0] },
      h: 11.5,
      floors: 1,
      face: { style: 'lancet', bay: 4.7, w: 1.7, h: 0.68, sillAt: 0.2, surround: 'arch', trim: '7a3426', frame: 'd8d0c0' },
      base: { h: 0.9 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 52, dir: 90, over: 0.3, gableColor: 'a44e38', maxGable: 24, verge: 'coped' }
    },
    {
      of: { apse: [0,-18.5,8.4,180,6,0.4] },
      h: 11,
      floors: 1,
      face: { style: 'lancet', bay: 4, w: 1.6, h: 0.68, sillAt: 0.2, surround: 'arch', trim: '7a3426', frame: 'd8d0c0' },
      base: { h: 0.9 },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 9.5, color: 'bb5134' },
      y: 0.02
    },
    {
      of: { rect: [6.9,23,8,8.6,0] },
      h: 23,
      floors: [11,6,6],
      face: { style: 'arched', bay: 2.6, w: 1, h: 0.5, surround: 'arch', n: 2, rows: { "0": 'blank' } },
      base: { h: 0.9 },
      courses: [2],
      cornice: 'corbel',
      roof: { type: 'pyramid', rise: 13, over: 0.3, color: 'bb5134', finial: 'ball' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'buttresses', mass: 0, edges: [1,3], bay: 4.7, w: 1, d: 1.2, h: 10 },
    {
      t: 'front',
      mass: 0,
      edge: 0,
      shape: 'stepped',
      w: 17.6,
      h: 13.4,
      thick: 0.7,
      out: 0.14,
      finial: 'cross',
      holes: [
        { x: 0, y: 1, w: 1.1, h: 5.5, head: 'pointed' },
        { x: -2.5, y: 1, w: 1, h: 4, head: 'pointed' },
        { x: 2.5, y: 1, w: 1, h: 4, head: 'pointed' },
        { x: -5, y: 0.8, w: 0.9, h: 2.4, head: 'pointed' }
      ]
    },
    { t: 'window', mass: 0, edge: 0, x: 5, y: 2, w: 4, h: 7.5, head: 'pointed' },
    { t: 'door', mass: 0, edge: 0, x: 5, w: 1.8, h: 1.8, head: 'round' },
    { t: 'turned', at: [1,-6], n: 6, slot: 'trim', color: '3c3c3a', layers: [[21.5,1],[24.4,1],[24.7,1.3],[28,0.1]] },
    { t: 'finial', at: [1,-6], y: 28, h: 1.2, kind: 'ball' }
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
