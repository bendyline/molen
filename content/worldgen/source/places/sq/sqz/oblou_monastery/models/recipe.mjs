// Oblou Monastery: The monastery of Panagia Oblou in the hills above Patras, founded in 1189 and rebuilt after several fires: two-storey stone ranges with tile roofs closed around a court, and the cross-shaped church with its small tiled dome in the middle.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'oblou_monastery',
  title: 'Oblou Monastery',
  anchor: [21.7739918,38.1728409],
  heading: 82,
  description: 'The monastery of Panagia Oblou in the hills above Patras, founded in 1189 and rebuilt after several fires: two-storey stone ranges with tile roofs closed around a court, and the cross-shaped church with its small tiled dome in the middle.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[20.26,20.03],[21.17,-20.13],[-17.61,-20.84],[-18.28,19.36]],
      holes: [[[-11.03,11.61],[11.68,11.96],[11.99,-12.18],[-10.72,-12.52]]]
    },
    { ring: [[5.79,8.29],[6.02,-6.85],[-5.3,-7.26],[-5.79,8.08]] }
  ],
  parts: [],
  ground: {
    x: -22.4,
    z: -24.9,
    step: 6,
    nx: 9,
    h: [5.6,4.9,4.4,4,3.7,3.5,3.3,3.3,3.3,4.8,4.1,3.6,3.1,2.8,2.6,2.4,2.3,2.3,4,3.3,2.8,2.2,1.9,1.6,1.4,1.3,1.3,3.1,2.5,1.9,1.4,1,0.6,0.4,0.3,0.2,2.4,1.7,1,0.5,0,-0.4,-0.6,-0.7,-0.8,1.6,0.8,0.1,-0.5,-0.9,-1.4,-1.5,-1.6,-1.6,0.6,-0.1,-0.9,-1.4,-1.9,-2.4,-2.4,-2.5,-2.4,-0.5,-1.3,-2,-2.6,-3,-3.4,-3.5,-3.5,-3.3,-1.6,-2.4,-3.1,-3.7,-4.1,-4.5,-4.5,-4.5,-4.3,-2.5,-3.3,-4.1,-4.7,-5.2,-5.5,-5.5,-5.6,-5.3]
  }
};

const design = {
  front: 0,
  tone: {
    wall: 'b8a88c',
    wall2: 'e3d8c0',
    roof: 'a85a3c',
    trim: 'cfc4ac',
    base: '9a8d76',
    glass: '3b3d3c',
    door: '6a4a34',
    metal: 'c8a04a'
  },
  mat: { wall: 'stone_drywall', wall2: 'plaster_lime', roof: 'tile_ceramic', base: 'stone_drywall' },
  masses: [
    {
      of: 'plan',
      h: 6.4,
      floors: 2,
      face: { style: 'cottage', bay: 3.4, w: 0.95, h: 0.46, head: 'flat', lights: [2,2], frame: '6a4a34', surround: 'lintel' },
      courtFace: { style: 'cottage', bay: 3.2, w: 1.1, h: 0.55, head: 'round', lights: [2,2], frame: '6a4a34', surround: 'none' },
      base: { h: 0.6, out: 0.08 },
      cornice: 'none',
      roof: { type: 'hip', pitch: 24, over: 0.55 }
    },
    {
      of: 'plan:1',
      slot: 'wall2',
      h: 5.8,
      face: { style: 'arched', bay: 3.8, w: 0.8, h: 0.42, head: 'round' },
      base: { h: 0.5, out: 0.08 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.4 }
    },
    {
      of: { rect: [0,0.4,11.9,5.2,0] },
      slot: 'wall2',
      h: 7.4,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 0, pitch: 26, over: 0.35 }
    },
    {
      of: { rect: [0,0.4,5.2,15.8,0] },
      slot: 'wall2',
      h: 7.4,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 26, over: 0.35 }
    }
  ],
  parts: [
    {
      t: 'cupola',
      at: [0,0.4],
      r: 2.35,
      drum: 2.2,
      y: 8,
      rise: 1.5,
      n: 8,
      wins: 8,
      shape: 'dome',
      dome: 'a85a3c',
      roofSlot: 'roof',
      color: 'e3d8c0',
      lantern: false
    },
    {
      t: 'boxes',
      slot: 'metal',
      color: 'c8a04a',
      near: 1,
      at: [[0,11.55,0.4,0.14,1.4,0.14,0],[0,12.3,0.4,0.8,0.14,0.14,0]]
    },
    { t: 'window', mass: 3, edge: 0, y: 3.9, w: 1, h: 2, head: 'round' },
    { t: 'window', mass: 2, edge: 1, y: 3.9, w: 1, h: 2, head: 'round' },
    { t: 'window', mass: 2, edge: 3, y: 3.9, w: 1, h: 2, head: 'round' },
    { t: 'door', mass: 3, edge: 0, w: 1.5, h: 2.4, head: 'round' },
    { t: 'chimneys', at: [[-12,15.5,9.6,0.8,0.8,0],[13,-14,9.6,0.8,0.8,0],[15.5,6,9.6,0.8,0.8,0]], near: 1 }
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
