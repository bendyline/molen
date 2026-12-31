// Kallo Lighthouse: The 1903 Kallo lighthouse off Pori: a white eight-sided wooden tower with a flared foot, two railed galleries and a wide-windowed lantern under a white cap, built against a red boarded keeper’s house with white trim, dark gabled roofs and a porch.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kallo_lighthouse',
  title: 'Kallo Lighthouse',
  anchor: [21.46233443,61.5945825],
  heading: -5,
  description: 'The 1903 Kallo lighthouse off Pori: a white eight-sided wooden tower with a flared foot, two railed galleries and a wide-windowed lantern under a white cap, built against a red boarded keeper’s house with white trim, dark gabled roofs and a porch.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'f2f1ec', wall2: '8a2f26', trim: 'eeece4', roof: '33363a', base: '8a7f74', glass: '39464f', door: 'eeece4' },
  mat: {
    wall: 'wood_painted_lap',
    wall2: 'wood_vertical',
    trim: 'wood_painted_lap',
    roof: 'metal_standing_seam',
    base: 'stone_granite'
  },
  masses: [
    {
      of: { rect: [-3.6,-1.6,4.6,6.4,0] },
      h: 6.6,
      floors: 2,
      slot: 'wall2',
      face: { style: 'victorian', bay: 2.8, w: 0.95, h: 0.55, surround: 'flat', trim: 'eeece4', lights: [2,2] },
      base: { h: 0.7 },
      quoins: 'eeece4',
      cornice: 'eaves',
      corniceColor: 'eeece4',
      roof: { type: 'gable', pitch: 38, dir: 90, over: 0.35, verge: 'board' }
    },
    {
      of: { rect: [-9.6,-1.8,8,5.6,0] },
      y: 0.02,
      h: 3.9,
      floors: 1,
      slot: 'wall2',
      face: { style: 'victorian', bay: 2.8, w: 0.95, h: 0.55, surround: 'flat', trim: 'eeece4', lights: [2,2] },
      base: { h: 0.7 },
      quoins: 'eeece4',
      cornice: 'eaves',
      corniceColor: 'eeece4',
      roof: { type: 'gable', pitch: 34, dir: 0, over: 0.35, verge: 'board' }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0.6,0],
      n: 8,
      deg: 0,
      h: 7.4,
      r: 2.35,
      top: 1.75,
      flare: 0.75,
      curve: 0.3,
      color: 'f2f1ec',
      door: false,
      windows: { n: 1, from: 3.2, w: 0.55, h: 0.7, deg: [0] },
      gallery: { out: 0.7, style: 'brackets', color: 'f2f1ec', deck: 'f2f1ec' },
      iron: 'eeece4',
      watch: false,
      lantern: false
    },
    {
      t: 'beacon',
      at: [0.6,0],
      n: 8,
      deg: 0,
      y: 7.4,
      h: 3.1,
      r: 1.65,
      top: 1.55,
      color: 'f2f1ec',
      door: false,
      windows: { n: 1, from: 0.9, w: 0.9, h: 1.3, deg: [0,45,-45,90] },
      gallery: { out: 0.65, style: 'brackets', color: 'f2f1ec', deck: 'f2f1ec' },
      iron: 'eeece4',
      lantern: {
        r: 1.7,
        h: 2.6,
        sill: 0.5,
        n: 8,
        color: 'eeece4',
        sillColor: 'f2f1ec',
        roof: 'eeece4',
        top: 'cone',
        rise: 1.1,
        vane: true
      }
    },
    { t: 'box', slot: 'trim', color: 'e6e4dc', at: [3.1,0.5,0], size: [0.45,6.6,1.2] },
    {
      t: 'veranda',
      mass: 1,
      edge: 0,
      depth: 1.7,
      h: 2.6,
      bay: 1.8,
      r: 0.09,
      order: 'square',
      rise: 0.6,
      rail: true,
      y: 0.7
    },
    { t: 'door', mass: 1, edge: 0, w: 1, h: 2.1, y: 0.7, color: 'eeece4', steps: 3 },
    { t: 'chimneys', at: [[-8.6,-2,6.8,0.7,0.7,0]], color: '3a3a3c' },
    { t: 'turned', at: [0.6,0], n: 8, slot: 'base', deg: 22.5, layers: [[-1,3.4],[0.55,3.3],[0.6,2.6]] }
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
