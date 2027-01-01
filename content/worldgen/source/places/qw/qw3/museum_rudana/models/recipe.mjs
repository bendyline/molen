// Museum Rudana: An art museum at Peliatan near Ubud in Balinese style: three storeys on a stone base, a broad flight of steps to the main floor, carved gray stone frames in red brick walls, and tiered clay-tile roofs with ornamented ridges. No building is mapped and no photograph of the outside was at hand; place, size and details are an estimate.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museum_rudana',
  title: 'Museum Rudana',
  anchor: [115.2712324,-8.5292257],
  heading: 0,
  description: 'An art museum at Peliatan near Ubud in Balinese style: three storeys on a stone base, a broad flight of steps to the main floor, carved gray stone frames in red brick walls, and tiered clay-tile roofs with ornamented ridges. No building is mapped and no photograph of the outside was at hand; place, size and details are an estimate.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -15.6,
    z: -17.8,
    step: 6,
    nx: 7,
    h: [1.6,1.4,0.8,0.2,-0.4,-1.1,-1.7,1.4,1.1,0.6,0,-0.5,-1.1,-1.8,1.1,0.8,0.4,0,-0.5,-1.1,-1.8,0.8,0.5,0.2,-0.1,-0.5,-1.1,-1.8,0.7,0.4,0.1,-0.2,-0.5,-1.1,-1.8,0.6,0.4,0.1,-0.2,-0.5,-1.1,-1.8,0.5,0.4,0.1,-0.2,-0.5,-1.1,-1.8]
  }
};

const design = {
  front: 1,
  tone: {
    wall: 'a4533a',
    wall2: 'a39c8d',
    trim: 'b4ad9d',
    roof: '9c4b34',
    base: '8e877a',
    glass: '33302b',
    door: '7a4a22',
    gold: 'c89a3a'
  },
  mat: { wall: 'brick', wall2: 'stone_sandstone', trim: 'stone_sandstone', roof: 'tile_ceramic', base: 'stone_ashlar' },
  masses: [
    {
      of: { rect: [-1,0,19,27,0] },
      h: 3.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'modern', bay: 4.4, w: 2, h: 0.5, lights: [2,1], frame: '6b4a2c' },
      base: { h: 0.7, out: 0.2 },
      cornice: 'corbel',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-2,0,13,21,0] },
      y: 3.6,
      h: 4.6,
      floors: 1,
      face: { bay: 4.1, w: 1.7, h: 0.6, sillAt: 0.12, lights: [2,3], surround: 'pediment', trim: 'b4ad9d', frame: '7a4a22' },
      base: false,
      quoins: true,
      cornice: 'corbel',
      roof: { type: 'flared', rise: 2.6, top: 1.7, over: 3.1, lift: 0.35, trim: '6d3a28' }
    },
    {
      of: { rect: [-2,0,8.6,15,0] },
      y: 9.4,
      h: 3.2,
      floors: 1,
      face: { bay: 3.4, w: 1.4, h: 0.56, lights: [2,2], surround: 'flat', trim: 'b4ad9d', frame: '7a4a22' },
      base: false,
      quoins: true,
      cornice: 'corbel',
      roof: { type: 'flared', rise: 4.6, over: 1.9, lift: 0.4, trim: '6d3a28' }
    },
    { of: { rect: [7.2,0,5.4,7,0] }, y: 3.6, h: 4.4, floors: 1, face: 'blank', faces: {  }, hidden: true },
    {
      of: { rect: [5.4,-10.6,4,4,0] },
      y: 5.9,
      h: 0.35,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      roof: { type: 'pyramid', rise: 2.9, over: 0.8, finial: 'spire', finialH: 0.8 }
    },
    {
      of: { rect: [5.4,10.6,4,4,0] },
      y: 5.9,
      h: 0.35,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      roof: { type: 'pyramid', rise: 2.9, over: 0.8, finial: 'spire', finialH: 0.8 }
    }
  ],
  parts: [
    { t: 'steps', mass: 0, edge: 1, w: 7.4, n: 18, h: 3.6, out: 0.6, sides: false },
    {
      t: 'boxes',
      slot: 'wall2',
      color: '9a9385',
      at: [[11,0,-4.2,5,1.7,0.9],[9.4,1.7,-4.2,1.8,1.7,0.9],[13.8,0,-4.2,1.3,2.5,1.3]]
    },
    {
      t: 'boxes',
      slot: 'wall2',
      color: '9a9385',
      at: [[11,0,4.2,5,1.7,0.9],[9.4,1.7,4.2,1.8,1.7,0.9],[13.8,0,4.2,1.3,2.5,1.3]]
    },
    {
      t: 'gate',
      at: [6.6,0],
      deg: -90,
      y: 3.6,
      w: 5.6,
      h: 5.4,
      thick: 1.2,
      slot: 'wall',
      arches: [{"w":1.9,"h":3,"head":"flat"}],
      cornice: 'corbel'
    },
    { t: 'box', at: [6.6,8.9,0], size: [1.2,1.15,4.4], slot: 'wall2' },
    { t: 'box', at: [6.6,10.1,0], size: [1.1,1.15,3.2], slot: 'wall' },
    { t: 'box', at: [6.6,11.2,0], size: [1,1.15,2], slot: 'wall2' },
    { t: 'box', at: [6.6,12.2,0], size: [0.9,1.15,1], slot: 'wall' },
    { t: 'finial', at: [6.6,13.3,0], h: 1.3, kind: 'spire' },
    { t: 'boxes', slot: 'door', color: '8a5424', at: [[6.2,3.6,0,0.3,3,1.9]] },
    {
      t: 'colonnade',
      mass: 1,
      edges: 'all',
      depth: 2.7,
      y: 0,
      h: 4,
      bay: 3.2,
      r: 0.17,
      order: 'square',
      color: '8a5a34',
      beam: 0.3,
      roof: 0,
      rail: 1,
      railColor: 'a39c8d'
    },
    { t: 'column', at: [3.8000000000000003,-12.2], y: 3.6, h: 2.3, r: 0.14, order: 'square', color: '8a5a34' },
    { t: 'column', at: [3.8000000000000003,-9], y: 3.6, h: 2.3, r: 0.14, order: 'square', color: '8a5a34' },
    { t: 'column', at: [7,-12.2], y: 3.6, h: 2.3, r: 0.14, order: 'square', color: '8a5a34' },
    { t: 'column', at: [7,-9], y: 3.6, h: 2.3, r: 0.14, order: 'square', color: '8a5a34' },
    { t: 'column', at: [3.8000000000000003,9], y: 3.6, h: 2.3, r: 0.14, order: 'square', color: '8a5a34' },
    { t: 'column', at: [3.8000000000000003,12.2], y: 3.6, h: 2.3, r: 0.14, order: 'square', color: '8a5a34' },
    { t: 'column', at: [7,9], y: 3.6, h: 2.3, r: 0.14, order: 'square', color: '8a5a34' },
    { t: 'column', at: [7,12.2], y: 3.6, h: 2.3, r: 0.14, order: 'square', color: '8a5a34' },
    { near: 1, t: 'finial', at: [-2,17,0], h: 1.6, kind: 'spire' },
    { near: 1, t: 'finial', at: [-2,16.9,-3.6], h: 1.1, kind: 'spire' },
    { near: 1, t: 'finial', at: [-2,16.9,3.6], h: 1.1, kind: 'spire' },
    { near: 2, t: 'statue', at: [16.4,-3.2], h: 1.5, pedestal: [1.1,1.1], color: '8f887a', stone: '9a9385' },
    { near: 2, t: 'statue', at: [16.4,3.2], h: 1.5, pedestal: [1.1,1.1], color: '8f887a', stone: '9a9385' }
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
