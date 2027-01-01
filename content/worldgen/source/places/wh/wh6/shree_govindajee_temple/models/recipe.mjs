// Shree Govindajee Temple: Shree Govindajee Temple in Imphal: a white sanctuary on a plinth with three arched doorways, an ornate pierced parapet and two bright golden domes side by side, facing a large yellow arcaded hall under tiled roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'shree_govindajee_temple',
  title: 'Shree Govindajee Temple',
  anchor: [93.9485495,24.7977551],
  heading: 12,
  description: 'Shree Govindajee Temple in Imphal: a white sanctuary on a plinth with three arched doorways, an ornate pierced parapet and two bright golden domes side by side, facing a large yellow arcaded hall under tiled roofs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[15.11,-21.53],[14.95,-26.21],[-5.25,-26.07],[-5.09,-21.39],[-13.91,-21.18],[-13.79,-15.39],[-24.32,-15.37],[-23.8,18.33],[-13.33,18.05],[-13.27,23.57],[24.05,23.12],[23.67,-21.68]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: {
    wall: 'f1ece0',
    trim: 'fbf7ee',
    roof: '9a5844',
    base: 'cfc6b4',
    glass: '3a2a24',
    door: '4a2a20',
    wall2: 'e2bc68',
    gold: 'f0b92c'
  },
  mat: { wall: 'stucco', wall2: 'stucco', roof: 'tile_flat', trim: 'stucco' },
  masses: [
    {
      of: { rect: [-44.5,1.4,17,23,0] },
      h: 1.3,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-45.5,1.4,13.6,20,0] },
      y: 1.3,
      h: 6,
      floors: 1,
      face: { style: 'arched', bay: 3.4, w: 1.6, h: 0.7, sillAt: 0.05 },
      faces: { "1": 'blank' },
      base: false,
      cornice: 'classical',
      dentils: true,
      roof: { type: 'flat', parapet: 1.1 }
    },
    {
      of: { rect: [-46.5,1.4,9.6,17,0] },
      y: 7.3,
      h: 1.8,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: 'plan',
      h: 5.2,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 4, w: 2.7, h: 0.76, sillAt: 0, head: 'pointed' },
      base: { h: 0.6, out: 0.15 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 30, over: 1.2, top: 8.8 }
    },
    {
      of: { rect: [5,0,24,32,0] },
      y: 8,
      h: 2.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 3.4, w: 1.6, h: 0.65 },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 26, over: 1.2 }
    }
  ],
  parts: [
    {
      t: 'dome',
      at: [-46.5,-4.6],
      y: 9.1,
      r: 3.7,
      drum: 0.9,
      rise: 4.3,
      shape: 'pointed',
      ribs: 20,
      ribColor: 'd99a1c',
      dome: 'f4bd2c',
      roofSlot: 'wall',
      wins: 0,
      finial: 'spire',
      finialH: 2.8
    },
    { t: 'turned', at: [-46.5,-4.6], layers: [[15.2,0.05],[15.55,0.75],[15.9,0.05]], color: 'f0b92c' },
    {
      t: 'dome',
      at: [-46.5,7.4],
      y: 9.1,
      r: 3.7,
      drum: 0.9,
      rise: 4.3,
      shape: 'pointed',
      ribs: 20,
      ribColor: 'd99a1c',
      dome: 'f4bd2c',
      roofSlot: 'wall',
      wins: 0,
      finial: 'spire',
      finialH: 2.8
    },
    { t: 'turned', at: [-46.5,7.4], layers: [[15.2,0.05],[15.55,0.75],[15.9,0.05]], color: 'f0b92c' },
    { t: 'colonnade', mass: 1, edge: 1, depth: 2.6, h: 4.6, bay: 3.2, r: 0.28, beam: 0.5, roof: 0 },
    {
      t: 'arcade',
      mass: 1,
      edge: 1,
      depth: 0,
      thick: 0.4,
      h: 5.2,
      bay: 5.4,
      w: 3.6,
      open: 4.4,
      head: 'pointed',
      roof: 0,
      color: 'f1ece0'
    },
    { t: 'finial', at: [-38.9,-8.6], y: 8.4, h: 1, color: 'fbf7ee' },
    { t: 'finial', at: [-38.9,-6.1], y: 8.4, h: 1, color: 'fbf7ee' },
    { t: 'finial', at: [-38.9,-3.5999999999999996], y: 8.4, h: 1, color: 'fbf7ee' },
    { t: 'finial', at: [-38.9,-1.0999999999999996], y: 8.4, h: 1, color: 'fbf7ee' },
    { t: 'finial', at: [-38.9,1.4000000000000004], y: 8.4, h: 1, color: 'fbf7ee' },
    { t: 'finial', at: [-38.9,3.9000000000000004], y: 8.4, h: 1, color: 'fbf7ee' },
    { t: 'finial', at: [-38.9,6.4], y: 8.4, h: 1, color: 'fbf7ee' },
    { t: 'finial', at: [-38.9,8.9], y: 8.4, h: 1, color: 'fbf7ee' },
    { t: 'finial', at: [-38.9,11.4], y: 8.4, h: 1, color: 'fbf7ee' },
    { t: 'steps', mass: 0, edge: 1, n: 5, w: 8, h: 1.3, out: 2.4 }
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
