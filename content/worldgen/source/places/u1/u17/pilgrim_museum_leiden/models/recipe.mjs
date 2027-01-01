// Pilgrim Museum Leiden: The Leiden American Pilgrim Museum beside the Pieterskerk: a small house of dark brick with a white cornice, tall white sash windows and two narrow dark doors on the alley.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'pilgrim_museum_leiden',
  title: 'Pilgrim Museum Leiden',
  anchor: [4.48828036,52.15747109],
  heading: 69.444,
  description: 'The Leiden American Pilgrim Museum beside the Pieterskerk: a small house of dark brick with a white cornice, tall white sash windows and two narrow dark doors on the alley.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  ground: false,
  tone: { wall: '6f4a3a', trim: 'e8e2d2', roof: '565a60', base: '5a4a40', glass: '303a40', door: '1d2b24' },
  mat: { wall: 'brick', roof: 'tile_ceramic' },
  masses: [
    {
      of: { ring: [[-5.4,2.4],[5.4,4.2],[5.2,-4.7],[-4,-4.7]] },
      h: 7.4,
      floors: [3.9,3.5],
      face: 'blank',
      faces: { "2": { style: 'georgian', bay: 2.4, w: 1.2 } },
      base: { h: 0.6 },
      cornice: 'classical',
      corniceColor: 'e8e2d2',
      roof: { type: 'hip', pitch: 40, over: 0.3 }
    }
  ],
  parts: [
    { t: 'window', mass: 0, edge: 1, u: 0.14, y: 4.4, w: 1.35, h: 2.2, head: 'flat' },
    { t: 'window', mass: 0, edge: 1, u: 0.38, y: 4.4, w: 1.35, h: 2.2, head: 'flat' },
    { t: 'window', mass: 0, edge: 1, u: 0.62, y: 4.4, w: 1.35, h: 2.2, head: 'flat' },
    { t: 'window', mass: 0, edge: 1, u: 0.86, y: 4.4, w: 1.35, h: 2.2, head: 'flat' },
    { t: 'window', mass: 0, edge: 1, u: 0.38, y: 1.1, w: 1.35, h: 2.4, head: 'flat' },
    { t: 'window', mass: 0, edge: 1, u: 0.86, y: 1.1, w: 1.35, h: 2.4, head: 'flat' },
    { t: 'door', mass: 0, edge: 1, u: 0.14, w: 1.2, h: 3.1, steps: 1, surround: 'flat' },
    { t: 'door', mass: 0, edge: 1, u: 0.62, w: 1.2, h: 3.1, steps: 1, surround: 'flat' },
    { t: 'relief', mass: 0, edge: 1, u: 0.14, y: 0.1, w: 1.55, h: 3.5, d: 0.04, color: 'e8e2d2' },
    { t: 'relief', mass: 0, edge: 1, u: 0.62, y: 0.1, w: 1.55, h: 3.5, d: 0.04, color: 'e8e2d2' },
    { t: 'dormers', mass: 0, edge: 1, n: 1, w: 2.4, h: 1.3, roof: 'flat' },
    { t: 'chimneys', at: [[3.8,-2,11,0.6,1],[-3.6,-2,11,0.6,1]] }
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
