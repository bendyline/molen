// Stoer Head Lighthouse: Stoer Head Lighthouse in Assynt: a short white round tower with an ochre gallery drum and tall black domed lantern, a tall flat-roofed white keepers’ block with ochre coping and a slate porch roof, inside high white walls on the headland.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'stoer_head_lighthouse',
  title: 'Stoer Head Lighthouse',
  anchor: [-5.40272699,58.23999905],
  heading: 6,
  description: 'Stoer Head Lighthouse in Assynt: a short white round tower with an ochre gallery drum and tall black domed lantern, a tall flat-roofed white keepers’ block with ochre coping and a slate porch roof, inside high white walls on the headland.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  bury: 1.5,
  ground: false,
  tone: { wall: 'f2f0ea', trim: 'eceae2', roof: '74797f', base: 'd6d3c8', glass: '39454d', door: '2f4a40' },
  mat: { wall: 'stucco', trim: 'stucco', roof: 'slate', base: 'stucco' },
  masses: [
    {
      of: { ring: [[5.8,-4],[5.9,7],[15.4,6.8],[15,-4.2]] },
      h: 6.8,
      floors: 2,
      face: { style: 'cottage', bay: 3.1, w: 0.85, h: 0.42, lights: [2,2], surround: 'flat', trim: 'c99a46' },
      base: { h: 0.4 },
      cornice: 'band',
      corniceColor: 'c99a46',
      roof: { type: 'flat', parapet: 0.65, coping: 'c99a46' }
    },
    {
      of: { rect: [10.7,8.4,9.4,3.2,-1.5] },
      h: 3.1,
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 0.8, h: 0.4, surround: 'flat', trim: 'c99a46' },
      cornice: 'none',
      roof: { type: 'shed', pitch: 30, down: 90, over: 0.2 }
    },
    {
      of: { rect: [12.3,-7.4,4.5,8,-1.5] },
      h: 4,
      floors: 1,
      face: { style: 'cottage', bay: 3, w: 0.85, h: 0.45, surround: 'flat', trim: 'c99a46' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.4, coping: 'c99a46' }
    },
    {
      of: { rect: [3.8,-0.2,4.4,4.4,0] },
      h: 5,
      floors: 2,
      face: { style: 'cottage', bay: 2.2, w: 0.75, h: 0.42, surround: 'flat', trim: 'c99a46' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.45, coping: 'c99a46' }
    },
    {
      of: { rect: [-7.4,1,5.6,4.4,0] },
      h: 3.3,
      floors: 1,
      face: { style: 'cottage', bay: 2.6, w: 0.8, h: 0.4, surround: 'flat', trim: 'eceae2' },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.35 }
    }
  ],
  parts: [
    {
      t: 'beacon',
      at: [0.2,0],
      h: 9.2,
      r: 2.75,
      top: 2.3,
      curve: 0,
      color: 'f4f2ec',
      door: false,
      windows: { n: 2, deg: 0, from: 3, to: 5.8, w: 0.6, h: 1, frame: 'c99a46' },
      gallery: { out: 0.65, style: 'corbel', color: 'e6e2d6' },
      lantern: { r: 1.8, h: 2.5, sill: 0.7, n: 14, color: '1f2226', roof: '1f2226', top: 'dome', rise: 1.35, rod: 0.7, ball: 0.4 }
    },
    {
      t: 'turned',
      at: [0.2,0],
      n: 24,
      slot: 'trim',
      color: 'c99a46',
      layers: [[7.3,2.3],[7.35,2.5],[8.75,2.5],[8.8,2.3]]
    },
    { t: 'chimneys', at: [[7.6,-3.4,9.2,1.6,0.8,0],[13.2,-3.6,9.2,1.6,0.8,0]], color: 'f2f0ea', potColor: 'c99a46' },
    { t: 'door', mass: 3, edge: 0, w: 1, h: 2.2 },
    { t: 'wall', path: [[-13,2],[-12,10],[2,13]], h: 2.6, thick: 0.45, color: 'f2f0ea', slot: 'trim' },
    { t: 'wall', path: [[5.6,13],[16,12.6]], h: 2.8, thick: 0.45, color: 'f2f0ea', slot: 'trim' },
    { t: 'wall', path: [[16,12.6],[24,11]], h: 2, thick: 0.45, color: 'f2f0ea', slot: 'trim' },
    { t: 'boxes', slot: 'trim', color: 'f2f0ea', at: [[2.3,0,13,0.9,3.2,0.9,0],[5.3,0,13,0.9,3.2,0.9,0]] },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'c99a46',
      near: 1,
      at: [[2.3,3.2,13,1.05,0.25,1.05,0],[5.3,3.2,13,1.05,0.25,1.05,0]]
    },
    { t: 'wall', path: [[-13,2],[-10,-7],[4,-10],[10,-12]], h: 1.4, thick: 0.45, color: 'f2f0ea', slot: 'trim', near: 1 }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
