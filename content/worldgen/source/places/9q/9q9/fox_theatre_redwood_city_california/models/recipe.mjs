// Fox Theatre (Redwood City, California): The Fox Theatre on Broadway in Redwood City: a cream Gothic Deco front whose central tower rises in stepped, ribbed crowns above the wings, with tall arched windows, a gold-edged marquee and two red Fox signs over the entrance.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fox_theatre_redwood_city_california',
  title: 'Fox Theatre (Redwood City, California)',
  anchor: [-122.2296133,37.4860904],
  heading: 176.348,
  description: 'The Fox Theatre on Broadway in Redwood City: a cream Gothic Deco front whose central tower rises in stepped, ribbed crowns above the wings, with tall arched windows, a gold-edged marquee and two red Fox signs over the entrance.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: 'cfc3a6', trim: 'ded4b8', roof: '8a8274', base: '7d6a5a', glass: '2f3840', door: '8a5a30' },
  mat: { wall: 'stucco', roof: 'membrane', trim: 'stucco' },
  masses: [
    {
      of: { rect: [-0.40000000000000036,19.35,61.2,23.7,0] },
      h: 16,
      floors: [4.8,3.8,3.8,3.6],
      face: {
        style: 'georgian',
        bay: 3.6,
        w: 2.1,
        h: 0.66,
        lights: [3,3],
        surround: 'none',
        sill: false,
        frame: '5a4a3c',
        rows: { "0": { style: 'shop', bay: 6, w: 4.4 } }
      },
      faces: { "2": 'blank' },
      courses: [1],
      cornice: 'band',
      pilasters: { bay: 3.6, w: 0.55, d: 0.3, y: 5, caps: false, under: -0.9, color: 'ded4b8' },
      roof: { type: 'flat', parapet: 0.7 }
    },
    {
      of: { rect: [-1.2000000000000002,-13.7,29.200000000000003,42.6,0] },
      h: 19,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      roof: { type: 'flat', parapet: 0.8 }
    },
    {
      of: { rect: [21.8,-3.7,16.799999999999997,22.6,0] },
      h: 12,
      floors: 3,
      face: { style: 'georgian', bay: 5, w: 2.1, h: 0.66, lights: [3,3], surround: 'none', sill: false, frame: '5a4a3c' },
      faces: { "0": 'blank', "3": 'blank' },
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [-23.4,-3.7,15.2,22.6,0] },
      h: 12,
      floors: 3,
      face: { style: 'georgian', bay: 5, w: 2.1, h: 0.66, lights: [3,3], surround: 'none', sill: false, frame: '5a4a3c' },
      faces: { "0": 'blank', "1": 'blank' },
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [-1,28.15,18,6.300000000000001,0] },
      h: 21,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: 'cfc3a6',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [-1,28.15,12.6,6.300000000000001,0] },
      h: 25.2,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: 'cfc3a6',
      roof: { type: 'flat', parapet: 0.5 },
      y: 0.02
    },
    {
      of: { rect: [-1,28.15,6.4,6.300000000000001,0] },
      h: 28.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      color: 'cfc3a6',
      roof: { type: 'flat', parapet: 0.5 },
      y: 0.04
    }
  ],
  parts: [
    { t: 'box', at: [-10,5.4,31.45], size: [0.8,17.200000000000003,0.7], color: 'ded4b8' },
    { t: 'box', at: [-7.3,5.4,31.45], size: [0.8,20.200000000000003,0.7], color: 'ded4b8' },
    { t: 'box', at: [5.3,5.4,31.45], size: [0.8,20.200000000000003,0.7], color: 'ded4b8' },
    { t: 'box', at: [8,5.4,31.45], size: [0.8,17.200000000000003,0.7], color: 'ded4b8' },
    { t: 'box', at: [-4.2,5.4,31.45], size: [0.9,24.200000000000003,0.7], color: 'ded4b8' },
    { t: 'box', at: [2.2,5.4,31.45], size: [0.9,24.200000000000003,0.7], color: 'ded4b8' },
    { t: 'box', at: [-2.7,21,31.349999999999998], size: [0.55,9.2,0.7], color: 'ded4b8' },
    { t: 'box', at: [-1,21,31.349999999999998], size: [0.55,9.2,0.7], color: 'ded4b8' },
    { t: 'box', at: [0.7,21,31.349999999999998], size: [0.55,9.2,0.7], color: 'ded4b8' },
    {
      t: 'window',
      mass: 4,
      edge: 0,
      x: 5.4,
      y: 7,
      w: 2.6,
      h: 6.6,
      head: 'round',
      surround: 'flat',
      lights: [2,5],
      frame: '5a4a3c'
    },
    {
      t: 'window',
      mass: 4,
      edge: 0,
      x: 9,
      y: 7,
      w: 2.6,
      h: 6.6,
      head: 'round',
      surround: 'flat',
      lights: [2,5],
      frame: '5a4a3c'
    },
    {
      t: 'window',
      mass: 4,
      edge: 0,
      x: 12.6,
      y: 7,
      w: 2.6,
      h: 6.6,
      head: 'round',
      surround: 'flat',
      lights: [2,5],
      frame: '5a4a3c'
    },
    { t: 'box', at: [-4.6,14,31.36], size: [2.7,1.9,0.12], color: '6e4a38' },
    { t: 'box', at: [-1,14,31.36], size: [2.7,1.9,0.12], color: '6e4a38' },
    { t: 'box', at: [2.6,14,31.36], size: [2.7,1.9,0.12], color: '6e4a38' },
    { t: 'box', at: [-5.4,16.6,31.36], size: [0.7,4.2,0.1], color: '39434a', slot: 'glass', bars: false },
    { t: 'box', at: [-4,16.6,31.36], size: [0.7,4.2,0.1], color: '39434a', slot: 'glass', bars: false },
    { t: 'box', at: [-2,16.6,31.36], size: [0.7,4.2,0.1], color: '39434a', slot: 'glass', bars: false },
    { t: 'box', at: [0,16.6,31.36], size: [0.7,4.2,0.1], color: '39434a', slot: 'glass', bars: false },
    { t: 'box', at: [2,16.6,31.36], size: [0.7,4.2,0.1], color: '39434a', slot: 'glass', bars: false },
    { t: 'box', at: [3.4,16.6,31.36], size: [0.7,4.2,0.1], color: '39434a', slot: 'glass', bars: false },
    { t: 'box', at: [-8.65,7.6,31.32], size: [1.5,2.7,0.1], color: '39434a', slot: 'glass' },
    { t: 'box', at: [-8.65,12,31.32], size: [1.5,2.7,0.1], color: '39434a', slot: 'glass' },
    { t: 'box', at: [-8.65,16.4,31.32], size: [1.5,2.7,0.1], color: '39434a', slot: 'glass' },
    { t: 'box', at: [6.65,7.6,31.32], size: [1.5,2.7,0.1], color: '39434a', slot: 'glass' },
    { t: 'box', at: [6.65,12,31.32], size: [1.5,2.7,0.1], color: '39434a', slot: 'glass' },
    { t: 'box', at: [6.65,16.4,31.32], size: [1.5,2.7,0.1], color: '39434a', slot: 'glass' },
    { t: 'box', at: [-1,4.4,33.5], size: [13,2.1,4.6], color: 'efe7d0' },
    { t: 'box', at: [-1,4.25,33.5], size: [13.3,0.15,4.8999999999999995], color: 'c9a24a' },
    { t: 'box', at: [-1,6.5,33.5], size: [13.3,0.18,4.8999999999999995], color: 'c9a24a' },
    { t: 'sign', at: [-1,35.86], deg: 0, y: 5.075, h: 0.75, text: 'FOXDREAM.COM', color: '2a2420', w: 12.4 },
    { t: 'box', at: [-1,6.7,35.3], size: [3.2,0.9,0.3], color: 'b8913f' },
    { t: 'box', at: [-6.1,6.75,34.8], size: [4.2,2.9,0.5], color: '6e1f2c' },
    { t: 'sign', at: [-6.1,35.1], deg: 0, y: 7.35, h: 1.65, text: 'FOX', color: 'f6efdc', weight: 0.2 },
    { t: 'box', at: [4.1,6.75,34.8], size: [4.2,2.9,0.5], color: '6e1f2c' },
    { t: 'sign', at: [4.1,35.1], deg: 0, y: 7.35, h: 1.65, text: 'FOX', color: 'f6efdc', weight: 0.2 },
    { t: 'door', mass: 0, edge: 0, x: 30, w: 7, h: 3.8, lights: [6,2], color: '8a5a30' },
    { t: 'canopy', mass: 0, edge: 0, x: 10, w: 15, depth: 1.2, y: 3.9, thick: 0.9, color: '7a2630' },
    { t: 'sign', at: [-21,32.5], y: 4.05, h: 0.65, text: 'LITTLE FOX', color: 'f2ead6' }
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
