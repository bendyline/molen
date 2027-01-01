// Institut Valencià d'Art Modern: The IVAM in Valencia: a windowless pale travertine block with a tall red-glazed entrance wall under a deep flat canopy, reached by broad steps, with exhibition banners.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'institut_valencia_d_art_modern',
  title: 'Institut Valencià d\'Art Modern',
  anchor: [-0.38250082,39.47971231],
  heading: -73.686,
  description: 'The IVAM in Valencia: a windowless pale travertine block with a tall red-glazed entrance wall under a deep flat canopy, reached by broad steps, with exhibition banners.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-42.4,-31.15],[-42.57,15.01],[-44.43,25.88],[-42.69,26.09],[-42.55,28.22],[-27.85,30.88],[0.57,23.76],[12.01,20.17],[44.06,13.19],[43.37,-31.03]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'cdbb9a', trim: 'ddcfb2', roof: 'aaa294', base: 'a89c86', glass: '2a2e34', door: '22262a' },
  mat: { wall: 'stone_limestone', roof: 'membrane', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 13.6,
      floors: 1,
      face: 'blank',
      faces: { "0": { style: 'slits', bay: 8, w: 2.4, h: 0.12 }, "5": { style: 'slits', bay: 6, w: 1, h: 0.2 }, "8": 'blank' },
      base: { h: 1 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.6, coping: 'ddcfb2' }
    },
    { of: { rect: [7,-9,74,22,0] }, y: 13.6, h: 2.8, floors: 1, face: 'blank', roof: { type: 'flat', parapet: 0.4 } }
  ],
  parts: [
    { t: 'relief', mass: 0, edge: 9, x: 35, y: 1.4, w: 14, h: 14.4, d: 0.2, color: '9e2430' },
    { t: 'relief', mass: 0, edge: 9, x: 29, y: 4.6, w: 0.16, h: 11.2, d: 0.28, color: '3a1a1e' },
    { t: 'relief', mass: 0, edge: 9, x: 32, y: 4.6, w: 0.16, h: 11.2, d: 0.28, color: '3a1a1e' },
    { t: 'relief', mass: 0, edge: 9, x: 35, y: 4.6, w: 0.16, h: 11.2, d: 0.28, color: '3a1a1e' },
    { t: 'relief', mass: 0, edge: 9, x: 38, y: 4.6, w: 0.16, h: 11.2, d: 0.28, color: '3a1a1e' },
    { t: 'relief', mass: 0, edge: 9, x: 41, y: 4.6, w: 0.16, h: 11.2, d: 0.28, color: '3a1a1e' },
    { t: 'relief', mass: 0, edge: 9, x: 35, y: 6.4, w: 14, h: 0.14, d: 0.3, color: '3a1a1e' },
    { t: 'relief', mass: 0, edge: 9, x: 35, y: 8.5, w: 14, h: 0.14, d: 0.3, color: '3a1a1e' },
    { t: 'relief', mass: 0, edge: 9, x: 35, y: 10.600000000000001, w: 14, h: 0.14, d: 0.3, color: '3a1a1e' },
    { t: 'relief', mass: 0, edge: 9, x: 35, y: 12.700000000000001, w: 14, h: 0.14, d: 0.3, color: '3a1a1e' },
    { t: 'relief', mass: 0, edge: 9, x: 35, y: 14.8, w: 14, h: 0.14, d: 0.3, color: '3a1a1e' },
    { t: 'relief', mass: 0, edge: 9, x: 35, y: 1.4, w: 14, h: 3.1, d: 0.3, slot: 'glass', color: '2a2e34' },
    { t: 'relief', mass: 0, edge: 9, x: 31, y: 4.9, w: 3.4, h: 1.5, d: 0.36, color: 'eceae4' },
    { t: 'relief', mass: 0, edge: 9, x: 35, y: 4.9, w: 3.4, h: 1.5, d: 0.36, color: 'eceae4' },
    { t: 'relief', mass: 0, edge: 9, x: 39, y: 4.9, w: 3.4, h: 1.5, d: 0.36, color: 'c23a34' },
    { t: 'boxes', color: 'e6ddc8', at: [[8.4,17,-36.5,23,1.2,13,0]] },
    { t: 'boxes', color: 'cdbb9a', at: [[16.4,0,-32,1.8,17,2.4,0],[0.4,0,-32,1.8,17,2.4,0]] },
    { t: 'steps', mass: 0, edge: 9, x: 30, n: 7, w: 28, h: 1.4, out: 4 },
    { t: 'relief', mass: 0, edge: 9, x: 19.6, y: 2.5, w: 3, h: 11, d: 0.3, color: 'e2b01e' },
    { t: 'relief', mass: 0, edge: 9, x: 23.2, y: 2.5, w: 2.4, h: 11, d: 0.3, color: 'eeece6' },
    { t: 'relief', mass: 0, edge: 9, x: 19.6, y: 4, w: 1.7, h: 1.6, d: 0.4, color: '1e1e1e' },
    { t: 'relief', mass: 0, edge: 9, x: 19.6, y: 6.3, w: 1.7, h: 1.6, d: 0.4, color: '1e1e1e' },
    { t: 'relief', mass: 0, edge: 9, x: 19.6, y: 8.6, w: 1.7, h: 1.6, d: 0.4, color: '1e1e1e' },
    { t: 'relief', mass: 0, edge: 9, x: 19.6, y: 10.899999999999999, w: 1.7, h: 1.6, d: 0.4, color: '1e1e1e' }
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
