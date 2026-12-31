// Barcaldine Shire Hall: The Barcaldine Shire Hall and offices as photographed in 1990: a long low white timber building with a red hipped iron roof, a small front gable over the entrance, a verandah along the street and stone gate pillars before it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'barcaldine_shire_hall',
  title: 'Barcaldine Shire Hall',
  anchor: [145.28921559,-23.55388559],
  heading: 5,
  description: 'The Barcaldine Shire Hall and offices as photographed in 1990: a long low white timber building with a red hipped iron roof, a small front gable over the entrance, a verandah along the street and stone gate pillars before it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'e4e0d2', trim: 'f1eee4', roof: '96493a', base: 'b39a86', door: '5b4638', glass: '42505a' },
  mat: { wall: 'wood_painted_lap', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [0,-2,28,10.5,0] },
      h: 3.9,
      floors: 1,
      face: { style: 'georgian', bay: 2.1, w: 1.25, h: 1.9, sillAt: 0.2, lights: [2,3], surround: 'flat' },
      base: { h: 0.6, out: 0.06 },
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,-0.6,34,13.3,0] },
      y: 3.92,
      h: 0.06,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      slot: 'trim',
      color: 'e8e4d8',
      roof: { type: 'hip', pitch: 27, over: 0.15 }
    },
    {
      of: { rect: [0,-9.5,12,6,0] },
      y: 0.02,
      h: 3.6,
      floors: 1,
      face: { bay: 2.4, w: 1.1, h: 0.5 },
      roof: { type: 'hip', pitch: 27 }
    }
  ],
  parts: [
    {
      t: 'veranda',
      mass: 0,
      edges: [0,1,3],
      depth: 2.8,
      h: 3.6,
      roof: 0,
      bay: 2.3,
      r: 0.08,
      rail: true,
      color: 'f1eee4'
    },
    { t: 'sheet', slot: 'trim', color: 'f1eee4', faces: [[[-3.7,3.96,6.2],[3.7,3.96,6.2],[0,6.2,6.2]]] },
    {
      t: 'sheet',
      slot: 'roof',
      color: '96493a',
      faces: [[[-4,3.9,6.4],[0,6.32,6.4],[0,6.32,0.5],[-4,3.9,3.5]],[[4,3.9,6.4],[0,6.32,6.4],[0,6.32,0.5],[4,3.9,3.5]]]
    },
    { t: 'box', at: [0,4.25,6.24], size: [3.4,0.55,0.06], color: 'f4f4f0' },
    { t: 'door', mass: 0, edge: 0, w: 1.9, h: 2.9, y: 0.6, color: '5b4638', lights: [2,2] },
    { t: 'steps', mass: 0, edge: 0, n: 4, w: 3.2, h: 0.6, out: 3.6 },
    {
      t: 'boxes',
      slot: 'base',
      color: 'b9a48c',
      at: [[-8.5,0,12,0.8,2.3,0.8,0],[-3,0,12,0.8,2.3,0.8,0],[3,0,12,0.8,2.3,0.8,0],[8.5,0,12,0.8,2.3,0.8,0]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: 'd9d2c0',
      at: [[-8.5,2.3,12,1.05,0.22,1.05,0],[-3,2.3,12,1.05,0.22,1.05,0],[3,2.3,12,1.05,0.22,1.05,0],[8.5,2.3,12,1.05,0.22,1.05,0]]
    },
    { t: 'rods', near: 2, color: 'b8bcbc', lines: [[[10.5,0,11],[10.5,9,11],0.07]] }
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
