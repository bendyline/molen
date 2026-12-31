// Juma-Jami Mosque: The Juma-Jami mosque in Yevpatoria: an ochre stone cube under a broad grey central dome with smaller domes stepped round it, a porch of pale arches with its own row of small domes, and two tall slender minarets.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'juma_jami_mosque',
  title: 'Juma-Jami Mosque',
  anchor: [33.3773242,45.195986],
  heading: 170,
  description: 'The Juma-Jami mosque in Yevpatoria: an ochre stone cube under a broad grey central dome with smaller domes stepped round it, a porch of pale arches with its own row of small domes, and two tall slender minarets.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -19.5,
    z: -20.2,
    step: 6,
    nx: 8,
    h: [0.3,0.3,0.3,0.4,0.4,-0.1,-0.7,-1.3,0.3,0.3,0.3,0.3,0.2,-0.3,-0.8,-1.2,0.3,0.3,0.3,0.3,0.1,-0.4,-0.9,-1.3,0.3,0.3,0.2,0.2,-0.1,-0.5,-0.9,-1.4,0.3,0.3,0,-0.3,-0.4,-0.6,-1,-1.5,0.1,0,-0.3,-0.8,-0.7,-0.7,-1.1,-1.6,-0.3,-0.4,-0.6,-0.8,-1,-1.1,-1.4,-1.8,-0.6,-0.8,-0.7,-0.9,-1.3,-1.6,-1.9,-2.3]
  }
};

const design = {
  tone: { wall: 'cda35f', trim: 'e6d8b8', roof: '9ba2a6', base: 'b09a74', glass: '38332c', door: '5a3a24', gold: 'd2a23f' },
  mat: { wall: 'stone_sandstone', roof: 'metal_standing_seam', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [0,-3,27,21,0] },
      h: 11,
      floors: [5.5,5.5],
      face: { style: 'arched', bay: 3.4, w: 1.2, h: 0.56, surround: 'arch', trim: 'e6d8b8' },
      base: { h: 0.8, out: 0.2 },
      cornice: 'classical',
      corniceColor: 'e6d8b8',
      roof: { type: 'flat', parapet: 0.6, color: '8d9294' }
    },
    {
      of: { rect: [0,-3,17,17,0] },
      y: 11,
      h: 3,
      floors: 1,
      face: { style: 'arched', bay: 4, w: 1.2, h: 0.56, surround: 'arch', trim: 'e6d8b8' },
      cornice: 'classical',
      corniceColor: 'e6d8b8',
      roof: { type: 'flat', color: '8d9294' }
    },
    {
      of: { rect: [0,10.8,23,6.4,0] },
      h: 6,
      floors: 1,
      face: {
        style: 'arched',
        bay: 4.5,
        w: 3.4,
        h: 0.82,
        sillAt: 0.02,
        head: 'pointed',
        surround: 'arch',
        trim: 'f2ead4',
        glass: '3c342a',
        edge: 0.2
      },
      faces: { "2": 'blank' },
      color: 'e6d8b8',
      cornice: 'simple',
      roof: { type: 'flat', color: '8d9294' },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'dome',
      near: 0,
      at: [0,-3],
      y: 14,
      r: 7.6,
      rise: 5.8,
      drum: 2.6,
      dome: '9ba2a6',
      roofSlot: 'roof',
      n: 'round',
      finial: 'spire',
      finialH: 2.4,
      wins: 16,
      ribs: 12
    },
    {
      t: 'dome',
      near: 1,
      at: [-10.5,-10.5],
      y: 11,
      r: 2.8,
      rise: 2.2,
      drum: 0.8,
      dome: '9ba2a6',
      roofSlot: 'roof',
      n: 8,
      finial: 'spire',
      finialH: 0.84,
      wins: 0
    },
    {
      t: 'dome',
      near: 1,
      at: [10.5,-10.5],
      y: 11,
      r: 2.8,
      rise: 2.2,
      drum: 0.8,
      dome: '9ba2a6',
      roofSlot: 'roof',
      n: 8,
      finial: 'spire',
      finialH: 0.84,
      wins: 0
    },
    {
      t: 'dome',
      near: 1,
      at: [-10.5,4.5],
      y: 11,
      r: 2.8,
      rise: 2.2,
      drum: 0.8,
      dome: '9ba2a6',
      roofSlot: 'roof',
      n: 8,
      finial: 'spire',
      finialH: 0.84,
      wins: 0
    },
    {
      t: 'dome',
      near: 1,
      at: [10.5,4.5],
      y: 11,
      r: 2.8,
      rise: 2.2,
      drum: 0.8,
      dome: '9ba2a6',
      roofSlot: 'roof',
      n: 8,
      finial: 'spire',
      finialH: 0.84,
      wins: 0
    },
    {
      t: 'dome',
      near: 1,
      at: [0,-12],
      y: 11,
      r: 4.2,
      rise: 3,
      drum: 0.6,
      dome: '9ba2a6',
      roofSlot: 'roof',
      n: 8,
      finial: 'spire',
      finialH: 1.26,
      wins: 0
    },
    {
      t: 'dome',
      near: 1,
      at: [-9.2,10.8],
      y: 6.08,
      r: 2,
      rise: 1.8,
      drum: 0.5,
      dome: '9ba2a6',
      roofSlot: 'roof',
      n: 8,
      finial: 'spire',
      finialH: 0.6,
      wins: 0
    },
    {
      t: 'dome',
      near: 1,
      at: [-4.6,10.8],
      y: 6.08,
      r: 2,
      rise: 1.8,
      drum: 0.5,
      dome: '9ba2a6',
      roofSlot: 'roof',
      n: 8,
      finial: 'spire',
      finialH: 0.6,
      wins: 0
    },
    {
      t: 'dome',
      near: 1,
      at: [0,10.8],
      y: 6.08,
      r: 2,
      rise: 1.8,
      drum: 0.5,
      dome: '9ba2a6',
      roofSlot: 'roof',
      n: 8,
      finial: 'spire',
      finialH: 0.6,
      wins: 0
    },
    {
      t: 'dome',
      near: 1,
      at: [4.6,10.8],
      y: 6.08,
      r: 2,
      rise: 1.8,
      drum: 0.5,
      dome: '9ba2a6',
      roofSlot: 'roof',
      n: 8,
      finial: 'spire',
      finialH: 0.6,
      wins: 0
    },
    {
      t: 'dome',
      near: 1,
      at: [9.2,10.8],
      y: 6.08,
      r: 2,
      rise: 1.8,
      drum: 0.5,
      dome: '9ba2a6',
      roofSlot: 'roof',
      n: 8,
      finial: 'spire',
      finialH: 0.6,
      wins: 0
    },
    {
      t: 'turned',
      at: [-13.6,8.2],
      n: 10,
      slot: 'trim',
      layers: [[0,1.7],[6,1.7],[7.5,1.15],[20.4,1.05],[21.4,1.9],[22.6,1.9],[22.7,0.95],[29.5,0.9],[29.8,1.15],[30.2,1.15]]
    },
    { t: 'turned', at: [-13.6,8.2], n: 10, slot: 'roof', color: '4a5258', layers: [[30.2,1.15],[36.6,0.1]] },
    { t: 'finial', near: 1, at: [-13.6,36.6,8.2], h: 1.4, kind: 'crescent' },
    {
      t: 'turned',
      at: [13.6,8.2],
      n: 10,
      slot: 'trim',
      layers: [[0,1.7],[6,1.7],[7.5,1.15],[20.4,1.05],[21.4,1.9],[22.6,1.9],[22.7,0.95],[29.5,0.9],[29.8,1.15],[30.2,1.15]]
    },
    { t: 'turned', at: [13.6,8.2], n: 10, slot: 'roof', color: '4a5258', layers: [[30.2,1.15],[36.6,0.1]] },
    { t: 'finial', near: 1, at: [13.6,36.6,8.2], h: 1.4, kind: 'crescent' }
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
