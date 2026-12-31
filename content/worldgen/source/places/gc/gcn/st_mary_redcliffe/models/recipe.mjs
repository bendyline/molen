// St Mary Redcliffe: St Mary Redcliffe in Bristol: a lofty Perpendicular church of weathered stone with flying buttresses and pinnacled parapets, transepts, a hexagonal north porch, and a tall tower at the north-west corner carrying a very tall slender spire.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_mary_redcliffe',
  title: 'St Mary Redcliffe',
  anchor: [-2.58953331,51.44831301],
  heading: 98.13010235,
  description: 'St Mary Redcliffe in Bristol: a lofty Perpendicular church of weathered stone with flying buttresses and pinnacled parapets, transepts, a hexagonal north porch, and a tall tower at the north-west corner carrying a very tall slender spire.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -24.7,
    z: -42.5,
    step: 6,
    nx: 10,
    h: [-2.7,-2.3,-2,-1.6,-1.2,-0.8,-0.4,0.1,0.7,1.2,-2.6,-2.2,-1.8,-1.4,-1,-0.5,-0.1,0.4,0.9,1.4,-2.5,-2.1,-1.7,-1.2,-0.8,-0.3,0.2,0.7,1.1,1.6,-2.5,-2,-1.5,-1.1,-0.6,-0.1,0.4,0.9,1.3,1.7,-2.4,-1.9,-1.4,-0.9,-0.4,0.2,0.7,1.2,1.6,1.9,-2.4,-1.9,-1.3,-0.8,-0.2,0.3,0.9,1.3,1.7,2,-2.4,-1.8,-1.2,-0.7,-0.1,0.4,0.9,1.4,1.8,2.2,-2.4,-1.8,-1.2,-0.6,-0.1,0.5,1,1.5,1.9,2.2,-2.3,-1.7,-1.2,-0.6,-0.1,0.5,1,1.5,1.9,2.2,-2.3,-1.7,-1.2,-0.6,-0.1,0.5,1,1.5,1.9,2.2,-2.2,-1.7,-1.2,-0.6,-0.1,0.5,1,1.4,1.8,2.2,-2.2,-1.7,-1.2,-0.6,-0.1,0.5,1,1.4,1.7,2,-2.2,-1.7,-1.2,-0.6,-0.1,0.4,0.9,1.3,1.6,1.9,-2.2,-1.7,-1.2,-0.6,-0.1,0.4,0.8,1.2,1.5,1.8,-2.3,-1.8,-1.2,-0.7,-0.2,0.3,0.7,1.1,1.4,1.7]
  }
};

const design = {
  tone: { wall: 'b5a98e', trim: 'c6bb9f', roof: '666c70', base: '908670', glass: '2e343a', door: '4a3424' },
  mat: { wall: 'stone_limestone', roof: 'metal_standing_seam', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [0.5,3,11.8,66,0] },
      h: 23,
      floors: [12,11],
      face: { style: 'gothic', bay: 4.6, w: 2.6, h: 0.7, lights: [3,2], rows: { "0": 'blank' } },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 26, dir: 90, over: 0.2, color: '666c70', gableColor: 'b5a98e', maxGable: 18, verge: 'coped' }
    },
    {
      of: { rect: [-8.4,-2.8000000000000007,6,53.6,0] },
      h: 11,
      floors: 1,
      face: { style: 'gothic', bay: 4.6, w: 2.8, h: 0.72, surround: 'hood', lights: [3,3] },
      base: { h: 1, out: 0.3 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.2 },
      y: 0.02
    },
    {
      of: { rect: [8.7,3.1999999999999993,4.6,65.6,0] },
      h: 11,
      floors: 1,
      face: { style: 'gothic', bay: 4.6, w: 2.8, h: 0.72, surround: 'hood', lights: [3,3] },
      base: { h: 1, out: 0.3 },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.2 },
      y: 0.02
    },
    {
      of: { rect: [-12.2,-1.5,13.6,17,0] },
      h: 22.6,
      floors: [12,10.6],
      face: { style: 'gothic', bay: 4.2, w: 2.4, h: 0.72, surround: 'hood', lights: [3,3] },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 26, dir: 0, over: 0.2, color: '666c70', gableColor: 'b5a98e', maxGable: 18, verge: 'coped' },
      y: 0.02
    },
    {
      of: { rect: [13.2,-1.5,13.6,17,0] },
      h: 22.6,
      floors: [12,10.6],
      face: { style: 'gothic', bay: 4.2, w: 2.4, h: 0.72, surround: 'hood', lights: [3,3] },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 26, dir: 0, over: 0.2, color: '666c70', gableColor: 'b5a98e', maxGable: 18, verge: 'coped' },
      y: 0.02
    },
    {
      of: { rect: [0.5,-34.1,9.4,8.200000000000003,0] },
      h: 13,
      floors: 1,
      face: { style: 'gothic', bay: 5, w: 3.4, h: 0.72, surround: 'hood', lights: [3,3] },
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.2 },
      y: 0.02
    },
    {
      of: { circle: [-15.4,18,5,6,0] },
      h: 13,
      floors: [7,6],
      face: { style: 'gothic', bay: 3, w: 1.5, h: 0.66, surround: 'hood' },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'flat', parapet: 1.2 },
      y: 0.02
    },
    {
      of: { rect: [-6.2,30,11,11,0] },
      h: 44,
      floors: [12,11,10,11],
      face: {
        style: 'lancet',
        bay: 3.4,
        w: 1.7,
        h: 0.76,
        surround: 'hood',
        rows: { "0": { style: 'gothic', w: 3, n: 1 }, "1": 'blank' }
      },
      courses: [1,2,3],
      cornice: 'corbel',
      corniceScale: 1.5,
      roof: { type: 'flat', parapet: 1.4 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'turned', at: [-6.2,30], n: 8, slot: 'trim', layers: [[45,5],[84,0.15]] },
    { t: 'finial', at: [-6.2,84,30], h: 2.4, kind: 'vane' },
    { t: 'turned', at: [-11.2,25], n: 8, slot: 'trim', layers: [[44,1.2],[51,1.1],[58,0.08]] },
    { t: 'turned', at: [-1.2000000000000002,25], n: 8, slot: 'trim', layers: [[44,1.2],[51,1.1],[58,0.08]] },
    { t: 'turned', at: [-11.2,35], n: 8, slot: 'trim', layers: [[44,1.2],[51,1.1],[58,0.08]] },
    { t: 'turned', at: [-1.2000000000000002,35], n: 8, slot: 'trim', layers: [[44,1.2],[51,1.1],[58,0.08]] },
    { t: 'buttresses', mass: 1, edges: [3], bay: 4.6, w: 0.7, d: 1.1, h: 11, pinnacle: 3.4 },
    { t: 'buttresses', mass: 2, edges: [1], bay: 4.6, w: 0.7, d: 1.1, h: 11, pinnacle: 3.4 },
    { t: 'rods', near: 1, color: 'b5a98e', lines: [[[11,12,-25],[6.4,19.5,-25],0.3]] },
    { t: 'rods', near: 1, color: 'b5a98e', lines: [[[11,12,-20.4],[6.4,19.5,-20.4],0.3]] },
    { t: 'rods', near: 1, color: 'b5a98e', lines: [[[11,12,-15.8],[6.4,19.5,-15.8],0.3]] },
    { t: 'rods', near: 1, color: 'b5a98e', lines: [[[11,12,-11.200000000000001],[6.4,19.5,-11.200000000000001],0.3]] },
    { t: 'rods', near: 1, color: 'b5a98e', lines: [[[11,12,11.799999999999997],[6.4,19.5,11.799999999999997],0.3]] },
    { t: 'rods', near: 1, color: 'b5a98e', lines: [[[11,12,16.4],[6.4,19.5,16.4],0.3]] },
    { t: 'rods', near: 1, color: 'b5a98e', lines: [[[11,12,21],[6.4,19.5,21],0.3]] },
    { t: 'rods', near: 1, color: 'b5a98e', lines: [[[-11,12,-25],[-5.4,19.5,-25],0.3]] },
    { t: 'rods', near: 1, color: 'b5a98e', lines: [[[-11,12,-20.4],[-5.4,19.5,-20.4],0.3]] },
    { t: 'rods', near: 1, color: 'b5a98e', lines: [[[-11,12,-15.8],[-5.4,19.5,-15.8],0.3]] },
    { t: 'rods', near: 1, color: 'b5a98e', lines: [[[-11,12,-11.200000000000001],[-5.4,19.5,-11.200000000000001],0.3]] },
    { t: 'rods', near: 1, color: 'b5a98e', lines: [[[-11,12,11.799999999999997],[-5.4,19.5,11.799999999999997],0.3]] },
    { t: 'rods', near: 1, color: 'b5a98e', lines: [[[-11,12,16.4],[-5.4,19.5,16.4],0.3]] },
    { t: 'rods', near: 1, color: 'b5a98e', lines: [[[-11,12,21],[-5.4,19.5,21],0.3]] },
    { t: 'turned', near: 2, at: [-5.4,-29], n: 6, slot: 'trim', layers: [[23,0.35],[25,0.3],[26.6,0.05]] },
    { t: 'turned', near: 2, at: [6.4,-29], n: 6, slot: 'trim', layers: [[23,0.35],[25,0.3],[26.6,0.05]] },
    { t: 'turned', near: 2, at: [-5.4,-23.2], n: 6, slot: 'trim', layers: [[23,0.35],[25,0.3],[26.6,0.05]] },
    { t: 'turned', near: 2, at: [6.4,-23.2], n: 6, slot: 'trim', layers: [[23,0.35],[25,0.3],[26.6,0.05]] },
    { t: 'turned', near: 2, at: [-5.4,-17.4], n: 6, slot: 'trim', layers: [[23,0.35],[25,0.3],[26.6,0.05]] },
    { t: 'turned', near: 2, at: [6.4,-17.4], n: 6, slot: 'trim', layers: [[23,0.35],[25,0.3],[26.6,0.05]] },
    {
      t: 'turned',
      near: 2,
      at: [-5.4,-11.600000000000001],
      n: 6,
      slot: 'trim',
      layers: [[23,0.35],[25,0.3],[26.6,0.05]]
    },
    { t: 'turned', near: 2, at: [6.4,-11.600000000000001], n: 6, slot: 'trim', layers: [[23,0.35],[25,0.3],[26.6,0.05]] },
    { t: 'turned', near: 2, at: [-5.4,-5.800000000000001], n: 6, slot: 'trim', layers: [[23,0.35],[25,0.3],[26.6,0.05]] },
    { t: 'turned', near: 2, at: [6.4,-5.800000000000001], n: 6, slot: 'trim', layers: [[23,0.35],[25,0.3],[26.6,0.05]] },
    { t: 'turned', near: 2, at: [-5.4,0], n: 6, slot: 'trim', layers: [[23,0.35],[25,0.3],[26.6,0.05]] },
    { t: 'turned', near: 2, at: [6.4,0], n: 6, slot: 'trim', layers: [[23,0.35],[25,0.3],[26.6,0.05]] },
    { t: 'turned', near: 2, at: [-5.4,5.799999999999997], n: 6, slot: 'trim', layers: [[23,0.35],[25,0.3],[26.6,0.05]] },
    { t: 'turned', near: 2, at: [6.4,5.799999999999997], n: 6, slot: 'trim', layers: [[23,0.35],[25,0.3],[26.6,0.05]] },
    { t: 'turned', near: 2, at: [-5.4,11.600000000000001], n: 6, slot: 'trim', layers: [[23,0.35],[25,0.3],[26.6,0.05]] },
    { t: 'turned', near: 2, at: [6.4,11.600000000000001], n: 6, slot: 'trim', layers: [[23,0.35],[25,0.3],[26.6,0.05]] },
    { t: 'turned', near: 2, at: [-5.4,17.4], n: 6, slot: 'trim', layers: [[23,0.35],[25,0.3],[26.6,0.05]] },
    { t: 'turned', near: 2, at: [6.4,17.4], n: 6, slot: 'trim', layers: [[23,0.35],[25,0.3],[26.6,0.05]] },
    { t: 'turned', near: 2, at: [-5.4,23.199999999999996], n: 6, slot: 'trim', layers: [[23,0.35],[25,0.3],[26.6,0.05]] },
    { t: 'turned', near: 2, at: [6.4,23.199999999999996], n: 6, slot: 'trim', layers: [[23,0.35],[25,0.3],[26.6,0.05]] },
    { t: 'turned', near: 2, at: [-5.4,29], n: 6, slot: 'trim', layers: [[23,0.35],[25,0.3],[26.6,0.05]] },
    { t: 'turned', near: 2, at: [6.4,29], n: 6, slot: 'trim', layers: [[23,0.35],[25,0.3],[26.6,0.05]] },
    { t: 'turned', near: 2, at: [-5.4,34.8], n: 6, slot: 'trim', layers: [[23,0.35],[25,0.3],[26.6,0.05]] },
    { t: 'turned', near: 2, at: [6.4,34.8], n: 6, slot: 'trim', layers: [[23,0.35],[25,0.3],[26.6,0.05]] },
    { t: 'window', mass: 0, edge: 2, y: 8, w: 8, h: 11, head: 'pointed' },
    { t: 'window', mass: 0, edge: 0, y: 8, w: 6, h: 11, head: 'pointed' },
    { t: 'door', mass: 6, edge: 4, w: 2.4, h: 4.6, head: 'pointed', surround: 'arch' }
  ],
  bury: 0.99
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
