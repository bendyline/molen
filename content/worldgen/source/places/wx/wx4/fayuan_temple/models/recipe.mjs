// Fayuan Temple: Fayuan Temple in Beijing: a walled row of red halls under grey tile roofs along one axis, from the gate past the drum and bell towers and the Hall of the Heavenly Kings with its bronze lions to the larger Mahavira Hall behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fayuan_temple',
  title: 'Fayuan Temple',
  anchor: [116.3637048,39.8834411],
  heading: 2,
  description: 'Fayuan Temple in Beijing: a walled row of red halls under grey tile roofs along one axis, from the gate past the drum and bell towers and the Hall of the Heavenly Kings with its bronze lions to the larger Mahavira Hall behind.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[-6.15,4.74],[7.13,4.27],[6.83,-4.43],[-6.68,-3.96]]}],
  parts: [],
  ground: {
    x: -29.1,
    z: -54,
    step: 6,
    nx: 11,
    h: [-1.9,-1.7,-1.7,-1.6,-1.2,-0.9,-0.4,0,0.3,0.3,0.3,-1.8,-1.6,-1.5,-1.3,-1.1,-0.8,-0.4,0,0.3,0.3,0.3,-1.7,-1.5,-1.2,-1,-0.9,-0.8,-0.5,0,0.3,0.3,0.3,-1.6,-1.4,-1,-0.8,-0.7,-0.6,-0.3,0,0.3,0.3,0.3,-1.3,-1.1,-0.9,-0.7,-0.5,-0.2,0,0.2,0.3,0.3,0.3,-1,-0.8,-0.8,-0.7,-0.3,0.1,0.3,0.3,0.3,0.3,0.3,-1,-0.8,-0.8,-0.8,-0.3,0.1,0.3,0.3,0.3,0.3,0.3,-1,-0.8,-0.8,-0.8,-0.3,0.1,0.3,0.3,0.3,0.3,0.3,-1.2,-0.9,-0.8,-0.8,-0.4,0.1,0.3,0.3,0.3,0.2,0,-1.6,-1.2,-1,-0.8,-0.4,0.1,0.3,0.3,0.3,0,-0.3,-2,-1.6,-1.2,-0.8,-0.4,0,0.2,0.2,0.2,-0.2,-0.7,-2.1,-1.6,-1.2,-0.8,-0.6,-0.3,-0.2,-0.2,-0.2,-0.6,-1.1,-2.2,-1.6,-1.2,-0.8,-0.7,-0.7,-0.7,-0.7,-0.7,-1,-1.4,-2.5,-1.9,-1.5,-1.1,-1,-1,-1,-1.1,-1.1,-1.4,-1.8,-2.8,-2.3,-1.9,-1.5,-1.4,-1.4,-1.4,-1.4,-1.4,-1.8,-2.2,-3.1,-2.7,-2.3,-1.8,-1.7,-1.8,-1.8,-1.8,-1.8,-2.2,-2.6,-3.1,-2.7,-2.3,-1.8,-1.8,-2.1,-2.2,-2.3,-2.3,-2.6,-3,-3.1,-2.7,-2.3,-1.8,-1.9,-2.3,-2.7,-2.7,-2.7,-3,-3.4,-3.1,-2.7,-2.4,-2.1,-2.2,-2.5,-2.7,-2.7,-2.7,-3,-3.4,-3.1,-2.7,-2.6,-2.5,-2.5,-2.6,-2.7,-2.7,-2.7,-3,-3.4,-3.2,-2.9,-2.8,-2.8,-2.7,-2.7,-2.7,-2.7,-2.7,-3,-3.3]
  }
};

const design = {
  front: 0,
  eastern: 'cn',
  tone: { wall: 'a24a3a', roof: '6d7072', trim: '2f5f68', base: 'a9a49a', glass: '3a2a24', door: '8c2e24' },
  mat: { wall: 'stucco', roof: 'tile_ceramic', base: 'stone_granite' },
  masses: [
    {
      of: 'plan',
      h: 4.6,
      floors: 1,
      face: 'blank',
      base: { h: 0.8, out: 0.6, color: 'a9a49a' },
      cornice: 'band',
      corniceColor: '2f5f68',
      corniceScale: 1.6,
      roof: { type: 'irimoya', rise: 3.6, over: 1.5, lift: 0.8, gableColor: 'a24a3a' }
    },
    {
      of: { rect: [-2.2,-42,18,11.4,0] },
      y: 1.1,
      h: 5.4,
      floors: 1,
      face: 'blank',
      faces: {
        "0": { style: 'shoji', bay: 3.5, w: 2.9, h: 0.76, sillAt: 0.03, frame: '7a2f24', trim: '7a2f24', glass: '4a2a20', n: 5 }
      },
      base: false,
      cornice: 'band',
      corniceColor: '2f5f68',
      corniceScale: 2,
      roof: { type: 'irimoya', rise: 5, over: 2.1, lift: 1.1, gableColor: 'a24a3a' }
    },
    {
      of: { rect: [-2.2,-41.2,22,17,0] },
      h: 1.1,
      floors: 1,
      face: 'blank',
      color: 'a9a49a',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0.2,53,9.6,5.4,0] },
      h: 4.2,
      floors: 1,
      face: 'blank',
      base: { h: 1.4, out: 0.12, color: '8f8d86' },
      cornice: 'band',
      corniceColor: '9a9891',
      roof: { type: 'irimoya', rise: 2.2, over: 0.8, lift: 0.5, gableColor: '8f8d86' }
    },
    {
      of: { rect: [18.1,29.8,6.4,6.6,0] },
      h: 3.6,
      floors: 1,
      face: 'blank',
      faces: { "0": { style: 'shoji', bay: 2, w: 1.3, h: 0.62, sillAt: 0.03, frame: '7a2f24', trim: '7a2f24', glass: '4a2a20' } },
      base: { h: 0.5, out: 0.3, color: 'a9a49a' },
      cornice: 'band',
      corniceColor: '2f5f68',
      roof: { type: 'flared', rise: 1, over: 0.9, lift: 0.5 }
    },
    {
      of: { rect: [18.1,29.8,4.6000000000000005,4.8,0] },
      y: 4.2,
      h: 2.6,
      floors: 1,
      face: { style: 'shoji', bay: 1.5, w: 1.1, h: 0.6, frame: '7a2f24', trim: '7a2f24', glass: '3a2420' },
      base: false,
      cornice: 'band',
      corniceColor: '2f5f68',
      roof: { type: 'irimoya', rise: 2.2, over: 1.1, lift: 0.8, gableColor: 'a24a3a' }
    },
    {
      of: { rect: [-16.5,32.8,7,6.6,0] },
      h: 3.6,
      floors: 1,
      face: 'blank',
      faces: { "0": { style: 'shoji', bay: 2, w: 1.3, h: 0.62, sillAt: 0.03, frame: '7a2f24', trim: '7a2f24', glass: '4a2a20' } },
      base: { h: 0.5, out: 0.3, color: 'a9a49a' },
      cornice: 'band',
      corniceColor: '2f5f68',
      roof: { type: 'flared', rise: 1, over: 0.9, lift: 0.5 }
    },
    {
      of: { rect: [-16.5,32.8,5.2,4.8,0] },
      y: 4.2,
      h: 2.6,
      floors: 1,
      face: { style: 'shoji', bay: 1.5, w: 1.1, h: 0.6, frame: '7a2f24', trim: '7a2f24', glass: '3a2420' },
      base: false,
      cornice: 'band',
      corniceColor: '2f5f68',
      roof: { type: 'irimoya', rise: 2.2, over: 1.1, lift: 0.8, gableColor: 'a24a3a' }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, w: 2.2, h: 3.3, head: 'round', hood: true, color: '2a1a16', surround: 'c9c4b6' },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      u: 0.1842105263157895,
      y: 1.3,
      w: 1.6,
      h: 2.2,
      head: 'round',
      surround: 'arch',
      trim: 'c9c4b6',
      frame: '7a2f24',
      lights: [4,4]
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      u: 0.8157894736842105,
      y: 1.3,
      w: 1.6,
      h: 2.2,
      head: 'round',
      surround: 'arch',
      trim: 'c9c4b6',
      frame: '7a2f24',
      lights: [4,4]
    },
    { t: 'boxes', at: [[0,4.1,4.75,3.2,1,0.22,0]], color: '22201c' },
    { t: 'boxes', at: [[0,4.3,4.88,2.6,0.5,0.05,0]], color: 'c9a24a' },
    { t: 'boxes', at: [[-4.6,0,7.8,1.4,1.1,1.7,0],[4.6,0,7.8,1.4,1.1,1.7,0]], color: 'c2bdb0' },
    {
      t: 'sculpt',
      at: [-4.6,7.8],
      y: 1.1,
      h: 1.5,
      color: '33352f',
      shapes: [
        { ball: [0,0.45,-0.15], r: [0.33,0.36,0.45] },
        { ball: [0,0.82,0.18], r: 0.3 },
        { ball: [0,0.82,0.42], r: [0.17,0.14,0.13] },
        { limb: [[0.2,0.55,0.15,0.13],[0.22,0.08,0.34,0.11]], mirror: true },
        { ball: [0.27,0.18,-0.3], r: [0.17,0.2,0.28], mirror: true }
      ]
    },
    {
      t: 'sculpt',
      at: [4.6,7.8],
      y: 1.1,
      h: 1.5,
      color: '33352f',
      shapes: [
        { ball: [0,0.45,-0.15], r: [0.33,0.36,0.45] },
        { ball: [0,0.82,0.18], r: 0.3 },
        { ball: [0,0.82,0.42], r: [0.17,0.14,0.13] },
        { limb: [[0.2,0.55,0.15,0.13],[0.22,0.08,0.34,0.11]], mirror: true },
        { ball: [0.27,0.18,-0.3], r: [0.17,0.2,0.28], mirror: true }
      ]
    },
    { t: 'colonnade', mass: 1, edge: 0, depth: 1.5, h: 4.6, bay: 3.55, r: 0.2, order: 'doric', roof: 0, color: '8c2e24' },
    { t: 'boxes', at: [[-2.2,5.3,-34.5,3.6,1.1,0.2,0]], color: '3a2a20' },
    { t: 'boxes', at: [[-2.2,5.6,-34.38,3,0.5,0.05,0]], color: 'c9a24a' },
    { t: 'steps', mass: 2, edge: 0, w: 5, h: 1.1, n: 6, out: 0.3 },
    { t: 'door', mass: 3, edge: 0, w: 3.2, h: 3, color: '8c2e24', surround: '8c2e24' },
    { t: 'boxes', at: [[0.2,3.2,55.85,2.4,0.55,0.14,0]], color: 'd9d4c6' },
    { t: 'wall', path: [[-4.6,53.4],[-25,53.4]], h: 2.9, thick: 0.6 },
    { t: 'wall', path: [[5,53.4],[25,53.4]], h: 2.9, thick: 0.6 },
    { t: 'boxes', at: [[-14.8,2.9,53.4,20.6,0.35,1,0],[15,2.9,53.4,20.2,0.35,1,0]], color: '6d7072' }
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
