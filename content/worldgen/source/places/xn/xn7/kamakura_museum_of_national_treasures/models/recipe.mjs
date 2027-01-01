// Kamakura Museum of National Treasures: The Kamakura Kokuhokan treasure house in the Hachiman shrine grounds: a long raised hall in the old storehouse style under a broad grey tiled hip roof, with a pillared entrance porch and steps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kamakura_museum_of_national_treasures',
  title: 'Kamakura Museum of National Treasures',
  anchor: [139.55700195,35.32467734],
  heading: -61.189,
  description: 'The Kamakura Kokuhokan treasure house in the Hachiman shrine grounds: a long raised hall in the old storehouse style under a broad grey tiled hip roof, with a pillared entrance porch and steps.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'cbbd98', trim: '8a7a5c', base: '8f8a7e', roof: '727d8a', glass: '2e2c28', door: 'd8d0b8' },
  mat: { wall: 'plaster_lime', base: 'stone_granite', roof: 'tile_ceramic' },
  masses: [
    {
      of: { ring: [[18.6,-10],[-18.4,-10],[-18.4,14],[18.6,14]] },
      h: 6.4,
      base: { h: 1.6, out: 0.3 },
      pilasters: { bay: 3.7, w: 0.35, d: 0.14, color: '8a7a5c' },
      cornice: 'eaves',
      face: 'blank',
      faces: { "1": { style: 'slits', bay: 3.7 }, "3": { style: 'slits', bay: 3.7 } },
      roof: { type: 'hip', pitch: 25, over: 2.1 }
    },
    {
      of: { ring: [[8.3,-13.3],[-8,-13.3],[-8,-10],[8.3,-10]] },
      h: 1.6,
      color: '8f8a7e',
      slot: 'base',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'column', at: [-7.6,-12], y: 1.6, h: 4.5, r: 0.24, order: 'square', color: 'b8aa88' },
    { t: 'column', at: [-3.8,-12], y: 1.6, h: 4.5, r: 0.24, order: 'square', color: 'b8aa88' },
    { t: 'column', at: [0,-12], y: 1.6, h: 4.5, r: 0.24, order: 'square', color: 'b8aa88' },
    { t: 'column', at: [3.8,-12], y: 1.6, h: 4.5, r: 0.24, order: 'square', color: 'b8aa88' },
    { t: 'column', at: [7.6,-12], y: 1.6, h: 4.5, r: 0.24, order: 'square', color: 'b8aa88' },
    { t: 'boxes', slot: 'trim', color: '8a7a5c', at: [[0,6.1,-12,16,0.45,0.5]] },
    { t: 'door', mass: 0, edge: 0, u: 0.5, w: 2.6, h: 3.2, y: 1.6, steps: 0, head: 'flat', color: 'e4dcc4' },
    { t: 'door', mass: 0, edge: 0, u: 0.37, w: 2.2, h: 3.2, y: 1.6, steps: 0, head: 'flat', color: '3a322a' },
    { t: 'door', mass: 0, edge: 0, u: 0.63, w: 2.2, h: 3.2, y: 1.6, steps: 0, head: 'flat', color: '3a322a' },
    { t: 'window', mass: 0, edge: 0, u: 0.14, y: 3.2, w: 4.5, h: 1.2, head: 'flat' },
    { t: 'window', mass: 0, edge: 0, u: 0.86, y: 3.2, w: 4.5, h: 1.2, head: 'flat' },
    {
      t: 'boxes',
      slot: 'base',
      color: 'a8a296',
      at: [[0,0,-13.55,9,1.6,0.4],[0,0,-13.950000000000001,9,1.33,0.4],[0,0,-14.350000000000001,9,1.06,0.4],[0,0,-14.75,9,0.79,0.4],[0,0,-15.15,9,0.52,0.4],[0,0,-15.55,9,0.25,0.4]]
    },
    { t: 'boxes', slot: 'trim', color: 'e8e2d4', at: [[3.8,2,-12.35,1,3.9,0.08]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'b23a2e',
      at: [[3.8,2.5,-12.42,0.55,0.55,0.04],[3.8,3.3,-12.42,0.55,0.55,0.04],[3.8,4.1,-12.42,0.55,0.55,0.04],[3.8,4.9,-12.42,0.55,0.55,0.04]]
    },
    { t: 'ridge', at: [0,2], deg: 0, w: 15, y: 11.5, h: 0.45, tail: 0.4, color: '59626e' }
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
