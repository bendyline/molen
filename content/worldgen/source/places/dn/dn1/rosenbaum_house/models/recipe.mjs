// Rosenbaum House: Frank Lloyd Wright’s Rosenbaum House in Florence, Alabama: a long low Usonian house of red-brown cypress boards and brick, flat roofs with deep thin eaves, walls of tall glazed doors facing the lawn and a broad brick chimney block.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'rosenbaum_house',
  title: 'Rosenbaum House',
  anchor: [-87.68053779,34.79302728],
  heading: -45,
  description: 'Frank Lloyd Wright’s Rosenbaum House in Florence, Alabama: a long low Usonian house of red-brown cypress boards and brick, flat roofs with deep thin eaves, walls of tall glazed doors facing the lawn and a broad brick chimney block.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 10,
  tone: { wall: '8c5238', wall2: '8a4a38', trim: '8f4f38', roof: '5e5a55', base: '8a4a38', glass: '232c30', door: '6a3a28' },
  mat: { wall: 'wood_vertical', wall2: 'brick', roof: 'membrane', base: 'brick', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { rect: [7.3,-1.2500000000000002,16.6,7.300000000000001,0] },
      h: 2.75,
      floors: 1,
      base: { h: 0.35, out: 0.25, color: '8a4a38' },
      cornice: 'none',
      roof: { type: 'flat' },
      faces: {
        "0": {
          style: 'curtain',
          bay: 0.95,
          w: 0.72,
          h: 0.78,
          sillAt: 0.04,
          frame: '7a3f2a',
          glass: '232c30',
          lights: [1,1],
          surround: 'none'
        }
      }
    },
    {
      of: { rect: [-1.6500000000000001,6.2,7.1,10.6,0] },
      y: 0.02,
      h: 2.75,
      floors: 1,
      base: { h: 0.35, out: 0.25, color: '8a4a38' },
      cornice: 'none',
      roof: { type: 'flat' },
      faces: {
        "1": {
          style: 'curtain',
          bay: 0.95,
          w: 0.72,
          h: 0.78,
          sillAt: 0.04,
          frame: '7a3f2a',
          glass: '232c30',
          lights: [1,1],
          surround: 'none'
        }
      }
    },
    {
      of: { rect: [2.35,11.1,11.3,7.199999999999999,0] },
      y: 0.04,
      h: 2.75,
      floors: 1,
      base: { h: 0.35, out: 0.25, color: '8a4a38' },
      cornice: 'none',
      roof: { type: 'flat' },
      faces: {
        "0": { style: 'ribbon', h: 0.18, sillAt: 0.72, frame: '7a3f2a' },
        "1": {
          style: 'curtain',
          bay: 0.95,
          w: 0.72,
          h: 0.78,
          sillAt: 0.04,
          frame: '7a3f2a',
          glass: '232c30',
          lights: [1,1],
          surround: 'none'
        }
      }
    },
    {
      of: { rect: [-3.85,-9,5.7,10,0] },
      y: 0.06,
      h: 2.75,
      floors: 1,
      base: { h: 0.35, out: 0.25, color: '8a4a38' },
      cornice: 'none',
      roof: { type: 'flat' },
      faces: { "3": { style: 'ribbon', h: 0.18, sillAt: 0.72, frame: '7a3f2a' } }
    },
    {
      of: { rect: [-11.8,-4.45,6.6,5.699999999999999,0] },
      y: 0.08,
      h: 2.5,
      floors: 1,
      base: { h: 0.35, out: 0.25, color: '8a4a38' },
      cornice: 'none',
      roof: { type: 'flat' },
      faces: { "3": { style: 'ribbon', h: 0.18, sillAt: 0.72, frame: '7a3f2a' } }
    },
    {
      of: { rect: [-4.8,-3.15,7.6,8.1,0] },
      h: 3.9,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [7.949999999999999,-1.1,18.9,9.8,0] },
      y: 2.8,
      h: 0.28,
      floors: 1,
      face: 'blank',
      slot: 'trim',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: '5e5a55' }
    },
    {
      of: { rect: [-1.65,6.1000000000000005,9.899999999999999,12.6,0] },
      y: 2.86,
      h: 0.24,
      floors: 1,
      face: 'blank',
      slot: 'trim',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: '5e5a55' }
    },
    {
      of: { rect: [2.6,11.2,13.600000000000001,9.200000000000001,0] },
      y: 2.9,
      h: 0.26,
      floors: 1,
      face: 'blank',
      slot: 'trim',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: '5e5a55' }
    },
    {
      of: { rect: [-3.9,-9.5,8.2,11.8,0] },
      y: 2.82,
      h: 0.26,
      floors: 1,
      face: 'blank',
      slot: 'trim',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: '5e5a55' }
    },
    {
      of: { rect: [-13.9,-4.5,12.2,7.800000000000001,0] },
      y: 2.55,
      h: 0.24,
      floors: 1,
      face: 'blank',
      slot: 'trim',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: '5e5a55' }
    },
    {
      of: { rect: [-4.7,-3.2,9.799999999999999,9.6,0] },
      y: 3.95,
      h: 0.26,
      floors: 1,
      face: 'blank',
      slot: 'trim',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: '5e5a55' }
    }
  ],
  parts: [
    { t: 'box', at: [-5.6,0,-3.4], size: [3.6,6,1.6], slot: 'wall2', color: '8a4a38' },
    { t: 'fins', mass: 0, edge: 0, bay: 0.95, w: 0.1, d: 0.16, y: 0.35, h: 2.35, color: '8f4f38' },
    { t: 'fins', mass: 1, edge: 1, bay: 0.95, w: 0.1, d: 0.16, y: 0.35, h: 2.35, color: '8f4f38' },
    { t: 'fins', mass: 2, edge: 1, bay: 0.95, w: 0.1, d: 0.16, y: 0.35, h: 2.35, color: '8f4f38' },
    { t: 'bands', mass: 0, ys: [0.75,1.2,1.65,2.1], h: 0.05, out: 0.03, color: '6f3d28', edges: [1,2,3], near: 2 },
    { t: 'bands', mass: 1, ys: [0.75,1.2,1.65,2.1], h: 0.05, out: 0.03, color: '6f3d28', edges: [0,2,3], near: 2 },
    { t: 'bands', mass: 2, ys: [0.75,1.2,1.65,2.1], h: 0.05, out: 0.03, color: '6f3d28', edges: [2,3], near: 2 },
    { t: 'bands', mass: 3, ys: [0.75,1.2,1.65,2.1], h: 0.05, out: 0.03, color: '6f3d28', edges: [0,1,2,3], near: 2 },
    { t: 'bands', mass: 4, ys: [0.75,1.2,1.65,2.1], h: 0.05, out: 0.03, color: '6f3d28', edges: [0,1,2,3], near: 2 },
    { t: 'box', at: [-19,0,-7.6], size: [0.7,2.54,0.7], color: '8a4a38' },
    { t: 'box', at: [9.5,0,11.5], size: [0.45,0.52,3], color: '94523e' },
    { t: 'box', at: [9.95,0,11.5], size: [0.45,0.4,3], color: '94523e' },
    { t: 'box', at: [10.4,0,11.5], size: [0.45,0.28,3], color: '94523e' },
    { t: 'box', at: [10.85,0,11.5], size: [0.45,0.16000000000000003,3], color: '94523e' }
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
