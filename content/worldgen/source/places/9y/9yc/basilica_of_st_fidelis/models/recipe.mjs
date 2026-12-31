// Basilica of St. Fidelis: Basilica of St. Fidelis at Victoria, the Cathedral of the Plains: a long buff limestone church with a transept and apse, and two tall square towers with paired arched belfry openings under steep dark pyramid spires, flanking a gable with a round window.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'basilica_of_st_fidelis',
  title: 'Basilica of St. Fidelis',
  anchor: [-99.1505911,38.8564608],
  heading: 90,
  description: 'Basilica of St. Fidelis at Victoria, the Cathedral of the Plains: a long buff limestone church with a transept and apse, and two tall square towers with paired arched belfry openings under steep dark pyramid spires, flanking a gable with a round window.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -17.9,
    z: -36.4,
    step: 6,
    nx: 8,
    h: [0.3,0.3,0.3,0.3,0.3,0.2,0.1,0,0.3,0.3,0.3,0.3,0.3,0.2,0.1,0,0.3,0.3,0.3,0.2,0.2,0.1,0.1,0,0.3,0.3,0.2,0.2,0.1,0.1,0,-0.1,0.2,0.2,0.2,0.1,0.1,0,0,-0.1,0.2,0.2,0.1,0.1,0,0,-0.1,-0.2,0.1,0.1,0.1,0,-0.1,-0.1,-0.2,-0.2,0,0,-0.1,-0.1,-0.2,-0.2,-0.3,-0.4,-0.1,-0.1,-0.2,-0.2,-0.3,-0.4,-0.4,-0.5,-0.2,-0.3,-0.3,-0.4,-0.5,-0.5,-0.5,-0.6,-0.4,-0.5,-0.5,-0.6,-0.6,-0.7,-0.7,-0.7,-0.6,-0.6,-0.7,-0.8,-0.8,-0.8,-0.8,-0.9,-0.8,-0.8,-0.9,-1,-1,-1,-1,-1,-1,-1,-1.1,-1.1,-1.2,-1.2,-1.2,-1.2]
  }
};

const design = {
  front: 10,
  tone: { wall: 'b8955f', wall2: 'a98654', roof: '3c4046', trim: 'd3bd8e', base: '8d7650', glass: '3a3c4c', door: '5a3c28' },
  mat: { wall: 'stone_limestone', roof: 'slate', base: 'stone_limestone' },
  masses: [
    {
      of: { rect: [0.8,13,12.4,37,0] },
      h: 16,
      floors: 1,
      face: { style: 'arched', bay: 5.2, w: 1.1, h: 2.4, sillAt: 0.74, frame: 'd9ccae' },
      faces: { "0": 'blank' },
      base: { h: 1.2, out: 0.25 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 46, dir: 90, over: 0.35, gables: [0,2], gableColor: 'b8955f' }
    },
    {
      of: { rect: [-7,10.5,4,29,0] },
      y: 0.02,
      h: 8,
      floors: 1,
      face: { style: 'arched', bay: 5.4, w: 1.6, h: 0.66, sillAt: 0.18, frame: 'd9ccae' },
      cornice: 'simple',
      roof: { type: 'shed', down: 180, pitch: 30, over: 0.4 }
    },
    {
      of: { rect: [8.4,10.5,3.4,29,0] },
      y: 0.02,
      h: 8,
      floors: 1,
      face: { style: 'arched', bay: 5.4, w: 1.6, h: 0.66, sillAt: 0.18, frame: 'd9ccae' },
      cornice: 'simple',
      roof: { type: 'shed', down: 0, pitch: 30, over: 0.4 }
    },
    {
      of: { rect: [0.4,-12,28,14,0] },
      y: 0.04,
      h: 14,
      floors: 1,
      face: { style: 'arched', bay: 4.2, w: 1.5, h: 0.62, sillAt: 0.2, frame: 'd9ccae' },
      base: { h: 1.2, out: 0.25 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 48, dir: 0, over: 0.4, gables: [1,3], gableColor: 'b8955f' }
    },
    {
      of: { rect: [-0.4,-22,13,8,0] },
      y: 0.06,
      h: 14,
      floors: 1,
      face: { style: 'arched', bay: 5.4, w: 1.6, h: 0.66, sillAt: 0.18, frame: 'd9ccae' },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 46, dir: 90, over: 0.4, gableColor: 'b8955f' }
    },
    {
      of: { apse: [-0.4,-26,6.3,-90,7,0] },
      y: 0.08,
      h: 12,
      floors: 1,
      face: { style: 'arched', bay: 3, w: 1.1, h: 0.6, sillAt: 0.25, frame: 'd9ccae' },
      cornice: 'corbel',
      roof: { type: 'cone', rise: 5 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-6.2,30.4],
      w: 6,
      d: 6,
      h: 31,
      stages: [1.5,1,1.15],
      shrink: 0.97,
      belfry: { n: 2, w: 1.25, h: 4.4 },
      top: 'pyramid',
      topH: 11,
      topColor: '3c4046',
      color: 'b8955f',
      buttress: true,
      quoins: true
    },
    { t: 'finial', at: [-6.2,30.4], y: 42, h: 2.4, kind: 'cross', color: 'bfae78' },
    { t: 'door', at: [-6.2,33.55], deg: 0, w: 2, h: 3.6, head: 'round', hood: true },
    { t: 'window', at: [-6.2,33.45], deg: 0, y: 8, w: 1.4, h: 4.4, head: 'round', frame: 'd9ccae' },
    {
      t: 'tower',
      at: [7.8,30.4],
      w: 6,
      d: 6,
      h: 31,
      stages: [1.5,1,1.15],
      shrink: 0.97,
      belfry: { n: 2, w: 1.25, h: 4.4 },
      top: 'pyramid',
      topH: 11,
      topColor: '3c4046',
      color: 'b8955f',
      buttress: true,
      quoins: true
    },
    { t: 'finial', at: [7.8,30.4], y: 42, h: 2.4, kind: 'cross', color: 'bfae78' },
    { t: 'door', at: [7.8,33.55], deg: 0, w: 2, h: 3.6, head: 'round', hood: true },
    { t: 'window', at: [7.8,33.45], deg: 0, y: 8, w: 1.4, h: 4.4, head: 'round', frame: 'd9ccae' },
    { t: 'door', mass: 0, edge: 0, u: 0.5, w: 3, h: 4.6, head: 'round', surround: 'arch', steps: 3 },
    { t: 'rose', mass: 0, edge: 0, u: 0.5, y: 12, r: 2.4, petals: 12 },
    { t: 'window', mass: 0, edge: 0, u: 0.5, y: 17, w: 1, h: 2.6, head: 'round', frame: 'd9ccae' },
    { t: 'finial', at: [0.8,31.4], y: 22.4, h: 1.6, kind: 'cross', color: 'bfae78' }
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
