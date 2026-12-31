// Huber Mansion: Huber Mansion on the Bosphorus at Yeniköy: a white wooden mansion with red tiled roofs, a pointed central gable with a great arched window, a turret under a grey onion dome and a corner tower, above a long white quay wall.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'huber_mansion',
  title: 'Huber Mansion',
  anchor: [29.06206936,41.13412259],
  heading: 62.176,
  description: 'Huber Mansion on the Bosphorus at Yeniköy: a white wooden mansion with red tiled roofs, a pointed central gable with a great arched window, a turret under a grey onion dome and a corner tower, above a long white quay wall.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'f1eee4', trim: 'e2ddd0', roof: 'b0543d', base: 'cfc9bb', glass: '39444e', door: '34463c', metal: '6b7682' },
  mat: { wall: 'wood_painted_lap', roof: 'tile_ceramic', trim: 'stone_limestone', base: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-11,-0.5,18,15,0] },
      h: 12,
      floors: [4.4,4,3.6],
      face: { style: 'classical', bay: 2.7, w: 1, h: 0.66, lights: [2,3], frame: 'f1eee4', trim: 'dad5c8' },
      base: { h: 0.6 },
      courses: true,
      cornice: 'classical',
      corniceColor: 'f1eee4',
      roof: { type: 'hip', pitch: 28, over: 0.6 }
    },
    {
      of: { rect: [9.5,0.5,23,13,0] },
      h: 10.5,
      floors: [3.8,3.6,3.1],
      face: { style: 'classical', bay: 2.7, w: 1, h: 0.66, lights: [2,3], frame: 'f1eee4', trim: 'dad5c8' },
      base: { h: 0.6 },
      courses: true,
      cornice: 'classical',
      corniceColor: 'f1eee4',
      roof: { type: 'hip', pitch: 28, over: 0.6 },
      y: 0.02
    },
    {
      of: { rect: [9.5,2.7,11,11.4,0] },
      h: 11.2,
      floors: [4,3.8,3.4],
      face: { style: 'classical', bay: 2.7, w: 1, h: 0.66, lights: [2,3], frame: 'f1eee4', trim: 'dad5c8' },
      base: { h: 0.6 },
      courses: true,
      cornice: 'simple',
      corniceColor: 'f1eee4',
      roof: { type: 'gable', pitch: 42, dir: 90, gableColor: 'f1eee4', over: 0.6, verge: 'board' },
      y: 0.02
    },
    {
      of: { circle: [-2.2,6.6,2.3,8,22.5] },
      h: 13,
      floors: [4.4,4,3,1.6],
      face: { style: 'classical', bay: 1.5, w: 0.7, h: 0.66, lights: [2,3], frame: 'f1eee4', trim: 'dad5c8' },
      base: { h: 0.6 },
      courses: true,
      cornice: 'classical',
      corniceColor: 'f1eee4',
      roof: { type: 'onion', rise: 3.6, color: '6b7682', finial: 'spire' },
      y: 0.02
    },
    {
      of: { circle: [-19,6.6,2.2,8,22.5] },
      h: 14.2,
      floors: [4.4,4,3.6,2.2],
      face: { style: 'classical', bay: 1.5, w: 0.7, h: 0.66, lights: [2,3], frame: 'f1eee4', trim: 'dad5c8' },
      base: { h: 0.6 },
      courses: true,
      cornice: 'classical',
      corniceColor: 'f1eee4',
      roof: { type: 'dome', rise: 1.8, color: 'e8e3d6', finial: 'ball' },
      y: 0.02
    }
  ],
  parts: [
    { t: 'window', mass: 2, edge: 0, y: 11.2, w: 3.4, h: 3.2, head: 'round' },
    { t: 'bay', mass: 2, edge: 0, w: 6, depth: 1, y: 3.8, h: 7, floors: 2, shape: 'box', roof: 'flat' },
    { t: 'door', mass: 2, edge: 0, w: 2, h: 3 },
    { t: 'turned', at: [5,8], n: 8, slot: 'trim', layers: [[11.2,0.45],[14.4,0.4],[14.6,0.7],[15.4,0.45],[16,0.04]] },
    { t: 'turned', at: [14,8], n: 8, slot: 'trim', layers: [[11.2,0.45],[14.4,0.4],[14.6,0.7],[15.4,0.45],[16,0.04]] },
    { t: 'chimneys', at: [[-14,0,17,1,1,0],[-8,-2,17,1,1,0],[18,0,14,1,1,0]] },
    { t: 'box', at: [0,0,12.2], size: [48,2.4,0.7], slot: 'base' },
    { t: 'box', at: [0,2.4,12.2], size: [48.4,0.25,1], slot: 'trim' },
    { t: 'box', near: 1, at: [-24,0,12.65], size: [0.6,2.3,0.2], slot: 'trim' },
    { t: 'box', near: 1, at: [-21,0,12.65], size: [0.6,2.3,0.2], slot: 'trim' },
    { t: 'box', near: 1, at: [-18,0,12.65], size: [0.6,2.3,0.2], slot: 'trim' },
    { t: 'box', near: 1, at: [-15,0,12.65], size: [0.6,2.3,0.2], slot: 'trim' },
    { t: 'box', near: 1, at: [-12,0,12.65], size: [0.6,2.3,0.2], slot: 'trim' },
    { t: 'box', near: 1, at: [-9,0,12.65], size: [0.6,2.3,0.2], slot: 'trim' },
    { t: 'box', near: 1, at: [-6,0,12.65], size: [0.6,2.3,0.2], slot: 'trim' },
    { t: 'box', near: 1, at: [-3,0,12.65], size: [0.6,2.3,0.2], slot: 'trim' },
    { t: 'box', near: 1, at: [0,0,12.65], size: [0.6,2.3,0.2], slot: 'trim' },
    { t: 'box', near: 1, at: [3,0,12.65], size: [0.6,2.3,0.2], slot: 'trim' },
    { t: 'box', near: 1, at: [6,0,12.65], size: [0.6,2.3,0.2], slot: 'trim' },
    { t: 'box', near: 1, at: [9,0,12.65], size: [0.6,2.3,0.2], slot: 'trim' },
    { t: 'box', near: 1, at: [12,0,12.65], size: [0.6,2.3,0.2], slot: 'trim' },
    { t: 'box', near: 1, at: [15,0,12.65], size: [0.6,2.3,0.2], slot: 'trim' },
    { t: 'box', near: 1, at: [18,0,12.65], size: [0.6,2.3,0.2], slot: 'trim' },
    { t: 'box', near: 1, at: [21,0,12.65], size: [0.6,2.3,0.2], slot: 'trim' },
    { t: 'box', near: 1, at: [24,0,12.65], size: [0.6,2.3,0.2], slot: 'trim' },
    { t: 'box', near: 2, at: [-23.5,2.65,12.2], size: [0.2,0.7,0.2], slot: 'trim' },
    { t: 'box', near: 2, at: [-22.5,2.65,12.2], size: [0.2,0.7,0.2], slot: 'trim' },
    { t: 'box', near: 2, at: [-21.5,2.65,12.2], size: [0.2,0.7,0.2], slot: 'trim' },
    { t: 'box', near: 2, at: [-20.5,2.65,12.2], size: [0.2,0.7,0.2], slot: 'trim' },
    { t: 'box', near: 2, at: [-19.5,2.65,12.2], size: [0.2,0.7,0.2], slot: 'trim' },
    { t: 'box', near: 2, at: [-18.5,2.65,12.2], size: [0.2,0.7,0.2], slot: 'trim' },
    { t: 'box', near: 2, at: [-17.5,2.65,12.2], size: [0.2,0.7,0.2], slot: 'trim' },
    { t: 'box', near: 2, at: [-16.5,2.65,12.2], size: [0.2,0.7,0.2], slot: 'trim' },
    { t: 'box', near: 2, at: [-15.5,2.65,12.2], size: [0.2,0.7,0.2], slot: 'trim' },
    { t: 'box', near: 2, at: [-14.5,2.65,12.2], size: [0.2,0.7,0.2], slot: 'trim' },
    { t: 'box', near: 2, at: [-13.5,2.65,12.2], size: [0.2,0.7,0.2], slot: 'trim' },
    { t: 'box', near: 2, at: [-12.5,2.65,12.2], size: [0.2,0.7,0.2], slot: 'trim' },
    { t: 'box', near: 2, at: [-11.5,2.65,12.2], size: [0.2,0.7,0.2], slot: 'trim' },
    { t: 'box', near: 2, at: [-10.5,2.65,12.2], size: [0.2,0.7,0.2], slot: 'trim' },
    { t: 'box', near: 2, at: [-9.5,2.65,12.2], size: [0.2,0.7,0.2], slot: 'trim' },
    { t: 'box', near: 2, at: [-8.5,2.65,12.2], size: [0.2,0.7,0.2], slot: 'trim' },
    { t: 'box', near: 2, at: [-7.5,2.65,12.2], size: [0.2,0.7,0.2], slot: 'trim' },
    { t: 'box', near: 2, at: [-6.5,2.65,12.2], size: [0.2,0.7,0.2], slot: 'trim' },
    { t: 'box', near: 2, at: [-5.5,2.65,12.2], size: [0.2,0.7,0.2], slot: 'trim' },
    { t: 'box', near: 2, at: [-4.5,2.65,12.2], size: [0.2,0.7,0.2], slot: 'trim' },
    { t: 'box', near: 2, at: [-3.5,2.65,12.2], size: [0.2,0.7,0.2], slot: 'trim' },
    { t: 'box', near: 2, at: [-2.5,2.65,12.2], size: [0.2,0.7,0.2], slot: 'trim' },
    { t: 'box', near: 2, at: [-1.5,2.65,12.2], size: [0.2,0.7,0.2], slot: 'trim' },
    { t: 'box', near: 2, at: [-0.5,2.65,12.2], size: [0.2,0.7,0.2], slot: 'trim' },
    { t: 'box', near: 2, at: [0.5,2.65,12.2], size: [0.2,0.7,0.2], slot: 'trim' },
    { t: 'box', near: 2, at: [1.5,2.65,12.2], size: [0.2,0.7,0.2], slot: 'trim' },
    { t: 'box', near: 2, at: [2.5,2.65,12.2], size: [0.2,0.7,0.2], slot: 'trim' },
    { t: 'box', near: 2, at: [3.5,2.65,12.2], size: [0.2,0.7,0.2], slot: 'trim' },
    { t: 'box', near: 2, at: [4.5,2.65,12.2], size: [0.2,0.7,0.2], slot: 'trim' },
    { t: 'box', near: 2, at: [5.5,2.65,12.2], size: [0.2,0.7,0.2], slot: 'trim' },
    { t: 'box', near: 2, at: [6.5,2.65,12.2], size: [0.2,0.7,0.2], slot: 'trim' },
    { t: 'box', near: 2, at: [7.5,2.65,12.2], size: [0.2,0.7,0.2], slot: 'trim' },
    { t: 'box', near: 2, at: [8.5,2.65,12.2], size: [0.2,0.7,0.2], slot: 'trim' },
    { t: 'box', near: 2, at: [9.5,2.65,12.2], size: [0.2,0.7,0.2], slot: 'trim' },
    { t: 'box', near: 2, at: [10.5,2.65,12.2], size: [0.2,0.7,0.2], slot: 'trim' },
    { t: 'box', near: 2, at: [11.5,2.65,12.2], size: [0.2,0.7,0.2], slot: 'trim' },
    { t: 'box', near: 2, at: [12.5,2.65,12.2], size: [0.2,0.7,0.2], slot: 'trim' },
    { t: 'box', near: 2, at: [13.5,2.65,12.2], size: [0.2,0.7,0.2], slot: 'trim' },
    { t: 'box', near: 2, at: [14.5,2.65,12.2], size: [0.2,0.7,0.2], slot: 'trim' },
    { t: 'box', near: 2, at: [15.5,2.65,12.2], size: [0.2,0.7,0.2], slot: 'trim' },
    { t: 'box', near: 2, at: [16.5,2.65,12.2], size: [0.2,0.7,0.2], slot: 'trim' },
    { t: 'box', near: 2, at: [17.5,2.65,12.2], size: [0.2,0.7,0.2], slot: 'trim' },
    { t: 'box', near: 2, at: [18.5,2.65,12.2], size: [0.2,0.7,0.2], slot: 'trim' },
    { t: 'box', near: 2, at: [19.5,2.65,12.2], size: [0.2,0.7,0.2], slot: 'trim' },
    { t: 'box', near: 2, at: [20.5,2.65,12.2], size: [0.2,0.7,0.2], slot: 'trim' },
    { t: 'box', near: 2, at: [21.5,2.65,12.2], size: [0.2,0.7,0.2], slot: 'trim' },
    { t: 'box', near: 2, at: [22.5,2.65,12.2], size: [0.2,0.7,0.2], slot: 'trim' },
    { t: 'box', near: 2, at: [23.5,2.65,12.2], size: [0.2,0.7,0.2], slot: 'trim' },
    { t: 'box', near: 1, at: [0,3.35,12.2], size: [48,0.16,0.34], slot: 'trim' }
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
