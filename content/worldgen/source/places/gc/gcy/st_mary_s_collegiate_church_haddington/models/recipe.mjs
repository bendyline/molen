// St Mary's Collegiate Church, Haddington: St Mary's Collegiate Church in Haddington: a long red and buff sandstone Gothic cross church with pinnacled buttresses, large traceried windows, a great west window over a twin round-arched door and a broad flat-topped square tower over the crossing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'st_mary_s_collegiate_church_haddington',
  title: 'St Mary\'s Collegiate Church, Haddington',
  anchor: [-2.7719479,55.9532281],
  heading: 72,
  description: 'St Mary\'s Collegiate Church in Haddington: a long red and buff sandstone Gothic cross church with pinnacled buttresses, large traceried windows, a great west window over a twin round-arched door and a broad flat-topped square tower over the crossing.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'ad7b64', trim: 'c4a582', roof: '57585c', base: '8a6353', glass: '2b2f36', door: '4a3322' },
  mat: { wall: 'stone_sandstone', roof: 'slate', trim: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-0.4,17.8,9.4,26.4,0] },
      h: 14.2,
      floors: 1,
      face: { style: 'gothic', bay: 4.6, w: 1.3, h: 0.22, sillAt: 0.72, lights: [3,3] },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 40, over: 0.35, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [-7.3,17.8,4.7,26.4,0] },
      h: 9,
      floors: 1,
      face: { style: 'gothic', bay: 4.6, w: 2, h: 0.7, sillAt: 0.2, lights: [3,3] },
      base: { h: 0.8, out: 0.2 },
      cornice: 'corbel',
      roof: { type: 'shed', rise: 1.8, down: 180, over: 0.15 }
    },
    {
      of: { rect: [6.6,17.8,4.7,26.4,0] },
      h: 9,
      floors: 1,
      face: { style: 'gothic', bay: 4.6, w: 2, h: 0.7, sillAt: 0.2, lights: [3,3] },
      base: { h: 0.8, out: 0.2 },
      cornice: 'corbel',
      roof: { type: 'shed', rise: 1.8, down: 0, over: 0.15 }
    },
    {
      of: { rect: [-1.7,-19.5,9.4,22.4,0] },
      h: 14.2,
      floors: 1,
      face: { style: 'gothic', bay: 4.6, w: 1.3, h: 0.22, sillAt: 0.72, lights: [3,3] },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 40, over: 0.35, dir: 90, verge: 'coped' }
    },
    {
      of: { rect: [-8.7,-19.5,4.7,22,0] },
      h: 9,
      floors: 1,
      face: { style: 'gothic', bay: 4.6, w: 2, h: 0.7, sillAt: 0.2, lights: [3,3] },
      base: { h: 0.8, out: 0.2 },
      cornice: 'corbel',
      roof: { type: 'shed', rise: 1.8, down: 180, over: 0.15 }
    },
    {
      of: { rect: [5.3,-19.5,4.7,22,0] },
      h: 9,
      floors: 1,
      face: { style: 'gothic', bay: 4.6, w: 2, h: 0.7, sillAt: 0.2, lights: [3,3] },
      base: { h: 0.8, out: 0.2 },
      cornice: 'corbel',
      roof: { type: 'shed', rise: 1.8, down: 0, over: 0.15 }
    },
    {
      of: { rect: [0,-2.2,33.8,11.4,0] },
      h: 13.6,
      floors: 1,
      face: { style: 'gothic', bay: 9, w: 3, h: 0.62, sillAt: 0.2, lights: [3,3] },
      base: { h: 0.8, out: 0.2 },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 40, over: 0.35, dir: 0, verge: 'coped' }
    },
    {
      of: { rect: [-1.2,-2.3,11,11,0] },
      h: 28,
      floors: [20,8],
      face: { style: 'lancet', bay: 2.4, w: 0.9, h: 0.66, sillAt: 0.12, n: 3, rows: { "0": 'blank' } },
      courses: [1],
      cornice: 'corbel',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 1 }
    }
  ],
  parts: [
    { t: 'window', mass: 0, edge: 0, y: 6.4, w: 5.8, h: 10, head: 'pointed' },
    {
      t: 'portal',
      mass: 0,
      edge: 0,
      w: 4.8,
      h: 4.6,
      d: 0.45,
      rise: 0.4,
      doorW: 3.4,
      doorH: 4,
      head: 'round',
      roofColor: 'c4a582'
    },
    { t: 'box', at: [-0.4,0,31.65], size: [0.3,3.2,0.2], color: 'c4a582', deg: 0 },
    { t: 'window', mass: 6, edge: 1, y: 3, w: 4.6, h: 9, head: 'pointed' },
    { t: 'window', mass: 6, edge: 3, y: 3, w: 4.6, h: 9, head: 'pointed' },
    { t: 'window', mass: 3, edge: 2, y: 3, w: 5.4, h: 10, head: 'pointed' },
    { t: 'box', at: [-9.85,0,5], size: [1,9.4,1.1], color: 'bd9a74', deg: 0 },
    {
      t: 'turned',
      at: [-9.85,5],
      layers: [[9.4,0.45],[11,0.45],[11.15,0.5850000000000001],[11.4,0.5850000000000001]],
      n: 4,
      color: 'bd9a74',
      near: 1,
      deg: 45
    },
    { t: 'turned', at: [-9.85,5], layers: [[11.4,0.45],[13.6,0.05]], n: 4, color: 'c4a582', near: 1, deg: 45 },
    { t: 'box', at: [9.15,0,5], size: [1,9.4,1.1], color: 'bd9a74', deg: 0 },
    {
      t: 'turned',
      at: [9.15,5],
      layers: [[9.4,0.45],[11,0.45],[11.15,0.5850000000000001],[11.4,0.5850000000000001]],
      n: 4,
      color: 'bd9a74',
      near: 1,
      deg: 45
    },
    { t: 'turned', at: [9.15,5], layers: [[11.4,0.45],[13.6,0.05]], n: 4, color: 'c4a582', near: 1, deg: 45 },
    { t: 'box', at: [-9.85,0,9.4], size: [1,9.4,1.1], color: 'bd9a74', deg: 0 },
    {
      t: 'turned',
      at: [-9.85,9.4],
      layers: [[9.4,0.45],[11,0.45],[11.15,0.5850000000000001],[11.4,0.5850000000000001]],
      n: 4,
      color: 'bd9a74',
      near: 1,
      deg: 45
    },
    { t: 'turned', at: [-9.85,9.4], layers: [[11.4,0.45],[13.6,0.05]], n: 4, color: 'c4a582', near: 1, deg: 45 },
    { t: 'box', at: [9.15,0,9.4], size: [1,9.4,1.1], color: 'bd9a74', deg: 0 },
    {
      t: 'turned',
      at: [9.15,9.4],
      layers: [[9.4,0.45],[11,0.45],[11.15,0.5850000000000001],[11.4,0.5850000000000001]],
      n: 4,
      color: 'bd9a74',
      near: 1,
      deg: 45
    },
    { t: 'turned', at: [9.15,9.4], layers: [[11.4,0.45],[13.6,0.05]], n: 4, color: 'c4a582', near: 1, deg: 45 },
    { t: 'box', at: [-9.85,0,13.8], size: [1,9.4,1.1], color: 'bd9a74', deg: 0 },
    {
      t: 'turned',
      at: [-9.85,13.8],
      layers: [[9.4,0.45],[11,0.45],[11.15,0.5850000000000001],[11.4,0.5850000000000001]],
      n: 4,
      color: 'bd9a74',
      near: 1,
      deg: 45
    },
    { t: 'turned', at: [-9.85,13.8], layers: [[11.4,0.45],[13.6,0.05]], n: 4, color: 'c4a582', near: 1, deg: 45 },
    { t: 'box', at: [9.15,0,13.8], size: [1,9.4,1.1], color: 'bd9a74', deg: 0 },
    {
      t: 'turned',
      at: [9.15,13.8],
      layers: [[9.4,0.45],[11,0.45],[11.15,0.5850000000000001],[11.4,0.5850000000000001]],
      n: 4,
      color: 'bd9a74',
      near: 1,
      deg: 45
    },
    { t: 'turned', at: [9.15,13.8], layers: [[11.4,0.45],[13.6,0.05]], n: 4, color: 'c4a582', near: 1, deg: 45 },
    { t: 'box', at: [-9.85,0,18.2], size: [1,9.4,1.1], color: 'bd9a74', deg: 0 },
    {
      t: 'turned',
      at: [-9.85,18.2],
      layers: [[9.4,0.45],[11,0.45],[11.15,0.5850000000000001],[11.4,0.5850000000000001]],
      n: 4,
      color: 'bd9a74',
      near: 1,
      deg: 45
    },
    { t: 'turned', at: [-9.85,18.2], layers: [[11.4,0.45],[13.6,0.05]], n: 4, color: 'c4a582', near: 1, deg: 45 },
    { t: 'box', at: [9.15,0,18.2], size: [1,9.4,1.1], color: 'bd9a74', deg: 0 },
    {
      t: 'turned',
      at: [9.15,18.2],
      layers: [[9.4,0.45],[11,0.45],[11.15,0.5850000000000001],[11.4,0.5850000000000001]],
      n: 4,
      color: 'bd9a74',
      near: 1,
      deg: 45
    },
    { t: 'turned', at: [9.15,18.2], layers: [[11.4,0.45],[13.6,0.05]], n: 4, color: 'c4a582', near: 1, deg: 45 },
    { t: 'box', at: [-9.85,0,22.6], size: [1,9.4,1.1], color: 'bd9a74', deg: 0 },
    {
      t: 'turned',
      at: [-9.85,22.6],
      layers: [[9.4,0.45],[11,0.45],[11.15,0.5850000000000001],[11.4,0.5850000000000001]],
      n: 4,
      color: 'bd9a74',
      near: 1,
      deg: 45
    },
    { t: 'turned', at: [-9.85,22.6], layers: [[11.4,0.45],[13.6,0.05]], n: 4, color: 'c4a582', near: 1, deg: 45 },
    { t: 'box', at: [9.15,0,22.6], size: [1,9.4,1.1], color: 'bd9a74', deg: 0 },
    {
      t: 'turned',
      at: [9.15,22.6],
      layers: [[9.4,0.45],[11,0.45],[11.15,0.5850000000000001],[11.4,0.5850000000000001]],
      n: 4,
      color: 'bd9a74',
      near: 1,
      deg: 45
    },
    { t: 'turned', at: [9.15,22.6], layers: [[11.4,0.45],[13.6,0.05]], n: 4, color: 'c4a582', near: 1, deg: 45 },
    { t: 'box', at: [-9.85,0,27], size: [1,9.4,1.1], color: 'bd9a74', deg: 0 },
    {
      t: 'turned',
      at: [-9.85,27],
      layers: [[9.4,0.45],[11,0.45],[11.15,0.5850000000000001],[11.4,0.5850000000000001]],
      n: 4,
      color: 'bd9a74',
      near: 1,
      deg: 45
    },
    { t: 'turned', at: [-9.85,27], layers: [[11.4,0.45],[13.6,0.05]], n: 4, color: 'c4a582', near: 1, deg: 45 },
    { t: 'box', at: [9.15,0,27], size: [1,9.4,1.1], color: 'bd9a74', deg: 0 },
    {
      t: 'turned',
      at: [9.15,27],
      layers: [[9.4,0.45],[11,0.45],[11.15,0.5850000000000001],[11.4,0.5850000000000001]],
      n: 4,
      color: 'bd9a74',
      near: 1,
      deg: 45
    },
    { t: 'turned', at: [9.15,27], layers: [[11.4,0.45],[13.6,0.05]], n: 4, color: 'c4a582', near: 1, deg: 45 },
    { t: 'box', at: [-11.25,0,-29.6], size: [1,9.4,1.1], color: 'bd9a74', deg: 0 },
    {
      t: 'turned',
      at: [-11.25,-29.6],
      layers: [[9.4,0.45],[11,0.45],[11.15,0.5850000000000001],[11.4,0.5850000000000001]],
      n: 4,
      color: 'bd9a74',
      near: 1,
      deg: 45
    },
    { t: 'turned', at: [-11.25,-29.6], layers: [[11.4,0.45],[13.6,0.05]], n: 4, color: 'c4a582', near: 1, deg: 45 },
    { t: 'box', at: [7.85,0,-29.6], size: [1,9.4,1.1], color: 'bd9a74', deg: 0 },
    {
      t: 'turned',
      at: [7.85,-29.6],
      layers: [[9.4,0.45],[11,0.45],[11.15,0.5850000000000001],[11.4,0.5850000000000001]],
      n: 4,
      color: 'bd9a74',
      near: 1,
      deg: 45
    },
    { t: 'turned', at: [7.85,-29.6], layers: [[11.4,0.45],[13.6,0.05]], n: 4, color: 'c4a582', near: 1, deg: 45 },
    { t: 'box', at: [-11.25,0,-24.5], size: [1,9.4,1.1], color: 'bd9a74', deg: 0 },
    {
      t: 'turned',
      at: [-11.25,-24.5],
      layers: [[9.4,0.45],[11,0.45],[11.15,0.5850000000000001],[11.4,0.5850000000000001]],
      n: 4,
      color: 'bd9a74',
      near: 1,
      deg: 45
    },
    { t: 'turned', at: [-11.25,-24.5], layers: [[11.4,0.45],[13.6,0.05]], n: 4, color: 'c4a582', near: 1, deg: 45 },
    { t: 'box', at: [7.85,0,-24.5], size: [1,9.4,1.1], color: 'bd9a74', deg: 0 },
    {
      t: 'turned',
      at: [7.85,-24.5],
      layers: [[9.4,0.45],[11,0.45],[11.15,0.5850000000000001],[11.4,0.5850000000000001]],
      n: 4,
      color: 'bd9a74',
      near: 1,
      deg: 45
    },
    { t: 'turned', at: [7.85,-24.5], layers: [[11.4,0.45],[13.6,0.05]], n: 4, color: 'c4a582', near: 1, deg: 45 },
    { t: 'box', at: [-11.25,0,-19.4], size: [1,9.4,1.1], color: 'bd9a74', deg: 0 },
    {
      t: 'turned',
      at: [-11.25,-19.4],
      layers: [[9.4,0.45],[11,0.45],[11.15,0.5850000000000001],[11.4,0.5850000000000001]],
      n: 4,
      color: 'bd9a74',
      near: 1,
      deg: 45
    },
    { t: 'turned', at: [-11.25,-19.4], layers: [[11.4,0.45],[13.6,0.05]], n: 4, color: 'c4a582', near: 1, deg: 45 },
    { t: 'box', at: [7.85,0,-19.4], size: [1,9.4,1.1], color: 'bd9a74', deg: 0 },
    {
      t: 'turned',
      at: [7.85,-19.4],
      layers: [[9.4,0.45],[11,0.45],[11.15,0.5850000000000001],[11.4,0.5850000000000001]],
      n: 4,
      color: 'bd9a74',
      near: 1,
      deg: 45
    },
    { t: 'turned', at: [7.85,-19.4], layers: [[11.4,0.45],[13.6,0.05]], n: 4, color: 'c4a582', near: 1, deg: 45 },
    { t: 'box', at: [-11.25,0,-14.3], size: [1,9.4,1.1], color: 'bd9a74', deg: 0 },
    {
      t: 'turned',
      at: [-11.25,-14.3],
      layers: [[9.4,0.45],[11,0.45],[11.15,0.5850000000000001],[11.4,0.5850000000000001]],
      n: 4,
      color: 'bd9a74',
      near: 1,
      deg: 45
    },
    { t: 'turned', at: [-11.25,-14.3], layers: [[11.4,0.45],[13.6,0.05]], n: 4, color: 'c4a582', near: 1, deg: 45 },
    { t: 'box', at: [7.85,0,-14.3], size: [1,9.4,1.1], color: 'bd9a74', deg: 0 },
    {
      t: 'turned',
      at: [7.85,-14.3],
      layers: [[9.4,0.45],[11,0.45],[11.15,0.5850000000000001],[11.4,0.5850000000000001]],
      n: 4,
      color: 'bd9a74',
      near: 1,
      deg: 45
    },
    { t: 'turned', at: [7.85,-14.3], layers: [[11.4,0.45],[13.6,0.05]], n: 4, color: 'c4a582', near: 1, deg: 45 },
    { t: 'box', at: [-11.25,0,-9.4], size: [1,9.4,1.1], color: 'bd9a74', deg: 0 },
    {
      t: 'turned',
      at: [-11.25,-9.4],
      layers: [[9.4,0.45],[11,0.45],[11.15,0.5850000000000001],[11.4,0.5850000000000001]],
      n: 4,
      color: 'bd9a74',
      near: 1,
      deg: 45
    },
    { t: 'turned', at: [-11.25,-9.4], layers: [[11.4,0.45],[13.6,0.05]], n: 4, color: 'c4a582', near: 1, deg: 45 },
    { t: 'box', at: [7.85,0,-9.4], size: [1,9.4,1.1], color: 'bd9a74', deg: 0 },
    {
      t: 'turned',
      at: [7.85,-9.4],
      layers: [[9.4,0.45],[11,0.45],[11.15,0.5850000000000001],[11.4,0.5850000000000001]],
      n: 4,
      color: 'bd9a74',
      near: 1,
      deg: 45
    },
    { t: 'turned', at: [7.85,-9.4], layers: [[11.4,0.45],[13.6,0.05]], n: 4, color: 'c4a582', near: 1, deg: 45 },
    { t: 'box', at: [-9.9,0,30.9], size: [1.5,11,1.5], color: 'ad7b64', deg: 0 },
    {
      t: 'turned',
      at: [-9.9,30.9],
      layers: [[11,0.6],[13.4,0.6],[13.55,0.78],[13.8,0.78]],
      n: 4,
      color: 'bd9a74',
      near: 1,
      deg: 45
    },
    { t: 'turned', at: [-9.9,30.9], layers: [[13.8,0.6],[17,0.05]], n: 4, color: 'c4a582', near: 1, deg: 45 },
    { t: 'box', at: [9.2,0,30.9], size: [1.5,11,1.5], color: 'ad7b64', deg: 0 },
    {
      t: 'turned',
      at: [9.2,30.9],
      layers: [[11,0.6],[13.4,0.6],[13.55,0.78],[13.8,0.78]],
      n: 4,
      color: 'bd9a74',
      near: 1,
      deg: 45
    },
    { t: 'turned', at: [9.2,30.9], layers: [[13.8,0.6],[17,0.05]], n: 4, color: 'c4a582', near: 1, deg: 45 },
    { t: 'box', at: [-5.5,0,31.1], size: [1.3,15.6,1.3], color: 'ad7b64', deg: 0 },
    {
      t: 'turned',
      at: [-5.5,31.1],
      layers: [[15.6,0.55],[17.4,0.55],[17.549999999999997,0.7150000000000001],[17.799999999999997,0.7150000000000001]],
      n: 4,
      color: 'bd9a74',
      near: 1,
      deg: 45
    },
    {
      t: 'turned',
      at: [-5.5,31.1],
      layers: [[17.799999999999997,0.55],[21,0.05]],
      n: 4,
      color: 'c4a582',
      near: 1,
      deg: 45
    },
    { t: 'box', at: [4.7,0,31.1], size: [1.3,15.6,1.3], color: 'ad7b64', deg: 0 },
    {
      t: 'turned',
      at: [4.7,31.1],
      layers: [[15.6,0.55],[17.4,0.55],[17.549999999999997,0.7150000000000001],[17.799999999999997,0.7150000000000001]],
      n: 4,
      color: 'bd9a74',
      near: 1,
      deg: 45
    },
    {
      t: 'turned',
      at: [4.7,31.1],
      layers: [[17.799999999999997,0.55],[21,0.05]],
      n: 4,
      color: 'c4a582',
      near: 1,
      deg: 45
    },
    { t: 'box', at: [-16.8,0,3.5], size: [1.3,13.4,1.3], color: 'ad7b64', deg: 0 },
    {
      t: 'turned',
      at: [-16.8,3.5],
      layers: [[13.4,0.55],[15,0.55],[15.15,0.7150000000000001],[15.4,0.7150000000000001]],
      n: 4,
      color: 'bd9a74',
      near: 1,
      deg: 45
    },
    { t: 'turned', at: [-16.8,3.5], layers: [[15.4,0.55],[18,0.05]], n: 4, color: 'c4a582', near: 1, deg: 45 },
    { t: 'box', at: [-16.8,0,-7.9], size: [1.3,13.4,1.3], color: 'ad7b64', deg: 0 },
    {
      t: 'turned',
      at: [-16.8,-7.9],
      layers: [[13.4,0.55],[15,0.55],[15.15,0.7150000000000001],[15.4,0.7150000000000001]],
      n: 4,
      color: 'bd9a74',
      near: 1,
      deg: 45
    },
    { t: 'turned', at: [-16.8,-7.9], layers: [[15.4,0.55],[18,0.05]], n: 4, color: 'c4a582', near: 1, deg: 45 },
    { t: 'box', at: [16.8,0,3.5], size: [1.3,13.4,1.3], color: 'ad7b64', deg: 0 },
    {
      t: 'turned',
      at: [16.8,3.5],
      layers: [[13.4,0.55],[15,0.55],[15.15,0.7150000000000001],[15.4,0.7150000000000001]],
      n: 4,
      color: 'bd9a74',
      near: 1,
      deg: 45
    },
    { t: 'turned', at: [16.8,3.5], layers: [[15.4,0.55],[18,0.05]], n: 4, color: 'c4a582', near: 1, deg: 45 },
    { t: 'box', at: [16.8,0,-7.9], size: [1.3,13.4,1.3], color: 'ad7b64', deg: 0 },
    {
      t: 'turned',
      at: [16.8,-7.9],
      layers: [[13.4,0.55],[15,0.55],[15.15,0.7150000000000001],[15.4,0.7150000000000001]],
      n: 4,
      color: 'bd9a74',
      near: 1,
      deg: 45
    },
    { t: 'turned', at: [16.8,-7.9], layers: [[15.4,0.55],[18,0.05]], n: 4, color: 'c4a582', near: 1, deg: 45 },
    {
      t: 'rods',
      color: '45413c',
      lines: [
        [[-0.4,18.3,30.9],[-0.4,19.7,30.9],0.12],
        [[-0.792,19.252000000000002,30.9],[-0.008000000000000007,19.252000000000002,30.9],0.11]
      ]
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
