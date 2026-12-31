// Grote or Andreaskerk (Hattem): The Grote or Andreaskerk of Hattem: a red brick Gothic church with steep slate roofs, pointed windows and buttresses, behind an older brick tower with a clock and a dark slate spire with an open lantern.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'grote_or_andreaskerk_hattem',
  title: 'Grote or Andreaskerk (Hattem)',
  anchor: [6.0703468,52.47434774],
  heading: 101.30993247,
  description: 'The Grote or Andreaskerk of Hattem: a red brick Gothic church with steep slate roofs, pointed windows and buttresses, behind an older brick tower with a clock and a dark slate spire with an open lantern.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '95604a', trim: 'cfc6b0', roof: '474c55', base: '7c6456', glass: '303844', door: '5a2c22', gold: 'c9a043' },
  mat: { wall: 'brick', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [0.4,2,10.6,39,0] },
      h: 13.5,
      floors: 1,
      face: { style: 'lancet', bay: 4.6, w: 1.6, h: 0.66, sillAt: 0.2, lights: [2,4], frame: 'cfc6b0', rows: { "0": {  } } },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 56, dir: 90, over: 0.4, gableColor: '95604a', verge: 'coped' }
    },
    {
      of: { rect: [-7.3,2.5,6.4,34,0] },
      h: 8.4,
      floors: 1,
      face: { style: 'lancet', bay: 4.6, w: 1.6, h: 0.66, sillAt: 0.2, lights: [2,4], frame: 'cfc6b0' },
      cornice: 'none',
      roof: { type: 'shed', down: 180, pitch: 42 }
    },
    {
      of: { rect: [7.6,2,5,34,0] },
      h: 8.4,
      floors: 1,
      face: { style: 'lancet', bay: 4.6, w: 1.6, h: 0.66, sillAt: 0.2, lights: [2,4], frame: 'cfc6b0' },
      cornice: 'none',
      roof: { type: 'shed', down: 0, pitch: 46 }
    },
    {
      of: { rect: [-8.4,-12.4,8,6.8,0] },
      h: 10,
      floors: 1,
      face: { style: 'lancet', bay: 4.6, w: 2.2, h: 0.72, sillAt: 0.2, lights: [2,4], frame: 'cfc6b0' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 54, dir: 0, over: 0.4, gableColor: '95604a', verge: 'coped' }
    },
    {
      of: { rect: [8,-13.6,6.4,6.4,0] },
      h: 10,
      floors: 1,
      face: { style: 'lancet', bay: 4.6, w: 2, h: 0.72, sillAt: 0.2, lights: [2,4], frame: 'cfc6b0' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 54, dir: 0, over: 0.4, gableColor: '95604a', verge: 'coped' }
    },
    {
      of: { ring: [[-5,-17.4],[-5,-23],[-2.4,-26.8],[1.6,-26.8],[5.4,-23],[5.4,-17.4]] },
      h: 13.4,
      floors: 1,
      face: { style: 'lancet', bay: 4, w: 1.6, h: 0.72, sillAt: 0.2, lights: [2,4], frame: 'cfc6b0' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 56 }
    }
  ],
  parts: [
    { t: 'buttresses', mass: 1, edges: [3], bay: 4.6, w: 0.8, d: 0.9, h: 7.6 },
    { t: 'buttresses', mass: 2, edges: [1], bay: 4.6, w: 0.8, d: 0.9, h: 7.6 },
    { t: 'buttresses', mass: 5, edges: [0,1,2,3,4], n: 2, w: 0.7, d: 0.9, h: 11 },
    {
      t: 'tower',
      at: [2.3,25],
      w: 6.2,
      h: 31,
      stages: [1.4,1,1,0.9],
      shrink: 0.98,
      color: '96745a',
      belfry: { n: 2, w: 0.9, h: 0.6, head: 'round' },
      clock: { r: 1.25 },
      top: 'pyramid',
      topH: 4.6,
      topColor: '363b44',
      quoins: false
    },
    { t: 'turned', at: [2.3,25], layers: [[34,2.3],[35.4,2],[35.6,2]], color: '363b44' },
    {
      t: 'tower',
      at: [2.3,25],
      r: 1.7,
      n: 8,
      y: 35.4,
      h: 4,
      color: '363b44',
      belfry: { n: 1, w: 0.8, h: 0.7, head: 'round' },
      top: 'bell',
      topH: 3.6,
      topColor: '363b44'
    },
    {
      t: 'tower',
      at: [2.3,25],
      r: 0.7,
      n: 8,
      y: 42.2,
      h: 2,
      color: '363b44',
      belfry: false,
      top: 'spire',
      topH: 6.5,
      topColor: '363b44',
      finial: 'vane'
    },
    { t: 'door', mass: 0, edge: 0, w: 1.8, h: 3, head: 'round', x: 2.5 },
    { t: 'door', mass: 3, edge: 3, w: 1.7, h: 3, head: 'round' }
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
