// DeTour Reef Light: The DeTour Reef light in northern Lake Huron: an oblong concrete crib standing out of the water, a white square house with a red-brown roof on its deck between davit cranes, and a square white tower with a red-capped lantern rising from the middle.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'detour_reef_light',
  title: 'DeTour Reef Light',
  anchor: [-83.9031275,45.9490839],
  heading: 0,
  description: 'The DeTour Reef light in northern Lake Huron: an oblong concrete crib standing out of the water, a white square house with a red-brown roof on its deck between davit cranes, and a square white tower with a red-capped lantern rising from the middle.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'edece6', trim: 'e8e6dd', roof: '7c4638', base: '45494b', glass: '333d44', door: '6a2a24', wall2: '45494b' },
  mat: { wall: 'metal_painted', trim: 'metal_painted', roof: 'membrane', base: 'concrete_plain', wall2: 'concrete_plain' },
  masses: [
    {
      of: { rect: [0,0,21,14,0] },
      y: -5,
      h: 11.5,
      floors: 1,
      face: 'blank',
      base: false,
      slot: 'wall2',
      cornice: 'band',
      corniceColor: 'd5d3ca',
      roof: { type: 'flat', color: 'c9c7bd' }
    },
    {
      of: { rect: [0,0,8.6,8.6,0] },
      y: 6.5,
      h: 5.4,
      floors: 2,
      face: { style: 'georgian', bay: 2.1, w: 0.8, h: 0.5, surround: 'lintel', trim: 'e8e6dd', lights: [1,2] },
      base: false,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.35, color: '7c4638' }
    },
    {
      of: { rect: [0,0,6.2,6.2,0] },
      y: 11.9,
      h: 1.9,
      floors: 1,
      face: { style: 'georgian', bay: 2, w: 0.8, h: 0.45, surround: 'lintel', trim: 'e8e6dd', lights: [1,2] },
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', color: '7c4638' }
    },
    {
      of: { rect: [0,0,4.2,4.2,0] },
      y: 13.8,
      h: 5.4,
      floors: 2,
      face: { style: 'georgian', bay: 3, w: 0.7, h: 0.5, surround: 'lintel', trim: 'e8e6dd', lights: [1,2], n: 1 },
      base: false,
      cornice: 'simple',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0,0],
      y: 19.2,
      h: 0.2,
      r: 2.1,
      top: 2.1,
      n: 4,
      deg: 0,
      door: false,
      windows: false,
      gallery: { out: 0.6, style: 'plain', color: 'e8e6dd' },
      iron: '2c3033',
      lantern: { r: 1.4, h: 2.4, n: 10, color: '2c3033', sillColor: 'edece6', roof: 'b0282c', top: 'dome', rise: 1.1, vane: true }
    },
    {
      t: 'rods',
      slot: 'trim',
      color: '2c3033',
      lines: [
        [[8.6,6.5,2],[10,10.6,2],0.22],
        [[10,10.6,2],[12.4,9.8,2],0.16],
        [[9.9,10.3,2],[7.6,8.4,2],0.07],
        [[-8.6,6.5,2],[-10,10.6,2],0.22],
        [[-10,10.6,2],[-12.4,9.8,2],0.16],
        [[-9.9,10.3,2],[-7.6,8.4,2],0.07]
      ]
    },
    {
      t: 'rods',
      slot: 'trim',
      color: '8f9294',
      near: 1,
      lines: [
        [[-10.3,6.5,-6.8],[-10.3,7.6,-6.8],0.06],
        [[-10.3,7.55,-6.8],[-8.01,7.55,-6.8],0.06],
        [[-8.01,6.5,-6.8],[-8.01,7.6,-6.8],0.06],
        [[-8.01,7.55,-6.8],[-5.72,7.55,-6.8],0.06],
        [[-5.72,6.5,-6.8],[-5.72,7.6,-6.8],0.06],
        [[-5.72,7.55,-6.8],[-3.43,7.55,-6.8],0.06],
        [[-3.43,6.5,-6.8],[-3.43,7.6,-6.8],0.06],
        [[-3.43,7.55,-6.8],[-1.14,7.55,-6.8],0.06],
        [[-1.14,6.5,-6.8],[-1.14,7.6,-6.8],0.06],
        [[-1.14,7.55,-6.8],[1.14,7.55,-6.8],0.06],
        [[1.14,6.5,-6.8],[1.14,7.6,-6.8],0.06],
        [[1.14,7.55,-6.8],[3.43,7.55,-6.8],0.06],
        [[3.43,6.5,-6.8],[3.43,7.6,-6.8],0.06],
        [[3.43,7.55,-6.8],[5.72,7.55,-6.8],0.06],
        [[5.72,6.5,-6.8],[5.72,7.6,-6.8],0.06],
        [[5.72,7.55,-6.8],[8.01,7.55,-6.8],0.06],
        [[8.01,6.5,-6.8],[8.01,7.6,-6.8],0.06],
        [[8.01,7.55,-6.8],[10.3,7.55,-6.8],0.06],
        [[10.3,6.5,-6.8],[10.3,7.6,-6.8],0.06],
        [[10.3,7.55,-6.8],[10.3,7.55,-4.53],0.06],
        [[10.3,6.5,-4.53],[10.3,7.6,-4.53],0.06],
        [[10.3,7.55,-4.53],[10.3,7.55,-2.27],0.06],
        [[10.3,6.5,-2.27],[10.3,7.6,-2.27],0.06],
        [[10.3,7.55,-2.27],[10.3,7.55,0],0.06],
        [[10.3,6.5,0],[10.3,7.6,0],0.06],
        [[10.3,7.55,0],[10.3,7.55,2.27],0.06],
        [[10.3,6.5,2.27],[10.3,7.6,2.27],0.06],
        [[10.3,7.55,2.27],[10.3,7.55,4.53],0.06],
        [[10.3,6.5,4.53],[10.3,7.6,4.53],0.06],
        [[10.3,7.55,4.53],[10.3,7.55,6.8],0.06],
        [[10.3,6.5,6.8],[10.3,7.6,6.8],0.06],
        [[10.3,7.55,6.8],[8.01,7.55,6.8],0.06],
        [[8.01,6.5,6.8],[8.01,7.6,6.8],0.06],
        [[8.01,7.55,6.8],[5.72,7.55,6.8],0.06],
        [[5.72,6.5,6.8],[5.72,7.6,6.8],0.06],
        [[5.72,7.55,6.8],[3.43,7.55,6.8],0.06],
        [[3.43,6.5,6.8],[3.43,7.6,6.8],0.06],
        [[3.43,7.55,6.8],[1.14,7.55,6.8],0.06],
        [[1.14,6.5,6.8],[1.14,7.6,6.8],0.06],
        [[1.14,7.55,6.8],[-1.14,7.55,6.8],0.06],
        [[-1.14,6.5,6.8],[-1.14,7.6,6.8],0.06],
        [[-1.14,7.55,6.8],[-3.43,7.55,6.8],0.06],
        [[-3.43,6.5,6.8],[-3.43,7.6,6.8],0.06],
        [[-3.43,7.55,6.8],[-5.72,7.55,6.8],0.06],
        [[-5.72,6.5,6.8],[-5.72,7.6,6.8],0.06],
        [[-5.72,7.55,6.8],[-8.01,7.55,6.8],0.06],
        [[-8.01,6.5,6.8],[-8.01,7.6,6.8],0.06],
        [[-8.01,7.55,6.8],[-10.3,7.55,6.8],0.06],
        [[-10.3,6.5,6.8],[-10.3,7.6,6.8],0.06],
        [[-10.3,7.55,6.8],[-10.3,7.55,4.53],0.06],
        [[-10.3,6.5,4.53],[-10.3,7.6,4.53],0.06],
        [[-10.3,7.55,4.53],[-10.3,7.55,2.27],0.06],
        [[-10.3,6.5,2.27],[-10.3,7.6,2.27],0.06],
        [[-10.3,7.55,2.27],[-10.3,7.55,0],0.06],
        [[-10.3,6.5,0],[-10.3,7.6,0],0.06],
        [[-10.3,7.55,0],[-10.3,7.55,-2.27],0.06],
        [[-10.3,6.5,-2.27],[-10.3,7.6,-2.27],0.06],
        [[-10.3,7.55,-2.27],[-10.3,7.55,-4.53],0.06],
        [[-10.3,6.5,-4.53],[-10.3,7.6,-4.53],0.06],
        [[-10.3,7.55,-4.53],[-10.3,7.55,-6.8],0.06]
      ]
    },
    { t: 'rods', slot: 'trim', color: '55595c', lines: [[[2.6,11.9,-2.6],[2.6,24.6,-2.6],0.1]] },
    { t: 'door', mass: 1, edge: 0, w: 1.3, h: 2.3, color: '6a2a24' }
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
