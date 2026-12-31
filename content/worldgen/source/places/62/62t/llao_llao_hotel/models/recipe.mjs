// Llao Llao Hotel: Resort hotel by Alejandro Bustillo, rebuilt in stone and timber after 1939: long white wings under steep orange roofs, a tall clipped timber gable in the middle and stone chimneys above the ridge.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'llao_llao_hotel',
  title: 'Llao Llao Hotel',
  anchor: [-71.53118143,-41.05776261],
  heading: 15.524,
  description: 'Resort hotel by Alejandro Bustillo, rebuilt in stone and timber after 1939: long white wings under steep orange roofs, a tall clipped timber gable in the middle and stone chimneys above the ridge.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -67,
    z: -43.7,
    step: 6,
    nx: 24,
    h: [-8.9,-8.1,-7.4,-6.8,-6.5,-6.2,-5.7,-5.4,-5.1,-4.9,-4.5,-4.3,-4.2,-4.3,-4.6,-4.9,-5.4,-5.8,-6.7,-8.1,-9.6,-11.2,-12.7,-14.2,-8,-7,-6.3,-5.7,-5.3,-5,-4.7,-4.3,-4,-3.7,-3.3,-3.2,-3.2,-3.3,-3.5,-3.6,-4.1,-4.7,-5.5,-6.9,-8.2,-9.7,-11.1,-12.6,-7.1,-5.9,-5.3,-4.7,-4.3,-3.9,-3.5,-3.1,-2.8,-2.4,-2.1,-2.1,-2.3,-2.4,-2.6,-2.7,-3.1,-3.6,-4.2,-5.6,-7,-8.5,-10.1,-11.6,-6.4,-5.2,-4.6,-4,-3.4,-2.8,-2.2,-1.9,-1.8,-1.7,-1.6,-1.5,-1.6,-1.6,-1.7,-1.8,-2.1,-2.6,-3.2,-4.5,-6.1,-7.7,-9.2,-10.7,-5.7,-4.5,-3.9,-3.3,-2.7,-2.1,-1.7,-1.5,-1.4,-1.3,-1.2,-1.1,-1,-0.9,-0.9,-1,-1.1,-1.6,-2.2,-3.2,-5,-6.9,-8.4,-9.9,-5,-4,-3.2,-2.6,-2,-1.6,-1.3,-1.2,-1.1,-1,-0.8,-0.7,-0.6,-0.5,-0.4,-0.4,-0.3,-0.6,-1.3,-2.4,-4.3,-6,-7.5,-9,-4.7,-3.5,-2.5,-1.9,-1.3,-1,-1,-1,-0.8,-0.6,-0.4,-0.3,-0.2,-0.1,0.1,0,-0.1,-0.6,-1.5,-2.4,-3.9,-5.3,-6.6,-8.2,-4.5,-3.2,-2,-1.6,-1.2,-1,-1,-1,-0.7,-0.3,0,0,0.1,0.1,0.1,-0.1,-0.4,-0.8,-1.7,-2.6,-3.7,-5,-6.4,-8.1,-4.9,-3.8,-2.7,-2.1,-1.5,-1,-1,-1,-0.7,-0.4,-0.3,-0.2,0,0.1,0.1,-0.1,-0.5,-1.2,-2,-2.9,-3.8,-5.1,-6.4,-8.1,-5.6,-4.5,-3.4,-2.6,-1.9,-1.2,-1.2,-1.1,-0.9,-0.8,-0.7,-0.5,-0.1,-0.1,-0.3,-0.6,-1.2,-1.9,-2.6,-3.2,-3.8,-5.2,-6.6,-8.2,-6.5,-5.3,-4.2,-3.2,-2.5,-1.8,-1.5,-1.2,-1,-1,-1.1,-1,-0.9,-0.9,-1.1,-1.3,-1.9,-2.5,-3.2,-3.8,-4.6,-5.9,-7.2,-8.6,-7.9,-6.4,-5.1,-3.8,-3,-2.4,-1.9,-1.6,-1.3,-1.4,-1.5,-1.5,-1.6,-1.7,-1.9,-2.1,-2.6,-3.2,-3.9,-4.7,-5.6,-6.7,-7.9,-8.9,-9.3,-7.5,-6.2,-4.8,-3.9,-3.1,-2.4,-2.1,-1.8,-1.8,-1.9,-2,-2.2,-2.5,-2.7,-2.9,-3.2,-3.9,-4.5,-5.4,-6.5,-7.7,-8.9,-10.3,-10.9,-9.2,-7.7,-6.2,-4.9,-4,-3,-2.6,-2.3,-2.2,-2.3,-2.4,-2.7,-3.1,-3.5,-3.7,-4,-4.7,-5.4,-6.4,-7.5,-8.7,-10,-11.5,-12.7,-11,-9.3,-7.6,-5.9,-4.8,-3.7,-3.1,-2.8,-2.6,-2.7,-2.8,-3.2,-3.8,-4.3,-4.7,-5.1,-5.8,-6.5,-7.3,-8.5,-9.7,-11,-12.4,-14.4,-12.5,-10.6,-8.7,-6.8,-5.5,-4.4,-3.6,-3.3,-3.1,-3.2,-3.4,-3.9,-4.5,-5,-5.6,-6.2,-6.9,-7.6,-8.3,-9.4,-10.6,-11.8,-13.1]
  }
};

const design = {
  front: 29,
  tone: {
    wall: 'e9e5dc',
    wall2: 'a5652f',
    trim: 'd8d0bf',
    roof: 'b7583c',
    base: '9d968a',
    glass: '3d444a',
    door: '5f3b22',
    gold: '8a8a86'
  },
  mat: { wall: 'stucco', wall2: 'wood_vertical', trim: 'wood_plain', roof: 'tile_flat', base: 'stone_drywall' },
  masses: [
    {
      of: { ring: [[-46,13.6],[50,13.6],[50,-10.1],[-46,-10.5]] },
      h: 8.6,
      floors: 3,
      face: { bay: 3.3, w: 1.25, h: 0.5, lights: [2,2], surround: 'none', frame: '7a4a28' },
      base: { h: 1.6, out: 0.15 },
      roof: { type: 'hip', pitch: 32, over: 1 }
    },
    {
      of: { rect: [2,3.5,22.4,39,0] },
      h: 10.4,
      floors: [4.4,3,3],
      face: {
        bay: 3.6,
        w: 1.6,
        h: 0.5,
        lights: [3,2],
        surround: 'none',
        frame: '7a4a28',
        rows: { "0": { w: 2.6, h: 0.66, head: 'round', sillAt: 0.08, lights: [3,3] } }
      },
      base: { h: 0.8, out: 0.12 },
      roof: { type: 'flat' }
    },
    {
      of: { rect: [1.95,-10,29.3,11.4,0] },
      h: 7.8,
      floors: [4.4,3.4],
      face: {
        bay: 3.6,
        w: 1.6,
        h: 0.5,
        lights: [3,2],
        surround: 'none',
        frame: '7a4a28',
        rows: { "0": { w: 2.6, h: 0.66, head: 'round', sillAt: 0.08, lights: [3,3] } }
      },
      base: { h: 0.8, out: 0.12 },
      roof: { type: 'hip', pitch: 32, over: 1.1 }
    },
    {
      of: { ring: [[-54.7,34.5],[-45.2,38.7],[-29.1,38.7],[-27.8,-38.1],[-54.7,-38.1]] },
      h: 8.4,
      floors: 3,
      face: { bay: 3.3, w: 1.25, h: 0.5, lights: [2,2], surround: 'none', frame: '7a4a28' },
      base: { h: 1.6, out: 0.15 },
      roof: { type: 'halfhip', pitch: 30, dir: 90, over: 1, maxGable: 34, gableSlot: 'wall2', gableColor: 'a5652f' }
    },
    {
      of: { rect: [-51,9.2,23.2,22.4,0] },
      h: 8,
      floors: 3,
      face: { bay: 3.4, w: 1.3, h: 0.5, lights: [2,2], surround: 'none', frame: '7a4a28' },
      base: { h: 1.6, out: 0.15 },
      roof: { type: 'halfhip', pitch: 31, dir: 0, over: 0.9, maxGable: 30, gableSlot: 'wall2', gableColor: 'a5652f' }
    },
    {
      of: { ring: [[34,38],[50.1,37.9],[50.4,-30],[34,-30]] },
      h: 8.4,
      floors: 3,
      face: { bay: 3.3, w: 1.25, h: 0.5, lights: [2,2], surround: 'none', frame: '7a4a28' },
      base: { h: 1.6, out: 0.15 },
      roof: { type: 'halfhip', pitch: 36, dir: 90, over: 1, maxGable: 30, gableSlot: 'wall2', gableColor: 'a5652f' }
    },
    {
      of: { rect: [46.4,-30.8,31.8,15.2,0] },
      h: 8.4,
      floors: 3,
      face: { bay: 3.3, w: 1.25, h: 0.5, lights: [2,2], surround: 'none', frame: '7a4a28' },
      base: { h: 1.6, out: 0.15 },
      roof: { type: 'halfhip', pitch: 38, dir: 0, over: 1, maxGable: 30, gableSlot: 'wall2', gableColor: 'a5652f' }
    },
    {
      of: { rect: [49,-2,12,13.4,0] },
      h: 8,
      floors: 3,
      face: { bay: 3.4, w: 1.3, h: 0.5, lights: [2,2], surround: 'none', frame: '7a4a28' },
      base: { h: 1.6, out: 0.15 },
      roof: { type: 'halfhip', pitch: 38, dir: 0, over: 0.9, maxGable: 30, gableSlot: 'wall2', gableColor: 'a5652f' }
    },
    {
      of: { rect: [3.4,18.6,14.8,8.2,0] },
      h: 6.4,
      floors: [4,2.4],
      face: { bay: 3.4, w: 1.7, h: 0.5, lights: [2,2], surround: 'none', frame: '7a4a28' },
      base: { h: 1.6, out: 0.15 },
      roof: { type: 'halfhip', pitch: 40, dir: 90, over: 0.9, maxGable: 30, gableSlot: 'wall2', gableColor: 'a5652f' }
    },
    {
      of: { rect: [-21,-10.6,10.4,4,0] },
      h: 9.6,
      floors: [4.4,5.2],
      slot: 'wall2',
      color: 'wall2',
      face: { bay: 3, w: 1.4, h: 0.4, lights: [2,2], surround: 'none' },
      roof: { type: 'halfhip', pitch: 42, dir: 90, over: 1, gableSlot: 'wall2', gableColor: 'a5652f' }
    },
    {
      of: { rect: [24.6,-10.6,10.4,4,0] },
      h: 9.6,
      floors: [4.4,5.2],
      slot: 'wall2',
      color: 'wall2',
      face: { bay: 3, w: 1.4, h: 0.4, lights: [2,2], surround: 'none' },
      roof: { type: 'halfhip', pitch: 42, dir: 90, over: 1, gableSlot: 'wall2', gableColor: 'a5652f' }
    }
  ],
  parts: [
    {
      t: 'sheet',
      slot: 'roof',
      faces: [
        [[-10.7,8.847,-17.15],[-10.7,8.847,24.15],[-2.826,17,24.15],[2,21.998,20.245],[2,21.998,-13.245],[-2.826,17,-17.15]],
        [[14.7,8.847,-17.15],[14.7,8.847,24.15],[6.826,17,24.15],[2,21.998,20.245],[2,21.998,-13.245],[6.826,17,-17.15]],
        [[6.826,17,24.15],[-2.826,17,24.15],[2,21.998,20.245]],
        [[6.826,17,-17.15],[-2.826,17,-17.15],[2,21.998,-13.245]]
      ]
    },
    {
      t: 'sheet',
      slot: 'wall2',
      color: 'a5652f',
      faces: [
        [[13.2,10.4,23.08],[-9.2,10.4,23.08],[-2.826,17,23.08],[6.826,17,23.08]],
        [[13.2,10.4,-16.08],[-9.2,10.4,-16.08],[-2.826,17,-16.08],[6.826,17,-16.08]]
      ]
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'glass',
      color: '3a3430',
      at: [[9.6,13.55,-9.5,1.5,0.8,5.4],[5.9,17.4,-9.5,1.5,0.8,4.2],[-5.6,13.55,-9.5,1.5,0.8,5.4],[-1.9,17.4,-9.5,1.5,0.8,4.2],[9.6,13.55,0.5,1.5,0.8,5.4],[5.9,17.4,0.5,1.5,0.8,4.2],[-5.6,13.55,0.5,1.5,0.8,5.4],[-1.9,17.4,0.5,1.5,0.8,4.2],[9.6,13.55,10.5,1.5,0.8,5.4],[5.9,17.4,10.5,1.5,0.8,4.2],[-5.6,13.55,10.5,1.5,0.8,5.4],[-1.9,17.4,10.5,1.5,0.8,4.2]]
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'roof',
      at: [[9.55,14.35,-9.5,2.2,0.2,6],[5.85,18.2,-9.5,2.2,0.2,4.8],[-5.55,14.35,-9.5,2.2,0.2,6],[-1.85,18.2,-9.5,2.2,0.2,4.8],[9.55,14.35,0.5,2.2,0.2,6],[5.85,18.2,0.5,2.2,0.2,4.8],[-5.55,14.35,0.5,2.2,0.2,6],[-1.85,18.2,0.5,2.2,0.2,4.8],[9.55,14.35,10.5,2.2,0.2,6],[5.85,18.2,10.5,2.2,0.2,4.8],[-5.55,14.35,10.5,2.2,0.2,6],[-1.85,18.2,10.5,2.2,0.2,4.8]]
    },
    { t: 'relief', mass: 1, edge: 2, y: 7.2, w: 21.8, h: 3.6, d: 0.12, slot: 'wall2', color: 'b06d34' },
    {
      near: 1,
      t: 'window',
      mass: 1,
      edge: 2,
      x: 3.799999999999999,
      y: 8,
      w: 1.5,
      h: 1.6,
      head: 'flat',
      lights: [2,2],
      frame: 'e9e0cc',
      d: 0.14
    },
    {
      near: 1,
      t: 'window',
      mass: 1,
      edge: 2,
      x: 6.749999999999999,
      y: 8,
      w: 1.5,
      h: 1.6,
      head: 'flat',
      lights: [2,2],
      frame: 'e9e0cc',
      d: 0.14
    },
    {
      near: 1,
      t: 'window',
      mass: 1,
      edge: 2,
      x: 9.7,
      y: 8,
      w: 1.5,
      h: 1.6,
      head: 'flat',
      lights: [2,2],
      frame: 'e9e0cc',
      d: 0.14
    },
    {
      near: 1,
      t: 'window',
      mass: 1,
      edge: 2,
      x: 12.7,
      y: 8,
      w: 1.5,
      h: 1.6,
      head: 'flat',
      lights: [2,2],
      frame: 'e9e0cc',
      d: 0.14
    },
    {
      near: 1,
      t: 'window',
      mass: 1,
      edge: 2,
      x: 15.649999999999999,
      y: 8,
      w: 1.5,
      h: 1.6,
      head: 'flat',
      lights: [2,2],
      frame: 'e9e0cc',
      d: 0.14
    },
    {
      near: 1,
      t: 'window',
      mass: 1,
      edge: 2,
      x: 18.6,
      y: 8,
      w: 1.5,
      h: 1.6,
      head: 'flat',
      lights: [2,2],
      frame: 'e9e0cc',
      d: 0.14
    },
    {
      near: 1,
      t: 'window',
      mass: 1,
      edge: 2,
      x: 7.199999999999999,
      y: 12.4,
      w: 1.6,
      h: 1.7,
      head: 'flat',
      lights: [2,2],
      d: 0.06
    },
    { near: 1, t: 'window', mass: 1, edge: 2, x: 11.2, y: 12.4, w: 1.6, h: 1.7, head: 'flat', lights: [2,2], d: 0.06 },
    { near: 1, t: 'window', mass: 1, edge: 2, x: 15.2, y: 12.4, w: 1.6, h: 1.7, head: 'flat', lights: [2,2], d: 0.06 },
    { near: 1, t: 'balcony', mass: 1, edge: 2, y: 11.6, w: 14, depth: 1.5, color: '8a5527', rail: '8a5527' },
    { t: 'relief', mass: 1, edge: 0, y: 7.2, w: 21.8, h: 3.6, d: 0.12, slot: 'wall2', color: 'b06d34' },
    {
      near: 1,
      t: 'window',
      mass: 1,
      edge: 0,
      x: 3.799999999999999,
      y: 8,
      w: 1.5,
      h: 1.6,
      head: 'flat',
      lights: [2,2],
      frame: 'e9e0cc',
      d: 0.14
    },
    {
      near: 1,
      t: 'window',
      mass: 1,
      edge: 0,
      x: 6.749999999999999,
      y: 8,
      w: 1.5,
      h: 1.6,
      head: 'flat',
      lights: [2,2],
      frame: 'e9e0cc',
      d: 0.14
    },
    {
      near: 1,
      t: 'window',
      mass: 1,
      edge: 0,
      x: 9.7,
      y: 8,
      w: 1.5,
      h: 1.6,
      head: 'flat',
      lights: [2,2],
      frame: 'e9e0cc',
      d: 0.14
    },
    {
      near: 1,
      t: 'window',
      mass: 1,
      edge: 0,
      x: 12.7,
      y: 8,
      w: 1.5,
      h: 1.6,
      head: 'flat',
      lights: [2,2],
      frame: 'e9e0cc',
      d: 0.14
    },
    {
      near: 1,
      t: 'window',
      mass: 1,
      edge: 0,
      x: 15.649999999999999,
      y: 8,
      w: 1.5,
      h: 1.6,
      head: 'flat',
      lights: [2,2],
      frame: 'e9e0cc',
      d: 0.14
    },
    {
      near: 1,
      t: 'window',
      mass: 1,
      edge: 0,
      x: 18.6,
      y: 8,
      w: 1.5,
      h: 1.6,
      head: 'flat',
      lights: [2,2],
      frame: 'e9e0cc',
      d: 0.14
    },
    {
      near: 1,
      t: 'window',
      mass: 1,
      edge: 0,
      x: 7.199999999999999,
      y: 12.4,
      w: 1.6,
      h: 1.7,
      head: 'flat',
      lights: [2,2],
      d: 0.06
    },
    { near: 1, t: 'window', mass: 1, edge: 0, x: 11.2, y: 12.4, w: 1.6, h: 1.7, head: 'flat', lights: [2,2], d: 0.06 },
    { near: 1, t: 'window', mass: 1, edge: 0, x: 15.2, y: 12.4, w: 1.6, h: 1.7, head: 'flat', lights: [2,2], d: 0.06 },
    { near: 1, t: 'balcony', mass: 1, edge: 0, y: 11.6, w: 14, depth: 1.5, color: '8a5527', rail: '8a5527' },
    { t: 'relief', mass: 2, edge: 2, y: 4.5, w: 28.6, h: 3, d: 0.1, slot: 'wall2', color: 'b06d34' },
    {
      near: 1,
      t: 'window',
      mass: 2,
      edge: 2,
      x: 3,
      y: 5.2,
      w: 1.5,
      h: 1.6,
      head: 'flat',
      lights: [2,2],
      frame: 'e9e0cc',
      d: 0.12
    },
    {
      near: 1,
      t: 'window',
      mass: 2,
      edge: 2,
      x: 6.4,
      y: 5.2,
      w: 1.5,
      h: 1.6,
      head: 'flat',
      lights: [2,2],
      frame: 'e9e0cc',
      d: 0.12
    },
    {
      near: 1,
      t: 'window',
      mass: 2,
      edge: 2,
      x: 9.8,
      y: 5.2,
      w: 1.5,
      h: 1.6,
      head: 'flat',
      lights: [2,2],
      frame: 'e9e0cc',
      d: 0.12
    },
    {
      near: 1,
      t: 'window',
      mass: 2,
      edge: 2,
      x: 13.1,
      y: 5.2,
      w: 1.5,
      h: 1.6,
      head: 'flat',
      lights: [2,2],
      frame: 'e9e0cc',
      d: 0.12
    },
    {
      near: 1,
      t: 'window',
      mass: 2,
      edge: 2,
      x: 16.4,
      y: 5.2,
      w: 1.5,
      h: 1.6,
      head: 'flat',
      lights: [2,2],
      frame: 'e9e0cc',
      d: 0.12
    },
    {
      near: 1,
      t: 'window',
      mass: 2,
      edge: 2,
      x: 19.6,
      y: 5.2,
      w: 1.5,
      h: 1.6,
      head: 'flat',
      lights: [2,2],
      frame: 'e9e0cc',
      d: 0.12
    },
    {
      near: 1,
      t: 'window',
      mass: 2,
      edge: 2,
      x: 23,
      y: 5.2,
      w: 1.5,
      h: 1.6,
      head: 'flat',
      lights: [2,2],
      frame: 'e9e0cc',
      d: 0.12
    },
    {
      near: 1,
      t: 'window',
      mass: 2,
      edge: 2,
      x: 26.3,
      y: 5.2,
      w: 1.5,
      h: 1.6,
      head: 'flat',
      lights: [2,2],
      frame: 'e9e0cc',
      d: 0.12
    },
    {
      near: 1,
      t: 'dormers',
      mass: 0,
      edges: [0,2],
      n: 9,
      us: [0.12,0.24,null,null,null,null,null,0.76,0.86],
      w: 4.2,
      h: 0.8,
      in: 3.6,
      roof: 'shed'
    },
    { near: 1, t: 'dormers', mass: 3, edges: [2,4], n: 7, w: 4.6, h: 0.8, in: 4.4, roof: 'shed' },
    { near: 1, t: 'dormers', mass: 5, edges: [1,3], n: 6, w: 4.4, h: 0.8, in: 2.4, roof: 'shed' },
    { near: 1, t: 'dormers', mass: 6, edges: [0,2], n: 3, w: 4.2, h: 0.8, in: 2.2, roof: 'shed' },
    {
      t: 'chimneys',
      at: [[-11.6,-5.6,21,1.9,1.5],[15.6,-5.6,21,1.9,1.5],[-11.4,9.6,20,1.7,1.4],[32,-6.8,18.6,1.7,1.4],[-26.6,-8,18.6,1.7,1.4],[-41,16,19.4,1.8,1.4],[42,14,19,1.7,1.4]],
      color: 'b9b0a0',
      slot: 'base',
      trim: 'a59c8c',
      pots: 0
    },
    { near: 2, t: 'balcony', mass: 3, edge: 3, y: 5.8, w: 12, depth: 1.5, color: '8a5527', rail: '8a5527' },
    { near: 2, t: 'balcony', mass: 6, edge: 2, y: 5.8, w: 12, depth: 1.5, color: '8a5527', rail: '8a5527' },
    { near: 2, t: 'balcony', mass: 3, edge: 1, y: 5.8, w: 12, depth: 1.5, color: '8a5527', rail: '8a5527' }
  ],
  bury: 0.99
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
