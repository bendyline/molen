// Jacobus Vanderveer House: Dutch-American farmhouse in dark red clapboard: two joined sections with steep wood shingle roofs, three brick chimneys, small upper windows, green shutters and green stoops.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'jacobus_vanderveer_house',
  title: 'Jacobus Vanderveer House',
  anchor: [-74.64486851,40.66658915],
  heading: -7.125,
  description: 'Dutch-American farmhouse in dark red clapboard: two joined sections with steep wood shingle roofs, three brick chimneys, small upper windows, green shutters and green stoops.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '6e3a32', trim: 'f0ede2', roof: '7a6e5e', base: '7a6a5c', glass: '2e3036', door: '35503e' },
  mat: { wall: 'wood_painted_lap', roof: 'shingle_cedar' },
  masses: [
    {
      of: { rect: [-6.4,0.6,12,10,0] },
      h: 4.6,
      floors: 1,
      face: { style: 'georgian', bay: 3.1, w: 1, h: 0.45, sillAt: 0.22, frame: 'f0ede2', trim: 'f0ede2', shutters: '3f5a48' },
      base: { h: 0.35, out: 0.08 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 44, over: 0.35, gableColor: '6e3a32' }
    },
    {
      of: { rect: [5.9,0.2,12.8,10,0] },
      y: 0.02,
      h: 4.9,
      floors: 1,
      face: { style: 'georgian', bay: 3.1, w: 1, h: 0.45, sillAt: 0.22, frame: 'f0ede2', trim: 'f0ede2', shutters: '3f5a48' },
      base: { h: 0.35, out: 0.08 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 46, over: 0.35, gableColor: '6e3a32' }
    }
  ],
  parts: [
    { t: 'box', at: [-10.6,3.75,5.66], size: [0.7,0.55,0.08], color: 'd8d6cc', deg: 0 },
    { t: 'box', at: [-7.8,3.75,5.66], size: [0.7,0.55,0.08], color: 'd8d6cc', deg: 0 },
    { t: 'box', at: [-5,3.75,5.66], size: [0.7,0.55,0.08], color: 'd8d6cc', deg: 0 },
    { t: 'box', at: [-2.2,3.75,5.66], size: [0.7,0.55,0.08], color: 'd8d6cc', deg: 0 },
    { t: 'box', at: [1.6,3.95,5.26], size: [0.7,0.55,0.08], color: 'd8d6cc', deg: 0 },
    { t: 'box', at: [4.4,3.95,5.26], size: [0.7,0.55,0.08], color: 'd8d6cc', deg: 0 },
    { t: 'box', at: [7.2,3.95,5.26], size: [0.7,0.55,0.08], color: 'd8d6cc', deg: 0 },
    { t: 'box', at: [10,3.95,5.26], size: [0.7,0.55,0.08], color: 'd8d6cc', deg: 0 },
    { t: 'door', mass: 0, edge: 0, u: 0.55, w: 1.2, h: 2.3, y: 0.55 },
    { t: 'door', mass: 1, edge: 0, u: 0.55, w: 1.2, h: 2.3, y: 0.55 },
    { t: 'box', at: [-5.8,0,6.35], size: [1.8,0.55,1.4], color: '35503e', deg: 0 },
    { t: 'box', at: [6.5,0,5.95], size: [1.8,0.55,1.4], color: '35503e', deg: 0 },
    { t: 'box', at: [-6.7,0.55,6.95], size: [0.1,0.95,0.1], color: '35503e', deg: 0 },
    { t: 'box', at: [-4.9,0.55,6.95], size: [0.1,0.95,0.1], color: '35503e', deg: 0 },
    { t: 'box', at: [5.6,0.55,6.55], size: [0.1,0.95,0.1], color: '35503e', deg: 0 },
    { t: 'box', at: [7.4,0.55,6.55], size: [0.1,0.95,0.1], color: '35503e', deg: 0 },
    { t: 'chimneys', at: [[-11.6,0.6,11.3,0.8,1.2],[-0.1,0.4,11.8,0.9,1.2],[11.5,0.2,11.4,0.8,1.2]], color: '9a5a46' },
    { t: 'window', mass: 0, edge: 3, u: 0.35, y: 4.9, w: 0.7, h: 1.1 },
    { t: 'window', mass: 0, edge: 3, u: 0.65, y: 4.9, w: 0.7, h: 1.1 }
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
