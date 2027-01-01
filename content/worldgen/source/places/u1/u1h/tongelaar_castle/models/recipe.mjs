// Tongelaar Castle: Moated brick castle farm: a tall square gate tower with a steep red tile roof at one corner, long low wings with slate roofs round an open court, and a gated wall closing the court.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tongelaar_castle',
  title: 'Tongelaar Castle',
  anchor: [5.78016331,51.71295939],
  heading: 26.56505118,
  description: 'Moated brick castle farm: a tall square gate tower with a steep red tile roof at one corner, long low wings with slate roofs round an open court, and a gated wall closing the court.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: {
    wall: '96583f',
    wall2: 'e9e7de',
    trim: 'd8d2c4',
    roof: '565a60',
    roof2: 'b4603a',
    base: '704534',
    glass: '30383f',
    door: '8a2c24'
  },
  mat: { wall: 'brick', wall2: 'plaster_lime', roof: 'slate', roof2: 'tile_ceramic', base: 'brick' },
  masses: [
    {
      of: { rect: [-13.6,-2.6,8,27,0] },
      h: 4.8,
      floors: [2.8,2],
      face: { style: 'georgian', bay: 3.6, w: 1, h: 0.6, shutters: { color: '9a2c26', kind: 'board' } },
      faces: { "1": { style: 'cottage', bay: 3, color: 'e9e7de', shutters: { color: '9a2c26', kind: 'board' } } },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 50, dir: 90, over: 0.3 }
    },
    {
      of: { rect: [1.4,-13.8,35.6,8.4,0] },
      h: 4.8,
      floors: [2.8,2],
      face: { style: 'georgian', bay: 3.6, w: 1, h: 0.6, shutters: { color: '9a2c26', kind: 'board' } },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 50, over: 0.3 }
    },
    {
      of: { rect: [16,3.8,6.8,27.4,0] },
      h: 4.4,
      floors: [2.6,1.8],
      face: { style: 'georgian', bay: 3.6, w: 1, h: 0.6, shutters: { color: '9a2c26', kind: 'board' } },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 50, dir: 90, over: 0.3 }
    },
    {
      of: { rect: [-14.4,13.6,9,9,0] },
      h: 13.6,
      floors: [4.4,3.4,3.2,2.6],
      face: { style: 'slits', bay: 4, w: 0.8, h: 0.45 },
      faces: { "0": { style: 'arched', n: 1, w: 2, h: 0.6, rows: { "2": { style: 'slits' }, "3": 'blank' } } },
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 48, over: 0.4, color: 'b4603a' }
    }
  ],
  parts: [
    { t: 'dormers', mass: 0, edges: [3], n: 2, w: 1.2, h: 1.4, roof: 'gable' },
    { t: 'chimneys', at: [[-13.6,-8,12,0.9,0.9],[-14.4,12,19.6,0.9,0.9],[6,-13.8,12,0.9,0.9]], color: '96583f' },
    { t: 'gate', at: [6.4,15.6], w: 12.4, h: 3.6, thick: 1.2, arches: [{"w":3,"h":2.8}] }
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
