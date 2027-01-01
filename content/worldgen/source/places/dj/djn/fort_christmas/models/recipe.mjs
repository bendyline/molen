// Fort Christmas: Fort Christmas: a full-size copy of the log fort of 1837. A square stockade of pointed posts has a two-storey blockhouse at two opposite corners; the upper storey of each juts out all round and carries a shingled hipped roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_christmas',
  title: 'Fort Christmas',
  anchor: [-81.0215358,28.56227754],
  heading: 0,
  description: 'Fort Christmas: a full-size copy of the log fort of 1837. A square stockade of pointed posts has a two-storey blockhouse at two opposite corners; the upper storey of each juts out all round and carries a shingled hipped roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '6a4b38', wall2: 'b39c7c', trim: 'cfc8b8', base: '8f897c', roof: '7d746a', glass: '241d19', door: '4c352a' },
  mat: { wall: 'wood_log', wall2: 'wood_vertical', trim: 'plaster_lime', roof: 'shingle_cedar', base: 'stone_ashlar' },
  masses: [
    {
      of: { rect: [-12.9,13,7.2,7.2,0] },
      y: 0.02,
      h: 3,
      floors: 1,
      color: '8a7461',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-12.9,13,9.4,9.2,0] },
      y: 3,
      h: 3.1,
      floors: 1,
      color: '6a4b38',
      face: { style: 'slits', bay: 2.3, w: 0.5, h: 0.18, sillAt: 0.44 },
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 31, over: 0.6, trim: '4c352a' }
    },
    {
      of: { rect: [12.1,-12.8,7.2,7.2,0] },
      y: 0.02,
      h: 3,
      floors: 1,
      color: '8a7461',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [12.1,-12.8,9.4,9.2,0] },
      y: 3,
      h: 3.1,
      floors: 1,
      color: '6a4b38',
      face: { style: 'slits', bay: 2.3, w: 0.5, h: 0.18, sillAt: 0.44 },
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 31, over: 0.6, trim: '4c352a' }
    },
    {
      of: { rect: [-4,-8.6,9,5.4,0] },
      y: 0.02,
      h: 2.8,
      floors: 1,
      color: '7a5a44',
      face: { style: 'cottage', bay: 3.6, w: 0.9 },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 34, over: 0.6, trim: '4c352a', gableColor: '7a5a44' }
    },
    {
      of: { rect: [5.6,6.6,5,4.4,0] },
      y: 0.02,
      h: 2.4,
      floors: 1,
      color: '7a5a44',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 36, over: 0.5, trim: '4c352a', gableColor: '7a5a44' }
    }
  ],
  parts: [
    {
      t: 'wall',
      path: [[-13,-12.4],[-13,9.5]],
      thick: 0.24,
      h: 3.5,
      slot: 'wall2',
      color: 'b39c7c',
      crenel: { w: 0.26, gap: 0.05, h: 0.35, style: 'pointed' }
    },
    {
      t: 'wall',
      path: [[-9.4,11.85],[10.6,11.7],[10.5,-9.3]],
      thick: 0.24,
      h: 3.5,
      slot: 'wall2',
      color: 'b39c7c',
      crenel: { w: 0.26, gap: 0.05, h: 0.35, style: 'pointed' }
    },
    {
      t: 'wall',
      path: [[8.6,-12.7],[-13,-12.4]],
      thick: 0.24,
      h: 3.5,
      slot: 'wall2',
      color: 'b39c7c',
      crenel: { w: 0.26, gap: 0.05, h: 0.35, style: 'pointed' }
    },
    {
      t: 'boxes',
      slot: 'wall2',
      color: '8f7a5e',
      at: [[-13.05,1.1,-2,0.4,0.2,20,0],[-13.05,2.4,-2,0.4,0.2,20,0],[1.2,1.1,11.8,18.6,0.2,0.4,0],[1.2,2.4,11.8,18.6,0.2,0.4,0]],
      near: 1
    },
    { t: 'boxes', slot: 'wall2', color: '7a6249', at: [[0,0,11.8,3.6,3.7,0.5,0]] },
    { t: 'bands', mass: 0, edges: 'all', ys: [0.4,0.82,1.24,1.66,2.08,2.5], color: 'cfc8b8', h: 0.1, d: 0.05, near: 1 },
    { t: 'bands', mass: 2, edges: 'all', ys: [0.4,0.82,1.24,1.66,2.08,2.5], color: 'cfc8b8', h: 0.1, d: 0.05, near: 1 },
    { t: 'bands', mass: 1, edges: 'all', ys: [0.3,0.72,1.14,1.56,1.98,2.4], color: 'cfc8b8', h: 0.1, d: 0.05, near: 1 },
    { t: 'bands', mass: 3, edges: 'all', ys: [0.3,0.72,1.14,1.56,1.98,2.4], color: 'cfc8b8', h: 0.1, d: 0.05, near: 1 },
    {
      t: 'rods',
      near: 2,
      color: '8a6244',
      lines: [
        [[-16.4,2.9,8],[-16.4,2.9,18],0.17],
        [[-18,2.9,9.5],[-7.800000000000001,2.9,9.5],0.15],
        [[-15.52,2.9,8],[-15.52,2.9,18],0.17],
        [[-18,2.9,10.38],[-7.800000000000001,2.9,10.38],0.15],
        [[-14.65,2.9,8],[-14.65,2.9,18],0.17],
        [[-18,2.9,11.25],[-7.800000000000001,2.9,11.25],0.15],
        [[-13.77,2.9,8],[-13.77,2.9,18],0.17],
        [[-18,2.9,12.13],[-7.800000000000001,2.9,12.13],0.15],
        [[-12.9,2.9,8],[-12.9,2.9,18],0.17],
        [[-18,2.9,13],[-7.800000000000001,2.9,13],0.15],
        [[-12.02,2.9,8],[-12.02,2.9,18],0.17],
        [[-18,2.9,13.88],[-7.800000000000001,2.9,13.88],0.15],
        [[-11.15,2.9,8],[-11.15,2.9,18],0.17],
        [[-18,2.9,14.75],[-7.800000000000001,2.9,14.75],0.15],
        [[-10.27,2.9,8],[-10.27,2.9,18],0.17],
        [[-18,2.9,15.63],[-7.800000000000001,2.9,15.63],0.15],
        [[-9.4,2.9,8],[-9.4,2.9,18],0.17],
        [[-18,2.9,16.5],[-7.800000000000001,2.9,16.5],0.15]
      ]
    },
    {
      t: 'rods',
      near: 2,
      color: '8a6244',
      lines: [
        [[8.6,2.9,-17.8],[8.6,2.9,-7.800000000000001],0.17],
        [[7,2.9,-16.3],[17.2,2.9,-16.3],0.15],
        [[9.48,2.9,-17.8],[9.48,2.9,-7.800000000000001],0.17],
        [[7,2.9,-15.42],[17.2,2.9,-15.42],0.15],
        [[10.35,2.9,-17.8],[10.35,2.9,-7.800000000000001],0.17],
        [[7,2.9,-14.55],[17.2,2.9,-14.55],0.15],
        [[11.23,2.9,-17.8],[11.23,2.9,-7.800000000000001],0.17],
        [[7,2.9,-13.67],[17.2,2.9,-13.67],0.15],
        [[12.1,2.9,-17.8],[12.1,2.9,-7.800000000000001],0.17],
        [[7,2.9,-12.8],[17.2,2.9,-12.8],0.15],
        [[12.98,2.9,-17.8],[12.98,2.9,-7.800000000000001],0.17],
        [[7,2.9,-11.92],[17.2,2.9,-11.92],0.15],
        [[13.85,2.9,-17.8],[13.85,2.9,-7.800000000000001],0.17],
        [[7,2.9,-11.05],[17.2,2.9,-11.05],0.15],
        [[14.73,2.9,-17.8],[14.73,2.9,-7.800000000000001],0.17],
        [[7,2.9,-10.18],[17.2,2.9,-10.18],0.15],
        [[15.6,2.9,-17.8],[15.6,2.9,-7.800000000000001],0.17],
        [[7,2.9,-9.3],[17.2,2.9,-9.3],0.15]
      ]
    },
    { t: 'door', mass: 0, edge: 1, u: 0.4, w: 1.1, h: 2 },
    { t: 'door', mass: 4, edge: 0, w: 1, h: 2 },
    { t: 'turned', at: [-12.9,13], slot: 'trim', n: 6, color: '6f675e', layers: [[8.6,0.22],[9.2,0.2]], near: 2 }
  ],
  bury: 0.97
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
