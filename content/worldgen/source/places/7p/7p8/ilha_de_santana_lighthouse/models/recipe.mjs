// Ilha de Santana Lighthouse: The lighthouse on Ilha de Santana off Maranhão: an exceptionally slender white tower, weather-streaked, with a single column of small windows, a narrow round gallery and a white-domed lantern standing above the trees.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ilha_de_santana_lighthouse',
  title: 'Ilha de Santana Lighthouse',
  anchor: [-43.6240058,-2.2704209],
  heading: 0,
  description: 'The lighthouse on Ilha de Santana off Maranhão: an exceptionally slender white tower, weather-streaked, with a single column of small windows, a narrow round gallery and a white-domed lantern standing above the trees.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'dfded8', trim: 'e8e7e1', roof: 'ecebe6', base: 'c4c0b4', glass: '33404a', door: '4a5560' },
  mat: { wall: 'concrete_plain', trim: 'concrete_plain', base: 'concrete_plain' },
  masses: [],
  parts: [
    {
      t: 'beacon',
      at: [0,0],
      h: 43.5,
      r: 3.1,
      top: 2.3,
      curve: 0,
      color: 'e2e1da',
      door: { deg: 0, w: 1.1, h: 2.4 },
      windows: { n: 6, deg: 0, from: 9, to: 35, w: 0.5, h: 1.1, frame: false },
      gallery: { out: 0.95, style: 'corbel', color: 'd8d8d2', deck: 'e8e7e1' },
      lantern: {
        r: 1.75,
        h: 2.5,
        sill: 0.9,
        n: 12,
        color: 'dcdcd6',
        sillColor: 'e8e7e1',
        roof: 'f0efea',
        top: 'dome',
        rise: 1.4,
        ball: 0.3,
        vane: true
      }
    },
    {
      t: 'turned',
      at: [0,0],
      n: 24,
      slot: 'trim',
      color: 'd6d5ce',
      layers: [[41.3,2.35],[41.32,2.75],[41.6,2.75],[41.62,2.35]]
    },
    { t: 'turned', at: [0,0], n: 24, slot: 'base', layers: [[-1,3.5],[0.6,3.5],[0.62,3.1]] }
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
