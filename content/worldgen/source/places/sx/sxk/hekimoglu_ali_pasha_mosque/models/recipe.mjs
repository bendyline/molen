// Hekimoğlu Ali Pasha Mosque: Hekimoğlu Ali Pasha Mosque in Istanbul (1734-35): a pale stone prayer hall under a central lead dome ringed by half domes, a raised portico of five pointed arches with small domes and a flight of steps, and one slender minaret at its right.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hekimoglu_ali_pasha_mosque',
  title: 'Hekimoğlu Ali Pasha Mosque',
  anchor: [28.93503437,41.00617056],
  heading: 146.88865804,
  description: 'Hekimoğlu Ali Pasha Mosque in Istanbul (1734-35): a pale stone prayer hall under a central lead dome ringed by half domes, a raised portico of five pointed arches with small domes and a flight of steps, and one slender minaret at its right.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 6,
  tone: { wall: 'c3bcac', trim: 'd4cfc1', roof: '767e84', base: 'a29b8c', door: '2f5a50', glass: '303a40' },
  mat: { wall: 'stone_limestone', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [0,-0.4,28,21,0] },
      h: 11.6,
      floors: 2,
      face: { style: 'arched', bay: 3.4, w: 1.2, h: 0.5, sillAt: 0.3 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [0,-14.2,11.2,7,0] },
      y: 0.02,
      h: 10,
      floors: 2,
      face: { style: 'arched', bay: 3.4, w: 1.2, h: 0.5, sillAt: 0.3 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,13.6,28,6.8,0] },
      y: 0.04,
      h: 1.3,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    { of: { rect: [0,13.6,28,6.6,0] }, y: 1.3, h: 6.6, hidden: true },
    {
      of: { circle: [0,-0.4,10.6,12,15] },
      y: 11.6,
      h: 3,
      floors: 1,
      base: false,
      face: { style: 'arched', bay: 2.7, w: 1, h: 0.55, sillAt: 0.2 },
      cornice: 'classical',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    {
      t: 'dome',
      at: [0,-0.4],
      y: 14.6,
      r: 8.6,
      drum: 2.6,
      rise: 6.4,
      shape: 'dome',
      n: 12,
      wins: 16,
      dome: '767e84',
      color: 'c3bcac',
      near: 0
    },
    { t: 'finial', at: [0,-0.4], y: 23.4, kind: 'crescent', h: 2 },
    {
      t: 'dome',
      at: [-10,-7],
      y: 11.8,
      r: 3.7,
      drum: 1.6,
      rise: 2.8,
      shape: 'dome',
      n: 12,
      wins: 0,
      dome: '767e84',
      color: 'c3bcac',
      near: 1
    },
    {
      t: 'dome',
      at: [10,-7],
      y: 11.8,
      r: 3.7,
      drum: 1.6,
      rise: 2.8,
      shape: 'dome',
      n: 12,
      wins: 0,
      dome: '767e84',
      color: 'c3bcac',
      near: 1
    },
    {
      t: 'dome',
      at: [-10,6.2],
      y: 11.8,
      r: 3.7,
      drum: 1.6,
      rise: 2.8,
      shape: 'dome',
      n: 12,
      wins: 0,
      dome: '767e84',
      color: 'c3bcac',
      near: 1
    },
    {
      t: 'dome',
      at: [10,6.2],
      y: 11.8,
      r: 3.7,
      drum: 1.6,
      rise: 2.8,
      shape: 'dome',
      n: 12,
      wins: 0,
      dome: '767e84',
      color: 'c3bcac',
      near: 1
    },
    {
      t: 'dome',
      at: [0,-14.2],
      y: 10,
      r: 4.6,
      drum: 0.8,
      rise: 3.2,
      shape: 'dome',
      n: 12,
      wins: 0,
      dome: '767e84',
      color: 'c3bcac',
      near: 1
    },
    { t: 'turned', at: [-7.6,-8], layers: [[11.6,1.25],[17,1.25],[17.3,1.45]], color: 'c3bcac', n: 8, near: 1 },
    { t: 'turned', at: [-7.6,-8], layers: [[17.3,1.35],[18.2,1],[18.8,0.05]], color: '767e84', n: 8, near: 1 },
    { t: 'turned', at: [7.6,-8], layers: [[11.6,1.25],[17,1.25],[17.3,1.45]], color: 'c3bcac', n: 8, near: 1 },
    { t: 'turned', at: [7.6,-8], layers: [[17.3,1.35],[18.2,1],[18.8,0.05]], color: '767e84', n: 8, near: 1 },
    { t: 'turned', at: [-7.6,7.2], layers: [[11.6,1.25],[17,1.25],[17.3,1.45]], color: 'c3bcac', n: 8, near: 1 },
    { t: 'turned', at: [-7.6,7.2], layers: [[17.3,1.35],[18.2,1],[18.8,0.05]], color: '767e84', n: 8, near: 1 },
    { t: 'turned', at: [7.6,7.2], layers: [[11.6,1.25],[17,1.25],[17.3,1.45]], color: 'c3bcac', n: 8, near: 1 },
    { t: 'turned', at: [7.6,7.2], layers: [[17.3,1.35],[18.2,1],[18.8,0.05]], color: '767e84', n: 8, near: 1 },
    { t: 'arcade', mass: 3, edges: [0], n: 5, bay: 5.6, depth: 0, w: 4.6, h: 6.6, open: 6, thick: 0.5, head: 'pointed' },
    { t: 'arcade', mass: 3, edges: [1,3], bay: 6.6, depth: 0, w: 5, h: 6.6, open: 6, thick: 0.5, head: 'pointed' },
    { t: 'box', at: [0,7.9,13.5], size: [28.4,0.7,7.2], color: 'd4cfc1' },
    {
      t: 'dome',
      at: [-11.2,13.6],
      y: 8.6,
      r: 2.4,
      drum: 0.5,
      rise: 1.7,
      shape: 'dome',
      n: 8,
      wins: 0,
      dome: '767e84',
      color: 'c3bcac',
      near: 1
    },
    {
      t: 'dome',
      at: [-5.6,13.6],
      y: 8.6,
      r: 2.4,
      drum: 0.5,
      rise: 1.7,
      shape: 'dome',
      n: 8,
      wins: 0,
      dome: '767e84',
      color: 'c3bcac',
      near: 1
    },
    {
      t: 'dome',
      at: [0,13.6],
      y: 8.6,
      r: 2.4,
      drum: 0.5,
      rise: 1.7,
      shape: 'dome',
      n: 8,
      wins: 0,
      dome: '767e84',
      color: 'c3bcac',
      near: 1
    },
    {
      t: 'dome',
      at: [5.6,13.6],
      y: 8.6,
      r: 2.4,
      drum: 0.5,
      rise: 1.7,
      shape: 'dome',
      n: 8,
      wins: 0,
      dome: '767e84',
      color: 'c3bcac',
      near: 1
    },
    {
      t: 'dome',
      at: [11.2,13.6],
      y: 8.6,
      r: 2.4,
      drum: 0.5,
      rise: 1.7,
      shape: 'dome',
      n: 8,
      wins: 0,
      dome: '767e84',
      color: 'c3bcac',
      near: 1
    },
    { t: 'door', mass: 0, edge: 0, w: 2.6, h: 4.6, y: 1.3, head: 'pointed', surround: 'arch', hood: 'pediment' },
    { t: 'steps', at: [0,18], deg: 0, w: 8, h: 1.3, n: 7, out: 0.5, color: 'b0a99a' },
    { t: 'minaret', at: [15.2,9], r: 1.35, h: 36, balconies: 1, top: 'cone', topColor: '767e84' }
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
