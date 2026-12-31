// Green's Point Lighthouse: Green’s Point Light at L’Etete, New Brunswick: a tapering eight-sided white shingled tower with a red door under a small gable, a white gallery with a red rail and a red lantern, a short walk from the white fog signal house with its red gable roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'green_s_point_lighthouse',
  title: 'Green\'s Point Lighthouse',
  anchor: [-66.89159343,45.03880163],
  heading: 19,
  description: 'Green’s Point Light at L’Etete, New Brunswick: a tapering eight-sided white shingled tower with a red door under a small gable, a white gallery with a red rail and a red lantern, a short walk from the white fog signal house with its red gable roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[4.03,2.23],[3.44,-2.7],[-3.29,-2.17],[-2.91,2.83]]}], parts: [] };

const design = {
  tone: { wall: 'f1f0ea', trim: 'f0efe9', roof: 'a8343a', base: '9a968e', glass: '39464e', door: 'a3242c' },
  mat: { wall: 'wood_painted_shingle', trim: 'wood_painted_lap', roof: 'shingle_asphalt', base: 'concrete_plain' },
  masses: [
    {
      of: 'plan',
      h: 3,
      color: 'f1f0ea',
      floors: 1,
      face: 'blank',
      base: { h: 0.4 },
      cornice: 'eaves',
      corniceColor: 'f0efe9',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.3, color: 'a8343a', maxGable: 20 }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [-13.83,8.99],
      deg: 90,
      h: 8.8,
      r: 2.6,
      top: 1.4,
      n: 8,
      curve: 0.15,
      color: 'f1f0ea',
      door: { w: 0.95, h: 2.1, y: 0.5, color: 'a3242c' },
      windows: { n: 1, deg: [90,270], from: 5.8, to: 7.4, w: 0.55, h: 1.15 },
      gallery: { out: 0.6, style: 'corbel', color: 'b02b36' },
      lantern: { r: 0.95, h: 1.3, sill: 0.4, n: 8, color: 'b02b36', roof: 'b02b36', top: 'dome', rise: 0.7, vane: true }
    },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'f0efe9',
      faces: [
        [[-11.19,2.65,9.84],[-11.19,2.65,8.14],[-11.19,3.35,8.99]],
        [[-11.19,3.35,8.99],[-11.19,2.65,8.14],[-11.73,2.65,8.14],[-11.83,3.35,8.99]],
        [[-11.19,2.65,9.84],[-11.19,3.35,8.99],[-11.83,3.35,8.99],[-11.73,2.65,9.84]]
      ]
    },
    { t: 'box', at: [-10.88,0,8.99], size: [1.1,0.25,1.4], slot: 'trim', color: '7b7d7e' },
    { t: 'box', at: [-11.08,0.25,8.99], size: [0.75,0.25,1.4], slot: 'trim', color: '7b7d7e' },
    { t: 'door', mass: 0, edge: 0, w: 0.95, h: 2.1, color: 'a3242c' },
    { t: 'boxes', near: 1, slot: 'trim', color: '9aa0a4', at: [[-1.2,1.3,3,1,0.9,0.5,0],[1.6,1.3,3.15,1,0.9,0.5,0]] }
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
