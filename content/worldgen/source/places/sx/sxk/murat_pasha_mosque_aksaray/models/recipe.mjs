// Murat Pasha Mosque, Aksaray: The Murat Pasha Mosque in Aksaray, Istanbul: a banded stone and brick prayer hall with two large lead domes in line, low side rooms under small domes, an arcaded porch with five domes and one minaret.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'murat_pasha_mosque_aksaray',
  title: 'Murat Pasha Mosque, Aksaray',
  anchor: [28.94897852,41.01029966],
  heading: 140.90614111,
  description: 'The Murat Pasha Mosque in Aksaray, Istanbul: a banded stone and brick prayer hall with two large lead domes in line, low side rooms under small domes, an arcaded porch with five domes and one minaret.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'c6b49c', trim: 'ddd2bc', roof: '9aa0a4', base: 'a8998a', glass: '2c3238', door: '4a3a2c' },
  mat: { wall: 'stone_ashlar', roof: 'metal_standing_seam', trim: 'stone_limestone', base: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-0.6,-10.7,15.4,15.6,0] },
      h: 13,
      floors: [5,5],
      face: {
        style: 'arched',
        bay: 3.6,
        w: 1.1,
        h: 0.5,
        head: 'pointed',
        surround: 'arch',
        rows: { "0": { style: 'arched', head: 'flat', w: 1.3, h: 0.4 } }
      },
      base: { h: 1 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.4 },
      y: 0.02
    },
    {
      of: { rect: [0,3.6,17.4,13,0] },
      h: 13.6,
      floors: [5,5],
      face: {
        style: 'arched',
        bay: 3.6,
        w: 1.1,
        h: 0.5,
        head: 'pointed',
        surround: 'arch',
        rows: { "0": { style: 'arched', head: 'flat', w: 1.3, h: 0.4 } }
      },
      base: { h: 1 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.4 },
      y: 0.02
    },
    {
      of: { rect: [-12,3.7,6.8,19,0] },
      h: 8.2,
      floors: [4,4],
      face: {
        style: 'arched',
        bay: 3.6,
        w: 1.1,
        h: 0.5,
        head: 'pointed',
        surround: 'arch',
        rows: { "0": { style: 'arched', head: 'flat', w: 1.3, h: 0.4 } }
      },
      base: { h: 1 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.4 },
      y: 0.02
    },
    {
      of: { rect: [12.2,3.7,6.8,19,0] },
      h: 8.2,
      floors: [4,4],
      face: {
        style: 'arched',
        bay: 3.6,
        w: 1.1,
        h: 0.5,
        head: 'pointed',
        surround: 'arch',
        rows: { "0": { style: 'arched', head: 'flat', w: 1.3, h: 0.4 } }
      },
      base: { h: 1 },
      courses: [1],
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.4 },
      y: 0.02
    },
    { of: { rect: [0,14.3,30.6,7.6,0] }, h: 6.6, hidden: true, y: 0.02 }
  ],
  parts: [
    { t: 'bands', mass: 0, edges: 'all', ys: [2.4,3.9,5.4,6.9,8.4,9.9,11.4], h: 0.32, color: 'a87460', depth: 0.06 },
    { t: 'bands', mass: 1, edges: 'all', ys: [2.4,3.9,5.4,6.9,8.4,9.9,11.4], h: 0.32, color: 'a87460', depth: 0.06 },
    {
      t: 'dome',
      at: [0,3.6],
      y: 14,
      r: 6,
      drum: 2.6,
      rise: 4.32,
      n: 8,
      wins: 8,
      shape: 'saucer',
      dome: '9aa0a4',
      roofSlot: 'roof',
      finial: 'spire',
      finialH: 2.0999999999999996
    },
    {
      t: 'dome',
      at: [-0.6,-10.6],
      y: 13.4,
      r: 5.6,
      drum: 2.4,
      rise: 4.032,
      n: 8,
      wins: 8,
      shape: 'saucer',
      dome: '9aa0a4',
      roofSlot: 'roof',
      finial: 'spire',
      finialH: 1.9599999999999997
    },
    {
      t: 'dome',
      at: [-12,-1.8],
      y: 8.6,
      r: 2.6,
      drum: 1.2,
      rise: 1.8719999999999999,
      n: 8,
      wins: 8,
      shape: 'saucer',
      dome: '9aa0a4',
      roofSlot: 'roof',
      finial: 'spire',
      finialH: 0.9099999999999999
    },
    {
      t: 'dome',
      at: [-12,8],
      y: 8.6,
      r: 2.6,
      drum: 1.2,
      rise: 1.8719999999999999,
      n: 8,
      wins: 8,
      shape: 'saucer',
      dome: '9aa0a4',
      roofSlot: 'roof',
      finial: 'spire',
      finialH: 0.9099999999999999
    },
    {
      t: 'dome',
      at: [12.2,-1.8],
      y: 8.6,
      r: 2.6,
      drum: 1.2,
      rise: 1.8719999999999999,
      n: 8,
      wins: 8,
      shape: 'saucer',
      dome: '9aa0a4',
      roofSlot: 'roof',
      finial: 'spire',
      finialH: 0.9099999999999999
    },
    {
      t: 'dome',
      at: [12.2,8],
      y: 8.6,
      r: 2.6,
      drum: 1.2,
      rise: 1.8719999999999999,
      n: 8,
      wins: 8,
      shape: 'saucer',
      dome: '9aa0a4',
      roofSlot: 'roof',
      finial: 'spire',
      finialH: 0.9099999999999999
    },
    {
      t: 'dome',
      at: [-12,14.3],
      y: 7.6,
      r: 2.2,
      drum: 0.7,
      rise: 1.584,
      n: 8,
      wins: 8,
      shape: 'saucer',
      dome: '9aa0a4',
      roofSlot: 'roof',
      finial: 'spire',
      finialH: 0.77
    },
    {
      t: 'dome',
      at: [-6,14.3],
      y: 7.6,
      r: 2.2,
      drum: 0.7,
      rise: 1.584,
      n: 8,
      wins: 8,
      shape: 'saucer',
      dome: '9aa0a4',
      roofSlot: 'roof',
      finial: 'spire',
      finialH: 0.77
    },
    {
      t: 'dome',
      at: [0,14.3],
      y: 7.6,
      r: 2.2,
      drum: 0.7,
      rise: 1.584,
      n: 8,
      wins: 8,
      shape: 'saucer',
      dome: '9aa0a4',
      roofSlot: 'roof',
      finial: 'spire',
      finialH: 0.77
    },
    {
      t: 'dome',
      at: [6,14.3],
      y: 7.6,
      r: 2.2,
      drum: 0.7,
      rise: 1.584,
      n: 8,
      wins: 8,
      shape: 'saucer',
      dome: '9aa0a4',
      roofSlot: 'roof',
      finial: 'spire',
      finialH: 0.77
    },
    {
      t: 'dome',
      at: [12,14.3],
      y: 7.6,
      r: 2.2,
      drum: 0.7,
      rise: 1.584,
      n: 8,
      wins: 8,
      shape: 'saucer',
      dome: '9aa0a4',
      roofSlot: 'roof',
      finial: 'spire',
      finialH: 0.77
    },
    { t: 'minaret', at: [16.4,11.5], r: 1.35, h: 34, balconies: 1, top: 'cone', topColor: '9aa0a4' },
    {
      t: 'arcade',
      mass: 4,
      edge: 0,
      depth: 0,
      thick: 0.7,
      h: 6.8,
      n: 5,
      w: 5,
      open: 6,
      head: 'pointed',
      color: 'c6b49c'
    },
    {
      t: 'arcade',
      mass: 4,
      edge: 1,
      depth: 0,
      thick: 0.7,
      h: 6.8,
      n: 1,
      w: 5,
      open: 6,
      head: 'pointed',
      color: 'c6b49c'
    },
    {
      t: 'arcade',
      mass: 4,
      edge: 3,
      depth: 0,
      thick: 0.7,
      h: 6.8,
      n: 1,
      w: 5,
      open: 6,
      head: 'pointed',
      color: 'c6b49c'
    },
    { t: 'prism', of: { rect: [0,14.3,31.4,8.2,0] }, y: 6.8, h: 0.5, slot: 'trim' },
    { t: 'door', mass: 1, edge: 0, w: 2.6, h: 4.4, head: 'pointed' }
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
