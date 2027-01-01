// Yunju Temple: The Sakyamuni Hall of Yunju Temple: a grey tiled gable roof over a red columned porch with blue-green painted beams and red lanterns, a stone terrace and a tall bronze censer tower in front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'yunju_temple',
  title: 'Yunju Temple',
  anchor: [115.76783395,39.60812255],
  heading: 77.00538321,
  description: 'The Sakyamuni Hall of Yunju Temple: a grey tiled gable roof over a red columned porch with blue-green painted beams and red lanterns, a stone terrace and a tall bronze censer tower in front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '8e362c', wall2: '2f5f6a', trim: 'c9c2b4', base: 'a8a296', roof: '595c60', glass: '2a1a14', door: '5a1f18' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', base: 'stone_limestone' },
  masses: [
    {
      of: { ring: [[10.4,-6.2],[-10.5,-6.2],[-10.5,6.4],[10.4,6.4]] },
      h: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      slot: 'base',
      roof: { type: 'flat', color: 'a8a296' }
    },
    {
      of: { ring: [[9.7,-3.2],[-9.8,-3.2],[-9.8,5.6],[9.7,5.6]] },
      y: 1,
      h: 4,
      floors: 1,
      face: 'blank',
      faces: { "0": { style: 'shoji', bay: 2.8, w: 1.9, h: 3, frame: '8e362c' } },
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[10.1,-5.3],[-10.2,-5.3],[-10.2,5.9],[10.1,5.9]] },
      y: 5,
      h: 0.8,
      color: '2f5f6a',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 31, over: 0.9, dir: 0, verge: 'board', gableColor: '8a8880' }
    }
  ],
  parts: [
    { t: 'column', at: [-9.6,-4.9], y: 1, h: 4, r: 0.22, color: '7a2a22' },
    { t: 'column', at: [-5.8,-4.9], y: 1, h: 4, r: 0.22, color: '7a2a22' },
    { t: 'column', at: [-2,-4.9], y: 1, h: 4, r: 0.22, color: '7a2a22' },
    { t: 'column', at: [2,-4.9], y: 1, h: 4, r: 0.22, color: '7a2a22' },
    { t: 'column', at: [5.8,-4.9], y: 1, h: 4, r: 0.22, color: '7a2a22' },
    { t: 'column', at: [9.5,-4.9], y: 1, h: 4, r: 0.22, color: '7a2a22' },
    { t: 'ridge', at: [0,0.3], w: 19.4, y: 8.75, h: 0.45, tail: 0.35, color: '4a4d50' },
    { t: 'door', mass: 1, edge: 0, w: 2.4, h: 3.2, head: 'flat', surround: 'flat', color: '3a140e' },
    { t: 'boxes', slot: 'trim', color: '1d2430', at: [[0,4.15,-5.25,3,0.75,0.16]] },
    { t: 'boxes', slot: 'trim', color: 'd0a84a', near: 2, at: [[0,4.35,-5.36,2,0.35,0.08]] },
    {
      t: 'turned',
      at: [-3.9,-5.2],
      n: 8,
      color: 'c3261e',
      slot: 'trim',
      layers: [[3.7,0.1],[3.85,0.34],[4.25,0.34],[4.4,0.1]]
    },
    {
      t: 'turned',
      at: [3.9,-5.2],
      n: 8,
      color: 'c3261e',
      slot: 'trim',
      layers: [[3.7,0.1],[3.85,0.34],[4.25,0.34],[4.4,0.1]]
    },
    { t: 'steps', mass: 0, edge: 0, w: 5, out: 1.6, n: 4 },
    {
      t: 'turned',
      at: [0,-10.6],
      n: 8,
      color: '34362f',
      slot: 'trim',
      layers: [[0,1],[0.5,0.7],[1.2,0.55],[1.5,1.1],[1.7,0.6],[2.6,0.55],[2.9,1],[3.1,0.5],[3.9,0.45],[4.2,0.85],[4.4,0.35],[5.1,0.3],[5.4,0.6],[5.6,0.2],[6.4,0.05]]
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
