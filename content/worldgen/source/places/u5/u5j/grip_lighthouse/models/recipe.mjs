// Grip Lighthouse: Grip Lighthouse off Kristiansund: a very slim tall tower, red above a broad white conical foot, standing on a low skerry.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'grip_lighthouse',
  title: 'Grip Lighthouse',
  anchor: [7.6091268,63.2338716],
  heading: 0,
  description: 'Grip Lighthouse off Kristiansund: a very slim tall tower, red above a broad white conical foot, standing on a low skerry.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'a5362c', trim: 'e8e6de', roof: '5f6468', base: '6f665c', glass: '303c45', door: '3a3f45' },
  mat: { wall: 'metal_painted', trim: 'metal_painted', roof: 'slate', base: 'stone_granite' },
  masses: [],
  parts: [
    { t: 'rock', at: [0,0], w: 22, d: 18, h: 1.6, shape: 'table', rough: 0.1, seed: 6, color: '6f665c' },
    {
      t: 'turned',
      at: [0,0],
      n: 24,
      slot: 'trim',
      color: 'ece9df',
      layers: [[1.2,4.9],[16.2,3.35],[16.25,3.55],[16.55,3.55],[16.6,2.9]]
    },
    {
      t: 'beacon',
      at: [0,0],
      y: 16.5,
      h: 21.3,
      r: 2.95,
      top: 1.85,
      curve: 0,
      color: 'a5362c',
      door: false,
      windows: { n: 2, deg: 0, from: 4, to: 14, w: 0.55, h: 0.9 },
      gallery: { out: 0.8, style: 'brackets', color: '7c2a23' },
      watch: { r: 1.6, h: 2, out: 0.35, color: 'a5362c' },
      lantern: { r: 1.4, h: 2, sill: 0.35, n: 10, color: '6a2822', roof: '7c2a23', top: 'dome', rise: 0.95, vane: true }
    },
    { t: 'box', slot: 'door', color: '3a3f45', at: [0,1.5,4.72], size: [1.2,2.4,0.25] },
    { t: 'boxes', near: 1, slot: 'glass', at: [[0,7,4.22,0.6,0.9,0.18,0],[0,12,3.7,0.6,0.9,0.18,0]] }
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
