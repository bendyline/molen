// Byodo-In Temple: Byodo-In Temple — red Phoenix Hall replica with long galleries, raised end pavilions and paired ridge ornaments.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'byodo_in_hawaii',
  title: 'Byodo-In Temple',
  anchor: [-157.8322521,21.4307013],
  heading: 210,
  description: 'Byodo-In Temple — red Phoenix Hall replica with long galleries, raised end pavilions and paired ridge ornaments.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -32.4,
    z: -25,
    step: 6,
    nx: 12,
    h: [1.3,1.6,1.9,2.2,2.4,2.6,2.8,2.8,2.8,2.5,2.1,1.7,0.6,0.9,1.2,1.5,1.7,2,2.1,2.1,2.1,1.9,1.5,1,-0.1,0.2,0.5,0.8,1.1,1.3,1.5,1.4,1.4,1.2,0.8,0.2,-0.8,-0.5,-0.2,0.2,0.4,0.6,0.8,0.8,0.7,0.4,0.1,-0.5,-1.5,-1.2,-0.8,-0.4,-0.1,0,0.2,0.2,0,-0.3,-0.6,-1.1,-2.2,-1.8,-1.5,-1.1,-0.7,-0.6,-0.5,-0.5,-0.6,-0.9,-1.3,-1.7,-3,-2.5,-2.1,-1.8,-1.5,-1.2,-1.2,-1.2,-1.2,-1.5,-1.9,-2.3,-3.7,-3.3,-2.9,-2.6,-2.3,-2,-1.8,-1.9,-1.9,-2,-2.4,-2.8,-4.5,-4.1,-3.7,-3.4,-3.1,-2.7,-2.5,-2.5,-2.5,-2.5,-2.8,-3.3,-5.2,-4.8,-4.5,-4.2,-3.8,-3.5,-3.2,-3.1,-3.2,-3.2,-3.3,-3.8]
  }
};

const design = {
  front: 13,
  tone: { wall: 'efe6d8', trim: 'a8382c', roof: '4a4c50', base: 'b7b1a5', glass: '4a3a34', door: '7a2d24', gold: 'd2a63f' },
  mat: { wall: 'stucco', trim: 'plaster_lime', roof: 'tile_ceramic', base: 'stone_ashlar' },
  deg: 7,
  masses: [
    {
      of: { rect: [-0.6,6.4,19.6,15,7] },
      h: 1.2,
      floors: 1,
      slot: 'base',
      color: 'base',
      face: 'blank',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-0.6,6.4,15,10.6,7] },
      y: 1.2,
      h: 4.4,
      floors: 1,
      face: { style: 'shoji', bay: 2.1, w: 1.7, h: 0.72, glass: '5a4a40', frame: 'a8382c' },
      pilasters: { bay: 2.1, w: 0.34, d: 0.2, color: 'a8382c' },
      roof: { type: 'flared', rise: 2.4, top: 1.5, over: 2.6, lift: 0.7, trim: '8f3026' }
    },
    {
      of: { rect: [-0.6,6.4,11.6,7.4,7] },
      y: 6.6,
      h: 3,
      floors: 1,
      face: { style: 'shoji', bay: 2.1, w: 1.7, h: 0.6, glass: '5a4a40', frame: 'a8382c' },
      pilasters: { bay: 2.1, w: 0.34, d: 0.2, color: 'a8382c' },
      roof: { type: 'irimoya', rise: 5, over: 2.7, lift: 0.9, gablet: 0.55, trim: '8f3026', gableColor: 'efe6d8' }
    },
    {
      of: { rect: [-16,2.9,13.6,4.4,7] },
      y: 3.1,
      h: 2.4,
      floors: 1,
      face: { style: 'shoji', bay: 2.2, w: 1.7, h: 0.55, frame: 'a8382c' },
      roof: { type: 'flared', rise: 1.7, over: 1.4, lift: 0.4, trim: '8f3026' }
    },
    {
      of: { rect: [15.2,6.6,13.6,4.4,7] },
      y: 3.1,
      h: 2.4,
      floors: 1,
      face: { style: 'shoji', bay: 2.2, w: 1.7, h: 0.55, frame: 'a8382c' },
      roof: { type: 'flared', rise: 1.7, over: 1.4, lift: 0.4, trim: '8f3026' }
    },
    {
      of: { rect: [-22.7,7.4,6.8,9.6,7] },
      y: 3.1,
      h: 2.4,
      floors: 1,
      face: { style: 'shoji', bay: 2.2, w: 1.7, h: 0.55, frame: 'a8382c' },
      roof: { type: 'irimoya', rise: 2.9, over: 1.6, lift: 0.6, dir: 97, trim: '8f3026', gableColor: 'efe6d8' }
    },
    {
      of: { rect: [20.6,12.6,6.8,9.6,7] },
      y: 3.1,
      h: 2.4,
      floors: 1,
      face: { style: 'shoji', bay: 2.2, w: 1.7, h: 0.55, frame: 'a8382c' },
      roof: { type: 'irimoya', rise: 2.9, over: 1.6, lift: 0.6, dir: 97, trim: '8f3026', gableColor: 'efe6d8' }
    },
    {
      of: { rect: [1.4,-10.4,7.2,16.6,7] },
      h: 3.6,
      floors: 1,
      face: { style: 'shoji', bay: 2.2, w: 1.7, h: 0.6, frame: 'a8382c' },
      roof: { type: 'flared', rise: 2.2, over: 1.4, lift: 0.4, dir: 97, trim: '8f3026' }
    },
    {
      of: { rect: [-22.7,7.4,3.6,3.6,7] },
      y: 7.6,
      h: 1.6,
      floors: 1,
      face: { style: 'shoji', bay: 1.6, w: 1.2, h: 0.55, frame: 'a8382c' },
      roof: { type: 'flared', rise: 1.9, over: 1.2, lift: 0.5, trim: '8f3026', finial: 'spire' }
    },
    {
      of: { rect: [20.6,12.6,3.6,3.6,7] },
      y: 7.6,
      h: 1.6,
      floors: 1,
      face: { style: 'shoji', bay: 1.6, w: 1.2, h: 0.55, frame: 'a8382c' },
      roof: { type: 'flared', rise: 1.9, over: 1.2, lift: 0.5, trim: '8f3026' }
    }
  ],
  parts: [
    {
      t: 'colonnade',
      mass: 3,
      edges: 'all',
      y: -3.1,
      h: 2.75,
      depth: 0.34,
      inset: 0.17,
      bay: 2.3,
      r: 0.17,
      beam: 0.35,
      color: 'a8382c',
      roof: 0
    },
    {
      t: 'colonnade',
      mass: 4,
      edges: 'all',
      y: -3.1,
      h: 2.75,
      depth: 0.34,
      inset: 0.17,
      bay: 2.3,
      r: 0.17,
      beam: 0.35,
      color: 'a8382c',
      roof: 0
    },
    {
      t: 'colonnade',
      mass: 5,
      edges: 'all',
      y: -3.1,
      h: 2.75,
      depth: 0.34,
      inset: 0.17,
      bay: 2.3,
      r: 0.17,
      beam: 0.35,
      color: 'a8382c',
      roof: 0
    },
    {
      t: 'colonnade',
      mass: 6,
      edges: 'all',
      y: -3.1,
      h: 2.75,
      depth: 0.34,
      inset: 0.17,
      bay: 2.3,
      r: 0.17,
      beam: 0.35,
      color: 'a8382c',
      roof: 0
    },
    {
      t: 'colonnade',
      mass: 1,
      edges: 'all',
      y: 0,
      h: 3.9,
      depth: 2,
      inset: -1.5,
      bay: 2.6,
      r: 0.2,
      beam: 0.35,
      color: 'a8382c',
      roof: 0,
      rail: 1
    },
    { t: 'finial', at: [-3.4,14.5,6], h: 1.2, kind: 'spire' },
    { t: 'finial', at: [2.2,14.5,6.7], h: 1.2, kind: 'spire' },
    { t: 'steps', mass: 0, edge: 2, n: 6, w: 5, h: 1.2, out: 0.4 }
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
