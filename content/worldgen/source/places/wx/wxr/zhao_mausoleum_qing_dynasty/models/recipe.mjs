// Zhao Mausoleum (Qing dynasty): Long’en Hall of the Zhao Mausoleum in Shenyang: a square red-walled hall with a surrounding colonnade under one sweeping yellow-tiled hip-and-gable roof, raised on a high carved stone platform with balustrades and front steps.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'zhao_mausoleum_qing_dynasty',
  title: 'Zhao Mausoleum (Qing dynasty)',
  anchor: [123.4213543,41.8501914],
  heading: -2.603,
  description: 'Long’en Hall of the Zhao Mausoleum in Shenyang: a square red-walled hall with a surrounding colonnade under one sweeping yellow-tiled hip-and-gable roof, raised on a high carved stone platform with balustrades and front steps.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-10.93,10.39],[10.68,10.04],[10.5,-10.45],[-11.12,-10.1]]}], parts: [] };

const design = {
  ground: false,
  tone: { wall: '9e3b30', trim: '2f6a62', roof: 'cf9a35', base: 'b9b4a8', glass: '3a241c', door: '6a2a20' },
  mat: { wall: 'stucco', roof: 'tile_glazed', base: 'stone_granite', trim: 'wood_painted_lap' },
  masses: [
    {
      of: 'plan',
      h: 3.2,
      floors: 1,
      slot: 'base',
      face: 'blank',
      color: 'c2beb2',
      base: { h: 0.6, out: 0.4 },
      cornice: 'classical',
      corniceColor: 'c2beb2',
      roof: { type: 'flat', color: 'a39e92', coping: 'c2beb2' }
    },
    {
      of: { rect: [0,-0.4,11.6,11,0] },
      y: 3.2,
      h: 5.4,
      floors: 1,
      face: { style: 'shoji', bay: 2.3, w: 1.7, h: 0.74 },
      faces: { "2": 'blank' },
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [0,-0.4,15.4,14.6,0] },
      y: 8.6,
      h: 1,
      floors: 1,
      face: 'blank',
      slot: 'trim',
      color: '2f6a62',
      cornice: 'corbel',
      roof: { type: 'irimoya', pitch: 33, over: 1.9, lift: 1, gableColor: '9e3b30', gablet: 0.45 }
    }
  ],
  parts: [
    {
      t: 'colonnade',
      mass: 1,
      edges: 'all',
      depth: 1.9,
      h: 5.4,
      bay: 2.6,
      r: 0.24,
      order: 'doric',
      beam: 0.4,
      roof: 0,
      color: '9e3b30'
    },
    { t: 'balustrade', mass: 0, edges: 'all', kind: 'stone', y: 3.2, h: 1.1, d: -0.2, color: 'd8d4c8', slot: 'base' },
    { t: 'steps', mass: 0, edge: 0, n: 12, w: 5, h: 3.2, out: 4.6, color: 'c2beb2', slot: 'base' }
  ],
  eastern: 'cn',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
