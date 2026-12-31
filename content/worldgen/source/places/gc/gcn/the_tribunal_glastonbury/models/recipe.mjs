// The Tribunal, Glastonbury: Late medieval stone house on the High Street of Glastonbury. A narrow two-storey front of pale ashlar has a long row of mullioned lights above, a broad mullioned window and an arched doorway with carved Tudor arms below, and a steep stone-tiled roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'the_tribunal_glastonbury',
  title: 'The Tribunal, Glastonbury',
  anchor: [-2.71713333,51.14766111],
  heading: 56,
  description: 'Late medieval stone house on the High Street of Glastonbury. A narrow two-storey front of pale ashlar has a long row of mullioned lights above, a broad mullioned window and an arched doorway with carved Tudor arms below, and a steep stone-tiled roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  deg: -69.8,
  front: 0,
  tone: { wall: 'b3a88f', wall2: 'a59a82', roof: '7d7567', trim: 'c9bfa6', base: '9c927b', glass: '39424a', door: '4f3a2a' },
  mat: {
    wall: 'stone_limestone',
    wall2: 'stone_drywall',
    roof: 'tile_flat',
    trim: 'stone_limestone',
    base: 'stone_limestone'
  },
  masses: [
    {
      of: { rect: [-2.3,-0.7,8.4,8.9,-69.8] },
      h: 6.5,
      floors: [3.4,3.1],
      face: { style: 'tudor', bay: 4, w: 1.6 },
      faces: { "0": 'blank', "1": 'blank', "3": 'blank' },
      base: { h: 0.5, out: 0.1 },
      courses: true,
      cornice: 'simple',
      roof: { type: 'gable', dir: -69.8, pitch: 47, over: 0.2, verge: 'coped' }
    },
    {
      of: { rect: [-10.6,-2.5,6.2,9,-69.8] },
      h: 5,
      floors: 2,
      slot: 'wall2',
      face: { style: 'tudor', bay: 3.6, w: 1.4, surround: 'lintel' },
      cornice: 'eaves',
      roof: { type: 'gable', dir: 20.2, pitch: 45, over: 0.2, verge: 'coped' }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 5.3,
      y: 0.95,
      w: 4.6,
      h: 1.75,
      head: 'flat',
      lights: [8,2],
      surround: 'hood',
      stoneBars: true,
      trim: 'c9bfa6'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 5.3,
      y: 4.05,
      w: 4.8,
      h: 1.75,
      head: 'flat',
      lights: [8,2],
      surround: 'hood',
      stoneBars: true,
      trim: 'c9bfa6'
    },
    {
      t: 'window',
      mass: 0,
      edge: 0,
      x: 1.55,
      y: 4.05,
      w: 1.9,
      h: 1.75,
      head: 'flat',
      lights: [3,2],
      surround: 'hood',
      stoneBars: true,
      trim: 'c9bfa6'
    },
    { t: 'door', mass: 0, edge: 0, x: 1.55, w: 1.3, h: 2.25, head: 'tudor', surround: 'arch', steps: 1 },
    { t: 'relief', mass: 0, edge: 0, x: 1.55, w: 2.3, y: 2.55, h: 0.8, d: 0.12, color: 'c9bfa6' },
    { t: 'relief', mass: 0, edge: 0, x: 1.02, w: 0.8, y: 2.64, h: 0.6, d: 0.2, color: '958b75' },
    { t: 'relief', mass: 0, edge: 0, x: 2.08, w: 0.6, y: 2.64, h: 0.6, d: 0.2, color: '958b75' },
    { t: 'chimneys', at: [[-3.66,3.02,12.7,1.5,0.9,20.2],[-1.2,-4.05,12.5,1.3,0.9,20.2]], from: 6, color: 'a59a82' }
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
