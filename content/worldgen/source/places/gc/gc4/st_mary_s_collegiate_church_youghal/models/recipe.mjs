// St Mary's Collegiate Church, Youghal: St Mary's Collegiate Church in Youghal: a long grey stone cross church with wide slate roofs sweeping down over low aisles, a battlemented chancel with a great traceried east window, and a square tower with stepped battlements on the north side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_mary_s_collegiate_church_youghal',
  title: 'St Mary\'s Collegiate Church, Youghal',
  anchor: [-7.8535371,51.95508],
  heading: 84,
  description: 'St Mary\'s Collegiate Church in Youghal: a long grey stone cross church with wide slate roofs sweeping down over low aisles, a battlemented chancel with a great traceried east window, and a square tower with stepped battlements on the north side.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -24.1,
    z: -33.9,
    step: 6,
    nx: 9,
    h: [-4.4,-4,-3.5,-3.1,-2.6,-2.1,-1.7,-1.3,-0.7,-4,-3.6,-3.1,-2.6,-2.1,-1.6,-1.1,-0.7,-0.1,-3.5,-3.1,-2.6,-2.1,-1.6,-1.1,-0.6,-0.1,0.4,-3.1,-2.7,-2.2,-1.7,-1.2,-0.6,-0.1,0.4,0.9,-2.7,-2.2,-1.7,-1.2,-0.7,-0.2,0.4,0.9,1.4,-2.2,-1.8,-1.3,-0.8,-0.3,0.2,0.8,1.3,1.8,-1.8,-1.3,-0.8,-0.4,0.1,0.6,1.1,1.6,2.1,-1.4,-0.9,-0.4,0.1,0.5,1,1.5,2,2.5,-0.9,-0.5,0,0.5,0.9,1.4,1.9,2.4,2.9,-0.5,-0.1,0.4,0.9,1.3,1.8,2.2,2.7,3.2,-0.2,0.3,0.8,1.3,1.7,2.2,2.6,3.1,3.6,0.2,0.7,1.2,1.7,2.1,2.6,3.1,3.5,4,0.5,1,1.5,2,2.5,2.9,3.4,3.9,4.3]
  }
};

const design = {
  front: 0,
  tone: { wall: '8b867a', trim: 'aaa493', roof: '565a60', base: '777267', glass: '2d343c', door: '4a3424' },
  mat: { wall: 'stone_drywall', roof: 'slate', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [0.4,16,11,28,0] },
      h: 8.8,
      floors: 1,
      face: 'blank',
      roof: { type: 'gable', pitch: 50, over: 0.35, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [8.3,16.2,5.2,27.4,0] },
      h: 5.2,
      floors: 1,
      face: { style: 'gothic', bay: 4.6, w: 1.3, h: 0.55, sillAt: 0.2, lights: [2,3] },
      roof: { type: 'shed', rise: 3.4, down: 0, over: 0.3 }
    },
    {
      of: { rect: [-7.6,16.2,5.2,27.4,0] },
      h: 5.2,
      floors: 1,
      face: { style: 'gothic', bay: 4.6, w: 1.3, h: 0.55, sillAt: 0.2, lights: [2,3] },
      roof: { type: 'shed', rise: 3.4, down: 180, over: 0.3 }
    },
    {
      of: { rect: [0.5,-3,35.6,10.2,0] },
      h: 8.4,
      floors: 1,
      face: { style: 'gothic', bay: 5.2, w: 1.6, h: 0.6, sillAt: 0.2, lights: [2,3] },
      roof: { type: 'gable', pitch: 50, over: 0.35, dir: 0, verge: 'coped' }
    },
    {
      of: { rect: [0.3,-18.6,9.6,21.6,0] },
      h: 9.6,
      floors: 1,
      face: { style: 'gothic', bay: 4.2, w: 1.3, h: 0.5, sillAt: 0.2, lights: [2,3] },
      base: { h: 0.8, out: 0.15 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 36, over: 0.05, dir: 90, verge: 'coped' }
    }
  ],
  parts: [
    { t: 'box', at: [-4.55,9.5,-28.2], size: [0.45,1.25,1], color: '8b867a', deg: 0 },
    { t: 'box', at: [-4.55,9.5,-26.3], size: [0.45,1.25,1], color: '8b867a', deg: 0 },
    { t: 'box', at: [-4.55,9.5,-24.4], size: [0.45,1.25,1], color: '8b867a', deg: 0 },
    { t: 'box', at: [-4.55,9.5,-22.5], size: [0.45,1.25,1], color: '8b867a', deg: 0 },
    { t: 'box', at: [-4.55,9.5,-20.6], size: [0.45,1.25,1], color: '8b867a', deg: 0 },
    { t: 'box', at: [-4.55,9.5,-18.7], size: [0.45,1.25,1], color: '8b867a', deg: 0 },
    { t: 'box', at: [-4.55,9.5,-16.8], size: [0.45,1.25,1], color: '8b867a', deg: 0 },
    { t: 'box', at: [-4.55,9.5,-14.9], size: [0.45,1.25,1], color: '8b867a', deg: 0 },
    { t: 'box', at: [-4.55,9.5,-13], size: [0.45,1.25,1], color: '8b867a', deg: 0 },
    { t: 'box', at: [-4.55,9.5,-11.100000000000001], size: [0.45,1.25,1], color: '8b867a', deg: 0 },
    { t: 'box', at: [-4.55,9.5,-9.2], size: [0.45,1.25,1], color: '8b867a', deg: 0 },
    { t: 'box', at: [5.15,9.5,-28.2], size: [0.45,1.25,1], color: '8b867a', deg: 0 },
    { t: 'box', at: [5.15,9.5,-26.3], size: [0.45,1.25,1], color: '8b867a', deg: 0 },
    { t: 'box', at: [5.15,9.5,-24.4], size: [0.45,1.25,1], color: '8b867a', deg: 0 },
    { t: 'box', at: [5.15,9.5,-22.5], size: [0.45,1.25,1], color: '8b867a', deg: 0 },
    { t: 'box', at: [5.15,9.5,-20.6], size: [0.45,1.25,1], color: '8b867a', deg: 0 },
    { t: 'box', at: [5.15,9.5,-18.7], size: [0.45,1.25,1], color: '8b867a', deg: 0 },
    { t: 'box', at: [5.15,9.5,-16.8], size: [0.45,1.25,1], color: '8b867a', deg: 0 },
    { t: 'box', at: [5.15,9.5,-14.9], size: [0.45,1.25,1], color: '8b867a', deg: 0 },
    { t: 'box', at: [5.15,9.5,-13], size: [0.45,1.25,1], color: '8b867a', deg: 0 },
    { t: 'box', at: [5.15,9.5,-11.100000000000001], size: [0.45,1.25,1], color: '8b867a', deg: 0 },
    { t: 'box', at: [5.15,9.5,-9.2], size: [0.45,1.25,1], color: '8b867a', deg: 0 },
    { t: 'window', mass: 4, edge: 2, y: 2.6, w: 5.6, h: 8.4, head: 'pointed' },
    { t: 'window', mass: 0, edge: 0, y: 3, w: 5.4, h: 8.2, head: 'pointed' },
    { t: 'door', mass: 0, edge: 0, w: 1.8, h: 2.6, head: 'pointed' },
    { t: 'window', mass: 3, edge: 1, y: 2.4, w: 3.6, h: 6.6, head: 'pointed' },
    { t: 'window', mass: 3, edge: 3, y: 2.4, w: 3.6, h: 6.6, head: 'pointed' },
    { t: 'buttresses', mass: 4, edges: [1,3], n: 4, w: 0.8, d: 0.9, h: 8.4 },
    { t: 'buttresses', mass: 1, edges: [1], n: 4, w: 0.8, d: 1, h: 4.6 },
    {
      t: 'turned',
      at: [-4.4,-29.2],
      layers: [[0,0.6],[11.4,0.6],[11.5,0.72],[11.9,0.72]],
      n: 4,
      color: '8b867a',
      near: 1
    },
    { t: 'turned', at: [-4.4,-29.2], layers: [[11.9,0.6],[13.6,0.05]], n: 4, color: '958f82', near: 1 },
    { t: 'turned', at: [5,-29.2], layers: [[0,0.6],[11.4,0.6],[11.5,0.72],[11.9,0.72]], n: 4, color: '8b867a', near: 1 },
    { t: 'turned', at: [5,-29.2], layers: [[11.9,0.6],[13.6,0.05]], n: 4, color: '958f82', near: 1 },
    { t: 'turned', at: [-5.6,30.2], layers: [[0,0.6],[10,0.6],[10.1,0.72],[10.5,0.72]], n: 4, color: '8b867a', near: 1 },
    { t: 'turned', at: [-5.6,30.2], layers: [[10.5,0.6],[12.2,0.05]], n: 4, color: '958f82', near: 1 },
    { t: 'turned', at: [6.4,30.2], layers: [[0,0.6],[10,0.6],[10.1,0.72],[10.5,0.72]], n: 4, color: '8b867a', near: 1 },
    { t: 'turned', at: [6.4,30.2], layers: [[10.5,0.6],[12.2,0.05]], n: 4, color: '958f82', near: 1 },
    {
      t: 'rods',
      color: '45413c',
      lines: [[[0.4,15.2,30],[0.4,16.8,30],0.12],[[-0.04800000000000004,16.288,30],[0.8480000000000001,16.288,30],0.11]]
    },
    {
      t: 'tower',
      at: [-14.8,9],
      w: 8.4,
      d: 8.4,
      h: 19.5,
      stages: [2,1],
      shrink: 0.95,
      belfry: { n: 2, w: 0.8, h: 0.5 },
      buttress: true,
      top: 'crenel',
      crenel: { w: 0.9, gap: 0.8, h: 0.9 }
    },
    { t: 'box', at: [-18.25,20,5.55], size: [1.2,2.2,1.2], color: '8b867a', deg: 0 },
    { t: 'box', at: [-18.25,22.2,5.55], size: [0.6,0.9,0.6], color: '8b867a', deg: 0 },
    { t: 'box', at: [-18.25,20,12.45], size: [1.2,2.2,1.2], color: '8b867a', deg: 0 },
    { t: 'box', at: [-18.25,22.2,12.45], size: [0.6,0.9,0.6], color: '8b867a', deg: 0 },
    { t: 'box', at: [-11.350000000000001,20,5.55], size: [1.2,2.2,1.2], color: '8b867a', deg: 0 },
    { t: 'box', at: [-11.350000000000001,22.2,5.55], size: [0.6,0.9,0.6], color: '8b867a', deg: 0 },
    { t: 'box', at: [-11.350000000000001,20,12.45], size: [1.2,2.2,1.2], color: '8b867a', deg: 0 },
    { t: 'box', at: [-11.350000000000001,22.2,12.45], size: [0.6,0.9,0.6], color: '8b867a', deg: 0 },
    { t: 'turned', at: [-14.8,9], layers: [[19.6,3],[23.4,0.1]], n: 4, color: '565a60', deg: 45 }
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
