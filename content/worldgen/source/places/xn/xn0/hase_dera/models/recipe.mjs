// Hase-dera: Main hall of Hase-dera: a large dark timber hall under sweeping grey tile roofs with a big side gable, its wooden stage on posts over the valley hung with five-colour curtains, and the red five-storey pagoda nearby.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hase_dera',
  title: 'Hase-dera',
  anchor: [135.9068245,34.5359052],
  heading: 346,
  description: 'Main hall of Hase-dera: a large dark timber hall under sweeping grey tile roofs with a big side gable, its wooden stage on posts over the valley hung with five-colour curtains, and the red five-storey pagoda nearby.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -106.3,
    z: -20.5,
    step: 6,
    nx: 23,
    h: [36.1,33,30,27.2,24.6,22.1,19.7,17.7,15.8,14.2,12.9,11.8,10.9,10.1,9.1,8.6,8,7.2,5.9,4.5,3,1.5,0,34.1,31.1,28.3,25.3,22.6,20,17.6,15.3,13.2,11.5,10.2,8.9,7.9,7,6.2,6,5.7,5,4,2.9,1.3,-0.3,-1.9,31.4,28.3,25.3,22.5,20,17.6,15.2,12.8,10.4,8.9,7.6,6.3,5.5,4.7,4.1,3.9,3.6,3,2.3,1.4,-0.4,-2.2,-3.8,28.6,25.4,22.3,19.5,17.1,14.7,12.3,9.9,7.5,6.2,4.9,3.8,3.2,2.5,2.2,2.1,2,1.3,0.5,-0.4,-2.2,-4.1,-5.8,25.8,22.4,19.2,16.5,14.1,11.7,9.3,6.9,4.8,3.5,2.2,1.3,0.7,0.2,0.2,0.4,0.3,-0.5,-1.2,-2.4,-4.1,-5.8,-7.5,22.9,19.4,16,13.6,11.2,8.8,6.4,4,2.1,0.8,-0.5,-1.2,-1.7,-2.3,-2.2,-2.1,-2.1,-2.6,-3.1,-4.3,-5.8,-7.5,-9.3,19.9,16.3,13,10.6,8.2,6,3.7,1.4,-0.2,-1.6,-2.9,-3.6,-4.2,-4.7,-4.7,-4.8,-4.9,-5.2,-5.6,-6.8,-8.2,-9.5,-11.2,16.8,13.4,10.3,7.8,5.3,3.2,1.1,-1.1,-2.5,-3.9,-5.1,-5.7,-6.4,-6.9,-7.2,-7.4,-7.6,-7.8,-8.2,-9.5,-10.8,-12.2,-13.7,13.8,10.5,7.6,4.9,2.3,0.4,-1.6,-3.4,-4.8,-6.2,-7.2,-7.9,-8.5,-9,-9.5,-9.8,-10.1,-10.4,-11,-12.2,-13.5,-14.8,-16.2,11.4,8,4.8,2,-0.5,-2.3,-4.1,-5.6,-6.9,-8.2,-9.2,-10.1,-10.8,-11.3,-11.8,-12.3,-12.8,-13.2,-13.9,-15,-16.2,-17.5,-18.8]
  }
};

const design = {
  tone: { wall: '5a4334', trim: '6e5844', roof: '6f7276', base: '8c8880', glass: '2a201a', door: '2a1c14' },
  mat: { wall: 'wood_vertical', roof: 'tile_ceramic', trim: 'wood_vertical', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0,3,32,20,0] },
      y: -0.3,
      h: 1.5,
      floors: 1,
      face: 'blank',
      slot: 'base',
      color: '8c8880',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,-4,26,19,0] },
      y: 1.2,
      h: 5.6,
      floors: 1,
      face: { style: 'shoji', bay: 3, w: 2.3, h: 0.7, frame: '5a4334', glass: '2a201a' },
      base: false,
      cornice: 'none',
      roof: { type: 'flared', rise: 3.6, top: 2.6, over: 3, lift: 1, trim: 'e8e2d2' }
    },
    {
      of: { rect: [0,-4,24,13,0] },
      y: 8.4,
      h: 3,
      floors: 1,
      face: { style: 'shoji', bay: 3, w: 2.3, h: 0.5, frame: '5a4334', glass: '2a201a' },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', rise: 9, over: 3.2, lift: 1.2, gablet: 0.62, dir: 0, trim: 'e8e2d2', gableColor: '4a382c' }
    },
    {
      of: { rect: [0,9.4,24,7.6,0] },
      y: 1.2,
      h: 4.6,
      floors: 1,
      face: { style: 'shoji', bay: 3, w: 2.3, h: 0.7, frame: '5a4334', glass: '2a201a' },
      base: false,
      cornice: 'none',
      roof: { type: 'flared', rise: 2.6, over: 1.8, lift: 0.6, trim: 'e8e2d2' }
    },
    {
      of: { rect: [0,19,32,12,0] },
      y: -0.3,
      h: 1.5,
      floors: 1,
      face: 'blank',
      color: '4a382c',
      base: false,
      pilasters: { bay: 3.6, w: 0.55, d: 0.3, color: '241a14', caps: false },
      courses: false,
      cornice: 'band',
      corniceColor: '8a6a4e',
      roof: { type: 'flat', parapet: 0.9, coping: '7a3426' }
    },
    {
      of: { rect: [-97,19,6.4,6.4,0] },
      y: 1.2,
      h: 2.7,
      floors: 1,
      face: { style: 'shoji', bay: 2.133, w: 1.28, h: 0.66, frame: 'a8382c' },
      color: 'a8382c',
      base: false,
      cornice: 'none',
      roof: { type: 'flared', rise: 1.6, over: 2.1, lift: 0.55, trim: 'a8382c' }
    },
    {
      of: { rect: [-97,19,5.85,5.85,0] },
      y: 5.5,
      h: 2.7,
      floors: 1,
      face: { style: 'shoji', bay: 1.95, w: 1.17, h: 0.66, frame: 'a8382c' },
      color: 'a8382c',
      base: false,
      cornice: 'none',
      roof: { type: 'flared', rise: 1.6, over: 2, lift: 0.55, trim: 'a8382c' }
    },
    {
      of: { rect: [-97,19,5.3,5.3,0] },
      y: 9.8,
      h: 2.7,
      floors: 1,
      face: { style: 'shoji', bay: 1.767, w: 1.06, h: 0.66, frame: 'a8382c' },
      color: 'a8382c',
      base: false,
      cornice: 'none',
      roof: { type: 'flared', rise: 1.6, over: 1.9, lift: 0.55, trim: 'a8382c' }
    },
    {
      of: { rect: [-97,19,4.75,4.75,0] },
      y: 14.1,
      h: 2.7,
      floors: 1,
      face: { style: 'shoji', bay: 1.583, w: 0.95, h: 0.66, frame: 'a8382c' },
      color: 'a8382c',
      base: false,
      cornice: 'none',
      roof: { type: 'flared', rise: 1.6, over: 1.8, lift: 0.55, trim: 'a8382c' }
    },
    {
      of: { rect: [-97,19,4.2,4.2,0] },
      y: 18.4,
      h: 2.7,
      floors: 1,
      face: { style: 'shoji', bay: 1.4, w: 0.84, h: 0.66, frame: 'a8382c' },
      color: 'a8382c',
      base: false,
      cornice: 'none',
      roof: { type: 'flared', rise: 1.6, over: 1.7, lift: 0.55, trim: 'a8382c' }
    },
    {
      of: { rect: [-97,19,7.4,7.4,0] },
      h: 1.2,
      floors: 1,
      face: 'blank',
      slot: 'base',
      color: '9a968c',
      base: false,
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'relief', mass: 3, edge: 0, x: 0.8, w: 1.45, y: 2.4, h: 1.6, d: 0.12, color: '5a3a86', slot: 'trim' },
    { t: 'relief', mass: 3, edge: 0, x: 8.6, w: 1.45, y: 2.4, h: 1.6, d: 0.12, color: '5a3a86', slot: 'trim' },
    { t: 'relief', mass: 3, edge: 0, x: 16.4, w: 1.45, y: 2.4, h: 1.6, d: 0.12, color: '5a3a86', slot: 'trim' },
    { t: 'relief', mass: 3, edge: 0, x: 2.35, w: 1.45, y: 2.4, h: 1.6, d: 0.12, color: 'd9d4c4', slot: 'trim' },
    { t: 'relief', mass: 3, edge: 0, x: 10.15, w: 1.45, y: 2.4, h: 1.6, d: 0.12, color: 'd9d4c4', slot: 'trim' },
    { t: 'relief', mass: 3, edge: 0, x: 17.95, w: 1.45, y: 2.4, h: 1.6, d: 0.12, color: 'd9d4c4', slot: 'trim' },
    { t: 'relief', mass: 3, edge: 0, x: 3.9, w: 1.45, y: 2.4, h: 1.6, d: 0.12, color: 'b83a2e', slot: 'trim' },
    { t: 'relief', mass: 3, edge: 0, x: 11.7, w: 1.45, y: 2.4, h: 1.6, d: 0.12, color: 'b83a2e', slot: 'trim' },
    { t: 'relief', mass: 3, edge: 0, x: 19.5, w: 1.45, y: 2.4, h: 1.6, d: 0.12, color: 'b83a2e', slot: 'trim' },
    { t: 'relief', mass: 3, edge: 0, x: 5.45, w: 1.45, y: 2.4, h: 1.6, d: 0.12, color: 'd8b23a', slot: 'trim' },
    { t: 'relief', mass: 3, edge: 0, x: 13.25, w: 1.45, y: 2.4, h: 1.6, d: 0.12, color: 'd8b23a', slot: 'trim' },
    { t: 'relief', mass: 3, edge: 0, x: 21.05, w: 1.45, y: 2.4, h: 1.6, d: 0.12, color: 'd8b23a', slot: 'trim' },
    { t: 'relief', mass: 3, edge: 0, x: 7, w: 1.45, y: 2.4, h: 1.6, d: 0.12, color: '2f7a58', slot: 'trim' },
    { t: 'relief', mass: 3, edge: 0, x: 14.8, w: 1.45, y: 2.4, h: 1.6, d: 0.12, color: '2f7a58', slot: 'trim' },
    { t: 'relief', mass: 3, edge: 0, x: 22.6, w: 1.45, y: 2.4, h: 1.6, d: 0.12, color: '2f7a58', slot: 'trim' },
    {
      t: 'colonnade',
      mass: 1,
      edges: 'all',
      y: -1.2,
      h: 5.4,
      depth: 1.4,
      inset: -1,
      bay: 3,
      r: 0.24,
      color: '5a4334',
      roof: 0,
      near: 1
    },
    {
      t: 'turned',
      at: [-97,19],
      n: 8,
      layers: [[23,0.7],[23.6,0.7],[23.8,0.18],[31,0.12],[31.6,0.3],[32.2,0.05]],
      color: '8a7a4a',
      slot: 'trim'
    },
    { t: 'turned', at: [-97,19], n: 10, layers: [[25,0.62],[25.25,0.62]], color: '8a7a4a', slot: 'trim', near: 1 },
    { t: 'turned', at: [-97,19], n: 10, layers: [[26.2,0.62],[26.45,0.62]], color: '8a7a4a', slot: 'trim', near: 1 },
    { t: 'turned', at: [-97,19], n: 10, layers: [[27.4,0.62],[27.65,0.62]], color: '8a7a4a', slot: 'trim', near: 1 },
    { t: 'turned', at: [-97,19], n: 10, layers: [[28.6,0.62],[28.85,0.62]], color: '8a7a4a', slot: 'trim', near: 1 },
    { t: 'turned', at: [-97,19], n: 10, layers: [[29.8,0.62],[30.05,0.62]], color: '8a7a4a', slot: 'trim', near: 1 }
  ],
  eastern: 'jp',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
