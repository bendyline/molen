// The American Adventure (Epcot): The American Adventure pavilion at Epcot in the style of a colonial mansion: a brick center with a white columned porch, a steep slate roof with dormers and a railed deck, a white clock tower with an octagonal lantern, and lower brick wings; the theater hall lies behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'the_american_adventure_epcot',
  title: 'The American Adventure (Epcot)',
  anchor: [-81.54926,28.3672284],
  heading: 180,
  description: 'The American Adventure pavilion at Epcot in the style of a colonial mansion: a brick center with a white columned porch, a steep slate roof with dormers and a railed deck, a white clock tower with an octagonal lantern, and lower brick wings; the theater hall lies behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 46,
  ground: false,
  bury: 0.6,
  tone: {
    wall: '96604b',
    wall2: 'c9bfae',
    trim: 'f3f1ea',
    roof: '56616c',
    base: 'b9b2a4',
    glass: '414b52',
    door: '3a4a3c',
    gold: 'c9a24a'
  },
  mat: { wall: 'brick', wall2: 'stucco', trim: 'wood_painted_lap', roof: 'slate', base: 'stone_granite' },
  masses: [
    {
      of: {
        ring: [[-38.5,23],[-39.6,5],[-39.6,-17.9],[-36.7,-29.4],[-19.9,-29.8],[-8.9,-31],[0.1,-41.8],[4,-52.8],[18.4,-52.8],[22.7,-41.6],[32.1,-31.8],[37.8,-29],[39.4,-11.8],[40,20.2],[39.7,34],[-34.6,34],[-35.7,23.4]]
      },
      h: 13.6,
      floors: [6,5,2.6],
      slot: 'wall2',
      face: { rows: { "0": { bay: 9, w: 1.8, h: 0.4, surround: 'none' }, "1": 'blank', "2": 'blank' } },
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0.8, color: 'b4aea2' }
    },
    {
      of: { rect: [11.9,41.4,19.6,17,0] },
      h: 12.2,
      floors: [6.8,5.4],
      face: { style: 'georgian', bay: 3.4, w: 1.3, h: 0.56, lights: [3,4], surround: 'lintel', n: 5 },
      base: { h: 0.7 },
      cornice: 'classical',
      corniceScale: 1.1,
      dentils: true,
      quoins: true,
      roof: { type: 'mansard', lower: 4.6, lowerRise: 5.6, deck: true, over: 0.5 }
    },
    {
      of: { rect: [33.6,38,12.2,17,0] },
      h: 10.2,
      floors: [5.6,4.6],
      face: { style: 'georgian', bay: 3.4, w: 1.3, h: 0.56, lights: [3,4], surround: 'lintel', n: 3 },
      faces: {
        "1": { style: 'georgian', bay: 3.4, w: 1.3, h: 0.56, lights: [3,4], surround: 'lintel' },
        "3": { style: 'georgian', bay: 3.4, w: 1.3, h: 0.56, lights: [3,4], surround: 'lintel' }
      },
      base: { h: 0.7 },
      cornice: 'classical',
      dentils: true,
      quoins: true,
      roof: { type: 'hip', pitch: 42, over: 0.5 }
    },
    {
      of: { rect: [-11,37.8,13.2,16.8,0] },
      h: 10.2,
      floors: [5.6,4.6],
      face: { style: 'georgian', bay: 3.4, w: 1.3, h: 0.56, lights: [3,4], surround: 'lintel', n: 3 },
      faces: {
        "1": { style: 'georgian', bay: 3.4, w: 1.3, h: 0.56, lights: [3,4], surround: 'lintel' },
        "3": { style: 'georgian', bay: 3.4, w: 1.3, h: 0.56, lights: [3,4], surround: 'lintel' }
      },
      base: { h: 0.7 },
      cornice: 'classical',
      dentils: true,
      quoins: true,
      roof: { type: 'hip', pitch: 42, over: 0.5 }
    },
    {
      of: { rect: [24.6,34.5,6.2,12.2,0] },
      h: 9,
      floors: [5,4],
      face: { style: 'georgian', bay: 3.4, w: 1.3, h: 0.56, lights: [3,4], surround: 'lintel', n: 2 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.9, color: 'b4aea2' }
    },
    {
      of: { rect: [-1.1,34.3,7,11.8,0] },
      h: 9,
      floors: [5,4],
      face: { style: 'georgian', bay: 3.4, w: 1.3, h: 0.56, lights: [3,4], surround: 'lintel', n: 2 },
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.9, color: 'b4aea2' }
    },
    {
      of: { rect: [-22,34.6,8.9,21.6,0] },
      h: 7.6,
      floors: [4.2,3.4],
      face: { style: 'georgian', bay: 3.4, w: 1.3, h: 0.56, lights: [3,4], surround: 'lintel' },
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'gable', dir: 0, pitch: 36, over: 0.3 }
    },
    {
      of: { rect: [-30.4,36.6,8.3,26.4,0] },
      h: 7.6,
      floors: [4.2,3.4],
      face: { style: 'georgian', bay: 3.4, w: 1.3, h: 0.56, lights: [3,4], surround: 'lintel' },
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'gable', dir: 90, pitch: 40, over: 0.3 }
    },
    {
      of: { rect: [11.9,36.6,5,5,0] },
      y: 17.6,
      h: 6,
      floors: 1,
      slot: 'trim',
      face: 'blank',
      cornice: 'classical',
      corniceScale: 0.9,
      roof: { type: 'flat', parapet: 0.1 }
    }
  ],
  parts: [
    {
      t: 'portico',
      mass: 1,
      edge: 0,
      w: 17.4,
      depth: 3.6,
      h: 6.9,
      n: 8,
      cols: 8,
      r: 0.36,
      order: 'doric',
      ped: 0,
      steps: 2
    },
    { t: 'balustrade', mass: 1, edge: 0, near: 1, y: 7.3, d: 3.7, color: 'f3f1ea' },
    { t: 'box', near: 1, slot: 'door', color: '27406e', at: [11.9,7.5,53.78], size: [9.5,1.3,0.25] },
    { t: 'box', near: 1, slot: 'trim', color: 'f0ece0', at: [11.9,7.82,53.92], size: [8.6,0.6,0.1] },
    {
      t: 'boxes',
      near: 1,
      slot: 'door',
      color: 'b23a38',
      at: [[4.640000000000001,5.05,53.55,1.9,0.5,0.12,0],[7.0600000000000005,5.05,53.55,1.9,0.5,0.12,0],[9.48,5.05,53.55,1.9,0.5,0.12,0],[11.9,5.05,53.55,1.9,0.5,0.12,0],[14.32,5.05,53.55,1.9,0.5,0.12,0],[16.740000000000002,5.05,53.55,1.9,0.5,0.12,0],[19.16,5.05,53.55,1.9,0.5,0.12,0]]
    },
    { t: 'dormers', mass: 1, edge: 0, n: 3, w: 1.6, h: 1.9, in: 1.4, roof: 'round' },
    { t: 'dormers', near: 1, mass: 1, edge: 1, n: 2, w: 1.6, h: 1.9, in: 1.4, roof: 'round' },
    { t: 'dormers', near: 1, mass: 1, edge: 3, n: 2, w: 1.6, h: 1.9, in: 1.4, roof: 'round' },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: 'f3f1ea',
      at: [[11.9,18.9,46,10.4,0.16,0.3,0],[6.8500000000000005,17.8,46,0.4,1.6,0.4,0],[7.768181818181819,17.8,46,0.13,1.1,0.13,0],[8.686363636363637,17.8,46,0.13,1.1,0.13,0],[9.604545454545455,17.8,46,0.13,1.1,0.13,0],[10.522727272727273,17.8,46,0.13,1.1,0.13,0],[11.440909090909091,17.8,46,0.13,1.1,0.13,0],[12.35909090909091,17.8,46,0.13,1.1,0.13,0],[13.277272727272727,17.8,46,0.13,1.1,0.13,0],[14.195454545454545,17.8,46,0.13,1.1,0.13,0],[15.113636363636363,17.8,46,0.13,1.1,0.13,0],[16.03181818181818,17.8,46,0.13,1.1,0.13,0],[16.95,17.8,46,0.4,1.6,0.4,0]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: 'f3f1ea',
      at: [[11.9,18.9,36.8,10.4,0.16,0.3,0],[6.8500000000000005,17.8,36.8,0.4,1.6,0.4,0],[7.768181818181819,17.8,36.8,0.13,1.1,0.13,0],[8.686363636363637,17.8,36.8,0.13,1.1,0.13,0],[9.604545454545455,17.8,36.8,0.13,1.1,0.13,0],[10.522727272727273,17.8,36.8,0.13,1.1,0.13,0],[11.440909090909091,17.8,36.8,0.13,1.1,0.13,0],[12.35909090909091,17.8,36.8,0.13,1.1,0.13,0],[13.277272727272727,17.8,36.8,0.13,1.1,0.13,0],[14.195454545454545,17.8,36.8,0.13,1.1,0.13,0],[15.113636363636363,17.8,36.8,0.13,1.1,0.13,0],[16.03181818181818,17.8,36.8,0.13,1.1,0.13,0],[16.95,17.8,36.8,0.4,1.6,0.4,0]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: 'f3f1ea',
      at: [[6.7,18.9,41.4,9.2,0.16,0.3,90],[6.7,17.8,36.95,0.4,1.6,0.4,0],[6.7,17.8,37.75909090909091,0.13,1.1,0.13,0],[6.7,17.8,38.56818181818182,0.13,1.1,0.13,0],[6.7,17.8,39.377272727272725,0.13,1.1,0.13,0],[6.7,17.8,40.18636363636364,0.13,1.1,0.13,0],[6.7,17.8,40.99545454545454,0.13,1.1,0.13,0],[6.7,17.8,41.804545454545455,0.13,1.1,0.13,0],[6.7,17.8,42.61363636363636,0.13,1.1,0.13,0],[6.7,17.8,43.42272727272727,0.13,1.1,0.13,0],[6.7,17.8,44.231818181818184,0.13,1.1,0.13,0],[6.7,17.8,45.04090909090909,0.13,1.1,0.13,0],[6.7,17.8,45.849999999999994,0.4,1.6,0.4,0]]
    },
    {
      t: 'boxes',
      near: 1,
      slot: 'trim',
      color: 'f3f1ea',
      at: [[17.1,18.9,41.4,9.2,0.16,0.3,90],[17.1,17.8,36.95,0.4,1.6,0.4,0],[17.1,17.8,37.75909090909091,0.13,1.1,0.13,0],[17.1,17.8,38.56818181818182,0.13,1.1,0.13,0],[17.1,17.8,39.377272727272725,0.13,1.1,0.13,0],[17.1,17.8,40.18636363636364,0.13,1.1,0.13,0],[17.1,17.8,40.99545454545454,0.13,1.1,0.13,0],[17.1,17.8,41.804545454545455,0.13,1.1,0.13,0],[17.1,17.8,42.61363636363636,0.13,1.1,0.13,0],[17.1,17.8,43.42272727272727,0.13,1.1,0.13,0],[17.1,17.8,44.231818181818184,0.13,1.1,0.13,0],[17.1,17.8,45.04090909090909,0.13,1.1,0.13,0],[17.1,17.8,45.849999999999994,0.4,1.6,0.4,0]]
    },
    { t: 'chimneys', at: [[2.9,44,20.4,1.2,2.6],[20.9,44,20.4,1.2,2.6],[38.6,38,17.6,1.1,2],[-16.6,38,17.6,1.1,2]] },
    { t: 'clock', near: 0, mass: 8, edge: 0, y: 3, r: 1.45, d: 0.06, color: '2f3a44' },
    { t: 'clock', near: 1, mass: 8, edge: 1, y: 3, r: 1.45, d: 0.06, color: '2f3a44' },
    { t: 'clock', near: 0, mass: 8, edge: 2, y: 3, r: 1.45, d: 0.06, color: '2f3a44' },
    { t: 'clock', near: 1, mass: 8, edge: 3, y: 3, r: 1.45, d: 0.06, color: '2f3a44' },
    {
      t: 'cupola',
      at: [11.9,36.6],
      y: 23.5,
      r: 1.95,
      n: 8,
      columns: 8,
      drum: 3.8,
      wins: 0,
      rise: 2,
      shape: 'dome',
      color: '565b5e',
      trim: 'f3f1ea',
      dome: '4c5761',
      finial: false
    },
    { t: 'turned', at: [11.9,36.6], slot: 'trim', color: 'e6e3da', n: 6, layers: [[23.4,1.1],[27.4,1.1]] },
    { t: 'finial', at: [11.9,29.6,36.6], h: 2.8, kind: 'vane' },
    { t: 'flag', near: 1, at: [11.9,28.5,36.9], h: 5, color: 'b8434a' }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
