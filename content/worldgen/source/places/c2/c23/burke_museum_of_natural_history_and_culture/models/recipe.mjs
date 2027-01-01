// Burke Museum of Natural History and Culture: Long flat-roofed museum clad in vertical weathered wood boards over a dark glazed ground floor, with tall glass slots and a canopied entrance.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'burke_museum_of_natural_history_and_culture',
  title: 'Burke Museum of Natural History and Culture',
  anchor: [-122.31152605,47.66042104],
  heading: -89.349,
  description: 'Long flat-roofed museum clad in vertical weathered wood boards over a dark glazed ground floor, with tall glass slots and a canopied entrance.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[44.49,-18],[-44.21,-18.4],[-44.46,12.38],[-30.18,12.41],[-30.12,18.05],[-21.88,18.16],[-21.74,12.53],[44.44,12.78]]
    }
  ],
  parts: []
};

const design = {
  front: 0,
  ground: false,
  tone: { wall: '9a7250', trim: '33363a', roof: '8a8d8e', base: '3a3d40', glass: '274440', door: '1f2528' },
  mat: { wall: 'wood_vertical', roof: 'membrane', trim: 'metal_painted', base: 'concrete_plain' },
  masses: [
    {
      of: 'plan',
      h: 5,
      floors: 1,
      color: '3c4044',
      face: { style: 'curtain', bay: 3, glass: '263438', frame: '1f2326' },
      roof: { type: 'flat' }
    },
    {
      of: 'plan',
      y: 5,
      h: 13.6,
      floors: 3,
      face: 'blank',
      cornice: 'simple',
      corniceColor: '7a5c42',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [-1,-3,62,18,0] },
      y: 18.6,
      h: 1.8,
      floors: 1,
      slot: 'trim',
      color: '9a9ea0',
      face: 'blank',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'bands', mass: 1, ys: [4.5,9], h: 0.18, out: 0.08, color: '6e5138' },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      u: 0.3,
      y: 0.3,
      w: 6.5,
      h: 12.8,
      head: 'flat',
      surround: 'none',
      lights: [5,4],
      sill: false,
      frame: '2a3034'
    },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      u: 0.37,
      y: 0.3,
      w: 3,
      h: 12.8,
      head: 'flat',
      surround: 'none',
      lights: [3,4],
      sill: false,
      frame: '2a3034'
    },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      u: 0.72,
      y: 0.3,
      w: 9,
      h: 12.8,
      head: 'flat',
      surround: 'none',
      lights: [8,4],
      sill: false,
      frame: '2a3034'
    },
    {
      t: 'window',
      mass: 1,
      edge: 6,
      u: 0.82,
      y: 0.3,
      w: 6,
      h: 12.8,
      head: 'flat',
      surround: 'none',
      lights: [5,4],
      sill: false,
      frame: '2a3034'
    },
    {
      t: 'window',
      mass: 1,
      edge: 1,
      u: 0.7,
      y: 0.3,
      w: 5,
      h: 12.8,
      head: 'flat',
      surround: 'none',
      lights: [4,4],
      sill: false,
      frame: '2a3034'
    },
    {
      t: 'window',
      mass: 1,
      edge: 7,
      u: 0.3,
      y: 0.3,
      w: 4,
      h: 12.8,
      head: 'flat',
      surround: 'none',
      lights: [3,4],
      sill: false,
      frame: '2a3034'
    },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      u: 0.56,
      y: 2.5,
      w: 1,
      h: 9.5,
      head: 'flat',
      surround: 'none',
      lights: [1,3],
      sill: false,
      frame: '2a3034'
    },
    {
      t: 'window',
      mass: 1,
      edge: 6,
      u: 0.12,
      y: 2.5,
      w: 1,
      h: 9.5,
      head: 'flat',
      surround: 'none',
      lights: [1,3],
      sill: false,
      frame: '2a3034'
    },
    {
      t: 'window',
      mass: 1,
      edge: 6,
      u: 0.18,
      y: 2.5,
      w: 1,
      h: 9.5,
      head: 'flat',
      surround: 'none',
      lights: [1,3],
      sill: false,
      frame: '2a3034'
    },
    {
      t: 'window',
      mass: 1,
      edge: 6,
      u: 0.24,
      y: 2.5,
      w: 1,
      h: 9.5,
      head: 'flat',
      surround: 'none',
      lights: [1,3],
      sill: false,
      frame: '2a3034'
    },
    {
      t: 'window',
      mass: 1,
      edge: 6,
      u: 0.3,
      y: 2.5,
      w: 1,
      h: 9.5,
      head: 'flat',
      surround: 'none',
      lights: [1,3],
      sill: false,
      frame: '2a3034'
    },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      u: 0.9,
      y: 2.5,
      w: 1,
      h: 9.5,
      head: 'flat',
      surround: 'none',
      lights: [1,3],
      sill: false,
      frame: '2a3034'
    },
    { t: 'canopy', edge: 0, u: 0.37, w: 10, depth: 4.5, y: 4.6, thick: 0.45, color: '25282b', posts: 2 },
    { t: 'boxes', at: [[16.6,6,-18.75,1.6,11,0.25,0]], color: '2a2e31', slot: 'trim' },
    { t: 'sign', at: [16.6,-18.93], deg: 180, y: 6.5, h: 1.45, text: 'B\nU\nR\nK\nE', color: 'd8d4cc', weight: 0.18 }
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
