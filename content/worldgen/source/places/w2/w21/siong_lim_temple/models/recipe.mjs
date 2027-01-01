// Siong Lim Temple: Siong Lim Temple (Lian Shan Shuang Lin Monastery): the double-roofed main hall with red columns and, before it, the Hall of Heavenly Kings with its white and stone front, stacked orange tile roofs and swallowtail ridges.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'siong_lim_temple',
  title: 'Siong Lim Temple',
  anchor: [103.85732478,1.33047091],
  heading: 7.76516602,
  description: 'Siong Lim Temple (Lian Shan Shuang Lin Monastery): the double-roofed main hall with red columns and, before it, the Hall of Heavenly Kings with its white and stone front, stacked orange tile roofs and swallowtail ridges.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  eastern: 'cn',
  ground: false,
  tone: { wall: '8c2e24', trim: '8c2e24', roof: 'b85c3a', base: 'a8a296', glass: '2a1a14', door: '5a1e18', wall2: 'd8d4c8' },
  mat: { roof: 'tile_ceramic', wall: 'wood_vertical', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0,0.2,22.4,20.4,0] },
      h: 0.8,
      floors: 1,
      slot: 'base',
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0.2,17.4,15.4,0] },
      y: 0.8,
      h: 5,
      floors: 1,
      face: { style: 'shoji', bay: 3.2, w: 2.3, h: 0.72, sillAt: 0.04, frame: '8c2e24' },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', rise: 3, over: 2.6, lift: 0.9, gablet: 0.1, gableColor: '8c2e24' }
    },
    {
      of: { rect: [0,0.2,13,10.6,0] },
      y: 7,
      h: 2.4,
      floors: 1,
      face: { style: 'shoji', bay: 2.2, w: 1.5, h: 0.6, sillAt: 0.3, frame: '8c2e24' },
      base: false,
      cornice: 'none',
      roof: { type: 'irimoya', rise: 3.8, over: 2.4, lift: 1.2, gablet: 0.55, dir: 0, gableColor: '8c2e24' }
    },
    {
      of: { rect: [2.6,41,15,11,0] },
      h: 5.4,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'irimoya', rise: 2.4, over: 1.9, lift: 0.9, gablet: 0.1, gableColor: '8c2e24' }
    },
    {
      of: { rect: [2.6,41,9,6.6,0] },
      y: 6.6,
      h: 2.2,
      floors: 1,
      color: '8c2e24',
      face: { style: 'shoji', bay: 2, w: 1.3, h: 0.6, frame: '33496e' },
      base: false,
      cornice: 'band',
      corniceColor: '33496e',
      roof: { type: 'irimoya', rise: 2.6, over: 1.9, lift: 1.1, gablet: 0.55, dir: 0, gableColor: '8c2e24' }
    },
    {
      of: { rect: [-9,40.4,8.2,8,0] },
      y: 0.02,
      h: 4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shoji', bay: 2.6, w: 1.5, h: 0.5, sillAt: 0.3, frame: '4a5a5a' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 28, dir: 0, over: 1.1, gableColor: '8c2e24' }
    },
    {
      of: { rect: [14.2,40.4,8.2,8,0] },
      y: 0.02,
      h: 4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shoji', bay: 2.6, w: 1.5, h: 0.5, sillAt: 0.3, frame: '4a5a5a' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 28, dir: 0, over: 1.1, gableColor: '8c2e24' }
    }
  ],
  parts: [
    {
      t: 'colonnade',
      mass: 1,
      edges: [0],
      depth: 2.1,
      h: 4.6,
      bay: 3.2,
      r: 0.26,
      order: 'doric',
      beam: 0.4,
      roof: 0,
      color: '8c2e24'
    },
    { t: 'steps', mass: 0, edge: 0, w: 6, h: 0.8, out: 0.4, slot: 'base' },
    { t: 'door', mass: 1, edge: 0, w: 2.8, h: 3.8 },
    { t: 'ridge', at: [0,0.2], y: 13.2, w: 11.6, h: 0.55, tail: 2.1, color: '33496e' },
    { t: 'ridge', at: [2.6,41], y: 11.4, w: 8.6, h: 0.55, tail: 2.1, color: '33496e' },
    { t: 'ridge', at: [-9.4,40.4], y: 6.2, w: 7.6, h: 0.55, tail: 2.1, color: '33496e' },
    { t: 'ridge', at: [14.6,40.4], y: 6.2, w: 7.6, h: 0.55, tail: 2.1, color: '33496e' },
    {
      t: 'colonnade',
      mass: 3,
      edges: [0],
      depth: 1.7,
      h: 5,
      bay: 3.7,
      r: 0.22,
      order: 'doric',
      beam: 0.45,
      roof: 0,
      color: 'b9b4a8'
    },
    { t: 'door', mass: 3, edge: 0, w: 2.6, h: 3.8, color: '2a3a52' },
    { t: 'door', mass: 3, edge: 0, u: 0.2, w: 1.5, h: 3 },
    { t: 'door', mass: 3, edge: 0, u: 0.8, w: 1.5, h: 3 },
    { t: 'box', at: [2.6,4.5,46.56], size: [2.4,0.8,0.1], color: '1e2a4a' },
    {
      t: 'turned',
      at: [-7.4,48],
      layers: [[0,0.7],[0.5,0.45],[2,0.4],[2.2,0.8],[3,0.7],[3.2,1],[3.6,0.4],[4.4,0.08]],
      color: '9a9488',
      n: 6
    },
    {
      t: 'turned',
      at: [12.6,48],
      layers: [[0,0.7],[0.5,0.45],[2,0.4],[2.2,0.8],[3,0.7],[3.2,1],[3.6,0.4],[4.4,0.08]],
      color: '9a9488',
      n: 6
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
