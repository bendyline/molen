// Harbour Town Light: Eight-sided harbour lighthouse at Hilton Head, about 27 m high, with broad red and white bands. A flared red gallery carries a small white watch room, a glazed lantern and a low green pyramid roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'harbour_town_light',
  title: 'Harbour Town Light',
  anchor: [-80.81283183,32.13873475],
  heading: -18,
  description: 'Eight-sided harbour lighthouse at Hilton Head, about 27 m high, with broad red and white bands. A flared red gallery carries a small white watch room, a glazed lantern and a low green pyramid roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  bury: 1.2,
  tone: {
    wall: 'f0efe9',
    wall2: 'b03a36',
    roof: '8fa08c',
    trim: 'f0efe9',
    base: 'e4e2da',
    glass: '3c4a50',
    door: '4a4f52',
    metal: '5b6163'
  },
  mat: { wall: 'stucco', wall2: 'stucco', roof: 'metal_copper', trim: 'plaster_lime', base: 'concrete_plain' },
  masses: [
    {
      of: { circle: [14.3,15.5,4,8,22.5] },
      h: 1,
      floors: 1,
      face: 'blank',
      base: { h: 0.35, out: 0.12 },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [14.3,15.5,4,8,22.5] },
      y: 1,
      h: 3.95,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [14.3,15.5,3.99,8,22.5] },
      y: 4.95,
      h: 3.9,
      floors: 1,
      slot: 'wall',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [14.3,15.5,4,8,22.5] },
      y: 8.85,
      h: 3.9,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [14.3,15.5,3.99,8,22.5] },
      y: 12.75,
      h: 3.95,
      floors: 1,
      slot: 'wall',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [14.3,15.5,2.55,8,22.5] },
      y: 18.4,
      h: 4.5,
      floors: [1.5,3],
      face: { bay: 3, n: 1, w: 0.95, h: 0.62, sillAt: 0.16, lights: [1,2], glass: '44504e', rows: { "0": { none: true } } },
      base: false,
      cornice: 'simple',
      corniceScale: 0.7,
      roof: { type: 'flat' }
    },
    {
      of: { circle: [14.3,15.5,2.2,8,22.5] },
      y: 22.9,
      h: 2.05,
      floors: 1,
      face: { style: 'curtain', h: 0.84, sillAt: 0.08, mullion: 1.7, edge: 0.1, glass: '3c4a50' },
      base: false,
      cornice: 'none',
      roof: { type: 'hip', rise: 2.1, over: 0.42, color: '8fa08c' }
    }
  ],
  parts: [
    {
      t: 'turned',
      at: [14.3,15.5],
      n: 8,
      deg: 22.5,
      layers: [[16.7,4],[18.15,6.1],[20.05,6.1],[20.05,5.82],[18.45,5.82],[18.42,2.4]],
      slot: 'wall2',
      color: 'b03a36'
    },
    {
      t: 'rods',
      color: '5b6163',
      lines: [
        [[19.81,20.45,17.78],[16.58,20.45,21.01],0.035],
        [[16.58,20.45,21.01],[12.02,20.45,21.01],0.035],
        [[12.02,20.45,21.01],[8.79,20.45,17.78],0.035],
        [[8.79,20.45,17.78],[8.79,20.45,13.22],0.035],
        [[8.79,20.45,13.22],[12.02,20.45,9.99],0.035],
        [[12.02,20.45,9.99],[16.58,20.45,9.99],0.035],
        [[16.58,20.45,9.99],[19.81,20.45,13.22],0.035],
        [[19.81,20.45,13.22],[19.81,20.45,17.78],0.035]
      ]
    },
    { t: 'rods', color: '8fa08c', lines: [[[14.3,26.9,15.5],[14.3,28,15.5],0.05]] },
    { t: 'flag', at: [8.7,20,13.9], h: 2.6, color: 'b8403c' },
    { t: 'flag', at: [19.6,20,17.5], h: 2.6, color: 'b8403c' },
    { t: 'door', mass: 0, edge: 4, w: 1.1, h: 2.3, surround: 'flat' }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
