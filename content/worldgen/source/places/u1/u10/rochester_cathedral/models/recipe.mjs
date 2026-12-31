// Rochester Cathedral: Rochester Cathedral: a Norman west front with a great pointed window and richly arched doorway between slender turrets with stone caps, two transepts and a square crossing tower with a lead spire.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'rochester_cathedral',
  title: 'Rochester Cathedral',
  anchor: [0.5033229,51.3889814],
  heading: 128,
  description: 'Rochester Cathedral: a Norman west front with a great pointed window and richly arched doorway between slender turrets with stone caps, two transepts and a square crossing tower with a lead spire.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -22.7,
    z: -51.3,
    step: 6,
    nx: 10,
    h: [-0.9,-0.8,-0.7,-0.6,-0.5,-0.4,-0.3,-0.1,0,0.1,-0.9,-0.8,-0.7,-0.6,-0.5,-0.4,-0.3,-0.1,0,0.1,-0.9,-0.8,-0.7,-0.6,-0.5,-0.4,-0.3,-0.2,-0.1,0,-0.9,-0.8,-0.6,-0.5,-0.5,-0.4,-0.4,-0.2,-0.1,0.1,-0.8,-0.7,-0.6,-0.5,-0.4,-0.4,-0.3,-0.2,-0.1,0.1,-0.8,-0.6,-0.5,-0.4,-0.3,-0.3,-0.2,-0.1,0,0.2,-0.7,-0.6,-0.4,-0.3,-0.3,-0.2,-0.1,0,0.1,0.3,-0.5,-0.5,-0.3,-0.3,-0.2,-0.1,0,0.2,0.3,0.4,-0.4,-0.3,-0.2,-0.1,0,0.1,0.2,0.3,0.5,0.6,-0.4,-0.2,-0.1,0,0.1,0.2,0.4,0.5,0.7,0.8,-0.3,-0.1,0,0.1,0.2,0.4,0.5,0.7,0.8,1,-0.2,0,0.1,0.2,0.3,0.5,0.6,0.8,1,1.2,-0.1,0,0.2,0.3,0.4,0.6,0.8,0.9,1.2,1.4,-0.2,0,0.2,0.3,0.5,0.7,0.9,1.1,1.3,1.6,-0.2,0,0.2,0.4,0.5,0.7,0.9,1.1,1.4,1.7,-0.2,0,0.2,0.4,0.5,0.7,1,1.2,1.5,1.8,-0.2,0,0.2,0.4,0.5,0.8,1,1.2,1.6,1.9,-0.2,0,0.2,0.3,0.6,0.8,1,1.3,1.6,1.9,-0.1,0,0.2,0.4,0.6,0.8,1,1.3,1.6,2]
  }
};

const design = {
  tone: { wall: 'c6b18a', trim: 'd8c6a0', roof: '747b80', base: 'a69474', glass: '34363a', door: '4a3424' },
  mat: { wall: 'stone_limestone', roof: 'metal_standing_seam', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [2,31.5,11.4,38,0] },
      h: 18,
      floors: [9,4,5],
      face: { style: 'arched', bay: 4.4, w: 1.5, h: 0.5, rows: { "1": { h: 0.55, w: 1, bay: 2.2 } } },
      faces: { "0": 'blank' },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 36, dir: 90, over: 0.3, gableColor: 'c6b18a', color: '747b80', maxGable: 20 }
    },
    {
      of: { rect: [-6.4,31.5,5.4,37.6,0] },
      h: 8.6,
      floors: 1,
      face: { style: 'arched', bay: 4.4, w: 1.5, h: 0.5 },
      faces: { "0": 'blank' },
      base: { h: 0.8 },
      cornice: 'simple',
      roof: { type: 'shed', down: 180, pitch: 22, color: '6f8a7a' },
      y: 0.02
    },
    {
      of: { rect: [10.4,31.5,5.4,37.6,0] },
      h: 8.6,
      floors: 1,
      face: { style: 'arched', bay: 4.4, w: 1.5, h: 0.5 },
      faces: { "0": 'blank' },
      base: { h: 0.8 },
      cornice: 'simple',
      roof: { type: 'shed', down: 0, pitch: 22, color: '6f8a7a' },
      y: 0.02
    },
    {
      of: { rect: [2,7.5,39,11,0] },
      h: 21,
      floors: [8,7,6],
      face: { style: 'arched', bay: 4.4, w: 1.5, h: 0.5 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 36, dir: 0, over: 0.3, gableColor: 'c6b18a', color: '747b80', maxGable: 20 },
      y: 0.02
    },
    {
      of: { rect: [2,7,11.6,11.6,0] },
      h: 36,
      floors: [21,7,8],
      face: { style: 'arched', bay: 3.6, w: 1.5, h: 0.66, rows: { "0": 'blank' } },
      courses: [1,2],
      cornice: 'corbel',
      corniceScale: 1.6,
      roof: { type: 'flat', parapet: 1.2, crenel: { w: 0.8, gap: 0.6, h: 0.7 } },
      y: 0.02
    },
    {
      of: { rect: [2,-22,11.4,48,0] },
      h: 18,
      floors: [9,9],
      face: { style: 'gothic', bay: 5, w: 1.8, h: 0.58, surround: 'hood' },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.3, gableColor: 'c6b18a', color: '747b80', maxGable: 20 },
      y: 0.02
    },
    {
      of: { rect: [2,-21,31,13,0] },
      h: 18,
      floors: [9,9],
      face: { style: 'gothic', bay: 4, w: 1.8, h: 0.58, surround: 'hood' },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 40, dir: 0, over: 0.3, gableColor: 'c6b18a', color: '747b80', maxGable: 20 },
      y: 0.02
    },
    {
      of: { rect: [2,-41,21,12,0] },
      h: 8,
      floors: 1,
      face: { style: 'gothic', bay: 5, w: 1.8, h: 0.58, surround: 'hood' },
      cornice: 'simple',
      roof: { type: 'hip', pitch: 28 },
      y: 0.02
    },
    {
      of: { rect: [-14,-7,8.6,11,0] },
      h: 17,
      floors: 3,
      face: { style: 'arched', bay: 4.4, w: 1.5, h: 0.5 },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 30 },
      y: 0.02
    },
    {
      of: { circle: [-4.6,50,1.6,8,22.5] },
      h: 24,
      floors: [5,4,4,4,3],
      face: { style: 'arched', bay: 1.3, w: 0.6, h: 0.6, surround: 'none', rows: { "0": 'blank' } },
      courses: [1,2],
      cornice: 'corbel',
      roof: { type: 'cone', rise: 6, color: 'c6b18a', finial: 'ball' },
      y: 0.02
    },
    {
      of: { circle: [8.8,50,1.6,8,22.5] },
      h: 24,
      floors: [5,4,4,4,3],
      face: { style: 'arched', bay: 1.3, w: 0.6, h: 0.6, surround: 'none', rows: { "0": 'blank' } },
      courses: [1,2],
      cornice: 'corbel',
      roof: { type: 'cone', rise: 6, color: 'c6b18a', finial: 'ball' },
      y: 0.02
    },
    {
      of: { circle: [-9.3,49.8,1.7,4,22.5] },
      h: 15,
      floors: [5,4,4],
      face: { style: 'arched', bay: 1.3, w: 0.6, h: 0.6, surround: 'none', rows: { "0": 'blank' } },
      courses: [1,2],
      cornice: 'corbel',
      roof: { type: 'cone', rise: 4.6, color: 'c6b18a', finial: 'ball' },
      y: 0.02
    },
    {
      of: { circle: [13.1,49.8,1.7,4,22.5] },
      h: 15,
      floors: [5,4,4],
      face: { style: 'arched', bay: 1.3, w: 0.6, h: 0.6, surround: 'none', rows: { "0": 'blank' } },
      courses: [1,2],
      cornice: 'corbel',
      roof: { type: 'cone', rise: 4.6, color: 'c6b18a', finial: 'ball' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'turned', at: [2,7], n: 8, slot: 'roof', color: '8a9298', layers: [[36.6,4.6],[51,1],[55,0.12]] },
    { t: 'finial', at: [2,55,7], h: 2, kind: 'vane' },
    { t: 'box', at: [-3.2,36,1.2], size: [1.2,3.4,1.2], slot: 'trim' },
    { t: 'box', at: [7.2,36,1.2], size: [1.2,3.4,1.2], slot: 'trim' },
    { t: 'box', at: [-3.2,36,12.8], size: [1.2,3.4,1.2], slot: 'trim' },
    { t: 'box', at: [7.2,36,12.8], size: [1.2,3.4,1.2], slot: 'trim' },
    { t: 'window', mass: 0, edge: 0, y: 8.6, w: 6.4, h: 9, head: 'pointed' },
    { t: 'portal', mass: 0, edge: 0, w: 5, h: 6.6, d: 0.5, rise: 0.4, doorW: 2.4, doorH: 4.6 },
    { t: 'window', mass: 0, edge: 0, x: 1.5, y: 1.4, w: 1, h: 3, head: 'round' },
    { t: 'window', mass: 0, edge: 0, x: 9.9, y: 1.4, w: 1, h: 3, head: 'round' }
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
