// Meghri Fortress: One of the towers of the fortress above Meghri: a small oval tower of rough brown stone with a broken top and one open window, on a jagged crest over the town.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'meghri_fortress',
  title: 'Meghri Fortress',
  anchor: [46.2489384,38.9033063],
  heading: -0.604078,
  description: 'One of the towers of the fortress above Meghri: a small oval tower of rough brown stone with a broken top and one open window, on a jagged crest over the town.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[2.54,4.89],[2.57,-5.29],[-1.18,-5.81],[-2.31,-3.34],[-2.81,4.92]]}], parts: [] };

const design = {
  front: 3,
  tone: { wall: '94806a', roof: '85725c', trim: '8a7661', base: '8b7460', glass: '2a231c' },
  mat: { wall: 'stone_drywall', roof: 'gravel', trim: 'stone_drywall', base: 'stone_drywall' },
  masses: [{"of":"plan","h":1,"hidden":true}],
  parts: [
    {
      t: 'prism',
      of: {
        ring: [[2.75,-0.3],[2.48,1.96],[1.71,3.77],[0.61,4.77],[-0.61,4.77],[-1.71,3.77],[-2.48,1.96],[-2.75,-0.3],[-2.48,-2.56],[-1.71,-4.37],[-0.61,-5.37],[0.61,-5.37],[1.71,-4.37],[2.48,-2.56]]
      },
      y: -1,
      h: 6,
      inset: 0.4,
      slot: 'wall',
      color: '94806a',
      top: '7c6a55',
      rows: [
        { y: 2.6, h: 0.42, w: 0.26, bay: 1.5, color: '2a231c' },
        { y: 4.1, h: 0.42, w: 0.26, bay: 1.5, color: '2a231c' }
      ]
    },
    {
      t: 'wall',
      path: [[2.05,-0.3],[1.85,1.65],[1.28,3.22],[0.46,4.09],[-0.46,4.09],[-1.28,3.22],[-1.85,1.65],[-2.05,-0.3],[-1.85,-2.25],[-1.28,-3.82],[-0.46,-4.69],[0.46,-4.69],[1.28,-3.82],[1.85,-2.25]],
      closed: true,
      y: 4.95,
      thick: 0.45,
      h: 0.9,
      ragged: 0.7,
      step: 0.9,
      color: '94806a'
    },
    {
      t: 'window',
      at: [-2.62,0.6],
      deg: 90,
      y: 2.1,
      w: 1.2,
      h: 1.5,
      head: 'flat',
      lights: [1,1],
      surround: 'lintel',
      frame: '3a3026',
      glass: '2a231c'
    },
    {
      t: 'window',
      at: [2.6,-1],
      deg: -90,
      y: 2.1,
      w: 0.9,
      h: 1.3,
      head: 'flat',
      lights: [1,1],
      surround: 'lintel',
      frame: '3a3026',
      glass: '2a231c'
    },
    {
      t: 'rock',
      at: [-3.9,2.9],
      w: 6.4,
      d: 3.5200000000000005,
      deg: 72,
      h: 2.4,
      shape: 'crag',
      rough: 0.26,
      detail: 1,
      seed: 31,
      color: '7d6856'
    },
    {
      t: 'rock',
      at: [-3.6,-3.1],
      w: 6,
      d: 3.3000000000000003,
      deg: 105,
      h: 1.9,
      shape: 'crag',
      rough: 0.26,
      detail: 1,
      seed: 32,
      color: '8b7460'
    },
    {
      t: 'rock',
      at: [-0.9,5.9],
      w: 6.2,
      d: 3.4100000000000006,
      deg: 8,
      h: 2.1,
      shape: 'crag',
      rough: 0.26,
      detail: 1,
      seed: 33,
      color: '7d6856'
    },
    {
      t: 'rock',
      at: [3.6,3.6],
      w: 5.6,
      d: 3.08,
      deg: -62,
      h: 1.6,
      shape: 'crag',
      rough: 0.26,
      detail: 1,
      seed: 34,
      color: '8b7460'
    },
    {
      t: 'rock',
      at: [3.9,-1.6],
      w: 6.4,
      d: 3.5200000000000005,
      deg: 84,
      h: 2.1,
      shape: 'crag',
      rough: 0.26,
      detail: 1,
      seed: 35,
      color: '7d6856'
    },
    {
      t: 'rock',
      at: [0.9,-6.5],
      w: 6.6,
      d: 3.63,
      deg: 12,
      h: 1.8,
      shape: 'crag',
      rough: 0.26,
      detail: 1,
      seed: 36,
      color: '8b7460'
    }
  ],
  stack: false,
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
