// Korner's Folly: Three-and-a-half-storey red brick house of 1880 with very steep crossing gables edged in white, tall chimneys, round-headed windows and a deep porch with white posts.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'korner_s_folly',
  title: 'Korner\'s Folly',
  anchor: [-80.07877229,36.11521513],
  heading: 46.975,
  description: 'Three-and-a-half-storey red brick house of 1880 with very steep crossing gables edged in white, tall chimneys, round-headed windows and a deep porch with white posts.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 16,
  tone: { wall: '9a5a3e', trim: 'e8e4da', roof: '4a4448', base: '8a4a36', glass: '303840', door: '4a2a1c' },
  mat: { wall: 'brick', roof: 'slate', base: 'brick' },
  masses: [
    {
      of: { rect: [-3,0,14,20,0] },
      h: 10.4,
      floors: [3.8,3.4,3.2],
      face: { style: 'arched', bay: 3.6, w: 1.05, h: 0.64, trim: 'e8e4da', frame: 'e8e4da' },
      courses: [1],
      cornice: 'eaves',
      corniceColor: 'e8e4da',
      roof: { type: 'gable', pitch: 56, dir: 90, over: 0.6, verge: 'board', gableColor: '9a5a3e' }
    },
    {
      of: { rect: [-1.5,-0.4,19,9.4,0] },
      y: 0.02,
      h: 10.4,
      floors: [3.8,3.4,3.2],
      face: { style: 'arched', bay: 3, w: 1.05, h: 0.64, trim: 'e8e4da', frame: 'e8e4da' },
      cornice: 'eaves',
      corniceColor: 'e8e4da',
      roof: { type: 'gable', pitch: 58, over: 0.6, verge: 'board', gableColor: '9a5a3e' }
    }
  ],
  parts: [
    { t: 'window', mass: 0, edge: 2, y: 11.6, w: 1, h: 2.2, head: 'round' },
    { t: 'window', mass: 0, edge: 0, y: 11.6, w: 1, h: 2.2, head: 'round' },
    { t: 'window', mass: 1, edge: 1, y: 11.6, w: 1, h: 2.2, head: 'round' },
    { t: 'window', mass: 1, edge: 3, y: 11.6, w: 1, h: 2.2, head: 'round' },
    { t: 'balcony', mass: 1, edge: 3, w: 2.6, depth: 0.9, y: 10.2 },
    {
      t: 'veranda',
      mass: 0,
      edge: 2,
      depth: 3,
      h: 3.1,
      bay: 2.7,
      r: 0.09,
      rail: 0,
      color: 'e8e4da',
      roofColor: '4a4448',
      rise: 1
    },
    {
      t: 'veranda',
      mass: 0,
      edge: 3,
      depth: 2.6,
      h: 3.1,
      bay: 2.7,
      r: 0.09,
      rail: 0,
      color: 'e8e4da',
      roofColor: '4a4448',
      rise: 1
    },
    {
      t: 'boxes',
      slot: 'base',
      at: [[-10,0,-13,0.8,2.4,0.8,0],[-6.5,0,-13,0.8,2.4,0.8,0],[-3,0,-13,0.8,2.4,0.8,0],[0.5,0,-13,0.8,2.4,0.8,0],[4,0,-13,0.8,2.4,0.8,0]]
    },
    { t: 'wall', path: [[-12.4,-13],[-4.6,-13]], thick: 0.35, h: 1.1, slot: 'base' },
    { t: 'wall', path: [[-1.6,-13],[4.2,-13]], thick: 0.35, h: 1.1, slot: 'base' },
    {
      t: 'chimneys',
      at: [[-3,-8.4,19.5,1.5,0.9,0],[-3,8.4,19.5,1.5,0.9,0],[6.6,-0.4,18.6,0.9,1.3,0],[-9.4,-0.4,18.6,0.9,1.3,0]]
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
