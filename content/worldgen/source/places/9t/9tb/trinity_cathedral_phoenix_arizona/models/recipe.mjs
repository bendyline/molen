// Trinity Cathedral (Phoenix, Arizona): Trinity Cathedral (Phoenix, Arizona) — desert limestone church with a large west window and low aisle roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'trinity_cathedral_phoenix_arizona',
  title: 'Trinity Cathedral (Phoenix, Arizona)',
  anchor: [-112.0748512,33.4589703],
  heading: 180,
  description: 'Trinity Cathedral (Phoenix, Arizona) — desert limestone church with a large west window and low aisle roofs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: 'd9c39c', trim: 'e6d6b6', roof: 'ab5a42', base: 'b9a27c', glass: '3a4048', door: '5a3a26' },
  mat: { wall: 'stone_limestone', roof: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [33.8,-5.2,15.6,36.8,0] },
      h: 9.2,
      floors: 1,
      face: { style: 'romanesque', bay: 4.6, w: 1.3, h: 0.5, sillAt: 0.3 },
      faces: { "0": 'blank' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 34, dir: 90, verge: 'coped', over: 0.5 }
    },
    {
      of: { rect: [14.3,16.8,55,14.4,0] },
      h: 7,
      floors: 2,
      face: { style: 'arched', bay: 4.4, w: 1.4, rows: { "1": { head: 'flat', h: 0.46, surround: 'none' } } },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 24, over: 0.6 }
    },
    {
      of: { rect: [-6,-7.6,13.6,33.4,0] },
      h: 7,
      floors: 2,
      face: { style: 'arched', bay: 4.4, w: 1.4, rows: { "1": { head: 'flat', h: 0.46, surround: 'none' } } },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 24, dir: 90, over: 0.6 }
    },
    { of: { rect: [20,14,1,1,0] }, h: 3, hidden: true }
  ],
  parts: [
    {
      t: 'front',
      mass: 0,
      edge: 2,
      shape: [[0,1],[0.12,1],[0.12,0.93],[0.34,0.74],[0.34,0.68],[0.62,0.42],[0.62,0.36],[0.9,0.12],[1,0.12]],
      h: 7.6,
      thick: 0.7,
      out: 0.12,
      finial: 'cross',
      finialH: 1.7
    },
    { t: 'portal', mass: 0, edge: 2, w: 4.4, h: 4.6, d: 0.6, doorW: 2.2, doorH: 3.4, rise: 1.2 },
    { t: 'rose', mass: 0, edge: 2, y: 8.2, r: 1.5, petals: 8 },
    { t: 'buttresses', mass: 0, edges: [2], n: 1, w: 1.3, d: 1.1, h: 9.6, pinnacle: 1.6 },
    { t: 'arcade', mass: 0, edge: 3, depth: 3, h: 4, bay: 3.6, roofColor: 'ab5a42' },
    {
      t: 'tower',
      at: [23.2,14.8],
      w: 4.6,
      h: 17.5,
      stages: [2.3,1],
      shrink: 0.96,
      belfry: { n: 1, w: 1.5, h: 0.62 },
      top: 'gable',
      topH: 1.4,
      topDir: 0,
      topColor: 'ab5a42',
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
