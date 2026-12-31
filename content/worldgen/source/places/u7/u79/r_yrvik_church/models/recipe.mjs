// Røyrvik Church: Royrvik Church: a white wooden long church of 1901 with a dark slate roof and tall many-paned windows, a square white tower at one end with a small porch, two stepped black caps and a thin spire, a lower vestry at the other end and a white outbuilding beside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'r_yrvik_church',
  title: 'Røyrvik Church',
  anchor: [13.5552979,64.88629209],
  heading: 93.81407483,
  description: 'Royrvik Church: a white wooden long church of 1901 with a dark slate roof and tall many-paned windows, a square white tower at one end with a small porch, two stepped black caps and a thin spire, a lower vestry at the other end and a white outbuilding beside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'e9e7e0', trim: 'f4f2ec', roof: '43474e', base: '8a877e', glass: '2e2826', door: '6a6e74', gold: 'c9a33c' },
  mat: { wall: 'wood_painted_lap', roof: 'slate', trim: 'wood_painted_lap', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [-4.6,-3.8,9.4,14,0] },
      h: 5.4,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 1.35,
        h: 0.52,
        sillAt: 0.22,
        trim: 'f4f2ec',
        frame: 'f4f2ec',
        lights: [3,4],
        surround: 'lintel'
      },
      cornice: 'eaves',
      corniceColor: 'f4f2ec',
      base: { h: 0.6, out: 0.08, color: '8a877e' },
      roof: { type: 'gable', rise: 3.6, over: 0.35, verge: 'board', dir: 90, gableColor: 'e9e7e0' }
    },
    {
      of: { rect: [-4.8,-14.4,6.6,7.4,0] },
      h: 3.8,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3.2,
        w: 1.35,
        h: 0.52,
        sillAt: 0.22,
        trim: 'f4f2ec',
        frame: 'f4f2ec',
        lights: [3,4],
        surround: 'lintel'
      },
      cornice: 'eaves',
      corniceColor: 'f4f2ec',
      base: { h: 0.6, out: 0.08, color: '8a877e' },
      roof: { type: 'gable', rise: 2.6, over: 0.35, verge: 'board', dir: 90, gableColor: 'e9e7e0' },
      y: 0.02
    },
    {
      of: { rect: [-4.5,4.6,4.8,4.8,0] },
      h: 11.4,
      y: 0.04,
      floors: [4,3.6,3.8],
      face: { style: 'georgian', bay: 2.4, w: 0.9, h: 0.42, n: 1, trim: 'f4f2ec', frame: 'f4f2ec', surround: 'lintel' },
      faces: { "0": 'blank' },
      cornice: 'eaves',
      corniceColor: 'f4f2ec',
      roof: { type: 'hip', pitch: 42, over: 0.55, color: '24262b' }
    },
    {
      of: { rect: [-4.5,4.6,3.4,3.4,0] },
      y: 11.8,
      h: 2.9,
      floors: 1,
      face: 'blank',
      cornice: 'eaves',
      corniceColor: 'f4f2ec',
      base: false,
      roof: { type: 'pyramid', rise: 5.2, over: 0.4, color: '24262b' }
    },
    {
      of: { rect: [4.6,11.4,9.6,12.6,0] },
      h: 3.2,
      floors: 1,
      face: { style: 'cottage', bay: 3.6, w: 1, h: 0.4, trim: 'f4f2ec' },
      cornice: 'eaves',
      corniceColor: 'f4f2ec',
      roof: { type: 'gable', rise: 2.2, over: 0.35, verge: 'board', dir: 90, gableColor: 'e9e7e0' }
    }
  ],
  parts: [
    { t: 'box', at: [-6.96,0.6,4.6], size: [1.6,2.5,0.1], color: 'f4f2ec', deg: 90, near: 1 },
    { t: 'box', at: [-7.03,0.6,4.6], size: [1.2,2.25,0.08], color: '6a6e74', deg: 90, near: 1 },
    { t: 'sheet', slot: 'trim', color: 'f4f2ec', faces: [[[-7.8,3.3,3.25],[-7.8,3.3,5.95],[-7.8,4.2,4.6]]], near: 1 },
    {
      t: 'sheet',
      slot: 'roof',
      color: '24262b',
      faces: [
        [[-7.85,3.3,3.1],[-7.85,4.3,4.6],[-6.9,4.3,4.6],[-6.9,3.3,3.1]],
        [[-7.85,4.3,4.6],[-7.85,3.3,6.1],[-6.9,3.3,6.1],[-6.9,4.3,4.6]]
      ],
      near: 1
    },
    { t: 'box', at: [-7.7,0.6,3.5], size: [0.14,2.7,0.14], color: 'f4f2ec', deg: 90, near: 1 },
    { t: 'box', at: [-7.7,0.6,5.7], size: [0.14,2.7,0.14], color: 'f4f2ec', deg: 90, near: 1 },
    { t: 'box', at: [-7.7,0,4.6], size: [2.6,0.3,1.4], color: '8a877e', deg: 90, near: 1 },
    { t: 'box', at: [-7.4,0,4.6], size: [2.6,0.6,0.9], color: '8a877e', deg: 90, near: 1 },
    { t: 'turned', at: [-4.5,4.6], layers: [[19.2,0.16],[21.6,0.04]], color: '24262b', n: 6, near: 1 },
    { t: 'box', at: [-4.5,21.4,4.6], size: [0.14,1,0.14], color: '3a3c40', deg: 0, near: 1 },
    { t: 'box', at: [-4.5,22.02,4.6], size: [0.55,0.14,0.14], color: '3a3c40', deg: 0, near: 1 }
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
