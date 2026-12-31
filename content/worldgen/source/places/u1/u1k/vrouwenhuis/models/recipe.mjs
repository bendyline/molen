// Vrouwenhuis: The narrow Melkmarkt house of the Vrouwenhuis in Zwolle: a white stone ground floor, red brick above with pale stone bands and blocks, three white gridded windows per floor and a stepped neck gable; lower almshouse ranges behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'vrouwenhuis',
  title: 'Vrouwenhuis',
  anchor: [6.08975048,52.51302483],
  heading: -70.253,
  description: 'The narrow Melkmarkt house of the Vrouwenhuis in Zwolle: a white stone ground floor, red brick above with pale stone bands and blocks, three white gridded windows per floor and a stepped neck gable; lower almshouse ranges behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  tone: { wall: '8c4c3a', roof: '4a4a50', trim: 'ece7da', base: '8a8478', glass: '2f3a42', door: '1f2a26', wall2: 'dcd8cc' },
  mat: { wall: 'brick', roof: 'tile_ceramic', wall2: 'stone_limestone' },
  masses: [
    {
      of: { rect: [16.45,-6,8.9,6,0] },
      h: 3.6,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'band',
      base: { h: 0.4, out: 0.05 },
      roof: { type: 'none' }
    },
    {
      of: { rect: [16.45,-6,8.9,6,0] },
      y: 3.6,
      h: 9.2,
      floors: [3.6,3.3,2.3],
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 46, over: 0.05, verge: 'none' }
    },
    {
      of: { rect: [-4.4,-3.9,32.6,9.6,0] },
      h: 7,
      floors: 2,
      face: { style: 'georgian', bay: 3.4, w: 1.2, h: 0.55 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 32, over: 0.3 }
    },
    {
      of: { rect: [-16.7,4.65,8,7.5,0] },
      h: 5.8,
      floors: 2,
      face: { style: 'georgian', bay: 3, w: 1.1, h: 0.55 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 38, dir: 90, over: 0.3 }
    },
    {
      of: { rect: [1.5,2.1,7.4,2.4,0] },
      h: 3.6,
      floors: 1,
      face: { style: 'arched', bay: 2.4, w: 1.4 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.4 }
    }
  ],
  parts: [
    {
      t: 'window',
      head: 'flat',
      mass: 1,
      edge: 1,
      u: 0.22,
      y: 0.6,
      w: 1.35,
      h: 2.6,
      lights: [3,5],
      frame: 'f2f0e8',
      surround: 'flat',
      trim: 'ece7da'
    },
    {
      t: 'window',
      head: 'flat',
      mass: 1,
      edge: 1,
      u: 0.22,
      y: 4.2,
      w: 1.35,
      h: 2.4,
      lights: [3,4],
      frame: 'f2f0e8',
      surround: 'flat',
      trim: 'ece7da'
    },
    {
      t: 'window',
      head: 'flat',
      mass: 1,
      edge: 1,
      u: 0.22,
      y: 7.6,
      w: 0.95,
      h: 1.2,
      lights: [2,2],
      frame: 'f2f0e8',
      surround: 'flat',
      trim: 'ece7da'
    },
    {
      t: 'window',
      head: 'flat',
      mass: 1,
      edge: 1,
      u: 0.5,
      y: 0.6,
      w: 1.35,
      h: 2.6,
      lights: [3,5],
      frame: 'f2f0e8',
      surround: 'flat',
      trim: 'ece7da'
    },
    {
      t: 'window',
      head: 'flat',
      mass: 1,
      edge: 1,
      u: 0.5,
      y: 4.2,
      w: 1.35,
      h: 2.4,
      lights: [3,4],
      frame: 'f2f0e8',
      surround: 'flat',
      trim: 'ece7da'
    },
    {
      t: 'window',
      head: 'flat',
      mass: 1,
      edge: 1,
      u: 0.5,
      y: 7.6,
      w: 0.95,
      h: 1.2,
      lights: [2,2],
      frame: 'f2f0e8',
      surround: 'flat',
      trim: 'ece7da'
    },
    {
      t: 'window',
      head: 'flat',
      mass: 1,
      edge: 1,
      u: 0.78,
      y: 0.6,
      w: 1.35,
      h: 2.6,
      lights: [3,5],
      frame: 'f2f0e8',
      surround: 'flat',
      trim: 'ece7da'
    },
    {
      t: 'window',
      head: 'flat',
      mass: 1,
      edge: 1,
      u: 0.78,
      y: 4.2,
      w: 1.35,
      h: 2.4,
      lights: [3,4],
      frame: 'f2f0e8',
      surround: 'flat',
      trim: 'ece7da'
    },
    {
      t: 'window',
      head: 'flat',
      mass: 1,
      edge: 1,
      u: 0.78,
      y: 7.6,
      w: 0.95,
      h: 1.2,
      lights: [2,2],
      frame: 'f2f0e8',
      surround: 'flat',
      trim: 'ece7da'
    },
    { t: 'bands', mass: 1, edge: 1, ys: [0.35,3.45,3.9,6.75,7.3,8.95], h: 0.18, out: 0.05, color: 'ece7da' },
    {
      t: 'front',
      mass: 1,
      edge: 1,
      shape: [[0,1],[0.34,0.82],[0.34,0.72],[0.52,0.72],[0.52,0.4],[0.76,0.4],[0.76,0.08],[1,0.08]],
      h: 4.6,
      thick: 0.45,
      out: 0.06,
      color: '8c4c3a',
      holes: []
    },
    { t: 'relief', mass: 1, edge: 1, u: 0.5, w: 1.3, y: 12.7, h: 0.16, d: 0.14, color: 'ece7da' },
    { t: 'relief', mass: 1, edge: 1, u: 0.5, w: 3.2, y: 10.7, h: 0.16, d: 0.14, color: 'ece7da' },
    { t: 'relief', mass: 1, edge: 1, u: 0.5, w: 4.6, y: 9.649999999999999, h: 0.16, d: 0.14, color: 'ece7da' },
    { t: 'door', mass: 0, edge: 1, u: 0.2, w: 1.3, h: 2.8, color: '1f2a26' },
    { t: 'window', head: 'flat', mass: 0, edge: 1, u: 0.52, y: 0.8, w: 1.35, h: 2.3, lights: [3,4], frame: 'f2f0e8' },
    { t: 'window', head: 'flat', mass: 0, edge: 1, u: 0.8, y: 0.8, w: 1.35, h: 2.3, lights: [3,4], frame: 'f2f0e8' }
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
