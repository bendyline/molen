// Old State Capitol State Historic Site: The former Illinois state house in Springfield: a brown sandstone Greek Revival building with four-column Doric porticoes, a white columned drum and a dark red dome.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'old_state_capitol_state_historic_site',
  title: 'Old State Capitol State Historic Site',
  anchor: [-89.6486,39.8011],
  heading: 0,
  description: 'The former Illinois state house in Springfield: a brown sandstone Greek Revival building with four-column Doric porticoes, a white columned drum and a dark red dome.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  deg: 1,
  tone: {
    wall: 'a88a62',
    trim: 'b39670',
    roof: '4b4f4c',
    base: '8f744f',
    glass: '4a565e',
    door: '8a5a34',
    gold: '8d8d88',
    wall2: '7c2a29'
  },
  mat: {
    wall: 'stone_sandstone',
    trim: 'stone_sandstone',
    roof: 'metal_standing_seam',
    base: 'stone_sandstone',
    wall2: 'metal_painted'
  },
  masses: [
    {
      of: { rect: [-0.7,-5.4,39.2,29,1] },
      h: 12.5,
      floors: [1.4,5.6,4.4],
      face: {
        style: 'georgian',
        bay: 3.35,
        w: 1.3,
        h: 0.52,
        lights: [2,4],
        frame: 'f1efe8',
        surround: 'none',
        rows: { "0": { style: 'modern', bay: 6.7, w: 1.2, h: 0.5, lights: [1,1] } }
      },
      base: { h: 1.7, out: 0.14 },
      cornice: 'classical',
      corniceScale: 1.25,
      pilasters: { bay: 9.6, w: 1.5, d: 0.22, slot: 'wall', color: 'wall', y: 1.7, edges: [1,3] },
      roof: { type: 'gable', dir: 1, rise: 5, maxGable: 40, over: 0.75, trim: '333b38', verge: 'board', vergeOut: 0.75 }
    },
    { of: { rect: [-0.7,-5.4,14.2,29.6,1] }, h: 12.7, floors: 1, face: 'blank', cornice: 'none', roof: { type: 'none' } }
  ],
  parts: [
    {
      t: 'portico',
      mass: 0,
      edge: 0,
      w: 13.4,
      depth: 3.5,
      y: 1.7,
      h: 11,
      n: 4,
      r: 0.78,
      order: 'doric',
      entab: 1.9,
      ped: 2.7,
      back: 11,
      color: 'b39670',
      roofColor: '4b4f4c',
      steps: 7
    },
    {
      t: 'door',
      mass: 1,
      edge: 0,
      x: 3.3999999999999995,
      y: 1.7,
      w: 1.7,
      h: 3.4,
      lights: [2,3],
      surround: 'flat',
      color: '8a5a34'
    },
    { t: 'door', mass: 1, edge: 0, x: 7.1, y: 1.7, w: 1.7, h: 3.4, lights: [2,3], surround: 'flat', color: '8a5a34' },
    { t: 'door', mass: 1, edge: 0, x: 10.8, y: 1.7, w: 1.7, h: 3.4, lights: [2,3], surround: 'flat', color: '8a5a34' },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      x: 3.3999999999999995,
      y: 7,
      w: 1.4,
      h: 2.4,
      head: 'flat',
      lights: [2,4],
      trim: 'f1efe8',
      surround: 'none'
    },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      x: 7.1,
      y: 7,
      w: 1.4,
      h: 2.4,
      head: 'flat',
      lights: [2,4],
      trim: 'f1efe8',
      surround: 'none'
    },
    {
      t: 'window',
      mass: 1,
      edge: 0,
      x: 10.8,
      y: 7,
      w: 1.4,
      h: 2.4,
      head: 'flat',
      lights: [2,4],
      trim: 'f1efe8',
      surround: 'none'
    },
    {
      t: 'portico',
      mass: 0,
      edge: 2,
      w: 13.4,
      depth: 3.5,
      y: 1.7,
      h: 11,
      n: 4,
      r: 0.78,
      order: 'doric',
      entab: 1.9,
      ped: 2.7,
      back: 11,
      color: 'b39670',
      roofColor: '4b4f4c',
      steps: 7
    },
    {
      t: 'door',
      mass: 1,
      edge: 2,
      x: 3.3999999999999995,
      y: 1.7,
      w: 1.7,
      h: 3.4,
      lights: [2,3],
      surround: 'flat',
      color: '8a5a34'
    },
    { t: 'door', mass: 1, edge: 2, x: 7.1, y: 1.7, w: 1.7, h: 3.4, lights: [2,3], surround: 'flat', color: '8a5a34' },
    { t: 'door', mass: 1, edge: 2, x: 10.8, y: 1.7, w: 1.7, h: 3.4, lights: [2,3], surround: 'flat', color: '8a5a34' },
    {
      t: 'window',
      mass: 1,
      edge: 2,
      x: 3.3999999999999995,
      y: 7,
      w: 1.4,
      h: 2.4,
      head: 'flat',
      lights: [2,4],
      trim: 'f1efe8',
      surround: 'none'
    },
    {
      t: 'window',
      mass: 1,
      edge: 2,
      x: 7.1,
      y: 7,
      w: 1.4,
      h: 2.4,
      head: 'flat',
      lights: [2,4],
      trim: 'f1efe8',
      surround: 'none'
    },
    {
      t: 'window',
      mass: 1,
      edge: 2,
      x: 10.8,
      y: 7,
      w: 1.4,
      h: 2.4,
      head: 'flat',
      lights: [2,4],
      trim: 'f1efe8',
      surround: 'none'
    },
    {
      t: 'turned',
      at: [-0.9,-5.2],
      n: 8,
      deg: 22.5,
      slot: 'wall2',
      color: '7c2a29',
      layers: [[12.6,6.9],[17.2,6.9],[17.2,7.2],[17.7,7.2],[17.7,6.4],[19.2,6.4]]
    },
    {
      t: 'dome',
      at: [-0.9,-5.2],
      y: 19.2,
      r: 5.9,
      drum: 6,
      columns: 14,
      wins: 14,
      order: 'doric',
      color: 'ece4d8',
      trim: 'f4efe6',
      rise: 0.01,
      shape: 'saucer',
      finial: false,
      roofSlot: 'trim',
      dome: 'f4efe6'
    },
    {
      t: 'turned',
      at: [-0.9,-5.2],
      slot: 'trim',
      color: 'f4efe6',
      layers: [[25.1,6.1],[25.6,6.35],[26,6.35],[26,5.5],[26.7,5.4]]
    },
    {
      t: 'dome',
      at: [-0.9,-5.2],
      y: 26.6,
      r: 5.15,
      drum: 0.3,
      rise: 5.6,
      ribs: 0,
      color: 'f4efe6',
      dome: '7f2b2b',
      roofSlot: 'wall2',
      finial: 'ball',
      finialH: 1.2,
      wins: 0
    },
    { t: 'flag', at: [-0.9,32.8,-5.2], h: 9 },
    {
      t: 'chimneys',
      at: [[-13,-12,17.2,1.6,1,1],[12,-12.4,17.2,1.6,1,1],[-13,1.6,17.2,1.6,1,1],[12,1.2,17.2,1.6,1,1]],
      color: 'a88a62',
      pots: 0
    }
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
