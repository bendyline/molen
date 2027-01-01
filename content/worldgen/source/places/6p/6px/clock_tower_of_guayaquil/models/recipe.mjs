// Clock Tower of Guayaquil: The Moorish clock tower on the Malecón: a slender eight-sided ochre shaft with three tiers of pointed windows framed in white, lattice panels, a white base, clock faces in horseshoe frames under a flared eave and a small domed lantern with a flag.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'clock_tower_of_guayaquil',
  title: 'Clock Tower of Guayaquil',
  anchor: [-79.8803936,-2.195705],
  heading: 0,
  description: 'The Moorish clock tower on the Malecón: a slender eight-sided ochre shaft with three tiers of pointed windows framed in white, lattice panels, a white base, clock faces in horseshoe frames under a flared eave and a small domed lantern with a flag.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: {
    wall: 'bca05a',
    wall2: 'ece6da',
    trim: 'efe8d8',
    roof: '64765a',
    base: 'd8d2c6',
    glass: '2f333a',
    door: '5a4028',
    gold: 'c8a24a'
  },
  mat: { wall: 'stucco', wall2: 'stucco', roof: 'metal_copper', trim: 'stucco' },
  masses: [
    {
      of: { circle: [0,0,4.3,8,22.5] },
      h: 0.9,
      slot: 'base',
      face: 'blank',
      floors: 1,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [0,0,3.5,8,22.5] },
      y: 0.9,
      h: 4.4,
      slot: 'wall2',
      floors: 1,
      face: { style: 'arched', n: 1, w: 0.9, h: 0.55, head: 'pointed' },
      cornice: 'classical',
      corniceScale: 1.6,
      roof: { type: 'flat' }
    },
    {
      of: { circle: [0,0,2.7,8,22.5] },
      y: 5.3,
      h: 12.6,
      floors: 3,
      face: {
        style: 'arched',
        n: 1,
        w: 0.95,
        h: 0.7,
        sillAt: 0.1,
        head: 'pointed',
        trim: 'efe8d8',
        frame: 'efe8d8',
        surround: 'arch',
        lights: [2,4]
      },
      base: false,
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [0,0,2.5,8,22.5] },
      y: 17.9,
      h: 2.2,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [0,0,2.6,8,22.5] },
      y: 20.1,
      h: 2.9,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [0,0,3.15,8,22.5] },
      y: 23,
      h: 0.35,
      floors: 1,
      face: 'blank',
      base: false,
      slot: 'trim',
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { circle: [0,0,1.5,8,22.5] },
      y: 24.1,
      h: 1.5,
      slot: 'wall2',
      floors: 1,
      face: { style: 'arched', n: 1, w: 0.7, h: 0.72 },
      base: false,
      cornice: 'simple',
      roof: { type: 'dome', rise: 1.6, ribs: true, finial: 'spire' }
    }
  ],
  parts: [
    { t: 'box', at: [0,18.45,2.35], size: [1.4,1.2,0.1], color: '7a5a38', deg: 0, near: 1 },
    { t: 'box', at: [1.661,18.45,1.661], size: [1.4,1.2,0.1], color: '7a5a38', deg: -45, near: 1 },
    { t: 'box', at: [2.35,18.45,0], size: [1.4,1.2,0.1], color: '7a5a38', deg: -90, near: 1 },
    { t: 'box', at: [1.661,18.45,-1.661], size: [1.4,1.2,0.1], color: '7a5a38', deg: -135, near: 1 },
    { t: 'box', at: [0,18.45,-2.35], size: [1.4,1.2,0.1], color: '7a5a38', deg: -180, near: 1 },
    { t: 'box', at: [-1.661,18.45,-1.661], size: [1.4,1.2,0.1], color: '7a5a38', deg: -225, near: 1 },
    { t: 'box', at: [-2.35,18.45,0], size: [1.4,1.2,0.1], color: '7a5a38', deg: -270, near: 1 },
    { t: 'box', at: [-1.661,18.45,1.661], size: [1.4,1.2,0.1], color: '7a5a38', deg: -315, near: 1 },
    { t: 'box', at: [0,19,2.43], size: [1.4,0.1,0.06], color: 'efe8d8', deg: 0, near: 2 },
    { t: 'box', at: [1.718,19,1.718], size: [1.4,0.1,0.06], color: 'efe8d8', deg: -45, near: 2 },
    { t: 'box', at: [2.43,19,0], size: [1.4,0.1,0.06], color: 'efe8d8', deg: -90, near: 2 },
    { t: 'box', at: [1.718,19,-1.718], size: [1.4,0.1,0.06], color: 'efe8d8', deg: -135, near: 2 },
    { t: 'box', at: [0,19,-2.43], size: [1.4,0.1,0.06], color: 'efe8d8', deg: -180, near: 2 },
    { t: 'box', at: [-1.718,19,-1.718], size: [1.4,0.1,0.06], color: 'efe8d8', deg: -225, near: 2 },
    { t: 'box', at: [-2.43,19,0], size: [1.4,0.1,0.06], color: 'efe8d8', deg: -270, near: 2 },
    { t: 'box', at: [-1.718,19,1.718], size: [1.4,0.1,0.06], color: 'efe8d8', deg: -315, near: 2 },
    { t: 'clock', mass: 4, edge: 0, y: 1.45, r: 0.82 },
    { t: 'clock', mass: 4, edge: 2, y: 1.45, r: 0.82 },
    { t: 'clock', mass: 4, edge: 4, y: 1.45, r: 0.82 },
    { t: 'clock', mass: 4, edge: 6, y: 1.45, r: 0.82 },
    {
      t: 'window',
      mass: 4,
      edge: 1,
      y: 0.5,
      w: 0.75,
      h: 1.8,
      head: 'pointed',
      surround: 'arch',
      trim: 'efe8d8',
      frame: 'efe8d8'
    },
    {
      t: 'window',
      mass: 4,
      edge: 3,
      y: 0.5,
      w: 0.75,
      h: 1.8,
      head: 'pointed',
      surround: 'arch',
      trim: 'efe8d8',
      frame: 'efe8d8'
    },
    {
      t: 'window',
      mass: 4,
      edge: 5,
      y: 0.5,
      w: 0.75,
      h: 1.8,
      head: 'pointed',
      surround: 'arch',
      trim: 'efe8d8',
      frame: 'efe8d8'
    },
    {
      t: 'window',
      mass: 4,
      edge: 7,
      y: 0.5,
      w: 0.75,
      h: 1.8,
      head: 'pointed',
      surround: 'arch',
      trim: 'efe8d8',
      frame: 'efe8d8'
    },
    {
      t: 'turned',
      at: [0,0],
      n: 8,
      deg: 22.5,
      slot: 'roof',
      color: '6a5644',
      layers: [[23.35,3.35],[23.8,2.4],[24.15,1.7]]
    },
    { t: 'door', mass: 1, edge: 2, w: 1.3, h: 2.6, head: 'pointed' },
    { t: 'flag', at: [0,0], y: 27, h: 2.6, color: '4a8ad0' }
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
