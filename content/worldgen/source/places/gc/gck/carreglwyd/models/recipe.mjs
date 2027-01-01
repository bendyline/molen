// Carreglwyd: A plain gray country house of two storeys with white sash windows, a row of small white-gabled dormers in a slate roof, heavy chimney stacks and creeper on its garden front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'carreglwyd',
  title: 'Carreglwyd',
  anchor: [-4.54324718,53.35972237],
  heading: -58.241,
  description: 'A plain gray country house of two storeys with white sash windows, a row of small white-gabled dormers in a slate roof, heavy chimney stacks and creeper on its garden front.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -24.3,
    z: -14.3,
    step: 6,
    nx: 10,
    h: [-0.8,-0.5,-0.3,-0.1,0.1,0.3,0.6,0.7,0.9,1.2,-0.8,-0.5,-0.3,-0.1,0.1,0.3,0.5,0.6,0.9,1.1,-0.8,-0.6,-0.4,-0.2,0,0.2,0.4,0.6,0.8,1.1,-0.8,-0.7,-0.4,-0.3,-0.1,0.1,0.3,0.5,0.8,1,-0.9,-0.7,-0.5,-0.3,-0.2,0,0.2,0.4,0.7,0.9,-1,-0.8,-0.6,-0.4,-0.3,-0.1,0.1,0.3,0.6,0.9]
  }
};

const design = {
  front: 0,
  tone: { wall: 'aaa595', trim: 'c6c0b0', roof: '5b616b', base: '8d8878', glass: '3a434a', door: '3a2d24' },
  mat: { wall: 'plaster_lime', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-2.65,6.75,24.5,7,0] },
      h: 6.6,
      floors: 2,
      base: { h: 0.4, out: 0.04 },
      face: { style: 'georgian', bay: 3.6, w: 1.15, h: 0.62, lights: [3,4], surround: 'none', frame: 'eeeee8' },
      cornice: 'eaves',
      roof: { type: 'gable', dir: 0, pitch: 42, over: 0.3, verge: 'coped' }
    },
    {
      of: { rect: [-2.75,-0.1,24.2,7,0] },
      h: 6.4,
      floors: 2,
      base: { h: 0.4, out: 0.04 },
      face: { style: 'georgian', bay: 3.6, w: 1.15, h: 0.62, lights: [3,4], surround: 'none', frame: 'eeeee8' },
      cornice: 'eaves',
      roof: { type: 'gable', dir: 0, pitch: 40, over: 0.25, verge: 'coped' }
    },
    {
      of: { rect: [14.6,2.85,11,11.3,0] },
      h: 5.6,
      floors: 2,
      base: { h: 0.4, out: 0.04 },
      face: { style: 'georgian', bay: 3.4, w: 1.15, h: 0.62, lights: [3,4], surround: 'none', frame: 'eeeee8' },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 38, over: 0.3 }
    },
    {
      of: { rect: [-1.75,-7.2,4.7,5.4,0] },
      h: 3.4,
      floors: 1,
      face: { style: 'georgian', bay: 2.3, w: 1.15, h: 0.5, lights: [3,4], surround: 'none', frame: 'eeeee8' },
      cornice: 'eaves',
      base: { h: 0.4, out: 0.04 },
      roof: { type: 'hip', pitch: 34, over: 0.25 }
    },
    {
      of: { rect: [-12.7,-5.3,14.4,3.6,0] },
      h: 3.4,
      floors: 1,
      face: { style: 'georgian', bay: 3.4, w: 1.15, h: 0.5, lights: [3,4], surround: 'none', frame: 'eeeee8' },
      cornice: 'eaves',
      base: { h: 0.4, out: 0.04 },
      roof: { type: 'hip', pitch: 34, over: 0.25 }
    }
  ],
  parts: [
    { t: 'dormers', mass: 0, edge: 0, n: 5, w: 1.25, h: 1.35, in: 0.9, roof: 'gable' },
    { t: 'portal', at: [1.1,10.25], w: 1.9, h: 2.9, d: 0.35, doorW: 1.15, doorH: 2.2 },
    {
      t: 'chimneys',
      at: [[-8.8,6.75,11.7,2.3,0.95,0],[1.2,6.75,11.9,1.7,0.95,0],[8.7,3.2,12,1.6,1.2,0],[15,2.8,11.2,1.7,0.9,0]],
      color: '938d7e',
      pots: true
    },
    { t: 'ivy', mass: 0, edge: 0, x: 8.2, w: 3, h: 5.6, y: 0, color: '4e6338', seed: 3 },
    { t: 'ivy', mass: 0, edge: 0, x: 14.4, w: 3.4, h: 6, y: 0, color: '4e6338', seed: 8 },
    { t: 'ivy', mass: 0, edge: 0, x: 20.6, w: 4, h: 5.4, y: 0, color: '56693c', seed: 5 }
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
