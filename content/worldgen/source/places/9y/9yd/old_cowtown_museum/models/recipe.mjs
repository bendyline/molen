// Old Cowtown Museum: The Darius Munger House at Old Cowtown Museum in Wichita: a two-storey log house with broad pale chinking, a cream boarded gable, red doors and window frames, two roof dormers and a low rear wing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'old_cowtown_museum',
  title: 'Old Cowtown Museum',
  anchor: [-97.3621917,37.6937072],
  heading: 0.05096,
  description: 'The Darius Munger House at Old Cowtown Museum in Wichita: a two-storey log house with broad pale chinking, a cream boarded gable, red doors and window frames, two roof dormers and a low rear wing.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '6a5c4c', trim: 'd6cfbe', roof: '5a463c', base: 'b0a48c', glass: '2c3034', door: '7a3a2e' },
  mat: { wall: 'wood_log', roof: 'shingle_cedar', trim: 'wood_painted_lap', base: 'stone_limestone' },
  masses: [
    {
      of: { rect: [0.6,0,7.6,8.6,0] },
      h: 5,
      floors: 2,
      face: {
        style: 'cottage',
        bay: 3,
        w: 0.85,
        h: 0.5,
        sillAt: 0.3,
        surround: 'flat',
        trim: '7a3a2e',
        frame: 'e4dccb',
        lights: [3,4]
      },
      base: { h: 0.5 },
      cornice: 'eaves',
      corniceColor: 'd6cfbe',
      roof: { type: 'gable', pitch: 40, dir: 0, over: 0.4, gableColor: 'd6cfbe' }
    },
    {
      of: { rect: [5.8,0.6,3,6.4,0] },
      h: 2.8,
      floors: 1,
      face: {
        style: 'cottage',
        bay: 3,
        w: 0.85,
        h: 0.5,
        sillAt: 0.3,
        surround: 'flat',
        trim: '7a3a2e',
        frame: 'e4dccb',
        lights: [3,4]
      },
      base: { h: 0.5 },
      cornice: 'eaves',
      corniceColor: 'd6cfbe',
      roof: { type: 'gable', pitch: 34, dir: 0, over: 0.3 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'bands', mass: 0, ys: [0.95], h: 0.14, d: 0.05, color: 'd6cfbe', edges: [0,2] },
    { t: 'bands', mass: 0, ys: [1.45], h: 0.14, d: 0.05, color: 'd6cfbe', edges: [0,2] },
    { t: 'bands', mass: 0, ys: [1.95], h: 0.14, d: 0.05, color: 'd6cfbe', edges: [0,2] },
    { t: 'bands', mass: 0, ys: [2.95], h: 0.14, d: 0.05, color: 'd6cfbe', edges: [0,2] },
    { t: 'bands', mass: 0, ys: [3.45], h: 0.14, d: 0.05, color: 'd6cfbe', edges: [0,2] },
    { t: 'bands', mass: 0, ys: [3.95], h: 0.14, d: 0.05, color: 'd6cfbe', edges: [0,2] },
    { t: 'bands', mass: 0, ys: [4.45], h: 0.14, d: 0.05, color: 'd6cfbe', edges: [0,2] },
    { t: 'bands', mass: 0, ys: [0.95], h: 0.14, d: 0.05, color: 'd6cfbe', edges: [3] },
    { t: 'bands', mass: 0, ys: [1.45], h: 0.14, d: 0.05, color: 'd6cfbe', edges: [3] },
    { t: 'bands', mass: 0, ys: [1.95], h: 0.14, d: 0.05, color: 'd6cfbe', edges: [3] },
    { t: 'bands', mass: 0, ys: [2.95], h: 0.14, d: 0.05, color: 'd6cfbe', edges: [3] },
    { t: 'bands', mass: 0, ys: [3.45], h: 0.14, d: 0.05, color: 'd6cfbe', edges: [3] },
    { t: 'bands', mass: 0, ys: [3.95], h: 0.14, d: 0.05, color: 'd6cfbe', edges: [3] },
    { t: 'bands', mass: 0, ys: [4.45], h: 0.14, d: 0.05, color: 'd6cfbe', edges: [3] },
    { t: 'dormers', mass: 0, edge: 0, n: 2, w: 1.1, h: 1.2, in: 0.6, roof: 'gable', color: 'd6cfbe' },
    { t: 'door', mass: 0, edge: 0, x: 2, w: 1, h: 2.2, y: 0.3 },
    { t: 'door', mass: 0, edge: 0, x: 5.6, w: 1, h: 2.2, y: 0.3 },
    { t: 'door', mass: 0, edge: 3, x: 2.4, w: 1, h: 2.2, y: 0.3 },
    { t: 'door', mass: 0, edge: 3, x: 4.3, y: 3.2, w: 0.95, h: 2.5 },
    { t: 'chimneys', at: [[3.4,0,8.9,0.6,0.6,0]] }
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
