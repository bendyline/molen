// Clifton Suspension Bridge: Clifton Suspension Bridge: two rough stone towers with tall arches, chains and 81 pairs of rods over the Avon Gorge.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'clifton_suspension_bridge',
  title: 'Clifton Suspension Bridge',
  anchor: [-2.62780903,51.45497161],
  heading: -32.32768,
  description: 'Clifton Suspension Bridge: two rough stone towers with tall arches, chains and 81 pairs of rods over the Avon Gorge.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  cornice: 'none',
  ground: false,
  tone: { base: '8f8172', wall: '8f8172', trim: 'b9b3a6' },
  mat: { base: 'stone_granite', wall: 'stone_granite', trim: 'concrete_plain' },
  profile: [[-122.485,0,0],[-112,0,0],[-5,0.9,0],[102,0,0],[122.485,0,0]],
  masses: [],
  parts: [
    {
      t: 'deck',
      path: [[-122.485,0,0],[-112,0,0],[-5,0.9,0],[102,0,0],[122.485,0,0]],
      w: 9.4,
      thick: 0.35,
      walk: 1.7,
      kerb: 0.25,
      lanes: 1,
      color: 'a9a79e',
      deck: '67676a',
      walkColor: '9a968c',
      girders: { n: 2, h: 1.1, w: 0.35, in: 0.5, color: 'c9c8c0' },
      parapet: { style: 'rail', h: 1.35, bars: [0.25,0.5,0.75,1], every: 2.65, color: 'c9c8c0' }
    },
    {
      t: 'cable',
      from: [-112,22.3,-3.1],
      to: [102,22.3,-3.1],
      sag: 20.2,
      box: [0.5,1.1],
      color: 'c9c8c0',
      hang: { every: 2.65, y: [0.2,0.2], r: 0.035, color: 'c9c8c0' }
    },
    { t: 'cable', from: [-112,22.3,-3.1], to: [-151,1,-3.1], box: [0.5,1.1], color: 'c9c8c0' },
    { t: 'cable', from: [102,22.3,-3.1], to: [141,1,-3.1], box: [0.5,1.1], color: 'c9c8c0' },
    {
      t: 'cable',
      from: [-112,22.3,3.1],
      to: [102,22.3,3.1],
      sag: 20.2,
      box: [0.5,1.1],
      color: 'c9c8c0',
      hang: { every: 2.65, y: [0.2,0.2], r: 0.035, color: 'c9c8c0' }
    },
    { t: 'cable', from: [-112,22.3,3.1], to: [-151,1,3.1], box: [0.5,1.1], color: 'c9c8c0' },
    { t: 'cable', from: [102,22.3,3.1], to: [141,1,3.1], box: [0.5,1.1], color: 'c9c8c0' },
    {
      t: 'archbridge',
      at: [-112,0],
      deg: 90,
      len: 11.6,
      w: 9.4,
      y: 13,
      drop: 12.98,
      spans: [[0,4.6,2.3,1.4]],
      parapet: false,
      ring: 0.5,
      deck: '8f8172'
    },
    {
      t: 'archbridge',
      at: [-112,0],
      deg: 90,
      len: 10.4,
      w: 8.2,
      y: 21.6,
      drop: 8.6,
      spans: [[0,4,2,2.2]],
      parapet: false,
      ring: 0.5,
      deck: '8f8172'
    },
    { t: 'box', at: [-112,21.6,0], size: [9.6,0.7,12], deg: 0, color: 'b9b3a6' },
    { t: 'box', at: [-112,22.3,0], size: [8.4,2.2,10.4], deg: 0 },
    { t: 'box', at: [-112,24.5,0], size: [10,0.8,12.2], deg: 0, color: 'b9b3a6' },
    {
      t: 'archbridge',
      at: [102,0],
      deg: 90,
      len: 11.6,
      w: 9.4,
      y: 13,
      drop: 12.98,
      spans: [[0,4.6,2.3,1.4]],
      parapet: false,
      ring: 0.5,
      deck: '8f8172'
    },
    {
      t: 'archbridge',
      at: [102,0],
      deg: 90,
      len: 10.4,
      w: 8.2,
      y: 21.6,
      drop: 8.6,
      spans: [[0,4,2,2.2]],
      parapet: false,
      ring: 0.5,
      deck: '8f8172'
    },
    { t: 'box', at: [102,21.6,0], size: [9.6,0.7,12], deg: 0, color: 'b9b3a6' },
    { t: 'box', at: [102,22.3,0], size: [8.4,2.2,10.4], deg: 0 },
    { t: 'box', at: [102,24.5,0], size: [10,0.8,12.2], deg: 0, color: 'b9b3a6' },
    { t: 'box', at: [102,-26.6,0], size: [16,26,14], deg: 0, color: '8a5a48' },
    { t: 'box', at: [-112,-30.6,0], size: [16,30,14], deg: 0, color: '8a5a48' }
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
