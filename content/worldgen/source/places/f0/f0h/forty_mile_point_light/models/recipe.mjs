// Forty Mile Point Light: Forty Mile Point Light on Lake Huron: a red brick two-family keepers’ house with a dark red roof, gabled dormers and end chimneys, and a square white tower with black lantern rising from the middle of its lake front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'forty_mile_point_light',
  title: 'Forty Mile Point Light',
  anchor: [-83.9136647,45.4861712],
  heading: 21.801,
  description: 'Forty Mile Point Light on Lake Huron: a red brick two-family keepers’ house with a dark red roof, gabled dormers and end chimneys, and a square white tower with black lantern rising from the middle of its lake front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: '9c4a39', wall2: 'f1f0ea', trim: 'e9e6dc', roof: '7c302a', base: 'b8ac98', glass: '34414a', door: '3f5a4a' },
  mat: { wall: 'brick', wall2: 'brick', trim: 'wood_painted_lap', roof: 'shingle_asphalt', base: 'stone_limestone' },
  masses: [
    {
      of: { ring: [[-8.8,-4.9],[-8.8,3.6],[8.4,4.1],[8.6,-4.3]] },
      h: 5.7,
      floors: 2,
      face: { style: 'cottage', bay: 3.1, w: 1.05, h: 0.55, lights: [2,2], surround: 'lintel', trim: 'd8d0c0' },
      base: { h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 36, dir: 1.5, over: 0.45, verge: 'board', maxGable: 12 }
    },
    {
      of: { rect: [0,4.9,11.3,2.4,1] },
      h: 3.6,
      floors: 1,
      face: { style: 'cottage', bay: 2.6, w: 0.9, h: 0.5, lights: [2,2], surround: 'lintel', trim: 'd8d0c0' },
      base: { h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'shed', pitch: 20, down: 90, over: 0.2 }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,-5],
      h: 12.6,
      r: 2,
      top: 1.85,
      n: 4,
      curve: 0,
      color: 'f1f0ea',
      door: { deg: 180, w: 1, h: 2.2, color: '3f5a4a' },
      windows: false,
      gallery: { out: 0.55, style: 'corbel', color: 'e6e4dc' },
      lantern: { r: 1.25, h: 1.6, sill: 0.45, n: 8, color: '1f2226', roof: '1f2226', top: 'dome', rise: 0.9 }
    },
    { t: 'boxes', slot: 'trim', color: 'd2cfc4', at: [[0,3.0500000000000003,-6.87,1.55,1.75,0.16,180]] },
    {
      t: 'boxes',
      slot: 'glass',
      color: '34414a',
      at: [[-0.34,3.2,-6.93,0.55,1.4,0.16,180],[0.34,3.2,-6.93,0.55,1.4,0.16,180]]
    },
    { t: 'boxes', slot: 'trim', color: 'd2cfc4', at: [[0,6.449999999999999,-6.87,1.55,1.75,0.16,180]] },
    {
      t: 'boxes',
      slot: 'glass',
      color: '34414a',
      at: [[-0.34,6.6,-6.93,0.55,1.4,0.16,180],[0.34,6.6,-6.93,0.55,1.4,0.16,180]]
    },
    { t: 'boxes', slot: 'trim', color: 'd2cfc4', at: [[0,9.65,-6.87,1.55,1.75,0.16,180]] },
    {
      t: 'boxes',
      slot: 'glass',
      color: '34414a',
      at: [[-0.34,9.8,-6.93,0.55,1.4,0.16,180],[0.34,9.8,-6.93,0.55,1.4,0.16,180]]
    },
    { t: 'box', at: [-5,5.7,-4.05], size: [2.3,1.7,1.9], slot: 'wall2' },
    {
      t: 'boxes',
      slot: 'glass',
      color: '34414a',
      at: [[-5.45,5.95,-5.02,0.7,1.15,0.14,180],[-4.55,5.95,-5.02,0.7,1.15,0.14,180]]
    },
    { t: 'sheet', slot: 'trim', color: 'e9e6dc', faces: [[[-3.6,7.4,-5.1],[-6.4,7.4,-5.1],[-5,8.6,-5.1]]] },
    {
      t: 'sheet',
      slot: 'roof',
      faces: [
        [[-6.45,7.38,-5.2],[-5,8.66,-5.2],[-5,8.66,-2],[-6.45,7.38,-3]],
        [[-5,8.66,-5.2],[-3.55,7.38,-5.2],[-3.55,7.38,-3],[-5,8.66,-2]]
      ]
    },
    { t: 'box', at: [-4.1,2.75,-5.2], size: [1.9,0.18,1.3], slot: 'trim' },
    { t: 'box', at: [5,5.7,-4.05], size: [2.3,1.7,1.9], slot: 'wall2' },
    {
      t: 'boxes',
      slot: 'glass',
      color: '34414a',
      at: [[4.55,5.95,-5.02,0.7,1.15,0.14,180],[5.45,5.95,-5.02,0.7,1.15,0.14,180]]
    },
    { t: 'sheet', slot: 'trim', color: 'e9e6dc', faces: [[[6.4,7.4,-5.1],[3.6,7.4,-5.1],[5,8.6,-5.1]]] },
    {
      t: 'sheet',
      slot: 'roof',
      faces: [
        [[3.55,7.38,-5.2],[5,8.66,-5.2],[5,8.66,-2],[3.55,7.38,-3]],
        [[5,8.66,-5.2],[6.45,7.38,-5.2],[6.45,7.38,-3],[5,8.66,-2]]
      ]
    },
    { t: 'box', at: [4.1,2.75,-5.2], size: [1.9,0.18,1.3], slot: 'trim' },
    { t: 'door', mass: 0, edge: 3, u: 0.24, w: 1.05, h: 2.3 },
    { t: 'door', mass: 0, edge: 3, u: 0.76, w: 1.05, h: 2.3 },
    { t: 'chimneys', at: [[-7.2,-0.4,10.6,0.9,0.7,1.5],[7.2,0,10.6,0.9,0.7,1.5]], color: '8c4032', potColor: '4a3a34' }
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
