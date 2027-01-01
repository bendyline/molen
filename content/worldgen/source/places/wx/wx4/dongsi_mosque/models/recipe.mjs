// Dongsi Mosque: The front of the Dongsi Mosque in Beijing: a grey-brick gate hall with a three-bay porch on red columns, painted beams, a grey tiled roof with raised ridge ends and green side doors.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'dongsi_mosque',
  title: 'Dongsi Mosque',
  anchor: [116.41098561,39.92189953],
  heading: 86.82016988,
  description: 'The front of the Dongsi Mosque in Beijing: a grey-brick gate hall with a three-bay porch on red columns, painted beams, a grey tiled roof with raised ridge ends and green side doors.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: '807f7a', trim: 'c9c2b0', roof: '6b6c6a', base: '9a968c', glass: '20242a', door: '9c2a20' },
  mat: { wall: 'brick', roof: 'tile_flat', trim: 'stone_granite', base: 'stone_granite' },
  masses: [
    {
      of: { rect: [0,1,13.4,7,0] },
      h: 4.5,
      floors: 1,
      face: 'blank',
      base: { h: 0.6 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 30, dir: 0, over: 0.3, verge: 'coped', gableColor: '807f7a' },
      y: 0.02
    },
    {
      of: { rect: [-8,-0.2,2.6,6.6,0] },
      h: 3.3,
      floors: 1,
      face: 'blank',
      base: { h: 0.3 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 28, dir: 0, over: 0.5 },
      y: 0.02
    },
    {
      of: { rect: [8,-0.2,2.6,6.6,0] },
      h: 3.3,
      floors: 1,
      face: 'blank',
      base: { h: 0.3 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 28, dir: 0, over: 0.5 },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'colonnade',
      mass: 0,
      edge: 2,
      depth: 1.7,
      h: 3.6,
      bay: 3.9,
      n: 3,
      r: 0.17,
      order: 'doric',
      color: '9c2a20',
      beamColor: '2a5a8a',
      beam: 0.55,
      rise: 0.7,
      roofColor: '6b6c6a'
    },
    { t: 'door', mass: 0, edge: 2, w: 2.4, h: 3, color: '9c2a20' },
    { t: 'box', at: [-4.4,0.9,-2.56], size: [3,1,0.1], color: '2a2c30', slot: 'trim', deg: 0 },
    { t: 'box', at: [-5.2,2.3,-2.56], size: [0.5,0.5,0.1], color: 'c8a860', slot: 'trim', deg: 0 },
    { t: 'box', at: [-3.6000000000000005,2.3,-2.56], size: [0.5,0.5,0.1], color: 'c8a860', slot: 'trim', deg: 0 },
    { t: 'box', at: [4.4,0.9,-2.56], size: [3,1,0.1], color: '2a2c30', slot: 'trim', deg: 0 },
    { t: 'box', at: [3.6000000000000005,2.3,-2.56], size: [0.5,0.5,0.1], color: 'c8a860', slot: 'trim', deg: 0 },
    { t: 'box', at: [5.2,2.3,-2.56], size: [0.5,0.5,0.1], color: 'c8a860', slot: 'trim', deg: 0 },
    { t: 'box', at: [-8,0.02,-3.56], size: [2,2.7,0.12], color: '2e5a46', slot: 'trim', deg: 0 },
    { t: 'box', at: [8,0.02,-3.56], size: [2,2.7,0.12], color: '2e5a46', slot: 'trim', deg: 0 },
    { t: 'box', at: [-6.6,0,-4.1], size: [0.6,4,0.6], color: 'a8a296', slot: 'trim', deg: 0 },
    { t: 'box', at: [6.6,0,-4.1], size: [0.6,4,0.6], color: 'a8a296', slot: 'trim', deg: 0 },
    { t: 'ridge', at: [0,1], w: 13.2, y: 6.32072594216369, h: 0.55, tail: 0.7, deg: 0, color: '55585a', d: 0.45 },
    { t: 'steps', mass: 0, edge: 2, w: 4, n: 4, h: 0.6, out: 2.3 }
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
