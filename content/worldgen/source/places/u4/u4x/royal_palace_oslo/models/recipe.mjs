// Royal Palace, Oslo: The Norwegian royal palace of 1849: a long yellow three-storey block in a neoclassical style with a temple front of six white columns above an arcaded porch, and two lower wings behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'royal_palace_oslo',
  title: 'Royal Palace, Oslo',
  anchor: [10.72728903,59.91717891],
  heading: -60.69,
  description: 'The Norwegian royal palace of 1849: a long yellow three-storey block in a neoclassical style with a temple front of six white columns above an arcaded porch, and two lower wings behind.',
  estimates: ["Outline and wall positions follow the mapped building and 3 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    {
      ring: [[12.09,4.5],[12.08,1.42],[-12.26,1.18],[-12.24,4.26],[-50.26,3.8],[-50.53,29.01],[49.85,30.16],[50.11,4.95]]
    },
    { ring: [[-34.65,-36.88],[-49.8,-36.96],[-50.26,3.8],[-35.17,4.09]] },
    { ring: [[50.51,-35.6],[35.88,-35.97],[35.23,4.73],[50.11,4.95]] }
  ]
};

const design = {
  ground: false,
  tone: { wall: 'ecc896', trim: 'f3ead6', roof: '5d6468', base: 'a89f92', glass: '39434b', door: '3f4a4c', gold: 'c23b34' },
  mat: { wall: 'stucco', trim: 'plaster_lime', roof: 'metal_painted', base: 'stone_granite' },
  masses: [
    {
      of: 'part:0',
      h: 23,
      floors: [7.6,8.6,6.8],
      face: {
        bay: 4.15,
        w: 1.5,
        h: 0.5,
        lights: [2,3],
        surround: 'hood',
        rows: { "0": { surround: 'flat', h: 0.46, head: 'flat' }, "2": { h: 0.36, surround: 'flat', lights: [2,2] } }
      },
      base: { h: 1.6, out: 0.18 },
      courses: [1,2],
      cornice: 'classical',
      corniceScale: 1.25,
      dentils: true,
      roof: { type: 'hip', pitch: 9, top: 1.3, over: 0.2 }
    },
    {
      of: 'part:1',
      h: 16,
      floors: [7.6,8.4],
      face: { bay: 4.1, w: 1.45, h: 0.48, lights: [2,3], surround: 'flat' },
      base: { h: 1.4, out: 0.15 },
      courses: true,
      cornice: 'classical',
      roof: { type: 'hip', pitch: 12, top: 1.6, over: 0.2 }
    },
    {
      of: 'part:2',
      h: 16,
      floors: [7.6,8.4],
      face: { bay: 4.1, w: 1.45, h: 0.48, lights: [2,3], surround: 'flat' },
      base: { h: 1.4, out: 0.15 },
      courses: true,
      cornice: 'classical',
      roof: { type: 'hip', pitch: 12, top: 1.6, over: 0.2 }
    },
    {
      of: { rect: [-0.5,27,26.2,19.8,0] },
      y: 19.4,
      h: 3.9,
      floors: 1,
      face: 'blank',
      color: 'f3ead6',
      cornice: 'classical',
      corniceScale: 1.1,
      dentils: 0.8,
      roof: { type: 'gable', dir: 90, rise: 4.9, maxGable: 30, over: 0.6, gableColor: 'ecc896', verge: 'coped' }
    },
    {
      of: { rect: [-46.2,29.8,9.6,1,0] },
      h: 22.9,
      floors: [7.6,8.6,6.7],
      face: {
        bay: 4.6,
        n: 2,
        w: 1.5,
        h: 0.5,
        lights: [2,3],
        surround: 'hood',
        rows: { "0": { surround: 'flat', h: 0.46 }, "2": { h: 0.36, surround: 'flat', lights: [2,2] } }
      },
      base: { h: 1.6, out: 0.18 },
      courses: [1,2],
      quoins: true,
      cornice: 'classical',
      corniceScale: 1.2,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [45.4,29.8,9.6,1,0] },
      h: 22.9,
      floors: [7.6,8.6,6.7],
      face: {
        bay: 4.6,
        n: 2,
        w: 1.5,
        h: 0.5,
        lights: [2,3],
        surround: 'hood',
        rows: { "0": { surround: 'flat', h: 0.46 }, "2": { h: 0.36, surround: 'flat', lights: [2,2] } }
      },
      base: { h: 1.6, out: 0.18 },
      courses: [1,2],
      quoins: true,
      cornice: 'classical',
      corniceScale: 1.2,
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'gate',
      at: [-0.5,33.3],
      w: 25.4,
      h: 8.2,
      thick: 6.8,
      color: 'e4d6bb',
      cornice: 'classical',
      arches: [
        { u: 0.12, w: 3.1, h: 6 },
        { u: 0.31, w: 3.1, h: 6 },
        { u: 0.5, w: 3.1, h: 6 },
        { u: 0.69, w: 3.1, h: 6 },
        { u: 0.88, w: 3.1, h: 6 }
      ]
    },
    { t: 'column', at: [-12.1,35.6], y: 8.25, h: 11.2, r: 0.78, order: 'ionic', color: 'f6f1e4' },
    { t: 'column', at: [-7.46,35.6], y: 8.25, h: 11.2, r: 0.78, order: 'ionic', color: 'f6f1e4' },
    { t: 'column', at: [-2.82,35.6], y: 8.25, h: 11.2, r: 0.78, order: 'ionic', color: 'f6f1e4' },
    { t: 'column', at: [1.82,35.6], y: 8.25, h: 11.2, r: 0.78, order: 'ionic', color: 'f6f1e4' },
    { t: 'column', at: [6.46,35.6], y: 8.25, h: 11.2, r: 0.78, order: 'ionic', color: 'f6f1e4' },
    { t: 'column', at: [11.1,35.6], y: 8.25, h: 11.2, r: 0.78, order: 'ionic', color: 'f6f1e4' },
    { t: 'column', at: [-12.1,31.6], y: 8.25, h: 11.2, r: 0.7, order: 'ionic', color: 'f6f1e4' },
    { t: 'column', at: [11.1,31.6], y: 8.25, h: 11.2, r: 0.7, order: 'ionic', color: 'f6f1e4' },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'f3ead6',
      faces: [
        [[-11.75,4.45,36.8],[-12.25,4.45,36.8],[-11.84,5.68,36.8],[-11.44,5.38,36.8]],
        [[-11.44,5.38,36.8],[-11.84,5.68,36.8],[-11.43,6.09,36.8],[-11.13,5.69,36.8]],
        [[-11.13,5.69,36.8],[-11.43,6.09,36.8],[-11.02,6.329,36.8],[-10.82,5.871,36.8]],
        [[-10.82,5.871,36.8],[-11.02,6.329,36.8],[-10.61,6.459,36.8],[-10.51,5.969,36.8]],
        [[-10.51,5.969,36.8],[-10.61,6.459,36.8],[-10.2,6.5,36.8],[-10.2,6,36.8]],
        [[-10.2,6,36.8],[-10.2,6.5,36.8],[-9.79,6.459,36.8],[-9.89,5.969,36.8]],
        [[-9.89,5.969,36.8],[-9.79,6.459,36.8],[-9.38,6.329,36.8],[-9.58,5.871,36.8]],
        [[-9.58,5.871,36.8],[-9.38,6.329,36.8],[-8.97,6.09,36.8],[-9.27,5.69,36.8]],
        [[-9.27,5.69,36.8],[-8.97,6.09,36.8],[-8.56,5.68,36.8],[-8.96,5.38,36.8]],
        [[-8.96,5.38,36.8],[-8.56,5.68,36.8],[-8.15,4.45,36.8],[-8.65,4.45,36.8]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'f3ead6',
      faces: [
        [[-6.9,4.45,36.8],[-7.4,4.45,36.8],[-6.99,5.68,36.8],[-6.59,5.38,36.8]],
        [[-6.59,5.38,36.8],[-6.99,5.68,36.8],[-6.58,6.09,36.8],[-6.28,5.69,36.8]],
        [[-6.28,5.69,36.8],[-6.58,6.09,36.8],[-6.17,6.329,36.8],[-5.97,5.871,36.8]],
        [[-5.97,5.871,36.8],[-6.17,6.329,36.8],[-5.76,6.459,36.8],[-5.66,5.969,36.8]],
        [[-5.66,5.969,36.8],[-5.76,6.459,36.8],[-5.35,6.5,36.8],[-5.35,6,36.8]],
        [[-5.35,6,36.8],[-5.35,6.5,36.8],[-4.94,6.459,36.8],[-5.04,5.969,36.8]],
        [[-5.04,5.969,36.8],[-4.94,6.459,36.8],[-4.53,6.329,36.8],[-4.73,5.871,36.8]],
        [[-4.73,5.871,36.8],[-4.53,6.329,36.8],[-4.12,6.09,36.8],[-4.42,5.69,36.8]],
        [[-4.42,5.69,36.8],[-4.12,6.09,36.8],[-3.71,5.68,36.8],[-4.11,5.38,36.8]],
        [[-4.11,5.38,36.8],[-3.71,5.68,36.8],[-3.3,4.45,36.8],[-3.8,4.45,36.8]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'f3ead6',
      faces: [
        [[-2.05,4.45,36.8],[-2.55,4.45,36.8],[-2.14,5.68,36.8],[-1.74,5.38,36.8]],
        [[-1.74,5.38,36.8],[-2.14,5.68,36.8],[-1.73,6.09,36.8],[-1.43,5.69,36.8]],
        [[-1.43,5.69,36.8],[-1.73,6.09,36.8],[-1.32,6.329,36.8],[-1.12,5.871,36.8]],
        [[-1.12,5.871,36.8],[-1.32,6.329,36.8],[-0.91,6.459,36.8],[-0.81,5.969,36.8]],
        [[-0.81,5.969,36.8],[-0.91,6.459,36.8],[-0.5,6.5,36.8],[-0.5,6,36.8]],
        [[-0.5,6,36.8],[-0.5,6.5,36.8],[-0.09,6.459,36.8],[-0.19,5.969,36.8]],
        [[-0.19,5.969,36.8],[-0.09,6.459,36.8],[0.32,6.329,36.8],[0.12,5.871,36.8]],
        [[0.12,5.871,36.8],[0.32,6.329,36.8],[0.73,6.09,36.8],[0.43,5.69,36.8]],
        [[0.43,5.69,36.8],[0.73,6.09,36.8],[1.14,5.68,36.8],[0.74,5.38,36.8]],
        [[0.74,5.38,36.8],[1.14,5.68,36.8],[1.55,4.45,36.8],[1.05,4.45,36.8]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'f3ead6',
      faces: [
        [[2.8,4.45,36.8],[2.3,4.45,36.8],[2.71,5.68,36.8],[3.11,5.38,36.8]],
        [[3.11,5.38,36.8],[2.71,5.68,36.8],[3.12,6.09,36.8],[3.42,5.69,36.8]],
        [[3.42,5.69,36.8],[3.12,6.09,36.8],[3.53,6.329,36.8],[3.73,5.871,36.8]],
        [[3.73,5.871,36.8],[3.53,6.329,36.8],[3.94,6.459,36.8],[4.04,5.969,36.8]],
        [[4.04,5.969,36.8],[3.94,6.459,36.8],[4.35,6.5,36.8],[4.35,6,36.8]],
        [[4.35,6,36.8],[4.35,6.5,36.8],[4.76,6.459,36.8],[4.66,5.969,36.8]],
        [[4.66,5.969,36.8],[4.76,6.459,36.8],[5.17,6.329,36.8],[4.97,5.871,36.8]],
        [[4.97,5.871,36.8],[5.17,6.329,36.8],[5.58,6.09,36.8],[5.28,5.69,36.8]],
        [[5.28,5.69,36.8],[5.58,6.09,36.8],[5.99,5.68,36.8],[5.59,5.38,36.8]],
        [[5.59,5.38,36.8],[5.99,5.68,36.8],[6.4,4.45,36.8],[5.9,4.45,36.8]]
      ]
    },
    {
      near: 1,
      t: 'sheet',
      slot: 'trim',
      color: 'f3ead6',
      faces: [
        [[7.65,4.45,36.8],[7.15,4.45,36.8],[7.56,5.68,36.8],[7.96,5.38,36.8]],
        [[7.96,5.38,36.8],[7.56,5.68,36.8],[7.97,6.09,36.8],[8.27,5.69,36.8]],
        [[8.27,5.69,36.8],[7.97,6.09,36.8],[8.38,6.329,36.8],[8.58,5.871,36.8]],
        [[8.58,5.871,36.8],[8.38,6.329,36.8],[8.79,6.459,36.8],[8.89,5.969,36.8]],
        [[8.89,5.969,36.8],[8.79,6.459,36.8],[9.2,6.5,36.8],[9.2,6,36.8]],
        [[9.2,6,36.8],[9.2,6.5,36.8],[9.61,6.459,36.8],[9.51,5.969,36.8]],
        [[9.51,5.969,36.8],[9.61,6.459,36.8],[10.02,6.329,36.8],[9.82,5.871,36.8]],
        [[9.82,5.871,36.8],[10.02,6.329,36.8],[10.43,6.09,36.8],[10.13,5.69,36.8]],
        [[10.13,5.69,36.8],[10.43,6.09,36.8],[10.84,5.68,36.8],[10.44,5.38,36.8]],
        [[10.44,5.38,36.8],[10.84,5.68,36.8],[11.25,4.45,36.8],[10.75,4.45,36.8]]
      ]
    },
    { t: 'box', slot: 'glass', color: '39434b', at: [-0.5,0.05,30.5], size: [2.4,4.4,0.3] },
    { t: 'box', slot: 'glass', color: '39434b', at: [-10.9,1.4,30.5], size: [1.6,3,0.26] },
    { t: 'box', slot: 'glass', color: '39434b', at: [-5.7,1.4,30.5], size: [1.6,3,0.26] },
    { t: 'box', slot: 'glass', color: '39434b', at: [4.7,1.4,30.5], size: [1.6,3,0.26] },
    { t: 'box', slot: 'glass', color: '39434b', at: [9.9,1.4,30.5], size: [1.6,3,0.26] },
    { t: 'boxes', slot: 'trim', color: 'f3ead6', at: [[-0.5,23.3,36.9,18,0.16,0.2]] },
    { t: 'flag', at: [-0.5,28,27], h: 10, color: 'b8323a' }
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
