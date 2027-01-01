// Star Ferry Pier, Tsim Sha Tsui: The Star Ferry pier at Tsim Sha Tsui: two long two-storey ferry piers with rounded ends side by side in the harbor, green below and white above, on dark piles, joined by the hall on the land side. The clock tower next to it is a separate landmark.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'star_ferry_pier_tsim_sha_tsui',
  title: 'Star Ferry Pier, Tsim Sha Tsui',
  anchor: [114.1684749,22.2935462],
  heading: -0.656595,
  description: 'The Star Ferry pier at Tsim Sha Tsui: two long two-storey ferry piers with rounded ends side by side in the harbor, green below and white above, on dark piles, joined by the hall on the land side. The clock tower next to it is a separate landmark.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-50.14,-34.95],[-47.1,-21.96],[-47.3,34.36],[-44.46,39.85],[-39.36,41.49],[-34.97,39.5],[-32.8,36.44],[-32.46,-22.41],[-28.39,-32.53],[24.15,-20.02],[28.48,-10.79],[28.58,47.73],[31.22,51.62],[37.55,53.03],[42.4,48.93],[43.23,-10.64],[46.93,-19.43],[54.95,-26.66],[25.04,-28.36],[22.12,-31.69],[6.27,-35.52],[2.38,-32.88],[-3.17,-34.19],[-5.71,-38.85],[-22,-42.34],[-26.13,-40.9],[-26.55,-39.18],[-49.33,-44.3],[-50.64,-38.76],[-49.69,-38.44]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  front: 6,
  tone: {
    wall: 'eceee8',
    wall2: '2f6a4e',
    trim: 'f0f1ec',
    roof: 'c9ccc6',
    base: '4a433c',
    glass: '46565a',
    door: '2c4a3a',
    metal: 'dfe2dc'
  },
  mat: { wall: 'metal_painted', wall2: 'metal_painted', trim: 'metal_painted', roof: 'membrane', base: 'wood_vertical' },
  masses: [
    {
      of: 'plan',
      grow: 0.5,
      y: 0.4,
      h: 2.8,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      cornice: 'none',
      pilasters: { bay: 3.1, w: 0.5, d: 0.4, y: 0, under: 0, caps: false, slot: 'base', color: '3a342e' },
      roof: { type: 'flat', parapet: 0, color: '8a8880' }
    },
    {
      of: 'plan',
      y: 3.2,
      h: 3.5,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shop', bay: 3.1, w: 2.3, h: 0.5, sillAt: 0.36, glass: '36423f', frame: 'eef0ea' },
      base: false,
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: 'plan',
      grow: 0.25,
      y: 6.7,
      h: 3.7,
      floors: 1,
      face: { style: 'curtain', bay: 3.1, glass: '46565a', frame: 'eef0ea' },
      base: { h: 0.9, out: 0.05, color: 'e6e8e2' },
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.5, coping: 'f0f1ec' }
    },
    {
      of: { rect: [-38.8,-27,9.6,11,0] },
      y: 10.4,
      h: 3.4,
      floors: 1,
      face: { style: 'ribbon', h: 0.4, glass: '46565a', frame: 'eef0ea' },
      base: false,
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [36,-18,9.6,10,0] },
      y: 10.4,
      h: 3.4,
      floors: 1,
      face: { style: 'ribbon', h: 0.4, glass: '46565a', frame: 'eef0ea' },
      base: false,
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [-40,16,6,26,0] },
      y: 10.4,
      h: 1.4,
      near: 1,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.2 }
    },
    {
      of: { rect: [35.8,24,6,28,0] },
      y: 10.4,
      h: 1.4,
      near: 1,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.2 }
    }
  ],
  parts: [
    { t: 'boxes', near: 1, slot: 'wall2', at: [[-40,10.95,40.3,4.6,1.2,0.3,0],[37,10.95,52,4.6,1.2,0.3,0]] },
    { t: 'canopy', near: 1, mass: 1, edge: 29, w: 20, depth: 2.2, y: 3.1 },
    { t: 'rods', near: 2, slot: 'trim', lines: [[[-40,10.8,30],[-40,16.5,30],0.09],[[36,10.8,42],[36,16.5,42],0.09]] },
    { t: 'balustrade', near: 2, mass: 0, edges: [1,7,12,17], y: 2.8, color: '2f6a4e' }
  ],
  bury: 2.3
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
