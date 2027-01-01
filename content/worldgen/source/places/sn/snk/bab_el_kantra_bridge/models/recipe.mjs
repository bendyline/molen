// Bab El Kantra Bridge: El Kantara bridge: one pale flat arch with an arcade of slender spandrel posts, a tall masonry pier and a smaller round arch beside it, over the Rhumel gorge.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bab_el_kantra_bridge',
  title: 'Bab El Kantra Bridge',
  anchor: [6.618117460920099,36.36902799102185],
  heading: 3.08218,
  description: 'El Kantara bridge: one pale flat arch with an arcade of slender spandrel posts, a tall masonry pier and a smaller round arch beside it, over the Rhumel gorge.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones. The deck is fitted to the published ground at both banks; its true level was not measured."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  cornice: 'none',
  ground: false,
  tone: { base: '93876f', wall: 'a5a49c', trim: 'bcbab0' },
  mat: { base: 'stone_limestone', wall: 'concrete_plain', trim: 'concrete_plain' },
  profile: [[-65.094,0,0],[65.094,0,0]],
  masses: [],
  parts: [
    {
      t: 'deck',
      path: [[-65.094,0,0],[65.094,0,0]],
      w: 11,
      thick: 0.6,
      lanes: 2,
      walk: 1.7,
      color: 'b4b2a8',
      deck: '5f6062',
      walkColor: '8f8b81',
      drop: 30,
      lamps: { every: 22, h: 5 },
      parapet: { style: 'rail', h: 1.15, bars: [0.5,1], every: 2.2, color: 'b4b2a8' }
    },
    { t: 'cable', from: [-44,-15,0], to: [20,-15,0], sag: -13, box: [9.8,1.7], color: 'a5a49c' },
    {
      t: 'archbridge',
      at: [-12,0],
      len: 64,
      w: 10.2,
      y: -0.62,
      drop: 2.3,
      spans: [[-29.6,3.9,1.6,0.25],[-25.04615384615385,3.9,1.6,0.25],[-20.492307692307694,3.9,1.6,0.25],[-15.938461538461539,3.9,1.6,0.25],[-11.384615384615387,3.9,1.6,0.25],[-6.830769230769231,3.9,1.6,0.25],[-2.276923076923076,3.9,1.6,0.25],[2.2769230769230795,3.9,1.6,0.25],[6.830769230769228,3.9,1.6,0.25],[11.384615384615387,3.9,1.6,0.25],[15.938461538461539,3.9,1.6,0.25],[20.492307692307698,3.9,1.6,0.25],[25.04615384615385,3.9,1.6,0.25],[29.6,3.9,1.6,0.25]],
      parapet: false,
      ring: false,
      deck: 'a5a49c'
    },
    { t: 'box', at: [-41.6,-13.123125000000002,-4.6], size: [0.8,10.923125000000002,0.8], deg: 0, color: 'a5a49c' },
    { t: 'box', at: [-41.6,-13.123125000000002,4.6], size: [0.8,10.923125000000002,0.8], deg: 0, color: 'a5a49c' },
    {
      t: 'box',
      at: [-37.04615384615385,-9.963894230769233,-4.6],
      size: [0.8,7.763894230769233,0.8],
      deg: 0,
      color: 'a5a49c'
    },
    {
      t: 'box',
      at: [-37.04615384615385,-9.963894230769233,4.6],
      size: [0.8,7.763894230769233,0.8],
      deg: 0,
      color: 'a5a49c'
    },
    {
      t: 'box',
      at: [-32.49230769230769,-7.331201923076922,-4.6],
      size: [0.8,5.1312019230769215,0.8],
      deg: 0,
      color: 'a5a49c'
    },
    {
      t: 'box',
      at: [-32.49230769230769,-7.331201923076922,4.6],
      size: [0.8,5.1312019230769215,0.8],
      deg: 0,
      color: 'a5a49c'
    },
    {
      t: 'box',
      at: [-27.93846153846154,-5.225048076923077,-4.6],
      size: [0.8,3.0250480769230768,0.8],
      deg: 0,
      color: 'a5a49c'
    },
    {
      t: 'box',
      at: [-27.93846153846154,-5.225048076923077,4.6],
      size: [0.8,3.0250480769230768,0.8],
      deg: 0,
      color: 'a5a49c'
    },
    {
      t: 'box',
      at: [-23.384615384615387,-3.6454326923076934,-4.6],
      size: [0.8,1.4454326923076932,0.8],
      deg: 0,
      color: 'a5a49c'
    },
    {
      t: 'box',
      at: [-23.384615384615387,-3.6454326923076934,4.6],
      size: [0.8,1.4454326923076932,0.8],
      deg: 0,
      color: 'a5a49c'
    },
    {
      t: 'box',
      at: [-0.6153846153846132,-3.6454326923076934,-4.6],
      size: [0.8,1.4454326923076932,0.8],
      deg: 0,
      color: 'a5a49c'
    },
    {
      t: 'box',
      at: [-0.6153846153846132,-3.6454326923076934,4.6],
      size: [0.8,1.4454326923076932,0.8],
      deg: 0,
      color: 'a5a49c'
    },
    {
      t: 'box',
      at: [3.9384615384615387,-5.225048076923077,-4.6],
      size: [0.8,3.0250480769230768,0.8],
      deg: 0,
      color: 'a5a49c'
    },
    {
      t: 'box',
      at: [3.9384615384615387,-5.225048076923077,4.6],
      size: [0.8,3.0250480769230768,0.8],
      deg: 0,
      color: 'a5a49c'
    },
    {
      t: 'box',
      at: [8.492307692307698,-7.331201923076925,-4.6],
      size: [0.8,5.131201923076925,0.8],
      deg: 0,
      color: 'a5a49c'
    },
    {
      t: 'box',
      at: [8.492307692307698,-7.331201923076925,4.6],
      size: [0.8,5.131201923076925,0.8],
      deg: 0,
      color: 'a5a49c'
    },
    {
      t: 'box',
      at: [13.04615384615385,-9.963894230769233,-4.6],
      size: [0.8,7.763894230769233,0.8],
      deg: 0,
      color: 'a5a49c'
    },
    {
      t: 'box',
      at: [13.04615384615385,-9.963894230769233,4.6],
      size: [0.8,7.763894230769233,0.8],
      deg: 0,
      color: 'a5a49c'
    },
    { t: 'box', at: [17.6,-13.123125000000002,-4.6], size: [0.8,10.923125000000002,0.8], deg: 0, color: 'a5a49c' },
    { t: 'box', at: [17.6,-13.123125000000002,4.6], size: [0.8,10.923125000000002,0.8], deg: 0, color: 'a5a49c' },
    { t: 'box', at: [23.6,-46,0], size: [7.4,32,11.4], deg: 0, color: '93876f' },
    { t: 'box', at: [23.4,-14,0], size: [6.6,13.4,10.8], deg: 0, color: '93876f' },
    { t: 'box', at: [23.4,-1.5,0], size: [7.4,0.8,11.6], deg: 0, color: 'bcbab0' },
    {
      t: 'archbridge',
      at: [45.9,0],
      len: 38.2,
      w: 10.6,
      y: -0.62,
      drop: 24,
      spans: [[-7,10.5,5.25,1.7]],
      parapet: false,
      ring: 0.7,
      deck: '93876f',
      color: 'a09884'
    },
    {
      t: 'archbridge',
      at: [-54.5,0],
      len: 21,
      w: 10.6,
      y: -0.62,
      drop: 19,
      spans: [[2,6,3,2]],
      parapet: false,
      ring: 0.5,
      deck: '93876f',
      color: 'a09884'
    },
    { t: 'box', at: [-46,-30,0], size: [6,14,11.6], deg: 0, color: '93876f' }
  ],
  bury: 2.5,
  raise: { by: [3, 0.023044, 0], foot: -46, top: -2 }
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
