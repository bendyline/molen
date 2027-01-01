// Domaine de Marie: The Domaine de Marie church in Da Lat: a very steep pink gable with a round rose window over a pointed porch, raised on a dark red lower floor with two flights of steps, orange tiled roofs with dormer gables and convent wings behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'domaine_de_marie',
  title: 'Domaine de Marie',
  anchor: [108.4301374,11.94966217],
  heading: 161.02959219,
  description: 'The Domaine de Marie church in Da Lat: a very steep pink gable with a round rose window over a pointed porch, raised on a dark red lower floor with two flights of steps, orange tiled roofs with dormer gables and convent wings behind.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -31.5,
    z: -26.1,
    step: 6,
    nx: 15,
    h: [-6.9,-5.7,-4.6,-3.7,-2.9,-2.5,-2.6,-2.7,-3.1,-4.6,-6.2,-7.9,-9.3,-10.8,-12.3,-5.7,-4.6,-3.7,-2.7,-1.7,-1.3,-1.3,-1.4,-2.2,-3.6,-5.2,-6.7,-8.2,-9.7,-11,-4.6,-3.7,-2.8,-1.9,-1.1,-0.9,-0.7,-0.5,-1.3,-2.6,-4,-5.6,-7.2,-8.7,-10.2,-3.7,-2.9,-2,-1.2,-0.7,-0.5,-0.3,-0.3,-1.2,-2.2,-3.3,-4.6,-6.2,-7.8,-9.3,-3.1,-2.4,-1.6,-0.7,-0.4,-0.1,0.1,-0.3,-1.1,-2,-3,-4.3,-5.7,-7.2,-8.4,-2.6,-1.9,-1.2,-0.6,-0.4,-0.1,0.2,-0.2,-0.9,-1.7,-2.7,-4,-5.3,-6.6,-7.8,-2.3,-1.5,-0.9,-0.6,-0.4,-0.3,-0.2,-0.5,-0.9,-1.5,-2.4,-3.6,-4.8,-6,-7.2,-2.4,-1.6,-0.9,-0.7,-0.6,-0.5,-0.5,-0.6,-0.9,-1.4,-2.3,-3.3,-4.4,-5.5,-6.6,-2.4,-1.7,-1.1,-0.8,-0.7,-0.6,-0.6,-0.6,-0.7,-1.3,-2.2,-3.1,-4.1,-5.2,-6.3,-2.5,-1.8,-1.3,-1,-0.7,-0.6,-0.6,-0.6,-0.6,-1.2,-1.9,-2.8,-3.8,-4.9,-6,-2.6,-1.9,-1.5,-1,-0.7,-0.6,-0.6,-0.6,-0.7,-1.3,-1.9,-2.6,-3.6,-4.6,-5.7,-2.8,-2.1,-1.7,-1.2,-0.8,-0.7,-0.6,-0.6,-0.8,-1.3,-1.8,-2.5,-3.6,-4.5,-5.5,-2.9,-2.3,-1.9,-1.5,-1.1,-1,-0.9,-0.8,-1,-1.2,-1.7,-2.5,-3.6,-4.6,-5.6,-3.2,-2.6,-2.1,-1.7,-1.4,-1.3,-1.2,-1.2,-1.4,-1.6,-1.9,-2.7,-3.6,-4.6,-5.8]
  }
};

const design = {
  front: 2,
  tone: { wall: 'd59b8c', trim: 'efdccd', roof: 'a5593c', base: '8d7b70', glass: '3a2e38', door: '5a2e24' },
  mat: { wall: 'stucco', roof: 'tile_flat', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0,0,15.6,33.6,0] },
      h: 8.6,
      floors: [4.2,4.4],
      face: { style: 'romanesque', bay: 4.4, w: 1.2, h: 0.55 },
      faces: { "2": { style: 'arched', bay: 0.95, w: 0.55, h: 0.36, sillAt: 0.3, n: 3, edge: 0.6 } },
      courses: [1],
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 52, dir: 90, verge: 'coped', gables: [0,2], maxGable: 20, over: 0.3 }
    },
    {
      of: { apse: [0,16.8,4.6,90,5,0] },
      y: 0.02,
      h: 7,
      floors: 1,
      face: { style: 'arched', bay: 2.4, w: 0.7, h: 0.4 },
      roof: { type: 'cone', rise: 3 }
    },
    {
      of: { rect: [0,-19,8,4.4,0] },
      y: 0.04,
      h: 4.5,
      floors: 1,
      face: 'blank',
      color: 'a4463e',
      base: false,
      cornice: 'band',
      corniceColor: 'a5593c',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-21,30.1,11.6,27.8,0] },
      h: 7,
      floors: [3.6,3.4],
      face: { style: 'cottage', bay: 3.4, w: 1.6, h: 0.52, frame: '5a3a2a', trim: 'efdccd' },
      color: 'd4a58e',
      base: { h: 0.6, out: 0.1 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, over: 0.7 },
      y: 0.06
    },
    {
      of: { rect: [19.7,29.5,10.6,25.3,0] },
      h: 7,
      floors: [3.6,3.4],
      face: { style: 'cottage', bay: 3.4, w: 1.6, h: 0.52, frame: '5a3a2a', trim: 'efdccd' },
      color: 'd4a58e',
      base: { h: 0.6, out: 0.1 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, over: 0.7 },
      y: 0.08
    },
    {
      of: { rect: [36.7,12.2,20.8,8.4,0] },
      h: 7,
      floors: [3.6,3.4],
      face: { style: 'cottage', bay: 3.4, w: 1.6, h: 0.52, frame: '5a3a2a', trim: 'efdccd' },
      color: 'd4a58e',
      base: { h: 0.6, out: 0.1 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, over: 0.7 },
      y: 0.1
    },
    {
      of: { rect: [14.5,11.4,8,8.3,0] },
      h: 6,
      floors: [3.6,3.4],
      face: { style: 'cottage', bay: 3.4, w: 1.6, h: 0.52, frame: '5a3a2a', trim: 'efdccd' },
      color: 'd4a58e',
      base: { h: 0.6, out: 0.1 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 42, over: 0.7 },
      y: 0.12
    }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [0.05], h: 4.2, d: 0.06, edges: [2], color: 'a4463e' },
    { t: 'rose', mass: 0, edge: 2, y: 14.2, r: 1.5, petals: 12 },
    {
      t: 'wall',
      path: [[-3.4,-19.6],[3.4,-19.6]],
      y: 4.5,
      h: 5.4,
      thick: 0.5,
      ragged: 0.01,
      step: 8,
      holes: [{"edge":0,"w":3,"h":4.6,"sill":0,"head":"pointed"}],
      color: 'd59b8c'
    },
    { t: 'boxes', at: [[0,3.6,-21.6,2.8,1.3,1,0]], color: 'c47a3a' },
    { t: 'door', mass: 2, edge: 2, w: 1.5, h: 2.8, color: '5a2e24', surround: 'c47a3a' },
    { t: 'door', mass: 0, edge: 2, y: 4.5, w: 2, h: 3, head: 'pointed' },
    {
      t: 'boxes',
      at: [[-11.6,0,-20.2,0.54,0.32,2.6,0],[-11.08,0,-20.2,0.54,0.64,2.6,0],[-10.559999999999999,0,-20.2,0.54,0.96,2.6,0],[-10.04,0,-20.2,0.54,1.28,2.6,0],[-9.52,0,-20.2,0.54,1.6,2.6,0],[-9,0,-20.2,0.54,1.92,2.6,0],[-8.48,0,-20.2,0.54,2.24,2.6,0],[-7.959999999999999,0,-20.2,0.54,2.56,2.6,0],[-7.4399999999999995,0,-20.2,0.54,2.88,2.6,0],[-6.92,0,-20.2,0.54,3.2,2.6,0],[-6.3999999999999995,0,-20.2,0.54,3.52,2.6,0],[-5.879999999999999,0,-20.2,0.54,3.84,2.6,0],[-5.359999999999999,0,-20.2,0.54,4.16,2.6,0],[-4.84,0,-20.2,0.54,4.48,2.6,0],[11.6,0,-20.2,0.54,0.32,2.6,0],[11.08,0,-20.2,0.54,0.64,2.6,0],[10.559999999999999,0,-20.2,0.54,0.96,2.6,0],[10.04,0,-20.2,0.54,1.28,2.6,0],[9.52,0,-20.2,0.54,1.6,2.6,0],[9,0,-20.2,0.54,1.92,2.6,0],[8.48,0,-20.2,0.54,2.24,2.6,0],[7.959999999999999,0,-20.2,0.54,2.56,2.6,0],[7.4399999999999995,0,-20.2,0.54,2.88,2.6,0],[6.92,0,-20.2,0.54,3.2,2.6,0],[6.3999999999999995,0,-20.2,0.54,3.52,2.6,0],[5.879999999999999,0,-20.2,0.54,3.84,2.6,0],[5.359999999999999,0,-20.2,0.54,4.16,2.6,0],[4.84,0,-20.2,0.54,4.48,2.6,0]],
      color: 'b4564a',
      near: 1
    },
    {
      t: 'boxes',
      at: [[-11.6,0.32,-21.4,0.54,0.8,0.25,0],[-11.08,0.64,-21.4,0.54,0.8,0.25,0],[-10.559999999999999,0.96,-21.4,0.54,0.8,0.25,0],[-10.04,1.28,-21.4,0.54,0.8,0.25,0],[-9.52,1.6,-21.4,0.54,0.8,0.25,0],[-9,1.92,-21.4,0.54,0.8,0.25,0],[-8.48,2.24,-21.4,0.54,0.8,0.25,0],[-7.959999999999999,2.56,-21.4,0.54,0.8,0.25,0],[-7.4399999999999995,2.88,-21.4,0.54,0.8,0.25,0],[-6.92,3.2,-21.4,0.54,0.8,0.25,0],[-6.3999999999999995,3.52,-21.4,0.54,0.8,0.25,0],[-5.879999999999999,3.84,-21.4,0.54,0.8,0.25,0],[-5.359999999999999,4.16,-21.4,0.54,0.8,0.25,0],[-4.84,4.48,-21.4,0.54,0.8,0.25,0],[11.6,0.32,-21.4,0.54,0.8,0.25,0],[11.08,0.64,-21.4,0.54,0.8,0.25,0],[10.559999999999999,0.96,-21.4,0.54,0.8,0.25,0],[10.04,1.28,-21.4,0.54,0.8,0.25,0],[9.52,1.6,-21.4,0.54,0.8,0.25,0],[9,1.92,-21.4,0.54,0.8,0.25,0],[8.48,2.24,-21.4,0.54,0.8,0.25,0],[7.959999999999999,2.56,-21.4,0.54,0.8,0.25,0],[7.4399999999999995,2.88,-21.4,0.54,0.8,0.25,0],[6.92,3.2,-21.4,0.54,0.8,0.25,0],[6.3999999999999995,3.52,-21.4,0.54,0.8,0.25,0],[5.879999999999999,3.84,-21.4,0.54,0.8,0.25,0],[5.359999999999999,4.16,-21.4,0.54,0.8,0.25,0],[4.84,4.48,-21.4,0.54,0.8,0.25,0]],
      color: 'c4703c',
      near: 1
    },
    { t: 'boxes', at: [[0,19.099999999999998,-16.9,0.22,1.6,0.22,0],[0,20,-16.9,0.9,0.22,0.22,0]], color: 'f2ece0' },
    { t: 'dormers', mass: 0, edge: 1, n: 4, w: 2.6, h: 2, roof: 'gable', in: 0.4 },
    { t: 'dormers', mass: 0, edge: 3, n: 4, w: 2.6, h: 2, roof: 'gable', in: 0.4 },
    { t: 'buttresses', mass: 0, edges: [1,3], n: 5, w: 1, d: 1.2, h: 5.4 },
    { t: 'dormers', mass: 3, edge: 1, bay: 5.5, w: 2.4, h: 1.6, roof: 'gable' },
    { t: 'dormers', mass: 3, edge: 3, bay: 5.5, w: 2.4, h: 1.6, roof: 'gable' },
    { t: 'dormers', mass: 4, edge: 1, bay: 5.5, w: 2.4, h: 1.6, roof: 'gable' },
    { t: 'dormers', mass: 4, edge: 3, bay: 5.5, w: 2.4, h: 1.6, roof: 'gable' },
    {
      t: 'tower',
      at: [-12.6,17.6],
      w: 3.4,
      h: 15,
      y: 0.02,
      stages: [1.6,1.4],
      shrink: 1,
      belfry: { n: 1, w: 0.7, h: 0.8, head: 'flat' },
      quoins: false,
      color: 'd59b8c',
      top: 'pyramid',
      topH: 2.4,
      topColor: 'a5593c',
      finial: 'cross'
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
