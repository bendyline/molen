// Sostrup Castle: Sostrup Castle in Djursland, a sixteenth-century brick manor: a long four-storey south range under a steep orange tile roof with a stepped centre gable and clock, two wings round a court, stair towers in the inner corners, one with a copper spire, and a half-timbered wing end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sostrup_castle',
  title: 'Sostrup Castle',
  anchor: [10.82423498,56.49784735],
  heading: 28.61,
  description: 'Sostrup Castle in Djursland, a sixteenth-century brick manor: a long four-storey south range under a steep orange tile roof with a stepped centre gable and clock, two wings round a court, stair towers in the inner corners, one with a copper spire, and a half-timbered wing end.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  tone: { wall: 'a86448', trim: 'd8cfbc', roof: 'b05c38', base: '7a726a', door: '3a2c22' },
  mat: { wall: 'brick', roof: 'tile_flat', trim: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-0.025000000000000355,8.525,46.95,10.45,0] },
      h: 15,
      floors: [3.6,3.8,3.8,3.8],
      face: { style: 'arched', bay: 3.3, w: 1.1, h: 0.56, lights: [2,3], head: 'segment', frame: 'e8e4da', trim: 'c49a80' },
      courses: [1],
      cornice: 'simple',
      corniceColor: 'd8cfbc',
      base: { h: 0.9, color: '7a726a' },
      roof: { type: 'gable', pitch: 48, dir: 0, verge: 'coped', over: 0.15 }
    },
    {
      of: { rect: [-17.799999999999997,-4.1,11.2,16.2,0] },
      h: 14.6,
      floors: 4,
      face: { style: 'arched', bay: 3.3, w: 1.1, h: 0.56, lights: [2,3], head: 'segment', frame: 'e8e4da', trim: 'c49a80' },
      cornice: 'simple',
      base: { h: 0.9, color: '7a726a' },
      roof: { type: 'gable', pitch: 48, dir: 90, verge: 'coped', over: 0.15 },
      y: 0.02
    },
    {
      of: { rect: [18.375,-4.825,10.149999999999999,17.65,0] },
      h: 14.8,
      floors: 4,
      face: { style: 'arched', bay: 3.3, w: 1.1, h: 0.56, lights: [2,3], head: 'segment', frame: 'e8e4da', trim: 'c49a80' },
      cornice: 'simple',
      base: { h: 0.9, color: '7a726a' },
      roof: { type: 'gable', pitch: 48, dir: 90, verge: 'coped', over: 0.15 },
      y: 0.04
    },
    {
      of: { rect: [1.9000000000000001,12,11,4,0] },
      h: 17.4,
      floors: [3.6,3.8,3.8,3.8,2.4],
      face: { style: 'arched', bay: 2.6, w: 1.1, h: 0.56, lights: [2,3], head: 'segment', frame: 'e8e4da', trim: 'c49a80' },
      courses: [1,4],
      cornice: 'none',
      base: { h: 0.9, color: '7a726a' },
      roof: { type: 'gable', pitch: 45, dir: 90, verge: 'stepped' },
      y: 0.06
    },
    {
      of: { circle: [12.2,2.4,2.7,8,22.5] },
      h: 22,
      floors: 6,
      face: { style: 'arched', n: 1, w: 0.8, h: 0.5, edge: 0.1, frame: 'e8e4da' },
      cornice: 'corbel',
      corniceColor: 'd8cfbc',
      base: false,
      roof: { type: 'bell', rise: 5, color: '5e8c7a', finial: 'spire' },
      y: 0.08
    },
    {
      of: { circle: [-11.4,2.4,2.7,8,22.5] },
      h: 17,
      floors: 6,
      face: { style: 'arched', n: 1, w: 0.8, h: 0.5, edge: 0.1, frame: 'e8e4da' },
      cornice: 'corbel',
      corniceColor: 'd8cfbc',
      base: false,
      roof: { type: 'bell', rise: 4, color: '5e8c7a', finial: 'spire' },
      y: 0.1
    }
  ],
  parts: [
    { t: 'clock', at: [1.9,14.22], deg: 0, y: 18, r: 0.9 },
    { t: 'box', at: [1.9,21.9,12], size: [1.6,2,1.4], color: 'a86448' },
    { t: 'box', at: [1.9,23.9,12], size: [2,0.3,1.7], color: 'd8cfbc' },
    { t: 'door', mass: 3, edge: 0, w: 2.4, h: 3.6, head: 'round', hood: 'pediment', steps: 1, color: '3a2c22' },
    { t: 'dormers', mass: 0, edge: 1, n: 1, x: 9.5, w: 2, h: 1.8, in: 1, roof: 'round' },
    { t: 'dormers', mass: 0, edge: 1, n: 1, x: 37.5, w: 2, h: 1.8, in: 1, roof: 'round' },
    { t: 'box', at: [-17.8,0.2,-12.28], size: [11.2,0.22,0.1], color: '4a3428' },
    { t: 'box', at: [-17.8,3.8000000000000003,-12.28], size: [11.2,0.22,0.1], color: '4a3428' },
    { t: 'box', at: [-17.8,7.6000000000000005,-12.28], size: [11.2,0.22,0.1], color: '4a3428' },
    { t: 'box', at: [-17.8,11.399999999999999,-12.28], size: [11.2,0.22,0.1], color: '4a3428' },
    { t: 'box', at: [-17.8,14.799999999999999,-12.28], size: [11.2,0.22,0.1], color: '4a3428' },
    { t: 'box', at: [-23.25,0.9,-12.3], size: [0.2,13.9,0.1], color: '4a3428' },
    { t: 'box', at: [-21.69,0.9,-12.3], size: [0.2,13.9,0.1], color: '4a3428' },
    { t: 'box', at: [-20.13,0.9,-12.3], size: [0.2,13.9,0.1], color: '4a3428' },
    { t: 'box', at: [-18.57,0.9,-12.3], size: [0.2,13.9,0.1], color: '4a3428' },
    { t: 'box', at: [-17.009999999999998,0.9,-12.3], size: [0.2,13.9,0.1], color: '4a3428' },
    { t: 'box', at: [-15.45,0.9,-12.3], size: [0.2,13.9,0.1], color: '4a3428' },
    { t: 'box', at: [-13.89,0.9,-12.3], size: [0.2,13.9,0.1], color: '4a3428' },
    { t: 'box', at: [-12.33,0.9,-12.3], size: [0.2,13.9,0.1], color: '4a3428' },
    {
      t: 'chimneys',
      at: [[-19,8.5,23.2,1.1,1.1],[-9,8.5,23.2,1.1,1.1],[15,8.5,23.2,1.1,1.1],[21,8.5,23.2,1.1,1.1],[-17.8,-6,22,1,1],[18.4,-6,22.2,1,1]]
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
