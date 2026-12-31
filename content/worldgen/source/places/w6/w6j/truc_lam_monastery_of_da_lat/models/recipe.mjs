// Trúc Lâm Monastery of Đà Lạt: The main hall of Truc Lam Zen Monastery at Da Lat: an ochre hall with dark red columns and a porch above a broad flight of steps, under two tiers of upturned orange-brown tile roofs, with a small two-roofed bell pavilion beside the forecourt.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'truc_lam_monastery_of_da_lat',
  title: 'Trúc Lâm Monastery of Đà Lạt',
  anchor: [108.4347085,11.9038028],
  heading: 0.766671,
  description: 'The main hall of Truc Lam Zen Monastery at Da Lat: an ochre hall with dark red columns and a porch above a broad flight of steps, under two tiers of upturned orange-brown tile roofs, with a small two-roofed bell pavilion beside the forecourt.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -13.5,
    z: -20.1,
    step: 6,
    nx: 7,
    h: [-2.4,-1.2,-0.2,0.7,1.6,2.5,3.4,-2.2,-1.2,-0.2,0.7,1.6,2.5,3.2,-2.1,-1.2,-0.2,0.7,1.5,2.2,2.9,-2,-1.1,-0.2,0.6,1.3,1.9,2.6,-1.7,-0.8,-0.1,0.4,1,1.7,2.3,-1.4,-0.6,0,0.4,0.8,1.4,2.2,-1,-0.4,0.2,0.6,0.9,1.4,2.2,-0.8,-0.1,0.5,0.9,1.4,1.9,2.3]
  }
};

const design = {
  front: 2,
  eastern: 'vn',
  tone: { wall: 'd4a664', trim: '6e2a22', roof: 'a9653e', base: 'b7a890', glass: '2a2420', door: '4a1c16', gold: 'd6a84a' },
  mat: { wall: 'plaster_lime', roof: 'tile_glazed', trim: 'wood_painted_lap', base: 'stone_granite' },
  masses: [
    { of: { rect: [0,0,16.4,18.4,0] }, h: 1.3, floors: 1, face: 'blank', slot: 'base', roof: { type: 'flat' } },
    {
      of: { rect: [-1,0,11,16.4,0] },
      y: 1.3,
      h: 4.6,
      floors: 1,
      face: { style: 'shoji', bay: 3, w: 2, h: 0.66, frame: '6e2a22' },
      cornice: 'band',
      corniceColor: '6e2a22',
      roof: { type: 'flared', rise: 2.6, over: 3, lift: 1.1, cap: '8c4c2e', top: 8 }
    },
    {
      of: { rect: [-1,0,7,11.4,0] },
      y: 7.2,
      h: 2.2,
      floors: 1,
      face: { style: 'shoji', bay: 1.9, w: 1.3, h: 0.6, frame: '6e2a22' },
      color: 'b98a52',
      cornice: 'band',
      corniceColor: '6e2a22',
      roof: { type: 'irimoya', rise: 3.2, over: 2.4, lift: 1.1, gablet: 0.5, dir: 90, gableColor: '6e2a22', cap: '8c4c2e' }
    },
    { of: { rect: [13,13,5.4,5.4,0] }, h: 1.4, floors: 1, face: 'blank', slot: 'base', roof: { type: 'flat' }, y: 0 },
    {
      of: { rect: [13,13,3.4,3.4,0] },
      y: 1.4,
      h: 3.2,
      floors: 1,
      face: { style: 'arched', n: 1, w: 1.8, h: 0.75, sillAt: 0, frame: '6e2a22' },
      cornice: 'band',
      corniceColor: '6e2a22',
      roof: { type: 'flared', rise: 1.7, over: 1.2, lift: 1.1, cap: '8c4c2e', top: 5.4 }
    },
    {
      of: { rect: [13,13,2.3,2.3,0] },
      y: 5.3,
      h: 1,
      floors: 1,
      face: 'blank',
      color: '6e2a22',
      roof: { type: 'flared', rise: 2, over: 1.1, lift: 1.1, cap: '8c4c2e' }
    },
    { of: { rect: [13,-13,5.4,5.4,0] }, h: 1.4, floors: 1, face: 'blank', slot: 'base', roof: { type: 'flat' }, y: 0 },
    {
      of: { rect: [13,-13,3.4,3.4,0] },
      y: 1.4,
      h: 3.2,
      floors: 1,
      face: { style: 'arched', n: 1, w: 1.8, h: 0.75, sillAt: 0, frame: '6e2a22' },
      cornice: 'band',
      corniceColor: '6e2a22',
      roof: { type: 'flared', rise: 1.7, over: 1.2, lift: 1.1, cap: '8c4c2e', top: 5.4 }
    },
    {
      of: { rect: [13,-13,2.3,2.3,0] },
      y: 5.3,
      h: 1,
      floors: 1,
      face: 'blank',
      color: '6e2a22',
      roof: { type: 'flared', rise: 2, over: 1.1, lift: 1.1, cap: '8c4c2e' }
    }
  ],
  parts: [
    { t: 'column', at: [6.6,-7.6], y: 1.3, h: 4.6, r: 0.26, order: 'doric', color: '6e2a22' },
    { t: 'column', at: [6.6,-4.6], y: 1.3, h: 4.6, r: 0.26, order: 'doric', color: '6e2a22' },
    { t: 'column', at: [6.6,-1.6], y: 1.3, h: 4.6, r: 0.26, order: 'doric', color: '6e2a22' },
    { t: 'column', at: [6.6,1.6], y: 1.3, h: 4.6, r: 0.26, order: 'doric', color: '6e2a22' },
    { t: 'column', at: [6.6,4.6], y: 1.3, h: 4.6, r: 0.26, order: 'doric', color: '6e2a22' },
    { t: 'column', at: [6.6,7.6], y: 1.3, h: 4.6, r: 0.26, order: 'doric', color: '6e2a22' },
    { t: 'door', mass: 1, edge: 1, w: 3, h: 3.6, color: '2e120e' },
    { t: 'steps', mass: 0, edge: 1, w: 10, h: 1.3, n: 7, out: 2.6, color: 'b7a890' },
    { t: 'boxes', at: [[-1,12.4,0,0.3,0.9,2.6],[-1,13.3,0,0.3,0.7,1]], color: 'd6a84a' },
    { t: 'turned', at: [10.6,-6], layers: [[0,0.35],[0.5,0.25],[0.8,0.55],[1.4,0.5],[1.5,0.05]], color: 'd6a84a' },
    { t: 'turned', at: [10.6,6], layers: [[0,0.35],[0.5,0.25],[0.8,0.55],[1.4,0.5],[1.5,0.05]], color: 'd6a84a' }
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
