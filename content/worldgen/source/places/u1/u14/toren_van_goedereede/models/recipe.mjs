// Toren van Goedereede: The great church tower of Goedereede, long used as a sea mark and light: a massive square tower of brick banded with pale stone, stepped pale corner buttresses, two tiers of tall arched openings, clock faces and a flat top with an iron railing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'toren_van_goedereede',
  title: 'Toren van Goedereede',
  anchor: [3.97575635,51.81841545],
  heading: -5,
  description: 'The great church tower of Goedereede, long used as a sea mark and light: a massive square tower of brick banded with pale stone, stepped pale corner buttresses, two tiers of tall arched openings, clock faces and a flat top with an iron railing.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '9c8b76', trim: 'c8c0ae', roof: '6a6c70', base: '8f8779', glass: '262a30', door: '5a2420' },
  mat: { wall: 'brick', trim: 'stone_limestone', roof: 'membrane', base: 'stone_limestone' },
  masses: [
    {
      of: { rect: [0.9,0,12.2,10.8,0] },
      h: 38,
      floors: [13,12,13],
      face: {
        style: 'gothic',
        n: 2,
        w: 2.3,
        h: 0.78,
        sillAt: 0.08,
        head: 'pointed',
        surround: 'arch',
        trim: 'c8c0ae',
        lights: [2,5]
      },
      base: { h: 1.2, color: '8f8779' },
      cornice: 'corbel',
      corniceColor: 'c8c0ae',
      roof: { type: 'flat', parapet: 0.6, coping: 'c8c0ae' }
    },
    {
      of: { ring: [[6.9,-4],[6.9,4.6],[10.3,4.7],[10.7,-4]] },
      h: 7.5,
      floors: 1,
      face: { style: 'gothic', n: 1, w: 1.4, h: 0.5 },
      roof: { type: 'shed', pitch: 34, down: 0, over: 0.15 }
    }
  ],
  parts: [
    { near: 1, t: 'bands', mass: 0, ys: [2.2], h: 0.32, out: 0.05, color: 'c8c0ae' },
    { near: 2, t: 'bands', mass: 0, ys: [4.4], h: 0.32, out: 0.05, color: 'c8c0ae' },
    { near: 2, t: 'bands', mass: 0, ys: [6.6], h: 0.32, out: 0.05, color: 'c8c0ae' },
    { near: 1, t: 'bands', mass: 0, ys: [8.8], h: 0.32, out: 0.05, color: 'c8c0ae' },
    { near: 2, t: 'bands', mass: 0, ys: [11], h: 0.32, out: 0.05, color: 'c8c0ae' },
    { near: 2, t: 'bands', mass: 0, ys: [13.6], h: 0.32, out: 0.05, color: 'c8c0ae' },
    { near: 1, t: 'bands', mass: 0, ys: [15.8], h: 0.32, out: 0.05, color: 'c8c0ae' },
    { near: 2, t: 'bands', mass: 0, ys: [18], h: 0.32, out: 0.05, color: 'c8c0ae' },
    { near: 2, t: 'bands', mass: 0, ys: [20.2], h: 0.32, out: 0.05, color: 'c8c0ae' },
    { near: 1, t: 'bands', mass: 0, ys: [22.4], h: 0.32, out: 0.05, color: 'c8c0ae' },
    { near: 2, t: 'bands', mass: 0, ys: [24.8], h: 0.32, out: 0.05, color: 'c8c0ae' },
    { near: 2, t: 'bands', mass: 0, ys: [27], h: 0.32, out: 0.05, color: 'c8c0ae' },
    { near: 1, t: 'bands', mass: 0, ys: [29.2], h: 0.32, out: 0.05, color: 'c8c0ae' },
    { near: 2, t: 'bands', mass: 0, ys: [31.4], h: 0.32, out: 0.05, color: 'c8c0ae' },
    { near: 2, t: 'bands', mass: 0, ys: [33.6], h: 0.32, out: 0.05, color: 'c8c0ae' },
    { near: 1, t: 'bands', mass: 0, ys: [35.8], h: 0.32, out: 0.05, color: 'c8c0ae' },
    { t: 'box', at: [-6.15,0,-4.55], size: [2,13,1.5], slot: 'trim', color: 'b4ac9a' },
    { t: 'box', at: [-6.15,13,-4.55], size: [2.3,0.45,1.8], slot: 'trim', color: 'd0c9b8' },
    { t: 'box', at: [-5.875,13,-4.55], size: [1.45,12,1.5], slot: 'trim', color: 'b4ac9a' },
    { t: 'box', at: [-5.875,25,-4.55], size: [1.75,0.45,1.8], slot: 'trim', color: 'd0c9b8' },
    { t: 'box', at: [-5.6000000000000005,25,-4.55], size: [0.9,12.5,1.5], slot: 'trim', color: 'b4ac9a' },
    { t: 'box', at: [-5.6000000000000005,37.5,-4.55], size: [1.2,0.45,1.8], slot: 'trim', color: 'd0c9b8' },
    { t: 'box', at: [-6.15,0,4.3], size: [2,13,1.5], slot: 'trim', color: 'b4ac9a' },
    { t: 'box', at: [-6.15,13,4.3], size: [2.3,0.45,1.8], slot: 'trim', color: 'd0c9b8' },
    { t: 'box', at: [-5.875,13,4.3], size: [1.45,12,1.5], slot: 'trim', color: 'b4ac9a' },
    { t: 'box', at: [-5.875,25,4.3], size: [1.75,0.45,1.8], slot: 'trim', color: 'd0c9b8' },
    { t: 'box', at: [-5.6000000000000005,25,4.3], size: [0.9,12.5,1.5], slot: 'trim', color: 'b4ac9a' },
    { t: 'box', at: [-5.6000000000000005,37.5,4.3], size: [1.2,0.45,1.8], slot: 'trim', color: 'd0c9b8' },
    { t: 'box', at: [-4.1,0,-6.3500000000000005], size: [1.5,13,2], slot: 'trim', color: 'b4ac9a' },
    { t: 'box', at: [-4.1,13,-6.3500000000000005], size: [1.8,0.45,2.3], slot: 'trim', color: 'd0c9b8' },
    { t: 'box', at: [-4.1,13,-6.075], size: [1.5,12,1.45], slot: 'trim', color: 'b4ac9a' },
    { t: 'box', at: [-4.1,25,-6.075], size: [1.8,0.45,1.75], slot: 'trim', color: 'd0c9b8' },
    { t: 'box', at: [-4.1,25,-5.800000000000001], size: [1.5,12.5,0.9], slot: 'trim', color: 'b4ac9a' },
    { t: 'box', at: [-4.1,37.5,-5.800000000000001], size: [1.8,0.45,1.2], slot: 'trim', color: 'd0c9b8' },
    { t: 'box', at: [4.7,0,-6.3500000000000005], size: [1.5,13,2], slot: 'trim', color: 'b4ac9a' },
    { t: 'box', at: [4.7,13,-6.3500000000000005], size: [1.8,0.45,2.3], slot: 'trim', color: 'd0c9b8' },
    { t: 'box', at: [4.7,13,-6.075], size: [1.5,12,1.45], slot: 'trim', color: 'b4ac9a' },
    { t: 'box', at: [4.7,25,-6.075], size: [1.8,0.45,1.75], slot: 'trim', color: 'd0c9b8' },
    { t: 'box', at: [4.7,25,-5.800000000000001], size: [1.5,12.5,0.9], slot: 'trim', color: 'b4ac9a' },
    { t: 'box', at: [4.7,37.5,-5.800000000000001], size: [1.8,0.45,1.2], slot: 'trim', color: 'd0c9b8' },
    { t: 'box', at: [-4.75,0,6.3500000000000005], size: [1.5,13,2], slot: 'trim', color: 'b4ac9a' },
    { t: 'box', at: [-4.75,13,6.3500000000000005], size: [1.8,0.45,2.3], slot: 'trim', color: 'd0c9b8' },
    { t: 'box', at: [-4.75,13,6.075], size: [1.5,12,1.45], slot: 'trim', color: 'b4ac9a' },
    { t: 'box', at: [-4.75,25,6.075], size: [1.8,0.45,1.75], slot: 'trim', color: 'd0c9b8' },
    { t: 'box', at: [-4.75,25,5.800000000000001], size: [1.5,12.5,0.9], slot: 'trim', color: 'b4ac9a' },
    { t: 'box', at: [-4.75,37.5,5.800000000000001], size: [1.8,0.45,1.2], slot: 'trim', color: 'd0c9b8' },
    { t: 'box', at: [4,0,6.3500000000000005], size: [1.5,13,2], slot: 'trim', color: 'b4ac9a' },
    { t: 'box', at: [4,13,6.3500000000000005], size: [1.8,0.45,2.3], slot: 'trim', color: 'd0c9b8' },
    { t: 'box', at: [4,13,6.075], size: [1.5,12,1.45], slot: 'trim', color: 'b4ac9a' },
    { t: 'box', at: [4,25,6.075], size: [1.8,0.45,1.75], slot: 'trim', color: 'd0c9b8' },
    { t: 'box', at: [4,25,5.800000000000001], size: [1.5,12.5,0.9], slot: 'trim', color: 'b4ac9a' },
    { t: 'box', at: [4,37.5,5.800000000000001], size: [1.8,0.45,1.2], slot: 'trim', color: 'd0c9b8' },
    { t: 'box', at: [7.95,0,-4.6], size: [2,13,1.5], slot: 'trim', color: 'b4ac9a' },
    { t: 'box', at: [7.95,13,-4.6], size: [2.3,0.45,1.8], slot: 'trim', color: 'd0c9b8' },
    { t: 'box', at: [7.675,13,-4.6], size: [1.45,12,1.5], slot: 'trim', color: 'b4ac9a' },
    { t: 'box', at: [7.675,25,-4.6], size: [1.75,0.45,1.8], slot: 'trim', color: 'd0c9b8' },
    { t: 'box', at: [7.4,25,-4.6], size: [0.9,12.5,1.5], slot: 'trim', color: 'b4ac9a' },
    { t: 'box', at: [7.4,37.5,-4.6], size: [1.2,0.45,1.8], slot: 'trim', color: 'd0c9b8' },
    { t: 'box', at: [7.95,0,4.6], size: [2,13,1.5], slot: 'trim', color: 'b4ac9a' },
    { t: 'box', at: [7.95,13,4.6], size: [2.3,0.45,1.8], slot: 'trim', color: 'd0c9b8' },
    { t: 'box', at: [7.675,13,4.6], size: [1.45,12,1.5], slot: 'trim', color: 'b4ac9a' },
    { t: 'box', at: [7.675,25,4.6], size: [1.75,0.45,1.8], slot: 'trim', color: 'd0c9b8' },
    { t: 'box', at: [7.4,25,4.6], size: [0.9,12.5,1.5], slot: 'trim', color: 'b4ac9a' },
    { t: 'box', at: [7.4,37.5,4.6], size: [1.2,0.45,1.8], slot: 'trim', color: 'd0c9b8' },
    { t: 'clock', mass: 0, edge: 0, y: 34.6, r: 0.9 },
    { t: 'clock', mass: 0, edge: 2, y: 34.6, r: 0.9 },
    { t: 'clock', mass: 0, edge: 1, y: 34.6, r: 0.9 },
    { t: 'clock', mass: 0, edge: 3, y: 34.6, r: 0.9 },
    { t: 'boxes', slot: 'trim', color: 'c8c0ae', at: [[-5.25,0,0,3.2,4.3,0.3,270]] },
    { t: 'boxes', slot: 'door', color: '5a2420', at: [[-5.4,0,0,2.3,3.7,0.2,270]] },
    {
      t: 'rods',
      slot: 'trim',
      color: '303438',
      near: 1,
      lines: [
        [[-5,40.1,-5.2],[6.8,40.1,-5.2],0.06],
        [[-5,38.5,-5.2],[-5,40.1,-5.2],0.04],
        [[-3.314285714285714,38.5,-5.2],[-3.314285714285714,40.1,-5.2],0.04],
        [[-1.6285714285714286,38.5,-5.2],[-1.6285714285714286,40.1,-5.2],0.04],
        [[0.05714285714285783,38.5,-5.2],[0.05714285714285783,40.1,-5.2],0.04],
        [[1.7428571428571429,38.5,-5.2],[1.7428571428571429,40.1,-5.2],0.04],
        [[3.428571428571429,38.5,-5.2],[3.428571428571429,40.1,-5.2],0.04],
        [[5.114285714285716,38.5,-5.2],[5.114285714285716,40.1,-5.2],0.04],
        [[6.8,40.1,-5.2],[6.8,40.1,5.2],0.06],
        [[6.8,38.5,-5.2],[6.8,40.1,-5.2],0.04],
        [[6.8,38.5,-3.7142857142857144],[6.8,40.1,-3.7142857142857144],0.04],
        [[6.8,38.5,-2.2285714285714286],[6.8,40.1,-2.2285714285714286],0.04],
        [[6.8,38.5,-0.7428571428571429],[6.8,40.1,-0.7428571428571429],0.04],
        [[6.8,38.5,0.7428571428571429],[6.8,40.1,0.7428571428571429],0.04],
        [[6.8,38.5,2.2285714285714286],[6.8,40.1,2.2285714285714286],0.04],
        [[6.8,38.5,3.7142857142857144],[6.8,40.1,3.7142857142857144],0.04],
        [[6.8,40.1,5.2],[-5,40.1,5.2],0.06],
        [[6.8,38.5,5.2],[6.8,40.1,5.2],0.04],
        [[5.114285714285714,38.5,5.2],[5.114285714285714,40.1,5.2],0.04],
        [[3.4285714285714284,38.5,5.2],[3.4285714285714284,40.1,5.2],0.04],
        [[1.742857142857142,38.5,5.2],[1.742857142857142,40.1,5.2],0.04],
        [[0.05714285714285694,38.5,5.2],[0.05714285714285694,40.1,5.2],0.04],
        [[-1.628571428571429,38.5,5.2],[-1.628571428571429,40.1,5.2],0.04],
        [[-3.314285714285716,38.5,5.2],[-3.314285714285716,40.1,5.2],0.04],
        [[-5,40.1,5.2],[-5,40.1,-5.2],0.06],
        [[-5,38.5,5.2],[-5,40.1,5.2],0.04],
        [[-5,38.5,3.7142857142857144],[-5,40.1,3.7142857142857144],0.04],
        [[-5,38.5,2.2285714285714286],[-5,40.1,2.2285714285714286],0.04],
        [[-5,38.5,0.7428571428571429],[-5,40.1,0.7428571428571429],0.04],
        [[-5,38.5,-0.7428571428571429],[-5,40.1,-0.7428571428571429],0.04],
        [[-5,38.5,-2.2285714285714286],[-5,40.1,-2.2285714285714286],0.04],
        [[-5,38.5,-3.7142857142857144],[-5,40.1,-3.7142857142857144],0.04],
        [[0.9,38,0],[0.9,44,0],0.08]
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
