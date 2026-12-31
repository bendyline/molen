// Salford Cathedral: Salford Cathedral: a brown-grey Gothic cross church with steep slate roofs, a tall crossing tower with corner pinnacles and a very slender stone spire, and a west front to Chapel Street with a great window between pinnacled turrets.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'salford_cathedral',
  title: 'Salford Cathedral',
  anchor: [-2.26109288,53.48368114],
  heading: 177.27368901,
  description: 'Salford Cathedral: a brown-grey Gothic cross church with steep slate roofs, a tall crossing tower with corner pinnacles and a very slender stone spire, and a west front to Chapel Street with a great window between pinnacled turrets.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 180,
  ground: false,
  tone: { wall: '8d7f68', trim: 'a8997e', roof: '54565c', base: '6e6352', glass: '2b3138', door: '42301f' },
  mat: { wall: 'stone_sandstone', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-0.4,-11.6,10,31,0] },
      h: 14.6,
      floors: 1,
      face: { style: 'gothic', bay: 3.9, w: 1.4, h: 0.3, sillAt: 0.66, lights: [2,2] },
      roof: { type: 'gable', pitch: 54, over: 0.35, verge: 'coped', dir: 90 }
    },
    {
      of: { rect: [-0.4,7,37.6,10,0] },
      h: 14.6,
      floors: 1,
      face: { style: 'gothic', bay: 4.6, w: 1.8, h: 0.5, sillAt: 0.18, lights: [2,3] },
      roof: { type: 'gable', pitch: 54, over: 0.35, verge: 'coped', dir: 0 }
    },
    {
      of: { rect: [-0.4,19.4,10,15.4,0] },
      h: 13.6,
      floors: 1,
      face: { style: 'gothic', bay: 3.9, w: 1.4, h: 0.3, sillAt: 0.66, lights: [2,2] },
      roof: { type: 'gable', pitch: 54, over: 0.35, verge: 'coped', dir: 90 }
    },
    {
      of: { rect: [-7.6,-14.9,4.4,23.6,0] },
      h: 7,
      floors: 1,
      face: { style: 'gothic', bay: 3.9, w: 1.8, h: 0.66, sillAt: 0.18, lights: [2,3] },
      base: { h: 0.8, out: 0.15 },
      roof: { type: 'shed', rise: 3.6, down: 180, over: 0.3 }
    },
    {
      of: { rect: [6.8,-14.9,4.4,23.6,0] },
      h: 7,
      floors: 1,
      face: { style: 'gothic', bay: 3.9, w: 1.8, h: 0.66, sillAt: 0.18, lights: [2,3] },
      base: { h: 0.8, out: 0.15 },
      roof: { type: 'shed', rise: 3.6, down: 0, over: 0.3 }
    },
    {
      of: { rect: [14,-0.5,9,5,0] },
      h: 7,
      floors: 1,
      face: { style: 'gothic', bay: 3.9, w: 1.8, h: 0.66, sillAt: 0.18, lights: [2,3] },
      base: { h: 0.8, out: 0.15 },
      roof: { type: 'shed', rise: 2.6, down: 270, over: 0.3 }
    },
    {
      of: { rect: [-14.7,-0.5,9.2,5,0] },
      h: 7,
      floors: 1,
      face: { style: 'gothic', bay: 3.9, w: 1.8, h: 0.66, sillAt: 0.18, lights: [2,3] },
      base: { h: 0.8, out: 0.15 },
      roof: { type: 'shed', rise: 2.6, down: 270, over: 0.3 }
    },
    {
      of: { rect: [14,14.6,9,5.2,0] },
      h: 7,
      floors: 1,
      face: { style: 'gothic', bay: 3.9, w: 1.8, h: 0.66, sillAt: 0.18, lights: [2,3] },
      base: { h: 0.8, out: 0.15 },
      roof: { type: 'shed', rise: 2.6, down: 90, over: 0.3 }
    },
    {
      of: { rect: [-14.7,14.6,9.2,5.2,0] },
      h: 7,
      floors: 1,
      face: { style: 'gothic', bay: 3.9, w: 1.8, h: 0.66, sillAt: 0.18, lights: [2,3] },
      base: { h: 0.8, out: 0.15 },
      roof: { type: 'shed', rise: 2.6, down: 90, over: 0.3 }
    },
    {
      of: { rect: [-7.6,18.6,4.4,13.4,0] },
      h: 7,
      floors: 1,
      face: { style: 'gothic', bay: 3.9, w: 1.8, h: 0.66, sillAt: 0.18, lights: [2,3] },
      base: { h: 0.8, out: 0.15 },
      roof: { type: 'shed', rise: 3.6, down: 180, over: 0.3 }
    },
    {
      of: { rect: [6.8,18.6,4.4,13.4,0] },
      h: 7,
      floors: 1,
      face: { style: 'gothic', bay: 3.9, w: 1.8, h: 0.66, sillAt: 0.18, lights: [2,3] },
      base: { h: 0.8, out: 0.15 },
      roof: { type: 'shed', rise: 3.6, down: 0, over: 0.3 }
    }
  ],
  parts: [
    { t: 'window', mass: 0, edge: 2, y: 7, w: 5.6, h: 11, head: 'pointed' },
    { t: 'door', mass: 0, edge: 2, w: 2.6, h: 4.4, head: 'pointed', hood: 'pediment' },
    {
      t: 'turned',
      at: [-6.1000000000000005,-27.2],
      layers: [[0,1.25],[19.5,1.25],[19.6,1.5],[20,1.5]],
      n: 8,
      color: '8d7f68',
      near: 1
    },
    { t: 'turned', at: [-6.1000000000000005,-27.2], layers: [[20,1.25],[25.5,0.05]], n: 8, color: 'a8997e', near: 1 },
    { t: 'turned', at: [5.3,-27.2], layers: [[0,1.25],[19.5,1.25],[19.6,1.5],[20,1.5]], n: 8, color: '8d7f68', near: 1 },
    { t: 'turned', at: [5.3,-27.2], layers: [[20,1.25],[25.5,0.05]], n: 8, color: 'a8997e', near: 1 },
    {
      t: 'turned',
      at: [-10,-26.8],
      layers: [[0,0.75],[9.6,0.75],[9.7,0.8999999999999999],[10.1,0.8999999999999999]],
      n: 8,
      color: '8d7f68',
      near: 1
    },
    { t: 'turned', at: [-10,-26.8], layers: [[10.1,0.75],[13.2,0.05]], n: 8, color: 'a8997e', near: 1 },
    {
      t: 'turned',
      at: [9.2,-26.8],
      layers: [[0,0.75],[9.6,0.75],[9.7,0.8999999999999999],[10.1,0.8999999999999999]],
      n: 8,
      color: '8d7f68',
      near: 1
    },
    { t: 'turned', at: [9.2,-26.8], layers: [[10.1,0.75],[13.2,0.05]], n: 8, color: 'a8997e', near: 1 },
    { t: 'window', near: 1, mass: 3, edge: 2, y: 1.6, w: 2.4, h: 5, head: 'pointed' },
    { t: 'window', near: 1, mass: 4, edge: 2, y: 1.6, w: 2.4, h: 5, head: 'pointed' },
    { t: 'window', mass: 1, edge: 1, y: 3, w: 5, h: 10, head: 'pointed' },
    { t: 'window', mass: 1, edge: 3, y: 3, w: 5, h: 10, head: 'pointed' },
    { t: 'window', mass: 2, edge: 0, y: 5, w: 5.4, h: 9.4, head: 'pointed' },
    { t: 'turned', at: [-19.2,2], layers: [[0,0.8],[16,0.8],[16.1,0.96],[16.5,0.96]], n: 8, color: '8d7f68', near: 1 },
    { t: 'turned', at: [-19.2,2], layers: [[16.5,0.8],[20.5,0.05]], n: 8, color: 'a8997e', near: 1 },
    { t: 'turned', at: [-19.2,12], layers: [[0,0.8],[16,0.8],[16.1,0.96],[16.5,0.96]], n: 8, color: '8d7f68', near: 1 },
    { t: 'turned', at: [-19.2,12], layers: [[16.5,0.8],[20.5,0.05]], n: 8, color: 'a8997e', near: 1 },
    {
      t: 'turned',
      at: [18.400000000000002,2],
      layers: [[0,0.8],[16,0.8],[16.1,0.96],[16.5,0.96]],
      n: 8,
      color: '8d7f68',
      near: 1
    },
    { t: 'turned', at: [18.400000000000002,2], layers: [[16.5,0.8],[20.5,0.05]], n: 8, color: 'a8997e', near: 1 },
    {
      t: 'turned',
      at: [18.400000000000002,12],
      layers: [[0,0.8],[16,0.8],[16.1,0.96],[16.5,0.96]],
      n: 8,
      color: '8d7f68',
      near: 1
    },
    { t: 'turned', at: [18.400000000000002,12], layers: [[16.5,0.8],[20.5,0.05]], n: 8, color: 'a8997e', near: 1 },
    { t: 'turned', at: [-5.4,27], layers: [[0,0.8],[16,0.8],[16.1,0.96],[16.5,0.96]], n: 8, color: '8d7f68', near: 1 },
    { t: 'turned', at: [-5.4,27], layers: [[16.5,0.8],[20.5,0.05]], n: 8, color: 'a8997e', near: 1 },
    { t: 'turned', at: [4.6,27], layers: [[0,0.8],[16,0.8],[16.1,0.96],[16.5,0.96]], n: 8, color: '8d7f68', near: 1 },
    { t: 'turned', at: [4.6,27], layers: [[16.5,0.8],[20.5,0.05]], n: 8, color: 'a8997e', near: 1 },
    { t: 'buttresses', mass: 3, edges: [3], n: 5, w: 0.8, d: 1.1, h: 6.6, pinnacle: 1.2 },
    { t: 'buttresses', mass: 4, edges: [1], n: 5, w: 0.8, d: 1.1, h: 6.6, pinnacle: 1.2 },
    {
      t: 'tower',
      at: [-0.4,7],
      w: 10.4,
      d: 10.4,
      y: 14,
      h: 24,
      stages: [1,1.4],
      shrink: 0.96,
      belfry: { n: 2, w: 1.5, h: 0.7 },
      buttress: true,
      top: 'flat'
    },
    {
      t: 'turned',
      at: [-5,2.4000000000000004],
      layers: [[36,0.9],[40.5,0.9],[40.6,1.08],[41,1.08]],
      n: 4,
      color: '8d7f68'
    },
    { t: 'turned', at: [-5,2.4000000000000004], layers: [[41,0.9],[49,0.05]], n: 4, color: 'a8997e' },
    {
      t: 'turned',
      at: [4.199999999999999,2.4000000000000004],
      layers: [[36,0.9],[40.5,0.9],[40.6,1.08],[41,1.08]],
      n: 4,
      color: '8d7f68'
    },
    { t: 'turned', at: [4.199999999999999,2.4000000000000004], layers: [[41,0.9],[49,0.05]], n: 4, color: 'a8997e' },
    {
      t: 'turned',
      at: [4.199999999999999,11.6],
      layers: [[36,0.9],[40.5,0.9],[40.6,1.08],[41,1.08]],
      n: 4,
      color: '8d7f68'
    },
    { t: 'turned', at: [4.199999999999999,11.6], layers: [[41,0.9],[49,0.05]], n: 4, color: 'a8997e' },
    { t: 'turned', at: [-5,11.6], layers: [[36,0.9],[40.5,0.9],[40.6,1.08],[41,1.08]], n: 4, color: '8d7f68' },
    { t: 'turned', at: [-5,11.6], layers: [[41,0.9],[49,0.05]], n: 4, color: 'a8997e' },
    { t: 'turned', at: [-0.4,7], layers: [[38,4.7],[73,0.18]], n: 8, color: '6e6556', deg: 22.5 },
    { t: 'box', at: [-0.4,39,10.95], size: [1.6,4.2,0.9], color: 'a8997e', deg: 0, near: 1 },
    { t: 'turned', at: [-0.4,10.95], layers: [[43.2,1.1],[46,0.05]], n: 4, color: 'a8997e', deg: 45, near: 1 },
    { t: 'box', at: [3.5500000000000003,39,7], size: [0.9,4.2,1.6], color: 'a8997e', deg: 0, near: 1 },
    { t: 'turned', at: [3.5500000000000003,7], layers: [[43.2,1.1],[46,0.05]], n: 4, color: 'a8997e', deg: 45, near: 1 },
    { t: 'box', at: [-0.4,39,3.05], size: [1.6,4.2,0.9], color: 'a8997e', deg: 0, near: 1 },
    { t: 'turned', at: [-0.4,3.05], layers: [[43.2,1.1],[46,0.05]], n: 4, color: 'a8997e', deg: 45, near: 1 },
    { t: 'box', at: [-4.3500000000000005,39,7], size: [0.9,4.2,1.6], color: 'a8997e', deg: 0, near: 1 },
    { t: 'turned', at: [-4.3500000000000005,7], layers: [[43.2,1.1],[46,0.05]], n: 4, color: 'a8997e', deg: 45, near: 1 },
    {
      t: 'rods',
      color: 'b09a5a',
      lines: [[[-0.4,72.5,7],[-0.4,74.7,7],0.12],[[-1.016,73.996,7],[0.21600000000000008,73.996,7],0.11]]
    }
  ],
  bury: 0.94
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
