// Glasmuseet Ebeltoft: Glass museum on the Ebeltoft harbour: the old customs house with its red hipped tile roof joined to a long white modern wing with a glazed entrance, flags and a glass pavilion with a white shaft.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'glasmuseet_ebeltoft',
  title: 'Glasmuseet Ebeltoft',
  anchor: [10.67404844,56.1972],
  heading: -74.932,
  description: 'Glass museum on the Ebeltoft harbour: the old customs house with its red hipped tile roof joined to a long white modern wing with a glazed entrance, flags and a glass pavilion with a white shaft.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'e6e4de', wall2: 'e8e8e6', roof: 'b4583c', trim: 'f2f1ec', base: '7d776e', glass: '4c6470', door: '2e3438' },
  mat: { wall: 'stucco', wall2: 'concrete_panel', roof: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [-0.38,0.08,27.75,11.85,0] },
      h: 6.6,
      floors: 2,
      face: { style: 'georgian', bay: 2.6, w: 1.1 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 38, over: 0.5 }
    },
    {
      of: { rect: [11.8,-30.4,7.2,48.2,0] },
      h: 7.4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'slits', bay: 4.8, w: 0.5, h: 0.8 },
      faces: { "0": 'blank' },
      cornice: 'band',
      base: { h: 0.9, out: 0.05 },
      roof: { type: 'flat', parapet: 0.3, color: '9a9a98' }
    },
    {
      of: { rect: [-22.85,-47.65,9.7,13.9,0] },
      h: 8,
      floors: 2,
      slot: 'wall2',
      face: { style: 'curtain', bay: 2.4 },
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.25, color: '9a9a98' }
    },
    {
      of: { rect: [-4.9,-53,26.2,3,0] },
      h: 4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'slits', bay: 3, w: 0.4 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.2, color: '9a9a98' }
    },
    {
      of: { rect: [-19.65,-42.65,2.7,2.7,0] },
      h: 14,
      floors: 1,
      slot: 'wall2',
      y: 0.02,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.2, color: '9a9a98' }
    }
  ],
  parts: [
    { t: 'box', at: [15.48,1,-30], size: [0.12,6,6.4], slot: 'trim', color: '2b3556' },
    { t: 'box', at: [16.4,3.6,-30], size: [2,0.3,7], slot: 'trim' },
    { t: 'box', at: [15.6,1,-30], size: [0.1,2.5,5.4], slot: 'trim', color: '8fa6ac' },
    { t: 'boxes', slot: 'trim', color: '3f6ea0', at: [[15.5,1.2,-20,0.1,5.6,3.4,0],[15.5,1.2,-24,0.1,5.6,2,0]] },
    { t: 'boxes', slot: 'base', at: [[16.2,0,-30,1.6,0.9,8,0],[17.3,0,-30,0.6,0.45,8,0]] },
    { t: 'flag', at: [17.6,0,-25], h: 9, color: 'c02a32' },
    { t: 'flag', at: [17.6,0,-35], h: 9, color: 'c02a32' },
    { t: 'chimneys', at: [[-7,0,11.6,1,0.8,0],[6,0,11.6,1,0.8,0]], color: '9a4a36' }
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
