// Twickel Castle: Moated brick Renaissance castle with sandstone bands, a carved sandstone entrance bay under an ornamented gable, a square tower with a steep pyramid roof, a slimmer spired turret and dark slate roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'twickel_castle',
  title: 'Twickel Castle',
  anchor: [6.71492441,52.26637497],
  heading: 71.56505118,
  description: 'Moated brick Renaissance castle with sandstone bands, a carved sandstone entrance bay under an ornamented gable, a square tower with a steep pyramid roof, a slimmer spired turret and dark slate roofs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '98573f', trim: 'd9ceb4', roof: '4c525c', base: '8a7a66', glass: '2e3640', door: '2f3a30' },
  mat: { wall: 'brick', roof: 'slate', base: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [1,-6,40,17,0] },
      h: 9.6,
      floors: [2,4,3.6],
      face: { style: 'georgian', bay: 3.4, w: 1.2, h: 0.64, trim: 'e8e2d0', frame: 'e8e2d0' },
      base: { h: 2 },
      courses: [1,2],
      cornice: 'classical',
      corniceColor: 'd9ceb4',
      roof: { type: 'hip', pitch: 48, over: 0.3 }
    },
    {
      of: { rect: [-18.4,8,9,20,0] },
      h: 9.6,
      floors: [2,4,3.6],
      face: { style: 'georgian', bay: 3.4, w: 1.2, h: 0.64 },
      base: { h: 2 },
      courses: [1,2],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 46, over: 0.3 }
    },
    {
      of: { rect: [18,10,9.4,27,0] },
      h: 8.6,
      floors: [2,3.6,3],
      face: { style: 'georgian', bay: 3.4, w: 1.2, h: 0.62 },
      base: { h: 2 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 44, over: 0.3 }
    },
    {
      of: { rect: [-17.6,1.6,8.4,8.4,0] },
      h: 14.4,
      floors: [2,4,3.6,3.6],
      face: { style: 'georgian', bay: 2.8, w: 1, h: 0.6 },
      base: { h: 2 },
      courses: [1,2,3],
      cornice: 'classical',
      roof: { type: 'pyramid', rise: 8.4, finial: 'spire' }
    },
    {
      of: { circle: [14.6,2.6,2.8,8,22.5] },
      h: 15.6,
      floors: [6,4,3.6],
      face: { style: 'arched', bay: 2.4, w: 0.8, rows: { "0": 'blank' } },
      cornice: 'classical',
      roof: { type: 'cone', rise: 8.4, finial: 'spire' }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 0,
      edge: 0,
      x: 20,
      shape: 'dutch',
      w: 6.6,
      h: 6.8,
      thick: 0.6,
      finial: 'spire',
      color: 'b7896a',
      holes: [{"x":0,"y":1.2,"w":1.4,"h":2,"head":"flat"}]
    },
    { t: 'relief', mass: 0, edge: 0, x: 20, y: 2, w: 5.4, h: 7.4, d: 0.2, color: 'd9ceb4' },
    { t: 'door', mass: 0, edge: 0, x: 20, y: 2, w: 2.2, h: 3.4, head: 'round', d: 0.3, steps: 5 },
    { t: 'dormers', mass: 0, edges: [0], n: 6, w: 1.4, h: 1.7, roof: 'gable' },
    { t: 'chimneys', at: [[-9,-6,21,1.4,1],[10,-6,21,1.4,1],[18,12,17,1.2,0.9]], color: '98573f' }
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
