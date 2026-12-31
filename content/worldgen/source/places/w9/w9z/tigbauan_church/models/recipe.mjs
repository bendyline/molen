// Tigbauan Church: Tigbauan Church in Iloilo: a weathered dark stone front with a triangular gable and carved doorway between two slender bell towers with dark domed caps, a squat third tower beside them and a long metal-roofed nave.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tigbauan_church',
  title: 'Tigbauan Church',
  anchor: [122.37556605,10.67401368],
  heading: 42.8789036,
  description: 'Tigbauan Church in Iloilo: a weathered dark stone front with a triangular gable and carved doorway between two slender bell towers with dark domed caps, a squat third tower beside them and a long metal-roofed nave.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '8e877a', trim: 'b9b2a0', roof: '8a6a5c', base: '6e685e', glass: '262220', door: '4a2e1e' },
  mat: { wall: 'stone_limestone', roof: 'metal_standing_seam', trim: 'stone_limestone', roof2: 'metal_painted' },
  masses: [
    {
      of: { ring: [[-3.5,-34.8],[12.9,-34.5],[10.3,6.8],[-6.7,7]] },
      h: 9.6,
      floors: 1,
      face: { style: 'arched', bay: 5, w: 1.4, h: 0.4 },
      faces: { "0": 'blank' },
      base: { h: 0.8 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 27, dir: 93.5, over: 0.4, gableColor: '8e877a' }
    },
    {
      of: { rect: [0,16.8,35,20,0] },
      h: 5.6,
      floors: 1,
      face: { style: 'arched', bay: 4, w: 2.4, h: 0.66 },
      base: { h: 0.4 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 20, over: 0.7 },
      y: 0.02
    },
    { of: { apse: [0,26.6,6.6,90,9,1] }, h: 6, floors: 1, face: 'slits', roof: { type: 'spire', rise: 2.6 }, y: 0.02 }
  ],
  parts: [
    { t: 'front', mass: 0, edge: 0, shape: 'triangle', w: 14.4, h: 4.6, thick: 0.7, finial: 'cross', finialH: 1.8 },
    {
      t: 'turned',
      at: [-4.4,-33.6],
      n: 4,
      deg: 45,
      slot: 'wall',
      color: '8e877a',
      layers: [[0,3.5355339059327378],[12.6,3.464823227814083]]
    },
    {
      t: 'turned',
      at: [-4.4,-33.6],
      n: 4,
      deg: 45,
      slot: 'trim',
      color: 'b9b2a0',
      layers: [[12.6,3.8890872965260117],[13.2,3.8890872965260117]]
    },
    { t: 'turned', at: [-4.4,-33.6], n: 8, deg: 22.5, slot: 'wall', color: '8e877a', layers: [[13.2,2.2],[17.4,2.15]] },
    { t: 'turned', at: [-4.4,-33.6], n: 8, deg: 22.5, slot: 'trim', color: 'b9b2a0', layers: [[17.4,2.55],[17.9,2.45]] },
    {
      t: 'turned',
      at: [-4.4,-33.6],
      n: 8,
      deg: 22.5,
      slot: 'roof2',
      color: '3c3436',
      layers: [[17.9,2.2],[19.2,2.25],[20.4,1.7],[21.2,0.7],[21.8,0.3]]
    },
    { t: 'finial', at: [-4.4,21.8,-33.6], h: 1.6, kind: 'cross' },
    { t: 'box', at: [-4.4,14,-35.72], size: [1.1,2.6,0.1], color: '262220', slot: 'glass', deg: 0 },
    { t: 'box', at: [-6.5200000000000005,14,-33.6], size: [0.1,2.6,1.1], color: '262220', slot: 'glass', deg: 0 },
    { t: 'box', at: [-2.2800000000000002,14,-33.6], size: [0.1,2.6,1.1], color: '262220', slot: 'glass', deg: 0 },
    { t: 'box', at: [-4.4,8,-36.08], size: [1,1.6,0.08], color: '262220', slot: 'glass', deg: 0 },
    {
      t: 'turned',
      at: [14,-33.4],
      n: 4,
      deg: 45,
      slot: 'wall',
      color: '8e877a',
      layers: [[0,3.5355339059327378],[12.6,3.464823227814083]]
    },
    {
      t: 'turned',
      at: [14,-33.4],
      n: 4,
      deg: 45,
      slot: 'trim',
      color: 'b9b2a0',
      layers: [[12.6,3.8890872965260117],[13.2,3.8890872965260117]]
    },
    { t: 'turned', at: [14,-33.4], n: 8, deg: 22.5, slot: 'wall', color: '8e877a', layers: [[13.2,2.2],[17.4,2.15]] },
    { t: 'turned', at: [14,-33.4], n: 8, deg: 22.5, slot: 'trim', color: 'b9b2a0', layers: [[17.4,2.55],[17.9,2.45]] },
    {
      t: 'turned',
      at: [14,-33.4],
      n: 8,
      deg: 22.5,
      slot: 'roof2',
      color: '3c3436',
      layers: [[17.9,2.2],[19.2,2.25],[20.4,1.7],[21.2,0.7],[21.8,0.3]]
    },
    { t: 'finial', at: [14,21.8,-33.4], h: 1.6, kind: 'cross' },
    { t: 'box', at: [14,14,-35.519999999999996], size: [1.1,2.6,0.1], color: '262220', slot: 'glass', deg: 0 },
    { t: 'box', at: [11.879999999999999,14,-33.4], size: [0.1,2.6,1.1], color: '262220', slot: 'glass', deg: 0 },
    { t: 'box', at: [16.12,14,-33.4], size: [0.1,2.6,1.1], color: '262220', slot: 'glass', deg: 0 },
    { t: 'box', at: [14,8,-35.879999999999995], size: [1,1.6,0.08], color: '262220', slot: 'glass', deg: 0 },
    {
      t: 'turned',
      at: [-10,-33],
      n: 4,
      deg: 45,
      slot: 'wall',
      color: '7c766a',
      layers: [[0,4.242640687119286],[13,4.1012193308819755]]
    },
    {
      t: 'turned',
      at: [-10,-33],
      n: 4,
      deg: 45,
      slot: 'trim',
      color: 'b9b2a0',
      layers: [[13,4.666904755831213],[13.5,4.666904755831213]]
    },
    {
      t: 'turned',
      at: [-10,-33],
      n: 4,
      deg: 45,
      slot: 'roof2',
      color: '6a3c34',
      layers: [[13.5,4.242640687119286],[17,0.14142135623730953]]
    },
    { t: 'box', at: [-10,9.6,-36], size: [1.2,2,0.1], color: '262220', slot: 'glass', deg: 0 },
    { t: 'door', mass: 0, edge: 0, w: 2.8, h: 4.6, head: 'round', surround: 'arch' },
    { t: 'box', at: [4.7,5.4,-35], size: [5.4,0.5,0.6], color: 'b9b2a0', slot: 'trim', deg: 0 },
    { t: 'box', at: [4.7,5.9,-34.9], size: [3,2.8,0.3], color: 'b9b2a0', slot: 'trim', deg: 0 },
    { t: 'box', at: [4.7,6.2,-35.1], size: [1.1,2.1,0.1], color: '262220', slot: 'glass', deg: 0 },
    { t: 'box', at: [4.7,8.7,-35], size: [3.8,0.4,0.5], color: 'b9b2a0', slot: 'trim', deg: 0 },
    { t: 'box', at: [2.2,0,-35], size: [0.5,5.4,0.5], color: 'b9b2a0', slot: 'trim', deg: 0 },
    { t: 'box', at: [7.2,0,-35], size: [0.5,5.4,0.5], color: 'b9b2a0', slot: 'trim', deg: 0 },
    { t: 'box', at: [0.10000000000000053,6.6,-34.85], size: [0.9,1.8,0.12], color: '262220', slot: 'glass', deg: 0 },
    { t: 'box', at: [9.3,6.6,-34.85], size: [0.9,1.8,0.12], color: '262220', slot: 'glass', deg: 0 }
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
