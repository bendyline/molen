// Caerleon Roman Fortress and Baths: The hall that covers the remains of the Roman fortress baths in Caerleon: a long low shelter of brick and dark timber with shallow metal roofs, in an L shape over the cold hall and the open-air pool. The amphitheater is a separate site to the southwest.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'caerleon_roman_fortress_and_baths',
  title: 'Caerleon Roman Fortress and Baths',
  anchor: [-2.9539745,51.6102843],
  heading: -0.724299,
  description: 'The hall that covers the remains of the Roman fortress baths in Caerleon: a long low shelter of brick and dark timber with shallow metal roofs, in an L shape over the cold hall and the open-air pool. The amphitheater is a separate site to the southwest.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  tone: { wall: '7a5d46', wall2: 'a97a5c', trim: '5a4636', roof: '6f7672', base: 'a97a5c', glass: '38464a', door: '3c4a44' },
  mat: { wall: 'wood_vertical', wall2: 'brick', trim: 'wood_plain', roof: 'metal_standing_seam', base: 'brick' },
  masses: [
    {
      of: { rect: [5.300000000000001,11.55,36,10.4,0] },
      h: 4.6,
      floors: [2.9,1.7],
      face: 'blank',
      base: { h: 1.5, out: 0.12, color: 'a97a5c' },
      faces: {
        "0": { style: 'ribbon', h: 0.62, sillAt: 0.25, mullion: 1.6, rows: { "0": 'blank' } },
        "1": { style: 'ribbon', h: 0.62, sillAt: 0.25, mullion: 1.6, rows: { "0": 'blank' } },
        "2": { style: 'ribbon', h: 0.62, sillAt: 0.25, mullion: 1.6, rows: { "0": 'blank' } },
        "3": { style: 'ribbon', h: 0.62, sillAt: 0.25, mullion: 1.6, rows: { "0": 'blank' } }
      },
      cornice: 'eaves',
      roof: { type: 'gable', dir: 0, pitch: 17, over: 0.9, verge: 'board' }
    },
    {
      of: { ring: [[-7.6,6.6],[4,6.6],[2.4,-29.7],[-7.9,-30.3]] },
      h: 4.6,
      floors: [2.9,1.7],
      face: { style: 'ribbon', h: 0.62, sillAt: 0.25, mullion: 1.6, rows: { "0": 'blank' } },
      base: { h: 1.5, out: 0.12, color: 'a97a5c' },
      cornice: 'eaves',
      roof: { type: 'gable', dir: 90, pitch: 17, over: 0.9, verge: 'board' }
    },
    {
      of: { rect: [-8.399999999999999,18.25,5.6,3.5,0] },
      h: 3.1,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'eaves',
      roof: { type: 'shed', down: 90, pitch: 12, over: 0.5 }
    }
  ],
  parts: [
    { t: 'door', mass: 2, edge: 0, w: 2.2, h: 2.3, lights: [2,3] },
    { t: 'relief', mass: 0, edge: 0, x: 16, w: 7, y: 2.1, h: 0.7, d: 0.1, color: 'e8e2d2' },
    { t: 'relief', mass: 0, edge: 0, x: 4.2, w: 0.3, y: 0.1, h: 4.3, d: 0.24, color: '5a4636' },
    { t: 'relief', mass: 0, edge: 0, x: 10.2, w: 0.3, y: 0.1, h: 4.3, d: 0.24, color: '5a4636' },
    { t: 'relief', mass: 0, edge: 0, x: 22, w: 0.3, y: 0.1, h: 4.3, d: 0.24, color: '5a4636' },
    { t: 'relief', mass: 0, edge: 0, x: 28, w: 0.3, y: 0.1, h: 4.3, d: 0.24, color: '5a4636' },
    { t: 'fins', mass: 0, edges: [0,1,2], bay: 3.6, w: 0.22, d: 0.2, h: 4.4, color: '5a4636' },
    { t: 'fins', mass: 1, edges: [1,2,3], bay: 3.6, w: 0.22, d: 0.2, h: 4.4, color: '5a4636' }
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
