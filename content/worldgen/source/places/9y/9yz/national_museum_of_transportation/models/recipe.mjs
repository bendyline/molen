// National Museum of Transportation: The National Museum of Transportation near St. Louis: a very long open shed with a low metal roof on steel posts over tracks of preserved locomotives, with a yellow diesel, a black steam engine and a silver streamliner at its end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'national_museum_of_transportation',
  title: 'National Museum of Transportation',
  anchor: [-90.46103759,38.57181039],
  heading: -30.403,
  description: 'The National Museum of Transportation near St. Louis: a very long open shed with a low metal roof on steel posts over tracks of preserved locomotives, with a yellow diesel, a black steam engine and a silver streamliner at its end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: '8d9296', trim: '73777c', base: '8d8a84', roof: 'a8b0b2', glass: '333d44', wall2: '6a3b32' },
  mat: { wall: 'metal_painted', roof: 'metal_standing_seam', trim: 'metal_painted' },
  masses: [
    {
      of: { ring: [[-73.4,17.2],[73.5,17.2],[73.5,-17.1],[-73.4,-17.1]] },
      y: 6.4,
      h: 0.5,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 11, dir: 0, over: 0.8 }
    },
    {
      of: { rect: [10,31.5,36,22,5.8] },
      h: 4.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'modern', bay: 5, w: 1.6 },
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 18, over: 0.5 }
    }
  ],
  parts: [
    {
      t: 'boxes',
      slot: 'trim',
      color: '55595e',
      at: [[-72,0,-16.4,0.45,6.4,0.45,0],[-72,0,0,0.45,6.4,0.45,0],[-72,0,16.4,0.45,6.4,0.45,0],[-64,0,-16.4,0.45,6.4,0.45,0],[-64,0,0,0.45,6.4,0.45,0],[-64,0,16.4,0.45,6.4,0.45,0],[-56,0,-16.4,0.45,6.4,0.45,0],[-56,0,0,0.45,6.4,0.45,0],[-56,0,16.4,0.45,6.4,0.45,0],[-48,0,-16.4,0.45,6.4,0.45,0],[-48,0,0,0.45,6.4,0.45,0],[-48,0,16.4,0.45,6.4,0.45,0],[-40,0,-16.4,0.45,6.4,0.45,0],[-40,0,0,0.45,6.4,0.45,0],[-40,0,16.4,0.45,6.4,0.45,0],[-32,0,-16.4,0.45,6.4,0.45,0],[-32,0,0,0.45,6.4,0.45,0],[-32,0,16.4,0.45,6.4,0.45,0],[-24,0,-16.4,0.45,6.4,0.45,0],[-24,0,0,0.45,6.4,0.45,0],[-24,0,16.4,0.45,6.4,0.45,0],[-16,0,-16.4,0.45,6.4,0.45,0],[-16,0,0,0.45,6.4,0.45,0],[-16,0,16.4,0.45,6.4,0.45,0],[-8,0,-16.4,0.45,6.4,0.45,0],[-8,0,0,0.45,6.4,0.45,0],[-8,0,16.4,0.45,6.4,0.45,0],[0,0,-16.4,0.45,6.4,0.45,0],[0,0,0,0.45,6.4,0.45,0],[0,0,16.4,0.45,6.4,0.45,0],[8,0,-16.4,0.45,6.4,0.45,0],[8,0,0,0.45,6.4,0.45,0],[8,0,16.4,0.45,6.4,0.45,0],[16,0,-16.4,0.45,6.4,0.45,0],[16,0,0,0.45,6.4,0.45,0],[16,0,16.4,0.45,6.4,0.45,0],[24,0,-16.4,0.45,6.4,0.45,0],[24,0,0,0.45,6.4,0.45,0],[24,0,16.4,0.45,6.4,0.45,0],[32,0,-16.4,0.45,6.4,0.45,0],[32,0,0,0.45,6.4,0.45,0],[32,0,16.4,0.45,6.4,0.45,0],[40,0,-16.4,0.45,6.4,0.45,0],[40,0,0,0.45,6.4,0.45,0],[40,0,16.4,0.45,6.4,0.45,0],[48,0,-16.4,0.45,6.4,0.45,0],[48,0,0,0.45,6.4,0.45,0],[48,0,16.4,0.45,6.4,0.45,0],[56,0,-16.4,0.45,6.4,0.45,0],[56,0,0,0.45,6.4,0.45,0],[56,0,16.4,0.45,6.4,0.45,0],[64,0,-16.4,0.45,6.4,0.45,0],[64,0,0,0.45,6.4,0.45,0],[64,0,16.4,0.45,6.4,0.45,0],[72,0,-16.4,0.45,6.4,0.45,0],[72,0,0,0.45,6.4,0.45,0],[72,0,16.4,0.45,6.4,0.45,0]],
      near: 1
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '2a2a2c',
      at: [[-84,0.5,-8,21,0.7,2.6,0],[-91.14,0,-8,3.4,0.6,2.2,0],[-76.86,0,-8,3.4,0.6,2.2,0]]
    },
    { t: 'boxes', slot: 'trim', color: 'e8b626', at: [[-85.68,1.2,-8,15.96,2.5,2.4,0],[-75.81,1.2,-8,3.78,3.2,3,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'b8322a',
      at: [[-85.68,2.2,-8,16.060000000000002,0.5,2.5,0],[-75.81,2.2,-8,3.88,0.5,3.1,0]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '2a2a2c',
      at: [[-52,0.5,8,17,0.7,2.6,0],[-57.78,0,8,3.4,0.6,2.2,0],[-46.22,0,8,3.4,0.6,2.2,0]]
    },
    { t: 'boxes', slot: 'trim', color: 'e8b626', at: [[-53.36,1.2,8,12.92,2.5,2.4,0],[-45.37,1.2,8,3.06,3.2,3,0]] },
    { t: 'boxes', slot: 'trim', color: '23242a', at: [[-53.36,2.2,8,13.02,0.5,2.5,0],[-45.37,2.2,8,3.16,0.5,3.1,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '26272b',
      at: [[-78,0.5,4,13,0.6,2.4,0],[-73.6,1,4,4,3.1,2.8,0],[-84.6,1,4,0.6,1.9,1.9,0]]
    },
    { t: 'rods', color: '2e2f34', lines: [[[-84.4,2.3,4],[-75,2.3,4],1.15],[[-82.5,3.2,4],[-82.5,4.6,4],0.4]] },
    {
      t: 'rods',
      near: 1,
      color: '1c1c1e',
      lines: [
        [[-83,0.75,2.6],[-83,0.75,2.9],0.75],
        [[-83,0.75,5.1],[-83,0.75,5.4],0.75],
        [[-80.5,0.75,2.6],[-80.5,0.75,2.9],0.75],
        [[-80.5,0.75,5.1],[-80.5,0.75,5.4],0.75],
        [[-78,0.75,2.6],[-78,0.75,2.9],0.75],
        [[-78,0.75,5.1],[-78,0.75,5.4],0.75],
        [[-75.5,0.75,2.6],[-75.5,0.75,2.9],0.75],
        [[-75.5,0.75,5.1],[-75.5,0.75,5.4],0.75]
      ]
    },
    { t: 'boxes', slot: 'trim', color: 'c6cacd', at: [[-86,0.7,12.5,22,2.7,2.7,0],[-99,0.7,12.5,4,1.9,2.6,0]] },
    { t: 'boxes', slot: 'trim', color: 'c0352c', at: [[-86,1.9,12.5,22.1,0.6,2.8,0]] },
    { t: 'boxes', slot: 'trim', color: '2b3a46', at: [[-95,2.6,12.5,3,0.55,2.8,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: '2a2a2c',
      at: [[36,0.5,-8,18,0.7,2.6,0],[29.88,0,-8,3.4,0.6,2.2,0],[42.12,0,-8,3.4,0.6,2.2,0]],
      near: 1
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '2c3440',
      at: [[34.56,1.2,-8,13.68,2.5,2.4,0],[43.02,1.2,-8,3.2399999999999998,3.2,3,0]],
      near: 1
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'd8a82c',
      at: [[34.56,2.2,-8,13.78,0.5,2.5,0],[43.02,2.2,-8,3.34,0.5,3.1,0]],
      near: 1
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '2a2a2c',
      at: [[30,0.5,8,24,0.7,2.6,0],[21.84,0,8,3.4,0.6,2.2,0],[38.16,0,8,3.4,0.6,2.2,0]],
      near: 1
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '8a3a2e',
      at: [[28.08,1.2,8,18.240000000000002,2.5,2.4,0],[39.36,1.2,8,4.32,3.2,3,0]],
      near: 1
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'e8e4da',
      at: [[28.08,2.2,8,18.340000000000003,0.5,2.5,0],[39.36,2.2,8,4.42,0.5,3.1,0]],
      near: 1
    }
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
