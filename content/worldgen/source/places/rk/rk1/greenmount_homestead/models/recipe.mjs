// Greenmount Homestead: A Queensland homestead of 1915 on a hilltop near Mackay: a wide timber house raised on stumps, dark blue-gray walls behind verandas on all sides, a high hipped roof of pink-red corrugated iron over a flatter veranda roof, and a gabled entrance with stairs on both sides.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'greenmount_homestead',
  title: 'Greenmount Homestead',
  anchor: [149.0322416,-21.1752928],
  heading: 3.141593,
  description: 'A Queensland homestead of 1915 on a hilltop near Mackay: a wide timber house raised on stumps, dark blue-gray walls behind verandas on all sides, a high hipped roof of pink-red corrugated iron over a flatter veranda roof, and a gabled entrance with stairs on both sides.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '6f8088', wall2: '8a8375', trim: 'd8d5c8', roof: 'c07c69', base: '6d655a', glass: '39444b', door: 'e4e0d2' },
  mat: {
    wall: 'wood_vertical',
    wall2: 'wood_vertical',
    trim: 'wood_painted_lap',
    roof: 'metal_standing_seam',
    base: 'wood_vertical'
  },
  masses: [
    {
      of: { rect: [0,0,24.4,13,0] },
      y: 1.2,
      h: 2.95,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.15,
        h: 0.7,
        sillAt: 0.06,
        lights: [2,4],
        surround: 'flat',
        trim: 'd8d5c8',
        frame: 'd8d5c8'
      },
      base: false,
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [0,0,30.4,19,0] },
      h: 1.15,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      roof: { type: 'flat', slot: 'trim', color: 'a49a88' }
    },
    {
      of: { rect: [0,0,30.6,19.2,0] },
      y: 3.98,
      h: 0.14,
      floors: 1,
      slot: 'trim',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 13, top: 1.25, over: 0.55 }
    },
    {
      of: { rect: [0,0,18.4,9.2,0] },
      y: 4.6,
      h: 0.95,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', rise: 3.5, over: 0.75 }
    },
    {
      of: { rect: [-17.6,-6.6,7.4,7.6,0] },
      y: 1.2,
      h: 2.9,
      floors: 1,
      face: { style: 'cottage', bay: 2.6, w: 1.1, h: 0.46, lights: [2,2], surround: 'flat', trim: 'd8d5c8' },
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 27, over: 0.5 }
    },
    {
      of: { rect: [-17.6,-6.6,7,7.2,0] },
      h: 1.25,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,10.7,4.6,2.6,0] },
      h: 1.13,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      roof: { type: 'flat', slot: 'trim', color: 'a49a88' }
    },
    {
      of: { rect: [0,10.8,4.8,2.9,0] },
      y: 3.62,
      h: 0.14,
      floors: 1,
      slot: 'trim',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 17, over: 0.3 }
    }
  ],
  parts: [
    {
      t: 'colonnade',
      mass: 0,
      edges: 'all',
      y: 0,
      h: 2.5,
      depth: 2.95,
      inset: -2.85,
      bay: 2.9,
      r: 0.085,
      beam: 0.3,
      rail: 1,
      roof: 0,
      color: 'd8d5c8',
      railColor: '8fa3aa'
    },
    {
      near: 2,
      t: 'boxes',
      slot: 'trim',
      color: 'd8d5c8',
      at: [[-15.28,3.3,9.35,0.4,0.09,0.07,0],[-14.72,3.3,9.35,0.4,0.09,0.07,0],[-12.28,3.3,9.35,0.4,0.09,0.07,0],[-11.72,3.3,9.35,0.4,0.09,0.07,0],[-9.28,3.3,9.35,0.4,0.09,0.07,0],[-8.72,3.3,9.35,0.4,0.09,0.07,0],[-6.28,3.3,9.35,0.4,0.09,0.07,0],[-5.72,3.3,9.35,0.4,0.09,0.07,0],[-3.2800000000000002,3.3,9.35,0.4,0.09,0.07,0],[-2.7199999999999998,3.3,9.35,0.4,0.09,0.07,0],[-0.28,3.3,9.35,0.4,0.09,0.07,0],[0.28,3.3,9.35,0.4,0.09,0.07,0],[2.7199999999999998,3.3,9.35,0.4,0.09,0.07,0],[3.2800000000000002,3.3,9.35,0.4,0.09,0.07,0],[5.72,3.3,9.35,0.4,0.09,0.07,0],[6.28,3.3,9.35,0.4,0.09,0.07,0],[8.72,3.3,9.35,0.4,0.09,0.07,0],[9.28,3.3,9.35,0.4,0.09,0.07,0],[11.72,3.3,9.35,0.4,0.09,0.07,0],[12.28,3.3,9.35,0.4,0.09,0.07,0],[14.72,3.3,9.35,0.4,0.09,0.07,0],[15.28,3.3,9.35,0.4,0.09,0.07,0]]
    },
    {
      near: 1,
      t: 'rods',
      slot: 'trim',
      color: '8fa3aa',
      lines: [
        [[-14.85,1.35,9.3],[-12.15,2.05,9.3],0.035],
        [[-14.85,2.05,9.3],[-12.15,1.35,9.3],0.035],
        [[-11.85,1.35,9.3],[-9.15,2.05,9.3],0.035],
        [[-11.85,2.05,9.3],[-9.15,1.35,9.3],0.035],
        [[-8.85,1.35,9.3],[-6.15,2.05,9.3],0.035],
        [[-8.85,2.05,9.3],[-6.15,1.35,9.3],0.035],
        [[-5.85,1.35,9.3],[-3.15,2.05,9.3],0.035],
        [[-5.85,2.05,9.3],[-3.15,1.35,9.3],0.035],
        [[3.15,1.35,9.3],[5.85,2.05,9.3],0.035],
        [[3.15,2.05,9.3],[5.85,1.35,9.3],0.035],
        [[6.15,1.35,9.3],[8.85,2.05,9.3],0.035],
        [[6.15,2.05,9.3],[8.85,1.35,9.3],0.035],
        [[9.15,1.35,9.3],[11.85,2.05,9.3],0.035],
        [[9.15,2.05,9.3],[11.85,1.35,9.3],0.035],
        [[12.15,1.35,9.3],[14.85,2.05,9.3],0.035],
        [[12.15,2.05,9.3],[14.85,1.35,9.3],0.035]
      ]
    },
    {
      t: 'gable',
      mass: 2,
      edge: 0,
      w: 6.8,
      h: 0.05,
      rise: 2.3,
      out: 0.75,
      color: 'c9ccc6',
      slot: 'trim',
      back: 7,
      over: 0.35
    },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: '5e6c73',
      at: [[0,4.55,10.42,3.4,0.12,0.08,0],[0,4.6,10.4,0.14,1.5,0.08,0]]
    },
    { t: 'boxes', slot: 'trim', color: 'd8d5c8', at: [[-2.1,1.1,11.8,0.15,2.55,0.15,0],[2.1,1.1,11.8,0.15,2.55,0.15,0]] },
    {
      near: 1,
      t: 'boxes',
      slot: 'trim',
      color: '8fa3aa',
      at: [[0,1.95,11.85,4.1,0.08,0.07,0],[0,1.45,11.85,4.1,0.06,0.06,0]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'cfcabb',
      at: [[-4.1,0,9.65,1.7,1.06,0.34,0],[-4.1,0,9.97,1.7,0.8800000000000001,0.34,0],[-4.1,0,10.290000000000001,1.7,0.7000000000000001,0.34,0],[-4.1,0,10.61,1.7,0.52,0.34,0],[-4.1,0,10.93,1.7,0.3400000000000001,0.34,0],[-4.1,0,11.25,1.7,0.16000000000000014,0.34,0],[4.1,0,9.65,1.7,1.06,0.34,0],[4.1,0,9.97,1.7,0.8800000000000001,0.34,0],[4.1,0,10.290000000000001,1.7,0.7000000000000001,0.34,0],[4.1,0,10.61,1.7,0.52,0.34,0],[4.1,0,10.93,1.7,0.3400000000000001,0.34,0],[4.1,0,11.25,1.7,0.16000000000000014,0.34,0]]
    },
    {
      near: 1,
      t: 'rods',
      slot: 'trim',
      color: 'd8d5c8',
      lines: [
        [[-5,2.1,9.55],[-5,0.95,11.45],0.05],
        [[-5,0,11.45],[-5,0.98,11.45],0.06],
        [[-3.2,2.1,9.55],[-3.2,0.95,11.45],0.05],
        [[-3.2,0,11.45],[-3.2,0.98,11.45],0.06],
        [[3.2,2.1,9.55],[3.2,0.95,11.45],0.05],
        [[3.2,0,11.45],[3.2,0.98,11.45],0.06],
        [[5,2.1,9.55],[5,0.95,11.45],0.05],
        [[5,0,11.45],[5,0.98,11.45],0.06]
      ]
    },
    { t: 'door', mass: 0, edge: 0, w: 1.7, h: 2.45, lights: [2,3], color: 'e4e0d2' },
    { t: 'flag', at: [0,5.2,9.9], h: 7.5 },
    { near: 1, t: 'boxes', slot: 'roof', color: 'b8705b', at: [[0,8.92,0,9.4,0.16,0.3,0]] }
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
