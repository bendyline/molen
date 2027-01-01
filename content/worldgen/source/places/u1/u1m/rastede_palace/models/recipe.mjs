// Rastede Palace: Schloss Rastede: a long cream classical house of three storeys with grey-green shutters under a low green metal hipped roof, a shallow pediment over the middle, a columned porch carrying a planted balcony and white chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'rastede_palace',
  title: 'Rastede Palace',
  anchor: [8.20191906,53.24238074],
  heading: -84.28940686,
  description: 'Schloss Rastede: a long cream classical house of three storeys with grey-green shutters under a low green metal hipped roof, a shallow pediment over the middle, a columned porch carrying a planted balcony and white chimneys.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'ddd3b8', trim: 'eee8d8', roof: '7f998c', base: 'b4ac9a', glass: '34404a', door: '5a5a50' },
  mat: { wall: 'plaster_lime', roof: 'metal_standing_seam', trim: 'plaster_lime', base: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-0.1,-1.9,38.7,12.4,0] },
      h: 11,
      floors: [4.2,4.2,2.6],
      face: {
        bay: 3.45,
        w: 1.15,
        h: 0.62,
        lights: [2,4],
        surround: 'flat',
        trim: 'eee8d8',
        frame: 'f4f1e8',
        edge: 0.5,
        rows: { "2": { h: 0.45, w: 1 } },
        shutters: { color: '7f8f80', kind: 'louvre' }
      },
      base: { h: 0.6 },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'eee8d8',
      roof: { type: 'hip', pitch: 27, over: 0.5 }
    },
    {
      of: { rect: [-0.2,4.55,11.6,0.9,0] },
      h: 11,
      floors: [4.2,4.2,2.6],
      face: {
        bay: 3.2,
        w: 1.15,
        h: 0.62,
        lights: [2,4],
        surround: 'flat',
        trim: 'eee8d8',
        frame: 'f4f1e8',
        edge: 0.5,
        rows: { "2": { h: 0.45, w: 1 } },
        shutters: { color: '7f8f80', kind: 'louvre' }
      },
      faces: { "1": 'blank', "3": 'blank' },
      base: { h: 0.6 },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'eee8d8',
      roof: { type: 'gable', pitch: 22, dir: 90, over: 0.3 },
      y: 0.02
    },
    {
      of: { rect: [-0.1,-8.3,11.9,0.8,0] },
      h: 11,
      floors: [4.2,4.2,2.6],
      face: {
        bay: 3.45,
        w: 1.15,
        h: 0.62,
        lights: [2,4],
        surround: 'flat',
        trim: 'eee8d8',
        frame: 'f4f1e8',
        edge: 0.5,
        rows: { "2": { h: 0.45, w: 1 } },
        shutters: { color: '7f8f80', kind: 'louvre' }
      },
      faces: { "1": 'blank', "3": 'blank' },
      cornice: 'classical',
      corniceColor: 'eee8d8',
      roof: { type: 'gable', pitch: 22, dir: 90, over: 0.3 },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'portico',
      mass: 1,
      edge: 0,
      w: 9.6,
      depth: 3.2,
      h: 3.9,
      n: 4,
      r: 0.24,
      ped: 0,
      order: 'doric',
      rail: true,
      y: 0
    },
    { t: 'box', at: [-0.2,4.4,7.95], size: [9.4,0.55,0.6], color: '5d7040', deg: 0, near: 1 },
    { t: 'box', at: [-18.28,1.55,4.36], size: [0.5,2.45,0.08], color: '6c7a68', deg: 0, near: 1 },
    { t: 'box', at: [-16.42,1.55,4.36], size: [0.5,2.45,0.08], color: '6c7a68', deg: 0, near: 1 },
    { t: 'box', at: [-18.28,5.75,4.36], size: [0.5,2.45,0.08], color: '6c7a68', deg: 0, near: 1 },
    { t: 'box', at: [-16.42,5.75,4.36], size: [0.5,2.45,0.08], color: '6c7a68', deg: 0, near: 1 },
    { t: 'box', at: [-14.83,1.55,4.36], size: [0.5,2.45,0.08], color: '6c7a68', deg: 0, near: 1 },
    { t: 'box', at: [-12.97,1.55,4.36], size: [0.5,2.45,0.08], color: '6c7a68', deg: 0, near: 1 },
    { t: 'box', at: [-14.83,5.75,4.36], size: [0.5,2.45,0.08], color: '6c7a68', deg: 0, near: 1 },
    { t: 'box', at: [-12.97,5.75,4.36], size: [0.5,2.45,0.08], color: '6c7a68', deg: 0, near: 1 },
    { t: 'box', at: [-11.379999999999999,1.55,4.36], size: [0.5,2.45,0.08], color: '6c7a68', deg: 0, near: 1 },
    { t: 'box', at: [-9.52,1.55,4.36], size: [0.5,2.45,0.08], color: '6c7a68', deg: 0, near: 1 },
    { t: 'box', at: [-11.379999999999999,5.75,4.36], size: [0.5,2.45,0.08], color: '6c7a68', deg: 0, near: 1 },
    { t: 'box', at: [-9.52,5.75,4.36], size: [0.5,2.45,0.08], color: '6c7a68', deg: 0, near: 1 },
    { t: 'box', at: [-7.93,1.55,4.36], size: [0.5,2.45,0.08], color: '6c7a68', deg: 0, near: 1 },
    { t: 'box', at: [-6.07,1.55,4.36], size: [0.5,2.45,0.08], color: '6c7a68', deg: 0, near: 1 },
    { t: 'box', at: [-7.93,5.75,4.36], size: [0.5,2.45,0.08], color: '6c7a68', deg: 0, near: 1 },
    { t: 'box', at: [-6.07,5.75,4.36], size: [0.5,2.45,0.08], color: '6c7a68', deg: 0, near: 1 },
    { t: 'box', at: [6.07,1.55,4.36], size: [0.5,2.45,0.08], color: '6c7a68', deg: 0, near: 1 },
    { t: 'box', at: [7.93,1.55,4.36], size: [0.5,2.45,0.08], color: '6c7a68', deg: 0, near: 1 },
    { t: 'box', at: [6.07,5.75,4.36], size: [0.5,2.45,0.08], color: '6c7a68', deg: 0, near: 1 },
    { t: 'box', at: [7.93,5.75,4.36], size: [0.5,2.45,0.08], color: '6c7a68', deg: 0, near: 1 },
    { t: 'box', at: [9.52,1.55,4.36], size: [0.5,2.45,0.08], color: '6c7a68', deg: 0, near: 1 },
    { t: 'box', at: [11.379999999999999,1.55,4.36], size: [0.5,2.45,0.08], color: '6c7a68', deg: 0, near: 1 },
    { t: 'box', at: [9.52,5.75,4.36], size: [0.5,2.45,0.08], color: '6c7a68', deg: 0, near: 1 },
    { t: 'box', at: [11.379999999999999,5.75,4.36], size: [0.5,2.45,0.08], color: '6c7a68', deg: 0, near: 1 },
    { t: 'box', at: [12.97,1.55,4.36], size: [0.5,2.45,0.08], color: '6c7a68', deg: 0, near: 1 },
    { t: 'box', at: [14.83,1.55,4.36], size: [0.5,2.45,0.08], color: '6c7a68', deg: 0, near: 1 },
    { t: 'box', at: [12.97,5.75,4.36], size: [0.5,2.45,0.08], color: '6c7a68', deg: 0, near: 1 },
    { t: 'box', at: [14.83,5.75,4.36], size: [0.5,2.45,0.08], color: '6c7a68', deg: 0, near: 1 },
    { t: 'box', at: [16.42,1.55,4.36], size: [0.5,2.45,0.08], color: '6c7a68', deg: 0, near: 1 },
    { t: 'box', at: [18.28,1.55,4.36], size: [0.5,2.45,0.08], color: '6c7a68', deg: 0, near: 1 },
    { t: 'box', at: [16.42,5.75,4.36], size: [0.5,2.45,0.08], color: '6c7a68', deg: 0, near: 1 },
    { t: 'box', at: [18.28,5.75,4.36], size: [0.5,2.45,0.08], color: '6c7a68', deg: 0, near: 1 },
    { t: 'box', at: [-0.2,12.9,-1.9], size: [3.4,1.1,2.4], color: '8a9a90', deg: 0 },
    { t: 'chimneys', at: [[-12,-0.5,15.8,1,1],[-6,-3.5,15.8,1,1],[6,-3.5,15.8,1,1],[12,-0.5,15.8,1,1]], color: 'eee8d8' },
    { t: 'rods', color: '6a6d70', lines: [[[-0.2,13.5,-1.9],[-0.2,19,-1.9],0.07]] },
    { t: 'door', mass: 1, edge: 0, w: 2, h: 3.2, head: 'round', surround: 'arch' }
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
