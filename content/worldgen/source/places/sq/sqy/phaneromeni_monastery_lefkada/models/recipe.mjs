// Phaneromeni Monastery, Lefkada: Whitewashed monastery with red tile roofs: two-storey wings with arched galleries round three sides of a garden court, the church with a small red-tiled dome in the middle and a white bell tower.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'phaneromeni_monastery_lefkada',
  title: 'Phaneromeni Monastery, Lefkada',
  anchor: [20.67843988,38.82582711],
  heading: 77.36663806,
  description: 'Whitewashed monastery with red tile roofs: two-storey wings with arched galleries round three sides of a garden court, the church with a small red-tiled dome in the middle and a white bell tower.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    { ring: [[3.52,25.39],[-3.54,24.99],[-4.16,32],[5.4,32.96],[5.69,28.49],[3.37,28.21]] },
    { ring: [[20.15,26.72],[5.97,26.17],[5.68,32.78],[19.86,33.33]] },
    { ring: [[-4,1.52],[-1.24,22.17],[9.38,20.5],[6.7,0.59]] }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'ece8dc', trim: '9a5040', roof: 'a5583f', base: 'b0a690', glass: '343b40', door: '6a3b28', wall2: 'e4dfd2' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [-19.9,0.4,11.4,59,0] },
      h: 6.2,
      floors: 2,
      face: { style: 'arched', bay: 3.6, w: 1.2, h: 0.5 },
      faces: { "1": { style: 'arched', bay: 2.9, w: 2, h: 0.68, sillAt: 0.14 } },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.6 }
    },
    {
      of: { rect: [-1,-21.6,49,13.6,-3.3] },
      h: 6.2,
      floors: 2,
      face: { style: 'arched', bay: 3.4, w: 1.3, h: 0.55 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.6 }
    },
    {
      of: { rect: [19.4,-0.6,9.4,29,-3] },
      h: 6.2,
      floors: 2,
      face: { style: 'arched', bay: 3.4, w: 1.3, h: 0.55 },
      faces: { "3": { style: 'arched', bay: 2.9, w: 2, h: 0.68, sillAt: 0.14 } },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.6 }
    },
    {
      of: { rect: [-10.8,26.8,7,8,0] },
      h: 5.6,
      floors: 2,
      face: { style: 'arched', bay: 3, w: 1 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.5 }
    },
    {
      of: 'plan',
      h: 4,
      floors: 1,
      face: { style: 'arched', bay: 3, w: 1 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.4 }
    },
    {
      of: 'plan:1',
      h: 6,
      floors: 2,
      face: { style: 'arched', bay: 3.2, w: 1 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 24, over: 0.4 }
    },
    {
      of: 'plan:2',
      h: 6.4,
      face: { style: 'arched', bay: 4.6, w: 1, h: 0.48, sillAt: 0.3 },
      cornice: 'eaves',
      base: { h: 0.8, out: 0.12, color: '9a5040' },
      roof: { type: 'gable', pitch: 26, over: 0.5, dir: 82 },
      y: 0.02
    },
    {
      of: { apse: [4,21.5,2.6,82,7,1] },
      h: 4.8,
      face: { style: 'arched', bay: 2, w: 0.6 },
      roof: { type: 'cone', rise: 1.6 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'door', mass: 6, edge: 3, w: 1.6, h: 2.8, hood: 'pediment' },
    {
      t: 'dome',
      at: [2.6,13],
      y: 7.2,
      r: 2.7,
      drum: 3.4,
      rise: 2.2,
      n: 8,
      wins: 8,
      shape: 'pointed',
      dome: 'a5583f',
      finial: 'cross'
    },
    {
      t: 'tower',
      at: [-8,3.5],
      w: 3.6,
      h: 11.5,
      stages: [1.6,1],
      belfry: { n: 1, w: 1.4, h: 0.66 },
      top: 'dome',
      topH: 1.8,
      topColor: 'a5583f',
      finial: 'cross'
    },
    { t: 'balcony', mass: 0, edge: 1, y: 3.1, depth: 0.9, w: 50, color: '5c3a28' },
    { t: 'balcony', mass: 2, edge: 3, y: 3.1, depth: 0.9, w: 25, color: '5c3a28' }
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
