// Bullough Mausoleum: A small Greek temple of dark sandstone by the sea on Rum: eighteen Doric columns, a pitched roof with a cross on each gable, and three pinkish granite tombs inside.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'bullough_mausoleum',
  title: 'Bullough Mausoleum',
  anchor: [-6.38509583,56.97505508],
  heading: 31,
  description: 'A small Greek temple of dark sandstone by the sea on Rum: eighteen Doric columns, a pitched roof with a cross on each gable, and three pinkish granite tombs inside.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  masses: [
    {
      of: { rect: [0,0,10.3,6.2] },
      y: 3.9,
      h: 0.65,
      face: 'blank',
      cornice: 'classical',
      roof: { type: 'gable', pitch: 23, over: 0.25 }
    }
  ],
  parts: [
    { t: 'box', at: [0,0,0], size: [11.9,0.3,7.7], color: '8a7f6e', slot: 'trim' },
    { t: 'box', at: [0,0.3,0], size: [11.3,0.28,7.1], color: '8a7f6e', slot: 'trim' },
    { t: 'box', at: [0,0.58,0], size: [10.7,0.27,6.5], color: '7a6f60', slot: 'trim' },
    { t: 'column', at: [-4.8,-2.75], y: 0.85, h: 3.05, r: 0.29, order: 'doric', color: '7a6f60' },
    { t: 'column', at: [-4.8,-0.917], y: 0.85, h: 3.05, r: 0.29, order: 'doric', color: '7a6f60' },
    { t: 'column', at: [-4.8,0.917], y: 0.85, h: 3.05, r: 0.29, order: 'doric', color: '7a6f60' },
    { t: 'column', at: [-4.8,2.75], y: 0.85, h: 3.05, r: 0.29, order: 'doric', color: '7a6f60' },
    { t: 'column', at: [-3.2,-2.75], y: 0.85, h: 3.05, r: 0.29, order: 'doric', color: '7a6f60' },
    { t: 'column', at: [-3.2,2.75], y: 0.85, h: 3.05, r: 0.29, order: 'doric', color: '7a6f60' },
    { t: 'column', at: [-1.6,-2.75], y: 0.85, h: 3.05, r: 0.29, order: 'doric', color: '7a6f60' },
    { t: 'column', at: [-1.6,2.75], y: 0.85, h: 3.05, r: 0.29, order: 'doric', color: '7a6f60' },
    { t: 'column', at: [0,-2.75], y: 0.85, h: 3.05, r: 0.29, order: 'doric', color: '7a6f60' },
    { t: 'column', at: [0,2.75], y: 0.85, h: 3.05, r: 0.29, order: 'doric', color: '7a6f60' },
    { t: 'column', at: [1.6,-2.75], y: 0.85, h: 3.05, r: 0.29, order: 'doric', color: '7a6f60' },
    { t: 'column', at: [1.6,2.75], y: 0.85, h: 3.05, r: 0.29, order: 'doric', color: '7a6f60' },
    { t: 'column', at: [3.2,-2.75], y: 0.85, h: 3.05, r: 0.29, order: 'doric', color: '7a6f60' },
    { t: 'column', at: [3.2,2.75], y: 0.85, h: 3.05, r: 0.29, order: 'doric', color: '7a6f60' },
    { t: 'column', at: [4.8,-2.75], y: 0.85, h: 3.05, r: 0.29, order: 'doric', color: '7a6f60' },
    { t: 'column', at: [4.8,-0.917], y: 0.85, h: 3.05, r: 0.29, order: 'doric', color: '7a6f60' },
    { t: 'column', at: [4.8,0.917], y: 0.85, h: 3.05, r: 0.29, order: 'doric', color: '7a6f60' },
    { t: 'column', at: [4.8,2.75], y: 0.85, h: 3.05, r: 0.29, order: 'doric', color: '7a6f60' },
    { t: 'box', at: [0,0.85,-1.1], size: [2.8,0.25,1.25], color: '8b6a63', slot: 'trim' },
    { t: 'box', at: [0,1.1,-1.1], size: [2.4,0.7,0.95], color: 'a07b72', slot: 'trim' },
    { t: 'box', at: [0,1.8,-1.1], size: [2.6,0.18,1.1], color: '8b6a63', slot: 'trim' },
    { t: 'box', at: [0,0.85,1.1], size: [2.8,0.25,1.25], color: '8b6a63', slot: 'trim' },
    { t: 'box', at: [0,1.1,1.1], size: [2.4,0.7,0.95], color: 'a07b72', slot: 'trim' },
    { t: 'box', at: [0,1.8,1.1], size: [2.6,0.18,1.1], color: '8b6a63', slot: 'trim' },
    { t: 'finial', at: [-5.15,5.95,0], h: 0.95, kind: 'cross', color: '5f574b' },
    { t: 'finial', at: [5.15,5.95,0], h: 0.95, kind: 'cross', color: '5f574b' },
    { t: 'turned', at: [-8.4,-5.8], layers: [[0,0.17],[0.95,0.15],[1.08,0.04]], color: '6c655a', slot: 'trim', n: 6 },
    { t: 'turned', at: [-8.4,5.8], layers: [[0,0.17],[0.95,0.15],[1.08,0.04]], color: '6c655a', slot: 'trim', n: 6 },
    {
      t: 'turned',
      at: [-5.6000000000000005,-5.8],
      layers: [[0,0.17],[0.95,0.15],[1.08,0.04]],
      color: '6c655a',
      slot: 'trim',
      n: 6
    },
    {
      t: 'turned',
      at: [-5.6000000000000005,5.8],
      layers: [[0,0.17],[0.95,0.15],[1.08,0.04]],
      color: '6c655a',
      slot: 'trim',
      n: 6
    },
    {
      t: 'turned',
      at: [-2.8000000000000007,-5.8],
      layers: [[0,0.17],[0.95,0.15],[1.08,0.04]],
      color: '6c655a',
      slot: 'trim',
      n: 6
    },
    {
      t: 'turned',
      at: [-2.8000000000000007,5.8],
      layers: [[0,0.17],[0.95,0.15],[1.08,0.04]],
      color: '6c655a',
      slot: 'trim',
      n: 6
    },
    {
      t: 'turned',
      at: [-8.881784197001252e-16,-5.8],
      layers: [[0,0.17],[0.95,0.15],[1.08,0.04]],
      color: '6c655a',
      slot: 'trim',
      n: 6
    },
    {
      t: 'turned',
      at: [-8.881784197001252e-16,5.8],
      layers: [[0,0.17],[0.95,0.15],[1.08,0.04]],
      color: '6c655a',
      slot: 'trim',
      n: 6
    },
    {
      t: 'turned',
      at: [2.799999999999999,-5.8],
      layers: [[0,0.17],[0.95,0.15],[1.08,0.04]],
      color: '6c655a',
      slot: 'trim',
      n: 6
    },
    {
      t: 'turned',
      at: [2.799999999999999,5.8],
      layers: [[0,0.17],[0.95,0.15],[1.08,0.04]],
      color: '6c655a',
      slot: 'trim',
      n: 6
    },
    {
      t: 'turned',
      at: [5.599999999999999,-5.8],
      layers: [[0,0.17],[0.95,0.15],[1.08,0.04]],
      color: '6c655a',
      slot: 'trim',
      n: 6
    },
    {
      t: 'turned',
      at: [5.599999999999999,5.8],
      layers: [[0,0.17],[0.95,0.15],[1.08,0.04]],
      color: '6c655a',
      slot: 'trim',
      n: 6
    },
    {
      t: 'turned',
      at: [8.399999999999999,-5.8],
      layers: [[0,0.17],[0.95,0.15],[1.08,0.04]],
      color: '6c655a',
      slot: 'trim',
      n: 6
    },
    {
      t: 'turned',
      at: [8.399999999999999,5.8],
      layers: [[0,0.17],[0.95,0.15],[1.08,0.04]],
      color: '6c655a',
      slot: 'trim',
      n: 6
    },
    { t: 'turned', at: [-8.4,-2.9], layers: [[0,0.17],[0.95,0.15],[1.08,0.04]], color: '6c655a', slot: 'trim', n: 6 },
    { t: 'turned', at: [8.4,-2.9], layers: [[0,0.17],[0.95,0.15],[1.08,0.04]], color: '6c655a', slot: 'trim', n: 6 },
    { t: 'turned', at: [-8.4,0], layers: [[0,0.17],[0.95,0.15],[1.08,0.04]], color: '6c655a', slot: 'trim', n: 6 },
    { t: 'turned', at: [8.4,0], layers: [[0,0.17],[0.95,0.15],[1.08,0.04]], color: '6c655a', slot: 'trim', n: 6 },
    { t: 'turned', at: [-8.4,2.9], layers: [[0,0.17],[0.95,0.15],[1.08,0.04]], color: '6c655a', slot: 'trim', n: 6 },
    { t: 'turned', at: [8.4,2.9], layers: [[0,0.17],[0.95,0.15],[1.08,0.04]], color: '6c655a', slot: 'trim', n: 6 }
  ],
  tone: { wall: '7a6f60', trim: '8a7f6e', roof: '5d574e', base: '8a7f6e' },
  mat: { wall: 'stone_sandstone', trim: 'stone_sandstone', roof: 'slate', base: 'stone_sandstone' },
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
