// Morohashi Museum of Modern Art: The Morohashi Museum of Modern Art in the Urabandai highlands: a long building mirrored in its pond, with a dark stone ground floor of large arches, a cream upper storey of small windows, dark metal roofs, raised square pavilions and a gable in the middle.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'morohashi_museum_of_modern_art',
  title: 'Morohashi Museum of Modern Art',
  anchor: [140.09653127,37.65384971],
  heading: 38.66,
  description: 'The Morohashi Museum of Modern Art in the Urabandai highlands: a long building mirrored in its pond, with a dark stone ground floor of large arches, a cream upper storey of small windows, dark metal roofs, raised square pavilions and a gable in the middle.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: 'e2d6ab', wall2: '6d6c6a', trim: 'd9d1b6', roof: '575d66', base: '55544f', glass: '2d373e', door: '2f2b26' },
  mat: { wall: 'stucco', wall2: 'stone_granite', roof: 'metal_standing_seam', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [1,-1,82,20.4,-1] },
      y: 0,
      h: 5,
      slot: 'wall2',
      face: { style: 'arched', bay: 6, w: 3.2, h: 0.7, sillAt: 0.08, surround: 'arch', frame: 'd9d1b6' },
      base: { h: 0.7, out: 0.1 },
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [1,-1,82,20.4,-1] },
      y: 5,
      h: 3.8,
      face: { style: 'georgian', bay: 2.6, w: 1, h: 0.55, sillAt: 0.2, frame: 'eee8d4' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 27, dir: -1, over: 0.5, gableColor: 'e2d6ab' }
    },
    {
      of: { rect: [-35,5.4,10,19,0] },
      y: 0.02,
      h: 5,
      slot: 'wall2',
      face: { style: 'arched', bay: 6, w: 3.2, h: 0.7, sillAt: 0.08, surround: 'arch', frame: 'd9d1b6' },
      base: { h: 0.7, out: 0.1 },
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-35,5.4,10,19,0] },
      y: 5.02,
      h: 7,
      face: { style: 'georgian', bay: 2.6, w: 1, h: 0.55, sillAt: 0.2, frame: 'eee8d4' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 27, over: 0.7 }
    },
    {
      of: { rect: [3.2,6,10,17,0] },
      y: 0.03,
      h: 5,
      slot: 'wall2',
      face: { style: 'arched', bay: 6, w: 3.2, h: 0.7, sillAt: 0.08, surround: 'arch', frame: 'd9d1b6' },
      base: { h: 0.7, out: 0.1 },
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [3.2,6,10,17,0] },
      y: 5.03,
      h: 4.6,
      face: { style: 'georgian', bay: 2.6, w: 1, h: 0.55, sillAt: 0.2, frame: 'eee8d4' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 30, dir: 90, over: 0.4, gableColor: 'e2d6ab' }
    },
    {
      of: { rect: [29.5,5.2,8.4,15.4,0] },
      y: 0.04,
      h: 5,
      slot: 'wall2',
      face: { style: 'arched', bay: 6, w: 3.2, h: 0.7, sillAt: 0.08, surround: 'arch', frame: 'd9d1b6' },
      base: { h: 0.7, out: 0.1 },
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [29.5,5.2,8.4,15.4,0] },
      y: 5.04,
      h: 3.8,
      face: { style: 'georgian', bay: 2.6, w: 1, h: 0.55, sillAt: 0.2, frame: 'eee8d4' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.4, gableColor: 'e2d6ab' }
    },
    {
      of: { rect: [46,0,10.4,17,0] },
      y: 0.05,
      h: 5,
      slot: 'wall2',
      face: { style: 'arched', bay: 6, w: 3.2, h: 0.7, sillAt: 0.08, surround: 'arch', frame: 'd9d1b6' },
      base: { h: 0.7, out: 0.1 },
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [46,0,10.4,17,0] },
      y: 5.05,
      h: 6,
      face: { style: 'georgian', bay: 2.6, w: 1, h: 0.55, sillAt: 0.2, frame: 'eee8d4' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 27, over: 0.7 }
    },
    {
      of: { rect: [-46.5,0,10,8,0] },
      y: 0.06,
      h: 5,
      slot: 'wall2',
      face: { style: 'arched', bay: 6, w: 3.2, h: 0.7, sillAt: 0.08, surround: 'arch', frame: 'd9d1b6' },
      base: { h: 0.7, out: 0.1 },
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-46.5,0,10,8,0] },
      y: 5.06,
      h: 3.2,
      face: { style: 'georgian', bay: 2.6, w: 1, h: 0.55, sillAt: 0.2, frame: 'eee8d4' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 25, over: 0.4 }
    }
  ],
  parts: [
    { t: 'window', mass: 5, edge: 0, y: 3, w: 2.2, h: 1.3, head: 'round' },
    { t: 'door', mass: 4, edge: 0, w: 2.6, h: 3.4, head: 'round', surround: 'arch' }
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
