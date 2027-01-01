// Jaro Belfry: Free-standing red brick and stone belfry: a square two-storey base with pinnacles under a narrower octagonal shaft and a small dome with a cross.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'jaro_belfry',
  title: 'Jaro Belfry',
  anchor: [122.556812,10.7242773],
  heading: -45,
  description: 'Free-standing red brick and stone belfry: a square two-storey base with pinnacles under a narrower octagonal shaft and a small dome with a cross.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  tone: { wall: 'a8593c', trim: 'd9c9a4', base: '9a8a6e', roof: '9c5240', glass: '2e2a28', door: '4a2e1e' },
  mat: { wall: 'brick', roof: 'tile_flat' },
  ground: false,
  masses: [
    {
      of: { ring: [[5,-5],[-5,-5],[-5,5],[5,5]] },
      h: 12.4,
      floors: [6,6.4],
      base: { h: 1.2, out: 0.25 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.3,
      pilasters: { bay: 10, w: 1.5, d: 0.5, color: 'd9c9a4' },
      face: {
        style: 'arched',
        n: 1,
        w: 1.7,
        h: 0.55,
        surround: 'arch',
        rows: { "0": { n: 1, w: 1, h: 0.22, head: 'round', sillAt: 0.4 } }
      },
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { circle: [0,0,3.95,8,22.5] },
      y: 12.4,
      h: 6.2,
      floors: 1,
      face: { style: 'arched', n: 1, w: 1.15, h: 0.55, surround: 'arch' },
      cornice: 'classical',
      pilasters: { bay: 3, w: 0.55, d: 0.22, color: 'd9c9a4' },
      roof: { type: 'flat' }
    },
    {
      of: { circle: [0,0,3.55,8,22.5] },
      y: 18.6,
      h: 5.6,
      floors: 1,
      face: { style: 'arched', n: 1, w: 1.05, h: 0.55, surround: 'arch' },
      cornice: 'classical',
      pilasters: { bay: 3, w: 0.5, d: 0.2, color: 'd9c9a4' },
      roof: { type: 'flat' }
    },
    {
      of: { circle: [0,0,3.1,8,22.5] },
      y: 24.2,
      h: 2.6,
      floors: 1,
      face: 'blank',
      cornice: 'classical',
      color: 'd9c9a4',
      roof: { type: 'dome', rise: 3, finial: 'cross', ribs: true }
    }
  ],
  parts: [
    { t: 'door', edge: 2, w: 2.2, h: 3.8, head: 'round', surround: 'arch', steps: 2 },
    { t: 'clock', mass: 2, edge: 0, y: 4.3, r: 0.7 },
    { t: 'obelisk', at: [-4.6,-4.6], y: 12.9, h: 2.6, color: 'd9c9a4' },
    { t: 'obelisk', at: [4.6,-4.6], y: 12.9, h: 2.6, color: 'd9c9a4' },
    { t: 'obelisk', at: [-4.6,4.6], y: 12.9, h: 2.6, color: 'd9c9a4' },
    { t: 'obelisk', at: [4.6,4.6], y: 12.9, h: 2.6, color: 'd9c9a4' },
    { t: 'statue', at: [-3.3,3.3], y: 13, h: 2, color: 'e8e4da' }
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
