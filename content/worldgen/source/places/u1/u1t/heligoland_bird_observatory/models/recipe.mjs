// Heligoland Bird Observatory: The bird research institute in Wilhelmshaven: an old red brick wing with a red tiled roof and rows of dormers, joined to a flat-roofed new wing clad in blue-grey and orange panels.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'heligoland_bird_observatory',
  title: 'Heligoland Bird Observatory',
  anchor: [8.10841721,53.56437612],
  heading: 64.44,
  description: 'The bird research institute in Wilhelmshaven: an old red brick wing with a red tiled roof and rows of dormers, joined to a flat-roofed new wing clad in blue-grey and orange panels.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -29.8,
    z: -17.7,
    step: 6,
    nx: 11,
    h: [1.4,1.1,0.8,0.6,0.4,0.1,-0.1,-0.3,-0.4,-0.6,-0.8,1.3,1.1,0.8,0.6,0.3,0.1,-0.2,-0.3,-0.5,-0.7,-0.9,1.2,1,0.7,0.5,0.3,0,-0.2,-0.4,-0.5,-0.7,-0.9,1.1,0.9,0.6,0.4,0.2,0,-0.2,-0.5,-0.6,-0.8,-0.9,1.1,0.8,0.6,0.4,0.2,0,-0.3,-0.5,-0.7,-0.8,-1,1,0.8,0.5,0.4,0.2,-0.1,-0.3,-0.5,-0.7,-0.9,-1,1,0.8,0.5,0.4,0.1,-0.1,-0.3,-0.5,-0.7,-0.9,-1]
  }
};

const design = {
  tone: { wall: '8e4c3a', wall2: 'aab6bc', trim: 'e8e4da', roof: 'a8503c', base: '6a4438', glass: '2c3c48', door: '3a3430' },
  mat: { wall: 'brick', wall2: 'concrete_panel', roof: 'tile_ceramic', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { ring: [[-25.5,-13],[9.7,-13.2],[9.7,-1.1],[-25.6,1.9]], holes: [] },
      h: 6.6,
      floors: 2,
      face: { style: 'georgian', bay: 3.2, w: 1.3, h: 0.55, lights: [2,2], frame: 'f0ece0' },
      base: { h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, dir: 0, over: 0.5 }
    },
    {
      of: {
        ring: [[9.7,-1.1],[12.2,14.1],[17.1,13.7],[16.5,7.7],[19,7.3],[18.9,4.7],[25.9,4.4],[25.9,-7.1],[20.8,-7.1],[21.2,-9.5],[16.1,-9.2],[15.7,-13.3],[9.7,-13.2]],
        holes: []
      },
      h: 7,
      floors: 2,
      slot: 'wall2',
      face: { style: 'modern', bay: 3.4, w: 1.6, h: 0.55 },
      cornice: 'band',
      corniceColor: '3c4246',
      roof: { type: 'flat', parapet: 0.4, color: '6e7276', coping: '3c4246' }
    }
  ],
  parts: [
    { t: 'dormers', mass: 0, edge: 2, n: 6, w: 1.8, h: 1.5, roof: 'shed' },
    { t: 'dormers', mass: 0, edge: 0, n: 6, w: 1.8, h: 1.5, roof: 'shed' },
    { t: 'chimneys', at: [[-18,-5.6,14,0.9,1],[-2,-6,14,0.9,1]], color: '8e4c3a' },
    { t: 'relief', mass: 1, edge: 0, u: 0.0625, w: 1.7, y: 3.7, h: 3.1, d: 0.09, color: '4a6478' },
    { t: 'relief', mass: 1, edge: 0, u: 0.1875, w: 1.7, y: 0.2, h: 3.1, d: 0.09, color: '7d96a8' },
    { t: 'relief', mass: 1, edge: 0, u: 0.3125, w: 1.7, y: 3.7, h: 3.1, d: 0.09, color: '93aab8' },
    { t: 'relief', mass: 1, edge: 0, u: 0.4375, w: 1.7, y: 0.2, h: 3.1, d: 0.09, color: '5c7a8c' },
    { t: 'relief', mass: 1, edge: 0, u: 0.5625, w: 1.7, y: 3.7, h: 3.1, d: 0.09, color: '4a6478' },
    { t: 'relief', mass: 1, edge: 0, u: 0.6875, w: 1.7, y: 0.2, h: 3.1, d: 0.09, color: '7d96a8' },
    { t: 'relief', mass: 1, edge: 0, u: 0.8125, w: 1.7, y: 3.7, h: 3.1, d: 0.09, color: '93aab8' },
    { t: 'relief', mass: 1, edge: 0, u: 0.9375, w: 1.7, y: 0.2, h: 3.1, d: 0.09, color: '5c7a8c' },
    { t: 'relief', mass: 1, edge: 1, u: 0.16666666666666666, w: 1.5, y: 3.7, h: 3.1, d: 0.09, color: '4a6478' },
    { t: 'relief', mass: 1, edge: 1, u: 0.5, w: 1.5, y: 0.2, h: 3.1, d: 0.09, color: '7d96a8' },
    { t: 'relief', mass: 1, edge: 1, u: 0.8333333333333334, w: 1.5, y: 3.7, h: 3.1, d: 0.09, color: '93aab8' },
    { t: 'relief', mass: 1, edge: 2, u: 0.0625, w: 0.55, y: 3.7, h: 3.1, d: 0.09, color: '4a6478' },
    { t: 'relief', mass: 1, edge: 2, u: 0.1875, w: 0.55, y: 0.2, h: 3.1, d: 0.09, color: '7d96a8' },
    { t: 'relief', mass: 1, edge: 2, u: 0.3125, w: 0.55, y: 3.7, h: 3.1, d: 0.09, color: '93aab8' },
    { t: 'relief', mass: 1, edge: 2, u: 0.4375, w: 0.55, y: 0.2, h: 3.1, d: 0.09, color: '5c7a8c' },
    { t: 'relief', mass: 1, edge: 2, u: 0.5625, w: 0.55, y: 3.7, h: 3.1, d: 0.09, color: '4a6478' },
    { t: 'relief', mass: 1, edge: 2, u: 0.6875, w: 0.55, y: 0.2, h: 3.1, d: 0.09, color: '7d96a8' },
    { t: 'relief', mass: 1, edge: 2, u: 0.8125, w: 0.55, y: 3.7, h: 3.1, d: 0.09, color: '93aab8' },
    { t: 'relief', mass: 1, edge: 2, u: 0.9375, w: 0.55, y: 0.2, h: 3.1, d: 0.09, color: '5c7a8c' },
    { t: 'relief', mass: 1, edge: 4, u: 0.5, w: 2.2, y: 0.2, h: 3.1, d: 0.09, color: 'd89a3c' },
    { t: 'relief', mass: 1, edge: 5, u: 0.5, w: 2.2, y: 0.2, h: 3.1, d: 0.09, color: 'e8b860' },
    { t: 'relief', mass: 1, edge: 6, u: 0.1, w: 1.2, y: 0.2, h: 3.1, d: 0.09, color: 'c07a30' },
    { t: 'relief', mass: 1, edge: 6, u: 0.3, w: 1.2, y: 3.7, h: 3.1, d: 0.09, color: 'e6c888' },
    { t: 'relief', mass: 1, edge: 6, u: 0.5, w: 1.2, y: 0.2, h: 3.1, d: 0.09, color: 'd89a3c' },
    { t: 'relief', mass: 1, edge: 6, u: 0.7, w: 1.2, y: 3.7, h: 3.1, d: 0.09, color: 'e8b860' },
    { t: 'relief', mass: 1, edge: 6, u: 0.9, w: 1.2, y: 0.2, h: 3.1, d: 0.09, color: 'c07a30' },
    { t: 'door', mass: 0, edge: 2, u: 0.3, w: 1.6, h: 2.6 }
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
