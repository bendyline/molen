// Adam's Peak: The temple on the summit of Sri Pada, or Adams Peak, in Sri Lanka: a walled white terrace that fills the top of the rock, with the small tiled shrine over the footprint, a rest hall and a bell.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'adam_s_peak',
  title: 'Adam\'s Peak',
  anchor: [80.4994279,6.8095082],
  heading: 0.564363,
  description: 'The temple on the summit of Sri Pada, or Adams Peak, in Sri Lanka: a walled white terrace that fills the top of the rock, with the small tiled shrine over the footprint, a rest hall and a bell.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-2.22,-10.35],[-10.19,-2.76],[-9.88,10.07],[5.58,10.03],[5.62,-12.75]]}], parts: [] };

const design = {
  front: 2,
  ground: false,
  bury: 5,
  tone: {
    wall: 'ebe6da',
    trim: 'f2eee4',
    roof: '8c4a36',
    base: 'cfc8ba',
    glass: '4a4038',
    door: '6a4632',
    wall2: '8d857a',
    gold: 'c79a3a'
  },
  mat: {
    wall: 'stucco',
    trim: 'plaster_lime',
    roof: 'tile_ceramic',
    base: 'stone_granite',
    wall2: 'stone_granite',
    door: 'wood_vertical'
  },
  masses: [
    {
      of: 'plan',
      h: 1.1,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', color: 'c9c2b4' }
    },
    {
      of: { rect: [-4.9,5.2,6.4,5.6,0] },
      h: 2.9,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', color: 'c9c2b4' }
    },
    {
      of: { rect: [-4.9,5.2,3.9,3.3,0] },
      y: 2.9,
      h: 2.6,
      floors: 1,
      face: { style: 'arched', bay: 1.9, w: 0.8 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 32, over: 1.1 }
    },
    {
      of: { rect: [2.1,-4.2,5,9.6,0] },
      y: 1.1,
      h: 3,
      floors: 1,
      face: { style: 'cottage', bay: 2.4, w: 1, h: 0.44, lights: [2,2] },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 26, over: 0.8 }
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[-2.1,-9.9],[-9.7,-2.7],[-9.5,9.7],[0.6,9.7]],
      y: 1,
      h: 1.2,
      thick: 0.3,
      slot: 'trim',
      color: 'f2eee4'
    },
    { t: 'wall', path: [[3,9.7],[5.2,9.7],[5.2,1.2]], y: 1, h: 1.2, thick: 0.3, slot: 'trim', color: 'f2eee4' },
    {
      t: 'colonnade',
      mass: 2,
      edges: 'all',
      y: 0,
      h: 2.3,
      depth: 0.8,
      r: 0.1,
      bay: 1.6,
      beam: 0.2,
      color: 'f2eee4',
      roof: 0,
      rail: 1,
      extend: true
    },
    {
      t: 'boxes',
      slot: 'base',
      color: 'c4bdae',
      at: [[-1.55,1.1,5.2,0.34,1.8,1.8],[-1.23,1.1,5.2,0.34,1.6,1.8],[-0.91,1.1,5.2,0.34,1.4,1.8],[-0.59,1.1,5.2,0.34,1.2,1.8],[-0.27,1.1,5.2,0.34,1,1.8],[0.05,1.1,5.2,0.34,0.8,1.8],[0.37,1.1,5.2,0.34,0.6,1.8],[0.69,1.1,5.2,0.34,0.4,1.8],[1.01,1.1,5.2,0.34,0.2,1.8]]
    },
    {
      t: 'boxes',
      slot: 'base',
      color: 'c4bdae',
      at: [[1.8,-3.4,10.2,2.2,4.4,0.36],[1.8,-3.4,10.54,2.2,4.22,0.36],[1.8,-3.4,10.88,2.2,4.04,0.36],[1.8,-3.4,11.22,2.2,3.86,0.36],[1.8,-3.4,11.56,2.2,3.68,0.36],[1.8,-3.4,11.9,2.2,3.5,0.36],[1.8,-3.4,12.24,2.2,3.32,0.36],[1.8,-3.4,12.58,2.2,3.14,0.36],[1.8,-3.4,12.92,2.2,2.96,0.36],[1.8,-3.4,13.26,2.2,2.78,0.36],[1.8,-3.4,13.6,2.2,2.6,0.36],[1.8,-3.4,13.94,2.2,2.42,0.36]]
    },
    { t: 'box', at: [1.9000000000000001,1.1,5.6], size: [0.16,2.5,0.16], slot: 'trim', color: '8c4a36' },
    { t: 'box', at: [3.3,1.1,5.6], size: [0.16,2.5,0.16], slot: 'trim', color: '8c4a36' },
    { t: 'box', at: [2.6,3.6,5.6], size: [2.1,0.18,0.6], slot: 'roof', color: '8c4a36' },
    { t: 'turned', at: [2.6,5.6], slot: 'trim', color: 'a87d3a', layers: [[2.6,0.4],[2.8,0.34],[3.2,0.24],[3.5,0.06]] },
    { t: 'finial', at: [-4.9,7.2,5.2], h: 1, kind: 'spire', color: 'c79a3a' },
    { t: 'flag', at: [-9,1,9.2], h: 7, color: 'd8a83a' },
    { t: 'flag', at: [4.8,1,9.2], h: 7, color: 'c84a3a' }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
