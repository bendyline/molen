// Everett Public Library: Everett Public Library: a 1930s streamlined building of red brick with long horizontal strips of windows, pale stone copings and a low glazed entrance wing under a thin flat canopy.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'everett_public_library',
  title: 'Everett Public Library',
  anchor: [-122.21067483,47.98163945],
  heading: 1.146,
  description: 'Everett Public Library: a 1930s streamlined building of red brick with long horizontal strips of windows, pale stone copings and a low glazed entrance wing under a thin flat canopy.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 13,
  ground: false,
  tone: { wall: '8a4a3e', trim: 'c8bfae', roof: '6a6864', base: '6a4038', glass: '34444c', door: '3a3430' },
  mat: { wall: 'brick', roof: 'membrane' },
  masses: [
    {
      of: {
        ring: [[-37.5,-23.3],[-23.4,-23.5],[-23.3,-17.4],[8.6,-17.6],[8.5,-23.4],[37.3,-23.6],[37.5,4.2],[34.1,4.2],[34,11],[28.4,11.1],[28.7,23.7],[12.5,23.9],[12.4,18.3],[4,18.3],[4,7],[-37.4,7]]
      },
      h: 9.4,
      floors: [4.8,4.4],
      face: { style: 'ribbon', h: 0.34, sillAt: 0.42, frame: 'c8ccc8' },
      base: { h: 0.7 },
      courses: [1],
      cornice: 'band',
      corniceColor: 'c8bfae',
      roof: { type: 'flat', parapet: 0.8, coping: 'c8bfae' }
    },
    {
      of: { ring: [[-37.4,7.05],[3.95,7.05],[3.95,18.3],[-37.4,18.4]] },
      h: 4.8,
      floors: 1,
      y: 0.02,
      face: { style: 'curtain', bay: 1.8, w: 1.55, h: 0.72, frame: 'd8d8d2' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.5, coping: 'c8bfae' }
    },
    {
      of: { rect: [18,-7,24,22,0] },
      y: 10.2,
      h: 2.4,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    { t: 'canopy', mass: 1, edge: 2, u: 0.55, w: 16, depth: 2.6, y: 3.5, thick: 0.35, color: 'b8bcb8' },
    { t: 'door', mass: 1, edge: 2, u: 0.55, w: 3.2, h: 3, color: '3a3430' },
    { t: 'relief', mass: 0, edge: 1, u: 0.14, w: 1.5, y: 1.2, h: 2.6, d: 0.08, color: '34444c' },
    { t: 'relief', mass: 0, edge: 1, u: 0.32, w: 1.5, y: 1.2, h: 2.6, d: 0.08, color: '34444c' },
    { t: 'relief', mass: 0, edge: 1, u: 0.5, w: 1.5, y: 1.2, h: 2.6, d: 0.08, color: '34444c' },
    { t: 'relief', mass: 0, edge: 1, u: 0.68, w: 1.5, y: 1.2, h: 2.6, d: 0.08, color: '34444c' },
    { t: 'relief', mass: 0, edge: 1, u: 0.86, w: 1.5, y: 1.2, h: 2.6, d: 0.08, color: '34444c' }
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
