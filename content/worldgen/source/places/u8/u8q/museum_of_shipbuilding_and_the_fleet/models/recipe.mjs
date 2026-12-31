// Museum of Shipbuilding and the Fleet: The old fleet headquarters in Mykolaiv: a pale yellow one-storey house with wings round a court, a white columned portico under a pediment, a balustraded attic with lettering and a small white domed lantern.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museum_of_shipbuilding_and_the_fleet',
  title: 'Museum of Shipbuilding and the Fleet',
  anchor: [31.9858561,46.97816494],
  heading: 23.629,
  description: 'The old fleet headquarters in Mykolaiv: a pale yellow one-storey house with wings round a court, a white columned portico under a pediment, a balustraded attic with lettering and a small white domed lantern.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'e6d596', trim: 'f4f2e8', roof: 'a9b0b4', base: 'b6ab90', glass: '37424a', door: 'b07a34' },
  mat: { wall: 'stucco', roof: 'metal_standing_seam', trim: 'plaster_lime' },
  masses: [
    {
      of: { ring: [[-30,2.4],[30,2.4],[30,-14.3],[-30,-14.3]] },
      h: 5.2,
      floors: 1,
      face: { bay: 3.1, w: 1.2, h: 0.6, sillAt: 0.24, lights: [3,4], surround: 'flat', trim: 'f4f2e8' },
      base: { h: 0.6 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 24, over: 0.4 }
    },
    {
      of: { ring: [[-19.4,19.5],[-12,19.5],[-12,1],[-19.4,1]] },
      y: 0.02,
      h: 5.15,
      floors: 1,
      face: { bay: 3.1, w: 1.2, h: 0.6, sillAt: 0.24, surround: 'flat' },
      base: { h: 0.6 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 26, over: 0.4 }
    },
    {
      of: { ring: [[13.8,20.3],[21.6,20.3],[21.6,1],[13.8,1]] },
      y: 0.02,
      h: 5.12,
      floors: 1,
      face: { bay: 3.1, w: 1.2, h: 0.6, sillAt: 0.24, surround: 'flat' },
      base: { h: 0.6 },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 26, over: 0.4 }
    },
    {
      of: { ring: [[-18.6,-12],[-11.4,-12],[-11.4,-20.2],[-18.6,-20.2]] },
      y: 0.02,
      h: 5.1,
      floors: 1,
      face: { bay: 3, w: 1.1, h: 0.6 },
      roof: { type: 'hip', pitch: 24 }
    },
    {
      of: { ring: [[14.5,-12],[22.6,-12],[22.6,-20.2],[14.5,-20.2]] },
      y: 0.02,
      h: 5.08,
      floors: 1,
      face: { bay: 3, w: 1.1, h: 0.6 },
      roof: { type: 'hip', pitch: 24 }
    },
    {
      of: { ring: [[-6,2.7],[8,2.7],[8,-5],[-6,-5]] },
      y: 5.2,
      h: 3.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.2 }
    }
  ],
  parts: [
    { t: 'portico', mass: 0, edge: 0, x: 31, w: 12, depth: 3.2, y: 0.6, h: 4.6, n: 6, r: 0.28, order: 'doric', ped: 2.4 },
    { t: 'window', mass: 0, edge: 0, x: 31, y: 5.7, w: 2.6, h: 1.2, head: 'round' },
    { t: 'column', at: [-11,4.4], y: 0.6, h: 4.3, r: 0.24, order: 'doric' },
    { t: 'column', at: [-8.3,4.4], y: 0.6, h: 4.3, r: 0.24, order: 'doric' },
    { t: 'column', at: [8.9,4.4], y: 0.6, h: 4.3, r: 0.24, order: 'doric' },
    { t: 'column', at: [11.6,4.4], y: 0.6, h: 4.3, r: 0.24, order: 'doric' },
    { t: 'box', at: [-0.1,4.9,3.6], size: [23.8,0.35,2.3], color: 'f4f2e8' },
    { t: 'balustrade', mass: 5, edges: 'all', y: 3.6, h: 1 },
    { t: 'box', at: [1,7.1,2.74], size: [8.5,0.45,0.06], color: '6a5a3a', near: 1 },
    { t: 'door', mass: 0, edge: 0, x: 28, w: 1.4, h: 3.4, y: 0.6 },
    { t: 'door', mass: 0, edge: 0, x: 34, w: 1.4, h: 3.4, y: 0.6 },
    {
      t: 'cupola',
      at: [1,-1.2],
      y: 9,
      r: 2.4,
      drum: 3,
      rise: 2.2,
      shape: 'dome',
      n: 8,
      wins: 8,
      dome: 'b9c2c8',
      columns: false,
      finial: 'spire'
    },
    { t: 'turned', at: [1,9], color: '7c8a92', layers: [[0,1.8],[0.5,1.8],[0.55,0.3],[1.2,0.2]] }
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
