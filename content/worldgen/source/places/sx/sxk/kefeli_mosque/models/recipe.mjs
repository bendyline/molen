// Kefeli Mosque: The Kefeli Mosque, an old Byzantine monastery hall: a long plain box of stone and brick bands with arched windows high up, a low tiled roof, a rounded apse at one end and a banded brick minaret.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kefeli_mosque',
  title: 'Kefeli Mosque',
  anchor: [28.94158175,41.02952677],
  heading: 14.62087399,
  description: 'The Kefeli Mosque, an old Byzantine monastery hall: a long plain box of stone and brick bands with arched windows high up, a low tiled roof, a rounded apse at one end and a banded brick minaret.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[4.84,12.09],[5.8,-11.9],[-4.31,-12.29],[-5.03,2.79],[-4.87,2.75],[-5.21,11.92]]}], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '9b7260', trim: 'cdbfa6', roof: '8d5c46', base: '877a6a', glass: '333a42', door: '4a3022' },
  mat: { wall: 'brick', roof: 'tile_ceramic', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 9.4,
      floors: [5,4.4],
      face: { style: 'arched', bay: 2.7, w: 1, h: 0.62, surround: 'arch', rows: { "0": { n: 3, head: 'flat', h: 0.36 } } },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 20, over: 0.45 }
    },
    {
      of: { apse: [0.75,-12.1,4,180,9,0.3] },
      y: 0.02,
      h: 7.6,
      floors: [4,3.6],
      face: { style: 'arched', bay: 2.6, w: 0.8, h: 0.6, rows: { "0": 'blank' } },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 1.3, over: 0.3 }
    }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [1.1,2.2,3.3,4.4,5.5,8.6], h: 0.34, d: 0.03, color: 'c2b094', near: 1 },
    { t: 'bands', mass: 1, ys: [1.2,2.5,3.8,5.1,6.4], h: 0.34, d: 0.04, color: 'c2b094', near: 1 },
    { t: 'door', mass: 0, edge: 0, u: 0.3, w: 1.5, h: 2.6, head: 'round' },
    { t: 'box', at: [-5.3,0,-11.2], size: [2.125,4.2,2.125], slot: 'wall', color: '9d6552' },
    { t: 'turned', at: [-5.3,-11.2], n: 12, color: '9d6552', layers: [[4.2,0.884],[14.5,0.85]], capBottom: false },
    {
      t: 'turned',
      at: [-5.3,-11.2],
      n: 12,
      color: 'cfc2aa',
      near: 2,
      capBottom: false,
      layers: [[4.9,0.9095],[5.2,0.9095]]
    },
    {
      t: 'turned',
      at: [-5.3,-11.2],
      n: 12,
      color: 'cfc2aa',
      near: 2,
      capBottom: false,
      layers: [[5.8500000000000005,0.9095],[6.15,0.9095]]
    },
    {
      t: 'turned',
      at: [-5.3,-11.2],
      n: 12,
      color: 'cfc2aa',
      near: 2,
      capBottom: false,
      layers: [[6.800000000000001,0.9095],[7.1000000000000005,0.9095]]
    },
    {
      t: 'turned',
      at: [-5.3,-11.2],
      n: 12,
      color: 'cfc2aa',
      near: 2,
      capBottom: false,
      layers: [[7.750000000000001,0.9095],[8.05,0.9095]]
    },
    {
      t: 'turned',
      at: [-5.3,-11.2],
      n: 12,
      color: 'cfc2aa',
      near: 2,
      capBottom: false,
      layers: [[8.700000000000001,0.9095],[9.000000000000002,0.9095]]
    },
    {
      t: 'turned',
      at: [-5.3,-11.2],
      n: 12,
      color: 'cfc2aa',
      near: 2,
      capBottom: false,
      layers: [[9.65,0.9095],[9.950000000000001,0.9095]]
    },
    {
      t: 'turned',
      at: [-5.3,-11.2],
      n: 12,
      color: 'cfc2aa',
      near: 2,
      capBottom: false,
      layers: [[10.6,0.9095],[10.9,0.9095]]
    },
    {
      t: 'turned',
      at: [-5.3,-11.2],
      n: 12,
      color: 'cfc2aa',
      near: 2,
      capBottom: false,
      layers: [[11.549999999999999,0.9095],[11.85,0.9095]]
    },
    {
      t: 'turned',
      at: [-5.3,-11.2],
      n: 12,
      color: 'cfc2aa',
      near: 2,
      capBottom: false,
      layers: [[12.499999999999998,0.9095],[12.799999999999999,0.9095]]
    },
    {
      t: 'turned',
      at: [-5.3,-11.2],
      n: 12,
      color: 'cfc2aa',
      near: 2,
      capBottom: false,
      layers: [[13.449999999999998,0.9095],[13.749999999999998,0.9095]]
    },
    {
      t: 'turned',
      at: [-5.3,-11.2],
      n: 12,
      color: 'd9d2c2',
      layers: [[14.5,0.85],[14.75,1.003],[15,1.2069999999999999],[15.25,1.428],[15.5,1.6575],[15.66,1.6575]]
    },
    { t: 'turned', at: [-5.3,-11.2], n: 12, color: 'cfc8b8', layers: [[15.66,1.581],[16.55,1.581]], capBottom: false },
    { t: 'turned', at: [-5.3,-11.2], n: 12, color: '9d6552', layers: [[15.66,0.697],[19,0.68],[19.2,0.85]] },
    { t: 'turned', at: [-5.3,-11.2], n: 12, slot: 'roof', color: '8c8a80', layers: [[19.2,0.833],[22.8,0.05]] },
    { t: 'finial', at: [-5.3,-11.2], y: 22.75, h: 1.1, kind: 'crescent', color: 'c9a648' }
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
