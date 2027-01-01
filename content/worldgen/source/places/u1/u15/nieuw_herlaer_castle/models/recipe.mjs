// Nieuw-Herlaer Castle: Pale eighteenth-century manor with a steep slate hip roof and dormers, wings behind, and the older brick stair tower with its black onion-shaped cap rising above the roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'nieuw_herlaer_castle',
  title: 'Nieuw-Herlaer Castle',
  anchor: [5.32481295,51.65076394],
  heading: -45,
  description: 'Pale eighteenth-century manor with a steep slate hip roof and dormers, wings behind, and the older brick stair tower with its black onion-shaped cap rising above the roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  tone: { wall: 'd8cbaa', wall2: '8f5a48', trim: 'ece6d4', roof: '464a52', base: '9a917e', glass: '37404a', door: '4a3226' },
  mat: { wall: 'stucco', wall2: 'brick', roof: 'slate' },
  masses: [
    {
      of: { rect: [-1.6,13,41,15.6,0] },
      h: 9,
      floors: 2,
      face: { style: 'georgian', bay: 2.9, w: 1.3, h: 0.68, frame: 'eeebe2' },
      base: { h: 0.9, out: 0.12 },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 46, over: 0.4 }
    },
    {
      of: { rect: [16,-7,11.4,27,7.5] },
      h: 7.6,
      floors: 2,
      face: { style: 'georgian', bay: 3.2, w: 1.2, frame: 'eeebe2' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 45, dir: 97.5, over: 0.3 }
    },
    {
      of: { rect: [-3.6,-1.6,13,13.6,0] },
      h: 9,
      floors: 2,
      face: { style: 'georgian', bay: 3, w: 1.2, frame: 'eeebe2' },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 45, dir: 90, over: 0.3 }
    },
    {
      of: { circle: [-4,6,2.5,8,22.5] },
      h: 20.5,
      y: 0.02,
      color: 'a9745a',
      floors: 5,
      face: { style: 'slits', bay: 1.9, w: 0.7 },
      courses: [4],
      cornice: 'classical',
      roof: { type: 'onion', rise: 3.8, finial: 'spire', color: '3c4048' }
    }
  ],
  parts: [
    { t: 'dormers', mass: 0, edges: [0,2], bay: 4.6, w: 1.4, h: 1.4, roof: 'gable', in: 0.8 },
    { t: 'canopy', edge: 0, u: 0.5, w: 13, depth: 3, y: 3.7, color: 'ece6d4', posts: 7 },
    { t: 'boxes', slot: 'glass', at: [[-1.6,0.9,21.4,12,2.8,1.2,0]] },
    { t: 'chimneys', at: [[-15,13,18,1,0.8,0],[-8,13,18,1,0.8,0],[6,13,18,1,0.8,0],[13,13,18,1,0.8,0]] }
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
