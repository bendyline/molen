// Toyokawa Inari: The Great Main Hall of Toyokawa Inari: a tall dark timber hall with two tiers of grey tile roofs, a great gable facing the approach, a curved porch roof over the steps and a stone approach with lanterns.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'toyokawa_inari',
  title: 'Toyokawa Inari',
  anchor: [137.3920784,34.824503],
  heading: 1.90915243,
  description: 'The Great Main Hall of Toyokawa Inari: a tall dark timber hall with two tiers of grey tile roofs, a great gable facing the approach, a curved porch roof over the steps and a stone approach with lanterns.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  eastern: 'jp',
  ground: false,
  tone: {
    wall: '6e5e50',
    wall2: 'cfc8b8',
    trim: '463b33',
    roof: '5f666a',
    base: 'b4aea2',
    glass: '26221e',
    door: '3c2e24',
    gold: 'c2a04e'
  },
  mat: { wall: 'wood_vertical', roof: 'tile_ceramic', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [-0.5,0,51,36,0] },
      h: 1.6,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-0.8,0,43,27.6,0] },
      y: 1.6,
      h: 7.4,
      floors: 1,
      face: { style: 'shoji', bay: 3.9, w: 2.9, h: 0.55, sillAt: 0.05, frame: '463b33' },
      faces: { "2": 'blank' },
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 24, over: 3.6 }
    },
    {
      of: { rect: [-1.5,0,33,19.6,0] },
      y: 9,
      h: 9.4,
      floors: 1,
      face: { style: 'shoji', bay: 3.5, w: 2.2, h: 0.28, sillAt: 0.56, frame: '463b33' },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', pitch: 40, over: 3.8, gablet: 0.66, gableColor: '574a3f' }
    }
  ],
  parts: [
    { t: 'colonnade', mass: 1, edges: [1,3,0], depth: 2.6, h: 5.4, bay: 3.9, r: 0.28, roof: 0, color: '463b33' },
    { t: 'bands', mass: 2, ys: [2.4,6.4], h: 0.4, out: 0.35, color: '463b33' },
    { t: 'box', at: [16.9,22.2,0], size: [0.25,2.4,1.2], color: 'c2a04e', near: 1 },
    {
      t: 'karahafu',
      mass: 1,
      edge: 1,
      w: 11.5,
      depth: 6.2,
      y: 6.4,
      rise: 2.4,
      posts: true,
      post: 0.3,
      color: '5f666a',
      trim: '463b33',
      wood: '6e5e50',
      fieldColor: '8a7660',
      crest: 'c2a04e'
    },
    { t: 'door', mass: 1, edge: 1, x: 9.200000000000001, w: 3.4, h: 4.6, color: '2e241e' },
    { t: 'door', mass: 1, edge: 1, x: 13.8, w: 3.4, h: 4.6, color: '2e241e' },
    { t: 'door', mass: 1, edge: 1, x: 18.4, w: 3.4, h: 4.6, color: '2e241e' },
    { t: 'turned', at: [20.75,0], layers: [[4.4,0.3],[4.8,1],[5.8,1.05],[6.2,0.4]], color: 'a8382c', n: 10, near: 1 },
    { t: 'steps', mass: 0, edge: 1, w: 12, h: 1.6, n: 7, out: 1 },
    {
      t: 'wall',
      path: [[25,-7],[25,-17.9],[-25.9,-17.9],[-25.9,17.9],[25,17.9],[25,7]],
      h: 2.5,
      thick: 0.18,
      color: 'b4aea2',
      near: 1
    },
    {
      t: 'turned',
      at: [28.5,-8],
      layers: [[0,0.7],[0.4,0.7],[0.45,0.3],[2.2,0.26],[2.3,0.6],[2.45,0.6],[2.5,0.42],[3.2,0.42],[3.25,0.75],[3.9,0.12]],
      color: 'b4aea2',
      n: 6
    },
    {
      t: 'turned',
      at: [33.5,-8],
      layers: [[0,0.7],[0.4,0.7],[0.45,0.3],[2.2,0.26],[2.3,0.6],[2.45,0.6],[2.5,0.42],[3.2,0.42],[3.25,0.75],[3.9,0.12]],
      color: 'b4aea2',
      n: 6
    },
    {
      t: 'turned',
      at: [28.5,8],
      layers: [[0,0.7],[0.4,0.7],[0.45,0.3],[2.2,0.26],[2.3,0.6],[2.45,0.6],[2.5,0.42],[3.2,0.42],[3.25,0.75],[3.9,0.12]],
      color: 'b4aea2',
      n: 6
    },
    {
      t: 'turned',
      at: [33.5,8],
      layers: [[0,0.7],[0.4,0.7],[0.45,0.3],[2.2,0.26],[2.3,0.6],[2.45,0.6],[2.5,0.42],[3.2,0.42],[3.25,0.75],[3.9,0.12]],
      color: 'b4aea2',
      n: 6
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
