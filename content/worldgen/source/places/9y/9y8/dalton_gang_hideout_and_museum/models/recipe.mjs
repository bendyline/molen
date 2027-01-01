// Dalton Gang Hideout and Museum: A small white clapboard cottage with green trim, a steep dark roof and a picket fence.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dalton_gang_hideout_and_museum',
  title: 'Dalton Gang Hideout and Museum',
  anchor: [-100.33709596,37.28096119],
  heading: -90,
  description: 'A small white clapboard cottage with green trim, a steep dark roof and a picket fence.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'e8e9e6', trim: '5f7866', base: 'b9b0a0', roof: '4c4643', glass: '333b42', door: 'e8e9e6' },
  mat: { wall: 'wood_painted_lap', roof: 'shingle_asphalt' },
  masses: [
    {
      of: { ring: [[1.6,-2.6],[-4.2,-2.6],[-4.2,2.05],[1.6,2.05]] },
      h: 3.5,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 2.3,
        w: 0.8,
        h: 0.72,
        sillAt: 0.14,
        lights: [1,2],
        surround: 'lintel',
        trim: '5f7866',
        frame: '5f7866'
      },
      base: { h: 0.35, out: 0.06 },
      cornice: 'eaves',
      corniceColor: '5f7866',
      quoins: false,
      roof: { type: 'gable', pitch: 37, dir: 0, over: 0.28, verge: 'board' }
    },
    {
      of: { ring: [[4.1,-2.4],[1.6,-2.4],[1.6,2.7],[4.1,2.7]] },
      h: 3.25,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 2.4,
        w: 0.8,
        h: 0.72,
        sillAt: 0.14,
        lights: [1,2],
        surround: 'lintel',
        trim: '5f7866',
        frame: '5f7866'
      },
      base: { h: 0.35, out: 0.06 },
      cornice: 'eaves',
      corniceColor: '5f7866',
      roof: { type: 'flat', parapet: 0.12 }
    },
    {
      of: { ring: [[1.62,-0.3],[-0.55,-0.3],[-0.55,2.1],[1.62,2.1]] },
      h: 3.53,
      floors: 1,
      y: 0.02,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 45, dir: 90, over: 0.2, verge: 'board' }
    }
  ],
  parts: [
    {
      t: 'door',
      mass: 0,
      edge: 2,
      u: 0.82,
      w: 0.95,
      h: 2.45,
      steps: 2,
      color: 'dcdfda',
      surround: 'flat',
      lights: [1,2]
    },
    { t: 'canopy', mass: 0, edge: 2, u: 0.82, w: 1.7, depth: 0.65, y: 2.85 },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'e4e6e2',
      at: [[1.75,3.36,2.62,0.07,0.55,0.07],[2,3.36,2.62,0.07,0.55,0.07],[2.25,3.36,2.62,0.07,0.55,0.07],[2.5,3.36,2.62,0.07,0.55,0.07],[2.75,3.36,2.62,0.07,0.55,0.07],[3,3.36,2.62,0.07,0.55,0.07],[3.25,3.36,2.62,0.07,0.55,0.07],[3.5,3.36,2.62,0.07,0.55,0.07],[3.75,3.36,2.62,0.07,0.55,0.07],[4,3.36,2.62,0.07,0.55,0.07]],
      near: 2
    },
    { t: 'boxes', slot: 'trim', color: 'e4e6e2', at: [[2.87,3.91,2.62,2.4,0.09,0.1]], near: 1 },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'f0f0ec',
      at: [[-4.2,0,3.9,0.09,0.95,0.05],[-3.88,0,3.9,0.09,0.95,0.05],[-3.56,0,3.9,0.09,0.95,0.05],[-3.24,0,3.9,0.09,0.95,0.05],[-2.92,0,3.9,0.09,0.95,0.05],[-2.6,0,3.9,0.09,0.95,0.05],[-2.28,0,3.9,0.09,0.95,0.05],[-1.96,0,3.9,0.09,0.95,0.05],[-1.64,0,3.9,0.09,0.95,0.05],[-1.32,0,3.9,0.09,0.95,0.05],[-1,0,3.9,0.09,0.95,0.05],[-0.68,0,3.9,0.09,0.95,0.05],[-0.36,0,3.9,0.09,0.95,0.05],[-0.04,0,3.9,0.09,0.95,0.05],[0.28,0,3.9,0.09,0.95,0.05],[1.56,0,3.9,0.09,0.95,0.05],[1.88,0,3.9,0.09,0.95,0.05],[2.2,0,3.9,0.09,0.95,0.05],[2.52,0,3.9,0.09,0.95,0.05],[2.84,0,3.9,0.09,0.95,0.05],[3.16,0,3.9,0.09,0.95,0.05],[3.48,0,3.9,0.09,0.95,0.05],[3.8,0,3.9,0.09,0.95,0.05],[4.12,0,3.9,0.09,0.95,0.05]],
      near: 2
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'e8e8e4',
      at: [[-1.95,0.62,3.87,4.5,0.09,0.04],[2.85,0.62,3.87,2.8,0.09,0.04],[-1.95,0.22,3.87,4.5,0.09,0.04],[2.85,0.22,3.87,2.8,0.09,0.04]],
      near: 1
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: '5f7866',
      at: [[-4.22,0.3,2.06,0.16,3.2,0.16],[1.6,0.3,2.06,0.16,3.2,0.16],[4.1,0.3,2.71,0.16,2.95,0.16],[-4.22,0.3,-2.6,0.16,3.2,0.16]]
    },
    { t: 'chimneys', at: [[-1.8,-0.8,6,0.5,0.5]] }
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
