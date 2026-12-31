// Seven Oaks House Museum: Seven Oaks House in Winnipeg: a white log house with a two-storey main block under a steep shingled hip roof, a porch on slim white posts across the front and a low gabled wing at each end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'seven_oaks_house_museum',
  title: 'Seven Oaks House Museum',
  anchor: [-97.11681325,49.93023791],
  heading: -64.983,
  description: 'Seven Oaks House in Winnipeg: a white log house with a two-storey main block under a steep shingled hip roof, a porch on slim white posts across the front and a low gabled wing at each end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: 'e2e1da', trim: 'f0efe8', roof: '5e5750', base: 'b7b0a0', glass: '39444c', door: '33493c' },
  mat: { wall: 'wood_painted_lap', roof: 'shingle_cedar' },
  masses: [
    {
      of: { rect: [-1,-0.9,12,9.4,0] },
      h: 6,
      floors: [3.1,2.9],
      face: { style: 'cottage', bay: 2.2, w: 0.95, frame: 'f2f1ea', rows: { "1": { h: 0.55, sillAt: 0.2 } } },
      base: { h: 0.35 },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 33, over: 0.4 }
    },
    {
      of: { rect: [-9,0.3,4.2,10.8,0] },
      h: 2.9,
      face: { style: 'cottage', bay: 3, w: 1, frame: '3f6b52' },
      cornice: 'none',
      base: { h: 0.35 },
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.4, verge: 'board' }
    },
    {
      of: { rect: [8,-0.4,6,8.4,0] },
      h: 3,
      y: 0.02,
      face: { style: 'cottage', bay: 3, w: 1.2, frame: '3f6b52' },
      cornice: 'none',
      base: { h: 0.35 },
      roof: { type: 'gable', pitch: 38, dir: 0, over: 0.4, verge: 'board' }
    }
  ],
  parts: [
    {
      t: 'veranda',
      mass: 0,
      edge: 0,
      depth: 2.3,
      h: 2.6,
      bay: 2.3,
      r: 0.08,
      order: 'square',
      roof: 0.5,
      rise: 0.35,
      beam: 0.15,
      roofColor: '5e5750'
    },
    { t: 'door', mass: 0, edge: 0, w: 1.1, h: 2.3 },
    { t: 'dormers', mass: 0, edge: 0, n: 1, w: 1.1, h: 1, roof: 'gable' },
    { t: 'chimneys', at: [[-1,-0.9,10.4,0.7,0.7]], color: '8d6a58' }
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
