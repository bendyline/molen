// St Mary's Church, Welwick: St Mary’s at Welwick, a Holderness church of pale weathered stone and cobbles with a low square west tower, a clerestoried nave with lean-to aisles, a long chancel and a brick south porch.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_mary_s_church_welwick',
  title: 'St Mary\'s Church, Welwick',
  anchor: [0.02916393,53.66931277],
  heading: 92.72631099,
  description: 'St Mary’s at Welwick, a Holderness church of pale weathered stone and cobbles with a low square west tower, a clerestoried nave with lean-to aisles, a long chancel and a brick south porch.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 5,
  tone: {
    wall: 'a99c86',
    trim: 'bdb29c',
    roof: '7b7d80',
    roof2: '9a5a45',
    wall2: '93533f',
    base: '938874',
    glass: '39434b',
    door: '4a3a2c'
  },
  mat: { wall: 'stone_drywall', wall2: 'brick', roof: 'metal_standing_seam', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-0.3,1,9,20,0] },
      h: 10.2,
      floors: [6.2,4],
      face: { style: 'arched', bay: 4, w: 1.5, h: 0.6, head: 'segment', lights: [3,2], rows: { "0": 'blank' } },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 11, dir: 90, over: 0.1, verge: 'coped' }
    },
    {
      of: { rect: [-7.6,1,5.6,20,0] },
      h: 5.6,
      floors: 1,
      face: { style: 'gothic', bay: 4.6, w: 2.2, h: 0.62, sillAt: 0.25, lights: [3,3] },
      cornice: 'simple',
      roof: { type: 'shed', down: 180, pitch: 9 }
    },
    {
      of: { rect: [7.2,1,6,20,0] },
      h: 5.6,
      floors: 1,
      face: { style: 'gothic', bay: 4.6, w: 2.2, h: 0.62, sillAt: 0.25, lights: [3,3] },
      cornice: 'simple',
      roof: { type: 'shed', down: 0, pitch: 9 }
    },
    {
      of: { rect: [0.45,-14.8,7,11.8,0] },
      h: 7.6,
      floors: 1,
      face: { style: 'gothic', bay: 4.8, w: 2.3, h: 0.6, sillAt: 0.3, lights: [3,3] },
      faces: { "2": 'blank' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 14, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [-1,15.5,7.6,9.2,0] },
      y: 0.02,
      h: 16,
      floors: [6,4.5,5.5],
      courses: [2],
      cornice: 'simple',
      face: { style: 'lancet', bay: 6, n: 1, w: 1.3, h: 0.6, lights: [2,3], rows: { "0": 'blank' } },
      roof: { type: 'flat', parapet: 1.1, coping: 'bdb29c' }
    },
    {
      of: { rect: [11.9,6.5,3.4,3.8,0] },
      h: 4,
      floors: 1,
      face: 'blank',
      slot: 'wall2',
      cornice: 'none',
      roof: { type: 'gable', pitch: 40, dir: 0, verge: 'coped', color: '9a5a45' }
    }
  ],
  parts: [
    { t: 'window', mass: 3, edge: 2, y: 1.8, w: 4.2, h: 5, head: 'pointed', lights: [5,4], surround: 'hood' },
    { t: 'window', mass: 4, edge: 0, y: 2.2, w: 2.4, h: 2.6, head: 'flat', lights: [3,1], surround: 'hood' },
    { t: 'door', mass: 5, edge: 1, w: 1.7, h: 2.8, head: 'pointed', surround: 'arch' },
    { t: 'front', mass: 5, edge: 1, shape: 'tablet', w: 1.1, h: 1.8, thick: 0.4 },
    { t: 'buttresses', mass: 4, edges: [0,1,3], n: 2, w: 0.8, d: 0.8, h: 10 },
    { t: 'buttresses', mass: 1, edges: [3], bay: 5, w: 0.6, d: 0.8, h: 4.6 },
    { t: 'buttresses', mass: 2, edges: [1], bay: 5, w: 0.6, d: 0.8, h: 4.6 },
    { t: 'buttresses', mass: 3, edges: [1,3], bay: 5.5, w: 0.7, d: 0.9, h: 5.6 },
    { t: 'obelisk', at: [-4.6,11.1], y: 16.9, h: 0.7, color: 'bdb29c' },
    { t: 'obelisk', at: [2.6,11.1], y: 16.9, h: 0.7, color: 'bdb29c' },
    { t: 'obelisk', at: [-4.6,19.9], y: 16.9, h: 0.7, color: 'bdb29c' },
    { t: 'obelisk', at: [2.6,19.9], y: 16.9, h: 0.7, color: 'bdb29c' }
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
