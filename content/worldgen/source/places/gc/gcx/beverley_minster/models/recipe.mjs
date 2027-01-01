// Beverley Minster: Beverley Minster: a long cream limestone church with two tall pinnacled west towers, a huge west window, two pairs of transepts, clerestory and flying buttresses over the aisles and pale lead roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'beverley_minster',
  title: 'Beverley Minster',
  anchor: [-0.42467658,53.83917927],
  heading: 74.7448813,
  description: 'Beverley Minster: a long cream limestone church with two tall pinnacled west towers, a huge west window, two pairs of transepts, clerestory and flying buttresses over the aisles and pale lead roofs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'bfaf8c', roof: '8d949a', trim: 'cdbf9e', base: '9a8c6e', glass: '232a30', door: '4a4436' },
  mat: { wall: 'stone_limestone', roof: 'metal_standing_seam' },
  masses: [
    {
      y: 0,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [-0.766,24.499,12,49,-0.4] },
      h: 23,
      roof: { type: 'gable', pitch: 36, dir: 89.6, over: 0.25, verge: 'coped' },
      face: { style: 'gothic', bay: 5.4, w: 2.6, h: 0.26, sillAt: 0.66, lights: [3,1], trim: 'cdbf9e', frame: '4a4336' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [-9.38,22.559,5.2,41,-0.4] },
      h: 11,
      roof: { type: 'shed', down: 179.6, pitch: 22, over: 0.15 },
      face: { style: 'gothic', bay: 5.4, w: 2.8, h: 0.62, sillAt: 0.22, lights: [3,2], trim: 'cdbf9e', frame: '4a4336' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [7.82,22.439,5.2,41,-0.4] },
      h: 11,
      roof: { type: 'shed', down: -0.4, pitch: 22, over: 0.15 },
      face: { style: 'gothic', bay: 5.4, w: 2.8, h: 0.62, sillAt: 0.22, lights: [3,2], trim: 'cdbf9e', frame: '4a4336' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [-1.178,-34.499,12,29,-0.4] },
      h: 23,
      roof: { type: 'gable', pitch: 36, dir: 89.6, over: 0.25, verge: 'coped' },
      face: { style: 'gothic', bay: 5.4, w: 2.6, h: 0.26, sillAt: 0.66, lights: [3,1], trim: 'cdbf9e', frame: '4a4336' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [-10.875,-26.931,7.5,14,-0.4] },
      h: 11.5,
      roof: { type: 'shed', down: 179.6, pitch: 22, over: 0.15 },
      face: { style: 'gothic', bay: 5.4, w: 2.8, h: 0.62, sillAt: 0.22, lights: [3,2], trim: 'cdbf9e', frame: '4a4336' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [7.674,-27.061,5.6,14,-0.4] },
      h: 11.5,
      roof: { type: 'shed', down: -0.4, pitch: 22, over: 0.15 },
      face: { style: 'gothic', bay: 5.4, w: 2.8, h: 0.62, sillAt: 0.22, lights: [3,2], trim: 'cdbf9e', frame: '4a4336' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [-1.297,-51.499,12,5,-0.4] },
      h: 12,
      roof: { type: 'gable', pitch: 30, dir: 89.6, over: 0.25, verge: 'coped' },
      face: { style: 'gothic', bay: 5.4, w: 2.8, h: 0.62, sillAt: 0.22, lights: [3,2], trim: 'cdbf9e', frame: '4a4336' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [-1,-9,13,22,-0.4] },
      h: 25,
      face: 'blank',
      roof: { type: 'hip', pitch: 26, over: 0.1 }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [-17.2,-8.887,20.4,21,-0.4] },
      h: 22,
      roof: { type: 'gable', pitch: 36, dir: -0.4, over: 0.25, verge: 'coped' },
      face: { style: 'gothic', bay: 5.4, w: 2.6, h: 0.26, sillAt: 0.66, lights: [3,1], trim: 'cdbf9e', frame: '4a4336' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [15.8,-9.117,21.6,21,-0.4] },
      h: 22,
      roof: { type: 'gable', pitch: 36, dir: -0.4, over: 0.25, verge: 'coped' },
      face: { style: 'gothic', bay: 5.4, w: 2.6, h: 0.26, sillAt: 0.66, lights: [3,1], trim: 'cdbf9e', frame: '4a4336' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [-12.323,-40.922,10.6,12,-0.4] },
      h: 21,
      roof: { type: 'gable', pitch: 40, dir: -0.4, over: 0.25, verge: 'coped' },
      face: { style: 'lancet', bay: 3.6, w: 1.6, h: 0.3, sillAt: 0.12, trim: 'cdbf9e', frame: '4a4336' }
    },
    {
      y: 0.02,
      cornice: 'none',
      base: false,
      floors: 1,
      of: { rect: [10.976,-41.084,12.8,12,-0.4] },
      h: 21,
      roof: { type: 'gable', pitch: 40, dir: -0.4, over: 0.25, verge: 'coped' },
      face: { style: 'lancet', bay: 3.6, w: 1.6, h: 0.3, sillAt: 0.12, trim: 'cdbf9e', frame: '4a4336' }
    }
  ],
  parts: [
    { t: 'window', mass: 8, edge: 3, y: 4.5, w: 2, h: 7, head: 'pointed', lights: [2,2], trim: 'cdbf9e', x: 4.5 },
    { t: 'window', mass: 8, edge: 3, y: 13, w: 2, h: 6.6, head: 'pointed', lights: [2,2], trim: 'cdbf9e', x: 4.5 },
    { t: 'window', mass: 8, edge: 3, y: 4.5, w: 2, h: 7, head: 'pointed', lights: [2,2], trim: 'cdbf9e', x: 8.5 },
    { t: 'window', mass: 8, edge: 3, y: 13, w: 2, h: 6.6, head: 'pointed', lights: [2,2], trim: 'cdbf9e', x: 8.5 },
    { t: 'window', mass: 8, edge: 3, y: 4.5, w: 2, h: 7, head: 'pointed', lights: [2,2], trim: 'cdbf9e', x: 12.5 },
    { t: 'window', mass: 8, edge: 3, y: 13, w: 2, h: 6.6, head: 'pointed', lights: [2,2], trim: 'cdbf9e', x: 12.5 },
    { t: 'window', mass: 8, edge: 3, y: 4.5, w: 2, h: 7, head: 'pointed', lights: [2,2], trim: 'cdbf9e', x: 16.5 },
    { t: 'window', mass: 8, edge: 3, y: 13, w: 2, h: 6.6, head: 'pointed', lights: [2,2], trim: 'cdbf9e', x: 16.5 },
    { t: 'rose', mass: 8, edge: 3, y: 24.6, r: 2.6, petals: 10 },
    { t: 'buttresses', mass: 8, edges: [3], bay: 6.4, w: 1.6, d: 1.4, h: 22, pinnacle: 5.5, n: 4 },
    { t: 'window', mass: 9, edge: 1, y: 4.5, w: 2, h: 7, head: 'pointed', lights: [2,2], trim: 'cdbf9e', x: 4.5 },
    { t: 'window', mass: 9, edge: 1, y: 13, w: 2, h: 6.6, head: 'pointed', lights: [2,2], trim: 'cdbf9e', x: 4.5 },
    { t: 'window', mass: 9, edge: 1, y: 4.5, w: 2, h: 7, head: 'pointed', lights: [2,2], trim: 'cdbf9e', x: 8.5 },
    { t: 'window', mass: 9, edge: 1, y: 13, w: 2, h: 6.6, head: 'pointed', lights: [2,2], trim: 'cdbf9e', x: 8.5 },
    { t: 'window', mass: 9, edge: 1, y: 4.5, w: 2, h: 7, head: 'pointed', lights: [2,2], trim: 'cdbf9e', x: 12.5 },
    { t: 'window', mass: 9, edge: 1, y: 13, w: 2, h: 6.6, head: 'pointed', lights: [2,2], trim: 'cdbf9e', x: 12.5 },
    { t: 'window', mass: 9, edge: 1, y: 4.5, w: 2, h: 7, head: 'pointed', lights: [2,2], trim: 'cdbf9e', x: 16.5 },
    { t: 'window', mass: 9, edge: 1, y: 13, w: 2, h: 6.6, head: 'pointed', lights: [2,2], trim: 'cdbf9e', x: 16.5 },
    { t: 'rose', mass: 9, edge: 1, y: 24.6, r: 2.6, petals: 10 },
    { t: 'buttresses', mass: 9, edges: [1], bay: 6.4, w: 1.6, d: 1.4, h: 22, pinnacle: 5.5, n: 4 },
    { t: 'door', mass: 9, edge: 1, w: 3, h: 5, head: 'pointed', surround: 'arch', hood: true },
    { t: 'buttresses', mass: 10, edges: [3], bay: 5.6, w: 1.3, d: 1.1, h: 21, pinnacle: 5, n: 3 },
    { t: 'buttresses', mass: 11, edges: [1], bay: 5.6, w: 1.3, d: 1.1, h: 21, pinnacle: 5, n: 3 },
    { t: 'window', mass: 3, edge: 2, y: 6, w: 8.4, h: 14.5, head: 'pointed', lights: [7,4], trim: 'cdbf9e', rows: 4 },
    { t: 'buttresses', mass: 3, edges: [2], bay: 11, w: 1.8, d: 1.6, h: 23, pinnacle: 6, n: 2 },
    { t: 'buttresses', mass: 1, edges: [3], bay: 5.4, w: 1.1, d: 1.5, h: 11, pinnacle: 3 },
    { t: 'buttresses', mass: 2, edges: [1], bay: 5.4, w: 1.1, d: 1.5, h: 11, pinnacle: 3 },
    { t: 'buttresses', mass: 4, edges: [3], bay: 4.6, w: 1, d: 1.2, h: 11.5, pinnacle: 3 },
    { t: 'buttresses', mass: 5, edges: [1], bay: 4.6, w: 1, d: 1.2, h: 11.5, pinnacle: 3 },
    { t: 'rods', near: 1, color: 'bfaf8c', lines: [[[-11.888,13.2,7.076],[-6.888,18.6,7.041],0.35]] },
    { t: 'rods', near: 1, color: 'bfaf8c', lines: [[[10.111,13.2,6.923],[5.112,18.6,6.958],0.35]] },
    { t: 'rods', near: 1, color: 'bfaf8c', lines: [[[-11.85,13.2,12.476],[-6.85,18.6,12.441],0.35]] },
    { t: 'rods', near: 1, color: 'bfaf8c', lines: [[[10.149,13.2,12.323],[5.149,18.6,12.358],0.35]] },
    { t: 'rods', near: 1, color: 'bfaf8c', lines: [[[-11.813,13.2,17.876],[-6.813,18.6,17.841],0.35]] },
    { t: 'rods', near: 1, color: 'bfaf8c', lines: [[[10.187,13.2,17.723],[5.187,18.6,17.757],0.35]] },
    { t: 'rods', near: 1, color: 'bfaf8c', lines: [[[-11.775,13.2,23.276],[-6.775,18.6,23.241],0.35]] },
    { t: 'rods', near: 1, color: 'bfaf8c', lines: [[[10.225,13.2,23.122],[5.225,18.6,23.157],0.35]] },
    { t: 'rods', near: 1, color: 'bfaf8c', lines: [[[-11.737,13.2,28.676],[-6.737,18.6,28.641],0.35]] },
    { t: 'rods', near: 1, color: 'bfaf8c', lines: [[[10.262,13.2,28.522],[5.262,18.6,28.557],0.35]] },
    { t: 'rods', near: 1, color: 'bfaf8c', lines: [[[-11.7,13.2,34.076],[-6.7,18.6,34.041],0.35]] },
    { t: 'rods', near: 1, color: 'bfaf8c', lines: [[[10.3,13.2,33.922],[5.3,18.6,33.957],0.35]] },
    { t: 'rods', near: 1, color: 'bfaf8c', lines: [[[-11.662,13.2,39.476],[-6.662,18.6,39.441],0.35]] },
    { t: 'rods', near: 1, color: 'bfaf8c', lines: [[[10.338,13.2,39.322],[5.338,18.6,39.357],0.35]] },
    {
      t: 'turned',
      at: [-7.279,-48.957],
      layers: [[23,0.35],[24.35,0.35],[24.5,0.4725],[24.74,0.2975],[26,0.03]],
      color: 'bfaf8c',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [4.721,-49.041],
      layers: [[23,0.35],[24.35,0.35],[24.5,0.4725],[24.74,0.2975],[26,0.03]],
      color: 'bfaf8c',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-7.241,-43.557],
      layers: [[23,0.35],[24.35,0.35],[24.5,0.4725],[24.74,0.2975],[26,0.03]],
      color: 'bfaf8c',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [4.758,-43.641],
      layers: [[23,0.35],[24.35,0.35],[24.5,0.4725],[24.74,0.2975],[26,0.03]],
      color: 'bfaf8c',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-7.204,-38.157],
      layers: [[23,0.35],[24.35,0.35],[24.5,0.4725],[24.74,0.2975],[26,0.03]],
      color: 'bfaf8c',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [4.796,-38.241],
      layers: [[23,0.35],[24.35,0.35],[24.5,0.4725],[24.74,0.2975],[26,0.03]],
      color: 'bfaf8c',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-7.166,-32.758],
      layers: [[23,0.35],[24.35,0.35],[24.5,0.4725],[24.74,0.2975],[26,0.03]],
      color: 'bfaf8c',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [4.834,-32.841],
      layers: [[23,0.35],[24.35,0.35],[24.5,0.4725],[24.74,0.2975],[26,0.03]],
      color: 'bfaf8c',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-7.128,-27.358],
      layers: [[23,0.35],[24.35,0.35],[24.5,0.4725],[24.74,0.2975],[26,0.03]],
      color: 'bfaf8c',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [4.871,-27.441],
      layers: [[23,0.35],[24.35,0.35],[24.5,0.4725],[24.74,0.2975],[26,0.03]],
      color: 'bfaf8c',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-7.091,-21.958],
      layers: [[23,0.35],[24.35,0.35],[24.5,0.4725],[24.74,0.2975],[26,0.03]],
      color: 'bfaf8c',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [4.909,-22.042],
      layers: [[23,0.35],[24.35,0.35],[24.5,0.4725],[24.74,0.2975],[26,0.03]],
      color: 'bfaf8c',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-7.053,-16.558],
      layers: [[23,0.35],[24.35,0.35],[24.5,0.4725],[24.74,0.2975],[26,0.03]],
      color: 'bfaf8c',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [4.947,-16.642],
      layers: [[23,0.35],[24.35,0.35],[24.5,0.4725],[24.74,0.2975],[26,0.03]],
      color: 'bfaf8c',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-7.015,-11.158],
      layers: [[23,0.35],[24.35,0.35],[24.5,0.4725],[24.74,0.2975],[26,0.03]],
      color: 'bfaf8c',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [4.984,-11.242],
      layers: [[23,0.35],[24.35,0.35],[24.5,0.4725],[24.74,0.2975],[26,0.03]],
      color: 'bfaf8c',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-6.978,-5.758],
      layers: [[23,0.35],[24.35,0.35],[24.5,0.4725],[24.74,0.2975],[26,0.03]],
      color: 'bfaf8c',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [5.022,-5.842],
      layers: [[23,0.35],[24.35,0.35],[24.5,0.4725],[24.74,0.2975],[26,0.03]],
      color: 'bfaf8c',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-6.94,-0.358],
      layers: [[23,0.35],[24.35,0.35],[24.5,0.4725],[24.74,0.2975],[26,0.03]],
      color: 'bfaf8c',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [5.06,-0.442],
      layers: [[23,0.35],[24.35,0.35],[24.5,0.4725],[24.74,0.2975],[26,0.03]],
      color: 'bfaf8c',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-6.902,5.042],
      layers: [[23,0.35],[24.35,0.35],[24.5,0.4725],[24.74,0.2975],[26,0.03]],
      color: 'bfaf8c',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [5.098,4.958],
      layers: [[23,0.35],[24.35,0.35],[24.5,0.4725],[24.74,0.2975],[26,0.03]],
      color: 'bfaf8c',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-6.864,10.441],
      layers: [[23,0.35],[24.35,0.35],[24.5,0.4725],[24.74,0.2975],[26,0.03]],
      color: 'bfaf8c',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [5.135,10.358],
      layers: [[23,0.35],[24.35,0.35],[24.5,0.4725],[24.74,0.2975],[26,0.03]],
      color: 'bfaf8c',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-6.827,15.841],
      layers: [[23,0.35],[24.35,0.35],[24.5,0.4725],[24.74,0.2975],[26,0.03]],
      color: 'bfaf8c',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [5.173,15.758],
      layers: [[23,0.35],[24.35,0.35],[24.5,0.4725],[24.74,0.2975],[26,0.03]],
      color: 'bfaf8c',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-6.789,21.241],
      layers: [[23,0.35],[24.35,0.35],[24.5,0.4725],[24.74,0.2975],[26,0.03]],
      color: 'bfaf8c',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [5.211,21.157],
      layers: [[23,0.35],[24.35,0.35],[24.5,0.4725],[24.74,0.2975],[26,0.03]],
      color: 'bfaf8c',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-6.751,26.641],
      layers: [[23,0.35],[24.35,0.35],[24.5,0.4725],[24.74,0.2975],[26,0.03]],
      color: 'bfaf8c',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [5.248,26.557],
      layers: [[23,0.35],[24.35,0.35],[24.5,0.4725],[24.74,0.2975],[26,0.03]],
      color: 'bfaf8c',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-6.714,32.041],
      layers: [[23,0.35],[24.35,0.35],[24.5,0.4725],[24.74,0.2975],[26,0.03]],
      color: 'bfaf8c',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [5.286,31.957],
      layers: [[23,0.35],[24.35,0.35],[24.5,0.4725],[24.74,0.2975],[26,0.03]],
      color: 'bfaf8c',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-6.676,37.441],
      layers: [[23,0.35],[24.35,0.35],[24.5,0.4725],[24.74,0.2975],[26,0.03]],
      color: 'bfaf8c',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [5.324,37.357],
      layers: [[23,0.35],[24.35,0.35],[24.5,0.4725],[24.74,0.2975],[26,0.03]],
      color: 'bfaf8c',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-6.638,42.841],
      layers: [[23,0.35],[24.35,0.35],[24.5,0.4725],[24.74,0.2975],[26,0.03]],
      color: 'bfaf8c',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [5.361,42.757],
      layers: [[23,0.35],[24.35,0.35],[24.5,0.4725],[24.74,0.2975],[26,0.03]],
      color: 'bfaf8c',
      n: 4,
      near: 1
    },
    { t: 'window', mass: 0, edge: 0, y: 8, w: 7.4, h: 14, head: 'pointed', lights: [7,4], trim: 'cdbf9e', rows: 4 },
    { t: 'portal', mass: 0, edge: 0, w: 5.6, h: 6.2, d: 1, rise: 3, doorW: 3.2, doorH: 4.8, head: 'pointed' },
    {
      t: 'sheet',
      color: 'bfaf8c',
      faces: [
        [[-6.592,22.9,49.39],[5.407,22.9,49.307],[-0.593,31.5,49.349]],
        [[-6.599,22.9,48.49],[-0.599,31.5,48.449],[5.401,22.9,48.407]],
        [[-6.592,22.9,49.39],[-6.599,22.9,48.49],[5.401,22.9,48.407],[5.407,22.9,49.307]],
        [[5.407,22.9,49.307],[5.401,22.9,48.407],[-0.599,31.5,48.449],[-0.593,31.5,49.349]],
        [[-0.593,31.5,49.349],[-0.599,31.5,48.449],[-6.599,22.9,48.49],[-6.592,22.9,49.39]]
      ]
    },
    {
      t: 'turned',
      at: [-0.596,48.899],
      layers: [[31,0.4],[32.35,0.4],[32.5,0.54],[32.74,0.34],[34,0.03]],
      color: 'bfaf8c',
      n: 4,
      near: 1
    },
    {
      t: 'tower',
      at: [-9.402,48.06],
      w: 8.2,
      d: 8.6,
      h: 46,
      deg: -0.4,
      stages: [1.2,1,1,1.15],
      shrink: 0.98,
      belfry: { n: 2, w: 1.5, h: 0.74, head: 'pointed' },
      buttress: { w: 1.4, d: 1 },
      pinnacles: 7,
      top: 'crenel'
    },
    { t: 'window', at: [-9.371,52.46], y: 3, w: 2.6, h: 8.4, head: 'pointed', lights: [2,4], deg: -0.4, trim: 'cdbf9e' },
    {
      t: 'window',
      at: [-9.371,52.46],
      y: 14.5,
      w: 2.6,
      h: 8.4,
      head: 'pointed',
      lights: [2,4],
      deg: -0.4,
      trim: 'cdbf9e'
    },
    { t: 'window', at: [-9.371,52.46], y: 25, w: 2.6, h: 8.4, head: 'pointed', lights: [2,4], deg: -0.4, trim: 'cdbf9e' },
    {
      t: 'turned',
      at: [-9.43,43.96],
      layers: [[46,0.35],[47.98,0.35],[48.2,0.4725],[48.552,0.2975],[50.4,0.03]],
      color: 'bfaf8c',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-9.373,52.16],
      layers: [[46,0.35],[47.98,0.35],[48.2,0.4725],[48.552,0.2975],[50.4,0.03]],
      color: 'bfaf8c',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-13.302,48.087],
      layers: [[46,0.35],[47.98,0.35],[48.2,0.4725],[48.552,0.2975],[50.4,0.03]],
      color: 'bfaf8c',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [-5.502,48.033],
      layers: [[46,0.35],[47.98,0.35],[48.2,0.4725],[48.552,0.2975],[50.4,0.03]],
      color: 'bfaf8c',
      n: 4,
      near: 1
    },
    {
      t: 'tower',
      at: [8.198,47.937],
      w: 8.2,
      d: 8.6,
      h: 46,
      deg: -0.4,
      stages: [1.2,1,1,1.15],
      shrink: 0.98,
      belfry: { n: 2, w: 1.5, h: 0.74, head: 'pointed' },
      buttress: { w: 1.4, d: 1 },
      pinnacles: 7,
      top: 'crenel'
    },
    { t: 'window', at: [8.228,52.337], y: 3, w: 2.6, h: 8.4, head: 'pointed', lights: [2,4], deg: -0.4, trim: 'cdbf9e' },
    {
      t: 'window',
      at: [8.228,52.337],
      y: 14.5,
      w: 2.6,
      h: 8.4,
      head: 'pointed',
      lights: [2,4],
      deg: -0.4,
      trim: 'cdbf9e'
    },
    { t: 'window', at: [8.228,52.337], y: 25, w: 2.6, h: 8.4, head: 'pointed', lights: [2,4], deg: -0.4, trim: 'cdbf9e' },
    {
      t: 'turned',
      at: [8.169,43.837],
      layers: [[46,0.35],[47.98,0.35],[48.2,0.4725],[48.552,0.2975],[50.4,0.03]],
      color: 'bfaf8c',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [8.226,52.037],
      layers: [[46,0.35],[47.98,0.35],[48.2,0.4725],[48.552,0.2975],[50.4,0.03]],
      color: 'bfaf8c',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [4.298,47.964],
      layers: [[46,0.35],[47.98,0.35],[48.2,0.4725],[48.552,0.2975],[50.4,0.03]],
      color: 'bfaf8c',
      n: 4,
      near: 1
    },
    {
      t: 'turned',
      at: [12.098,47.91],
      layers: [[46,0.35],[47.98,0.35],[48.2,0.4725],[48.552,0.2975],[50.4,0.03]],
      color: 'bfaf8c',
      n: 4,
      near: 1
    }
  ],
  bury: 1.26
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
