// Kokawa-dera: The main hall of Kokawa-dera: a very large hall of dark weathered timber under two tiers of grey tile roof, the upper one hip-and-gable, with a stair porch under a gable and a curved eave at the front, on a stone platform with a railed veranda.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kokawa_dera',
  title: 'Kokawa-dera',
  anchor: [135.4059192,34.2809521],
  heading: 2,
  description: 'The main hall of Kokawa-dera: a very large hall of dark weathered timber under two tiers of grey tile roof, the upper one hip-and-gable, with a stair porch under a gable and a curved eave at the front, on a stone platform with a railed veranda.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: {
    wall: '5a4236',
    wall2: 'e6e0d2',
    trim: '7a3a2c',
    roof: '62666a',
    roof2: '62666a',
    base: 'a89f8e',
    door: '3a2a22',
    glass: '241c18'
  },
  mat: { wall: 'wood_vertical', roof: 'tile_ceramic', base: 'stone_granite', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { rect: [0,-1.6,35,31,0] },
      h: 1.2,
      floors: 1,
      face: 'blank',
      slot: 'base',
      roof: { type: 'flat' },
      cornice: 'none',
      base: false
    },
    {
      of: { rect: [0,-2.6,27.6,23,0] },
      y: 1.2,
      h: 5.6,
      floors: 1,
      face: { style: 'shoji', bay: 3.4, w: 2.4, h: 0.66, frame: '8a6a50', glass: '2a201a' },
      pilasters: { bay: 3.4, w: 0.45, d: 0.25, color: '8a4432' },
      cornice: 'none',
      roof: { type: 'hip', pitch: 27, over: 3.4 }
    },
    {
      of: { rect: [0,-3.4,20.4,15,0] },
      y: 6.8,
      h: 5.6,
      floors: 1,
      face: { style: 'slits', bay: 2.9, w: 1.5, h: 0.4, sillAt: 0.5 },
      pilasters: { bay: 2.9, w: 0.35, d: 0.2, color: '8a4432' },
      cornice: 'corbel',
      corniceScale: 1.6,
      roof: { type: 'irimoya', pitch: 36, over: 3.4, gablet: 0.5, dir: 0 }
    }
  ],
  parts: [
    {
      t: 'veranda',
      mass: 1,
      edges: 'all',
      depth: 2.2,
      h: 3.9,
      bay: 3.4,
      r: 0.2,
      beam: 0.35,
      color: '8a4432',
      roof: 0,
      rail: 0.9
    },
    { t: 'gable', mass: 1, edge: 0, w: 11.4, h: 0.4, rise: 4.6, out: 3.2, window: false },
    { t: 'box', at: [-4.4,1.2,14.6], size: [0.45,3.4,0.45], color: '8a4432', deg: 0 },
    { t: 'box', at: [4.4,1.2,14.6], size: [0.45,3.4,0.45], color: '8a4432', deg: 0 },
    {
      t: 'sheet',
      color: '62666a',
      faces: [
        [[-6,4.3,15.4],[-3.6,4.6,15.4],[-3.6,4.6,11.6],[-6,4.3,11.6]],
        [[-6,4,11.6],[-3.6,4.3,11.6],[-3.6,4.3,15.4],[-6,4,15.4]],
        [[-6,4,15.4],[-3.6,4.3,15.4],[-3.6,4.6,15.4],[-6,4.3,15.4]]
      ]
    },
    {
      t: 'sheet',
      color: '62666a',
      faces: [
        [[-3.6,4.6,15.4],[-1.8,5.5,15.4],[-1.8,5.5,11.6],[-3.6,4.6,11.6]],
        [[-3.6,4.3,11.6],[-1.8,5.2,11.6],[-1.8,5.2,15.4],[-3.6,4.3,15.4]],
        [[-3.6,4.3,15.4],[-1.8,5.2,15.4],[-1.8,5.5,15.4],[-3.6,4.6,15.4]]
      ]
    },
    {
      t: 'sheet',
      color: '62666a',
      faces: [
        [[-1.8,5.5,15.4],[0,5.9,15.4],[0,5.9,11.6],[-1.8,5.5,11.6]],
        [[-1.8,5.2,11.6],[0,5.6000000000000005,11.6],[0,5.6000000000000005,15.4],[-1.8,5.2,15.4]],
        [[-1.8,5.2,15.4],[0,5.6000000000000005,15.4],[0,5.9,15.4],[-1.8,5.5,15.4]]
      ]
    },
    {
      t: 'sheet',
      color: '62666a',
      faces: [
        [[0,5.9,15.4],[1.8,5.5,15.4],[1.8,5.5,11.6],[0,5.9,11.6]],
        [[0,5.6000000000000005,11.6],[1.8,5.2,11.6],[1.8,5.2,15.4],[0,5.6000000000000005,15.4]],
        [[0,5.6000000000000005,15.4],[1.8,5.2,15.4],[1.8,5.5,15.4],[0,5.9,15.4]]
      ]
    },
    {
      t: 'sheet',
      color: '62666a',
      faces: [
        [[1.8,5.5,15.4],[3.6,4.6,15.4],[3.6,4.6,11.6],[1.8,5.5,11.6]],
        [[1.8,5.2,11.6],[3.6,4.3,11.6],[3.6,4.3,15.4],[1.8,5.2,15.4]],
        [[1.8,5.2,15.4],[3.6,4.3,15.4],[3.6,4.6,15.4],[1.8,5.5,15.4]]
      ]
    },
    {
      t: 'sheet',
      color: '62666a',
      faces: [
        [[3.6,4.6,15.4],[6,4.3,15.4],[6,4.3,11.6],[3.6,4.6,11.6]],
        [[3.6,4.3,11.6],[6,4,11.6],[6,4,15.4],[3.6,4.3,15.4]],
        [[3.6,4.3,15.4],[6,4,15.4],[6,4.3,15.4],[3.6,4.6,15.4]]
      ]
    },
    { t: 'steps', mass: 0, edge: 0, w: 10, h: 1.2, out: 3.6, n: 7, color: 'a89f8e' },
    { t: 'ridge', at: [0,-3.4], deg: 0, w: 12.4, y: 17.2, h: 1, color: '50545a', tail: true },
    { t: 'relief', mass: 2, edge: 0, w: 2.6, y: 3.2, h: 1.3, d: 0.3, color: '2f4a3a' }
  ],
  eastern: 'jp',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
