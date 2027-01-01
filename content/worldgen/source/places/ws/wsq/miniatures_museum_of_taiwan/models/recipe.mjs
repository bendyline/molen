// Miniatures Museum of Taiwan: A pale pink granite office tower with a regular grid of small blue windows, stacked dark balconies on the south side and a tall red-brown stone base; the museum of miniatures is inside it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'miniatures_museum_of_taiwan',
  title: 'Miniatures Museum of Taiwan',
  anchor: [121.53612864,25.05036027],
  heading: 2.603,
  description: 'A pale pink granite office tower with a regular grid of small blue windows, stacked dark balconies on the south side and a tall red-brown stone base; the museum of miniatures is inside it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-21.97,10.72],[-7.9,10.62],[-7.64,16.29],[12.7,16.99],[15.27,13.9],[15.06,9.31],[21.82,9],[21.06,-13.72],[5.47,-17.07],[-18.5,-14.35],[-22.42,-11.19]]
    }
  ],
  parts: []
};

const design = {
  front: 6,
  ground: false,
  tone: { wall: 'd8bcb2', wall2: 'a9705f', trim: 'ece0d8', roof: '8d8783', base: '8a5a4e', glass: '4e7ea8', door: '3a2e2a' },
  mat: { wall: 'stone_granite', wall2: 'stone_granite', roof: 'membrane', trim: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 9.5,
      floors: [5.5,4],
      slot: 'wall2',
      face: { bay: 5.4, w: 3.8, h: 0.72, lights: [3,2], surround: 'flat', rows: { "0": { style: 'shop', bay: 5.4, w: 3.9 } } },
      pilasters: { bay: 5.4, w: 1.1, d: 0.45, caps: false, color: 'a9705f' },
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: 'plan',
      grow: -0.6,
      y: 9.5,
      h: 36,
      floors: 11,
      face: { bay: 3.1, w: 1.35, h: 0.46, lights: [1,1], surround: 'none', sill: false },
      faces: {
        "2": { bay: 4.2, w: 2.9, h: 0.62, glass: '262c34', lights: [2,1], surround: 'none' },
        "8": { bay: 3.6, w: 1.5, h: 0.5, surround: 'none' }
      },
      roof: { type: 'flat', parapet: 1.1 }
    },
    {
      of: { rect: [6,-2,20,16,0] },
      y: 45.5,
      h: 4.2,
      floors: 1,
      face: { bay: 4, w: 2.6, h: 0.5, surround: 'none' },
      roof: { type: 'flat', parapet: 0.8 }
    }
  ],
  parts: [
    { t: 'balcony', mass: 1, edge: 2, u: 0.28, y: 0.5, w: 7.5, depth: 0.9, color: 'ece0d8' },
    { t: 'balcony', mass: 1, edge: 2, u: 0.28, y: 3.77, w: 7.5, depth: 0.9, color: 'ece0d8' },
    { t: 'balcony', mass: 1, edge: 2, u: 0.28, y: 7.04, w: 7.5, depth: 0.9, color: 'ece0d8' },
    { t: 'balcony', mass: 1, edge: 2, u: 0.28, y: 10.31, w: 7.5, depth: 0.9, color: 'ece0d8' },
    { t: 'balcony', mass: 1, edge: 2, u: 0.28, y: 13.58, w: 7.5, depth: 0.9, color: 'ece0d8' },
    { t: 'balcony', mass: 1, edge: 2, u: 0.28, y: 16.85, w: 7.5, depth: 0.9, color: 'ece0d8' },
    { t: 'balcony', mass: 1, edge: 2, u: 0.28, y: 20.12, w: 7.5, depth: 0.9, color: 'ece0d8' },
    { t: 'balcony', mass: 1, edge: 2, u: 0.28, y: 23.39, w: 7.5, depth: 0.9, color: 'ece0d8' },
    { t: 'balcony', mass: 1, edge: 2, u: 0.28, y: 26.66, w: 7.5, depth: 0.9, color: 'ece0d8' },
    { t: 'balcony', mass: 1, edge: 2, u: 0.28, y: 29.93, w: 7.5, depth: 0.9, color: 'ece0d8' },
    { t: 'balcony', mass: 1, edge: 2, u: 0.28, y: 33.2, w: 7.5, depth: 0.9, color: 'ece0d8' },
    { t: 'canopy', mass: 0, edge: 6, w: 9, depth: 2.2, y: 4.6, thick: 0.9, color: '6f8078' },
    { t: 'door', mass: 0, edge: 6, w: 4, h: 3.8, color: '3a2e2a' }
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
