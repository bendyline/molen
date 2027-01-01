// Splitlog Church: Splitlog Church near Grove: a steep-roofed church of rough grey limestone with a stone front bay rising through the gable to a white wooden belfry and slim spire, a small white cupola at the far end and a round-arched white door.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'splitlog_church',
  title: 'Splitlog Church',
  anchor: [-94.6797336,36.6335045],
  heading: -1.5707963267948966,
  description: 'Splitlog Church near Grove: a steep-roofed church of rough grey limestone with a stone front bay rising through the gable to a white wooden belfry and slim spire, a small white cupola at the far end and a round-arched white door.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'a59a86', wall2: 'e8e6e0', roof: '6b6761', trim: '928876', base: '8a8170', glass: '39404a', door: 'e6e3da' },
  mat: { wall: 'stone_drywall', wall2: 'wood_painted_lap', roof: 'shingle_asphalt', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0,0.34,11.34,22.34,0] },
      h: 6.4,
      floors: 1,
      face: { style: 'arched', bay: 3.8, w: 1, h: 2.9, sillAt: 0.22, frame: 'e8e4da' },
      faces: { "2": 'blank' },
      base: { h: 0.6, out: 0.15 },
      cornice: 'simple',
      corniceColor: 'e8e6e0',
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.35, gableColor: 'a59a86' }
    },
    {
      of: { rect: [0,-11.06,5.45,2.17,0] },
      y: 0.02,
      h: 11.4,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'gable', pitch: 30, dir: 90, over: 0.15, gableColor: 'a59a86' }
    },
    {
      of: { rect: [0,14.4,6,6,0] },
      h: 4,
      floors: 1,
      face: { style: 'arched', bay: 3, w: 0.8, h: 0.6, frame: 'e8e4da' },
      base: { h: 0.6, out: 0.1 },
      cornice: 'simple',
      corniceColor: 'e8e6e0',
      roof: { type: 'gable', pitch: 35, dir: 90, over: 0.3, gableColor: 'a59a86' }
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 2, w: 2.4, h: 3.9, head: 'round', surround: 'arch', steps: 6, color: 'e8e6e0' },
    { t: 'window', mass: 1, edge: 2, u: 0.34, y: 6.6, w: 0.8, h: 2.5, head: 'round', frame: 'e8e6e0' },
    { t: 'window', mass: 1, edge: 2, u: 0.66, y: 6.6, w: 0.8, h: 2.5, head: 'round', frame: 'e8e6e0' },
    { t: 'window', mass: 0, edge: 2, u: 0.13, y: 1.8, w: 0.8, h: 2.8, head: 'round', frame: 'e8e6e0' },
    { t: 'window', mass: 0, edge: 2, u: 0.87, y: 1.8, w: 0.8, h: 2.8, head: 'round', frame: 'e8e6e0' },
    { t: 'buttresses', mass: 0, edges: [1,3], bay: 3.8, w: 0.7, d: 0.6, h: 5.8 },
    { t: 'box', at: [-5.56,0,-10.72], size: [0.7,7.4,0.7], color: '928876' },
    { t: 'prism', of: { rect: [-5.56,-10.72,0.87,0.91,0] }, y: 7.4, h: 1.2, inset: 0.36, color: '928876' },
    { t: 'box', at: [-2.83,0,-12.08], size: [0.7,11.6,0.7], color: '928876' },
    { t: 'prism', of: { rect: [-2.83,-12.08,0.87,0.91,0] }, y: 11.6, h: 1.2, inset: 0.36, color: '928876' },
    { t: 'box', at: [2.83,0,-12.08], size: [0.7,11.6,0.7], color: '928876' },
    { t: 'prism', of: { rect: [2.83,-12.08,0.87,0.91,0] }, y: 11.6, h: 1.2, inset: 0.36, color: '928876' },
    { t: 'box', at: [5.56,0,-10.72], size: [0.7,7.4,0.7], color: '928876' },
    { t: 'prism', of: { rect: [5.56,-10.72,0.87,0.91,0] }, y: 7.4, h: 1.2, inset: 0.36, color: '928876' },
    { t: 'box', at: [0,12,-10.83], size: [3.82,0.5,3.99], color: 'e8e6e0' },
    { t: 'box', at: [0,12.5,-10.83], size: [2.8,2.6,2.8], color: 'e8e6e0' },
    { t: 'box', at: [0,13,-12.46], size: [1.5,1.6,0.05], color: '57524a' },
    { t: 'box', at: [0,13,-9.2], size: [1.5,1.6,0.05], color: '57524a' },
    { t: 'box', at: [-1.55,13,-10.83], size: [0.05,1.6,1.5], color: '57524a' },
    { t: 'box', at: [1.55,13,-10.83], size: [0.05,1.6,1.5], color: '57524a' },
    { t: 'box', at: [0,15.1,-10.83], size: [3.6,0.35,3.76], color: 'e8e6e0' },
    { t: 'box', at: [0,15.45,-10.83], size: [2,1.3,2], color: 'e8e6e0' },
    { t: 'turned', at: [-1.53,-12.43], layers: [[15.4,0.16],[16.6,0.12],[17.2,0.02]], color: 'e8e6e0', n: 4 },
    { t: 'turned', at: [-1.53,-9.23], layers: [[15.4,0.16],[16.6,0.12],[17.2,0.02]], color: 'e8e6e0', n: 4 },
    { t: 'turned', at: [1.53,-12.43], layers: [[15.4,0.16],[16.6,0.12],[17.2,0.02]], color: 'e8e6e0', n: 4 },
    { t: 'turned', at: [1.53,-9.23], layers: [[15.4,0.16],[16.6,0.12],[17.2,0.02]], color: 'e8e6e0', n: 4 },
    { t: 'turned', at: [0,-10.83], layers: [[16.7,1.5],[22.6,0.08]], color: 'd5d6d6', n: 8 },
    { t: 'finial', at: [0,-10.83], y: 22.5, h: 1.3, kind: 'cross', color: '555048' },
    { t: 'box', at: [0,9.6,8.44], size: [1.8,2.4,1.8], color: 'e8e6e0' },
    { t: 'box', at: [0,12,8.44], size: [2.2,0.25,2.2], color: 'e8e6e0' },
    { t: 'turned', at: [0,8.44], layers: [[12.25,0.85],[12.8,0.6],[13.9,0.05]], color: 'd5d6d6', n: 8 },
    { t: 'finial', at: [0,8.44], y: 13.8, h: 0.9, kind: 'cross', color: '555048' }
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
