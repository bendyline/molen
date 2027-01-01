// Votanikos Mosque: The Athens mosque at Votanikos: a plain pale grey single-storey box without minaret or dome, with a raised middle parapet carrying lettering above a shaded porch of thin columns.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'votanikos_mosque',
  title: 'Votanikos Mosque',
  anchor: [23.69973812,37.98706971],
  heading: 42.13759477,
  description: 'The Athens mosque at Votanikos: a plain pale grey single-storey box without minaret or dome, with a raised middle parapet carrying lettering above a shaded porch of thin columns.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-11.12,14.3],[3.88,14.39],[3.87,11.22],[11.71,11.11],[11.62,-7.22],[1.8,-7.21],[1.82,-14.54],[-11.17,-14.52]]
    }
  ],
  parts: []
};

const design = {
  front: 7,
  tone: { wall: 'c6c8c8', trim: 'dcdcd8', roof: 'a9a8a3', base: 'b3b2ac', glass: '39424a', door: '4a4f55' },
  mat: { wall: 'stucco', roof: 'membrane', trim: 'stucco' },
  ground: false,
  masses: [
    {
      of: 'plan',
      h: 5.6,
      floors: 1,
      face: { style: 'modern', bay: 5.5, w: 1.1, h: 1.1, sillAt: 0.32 },
      faces: { "7": 'blank' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { rect: [-2,0,8,13,0] },
      y: 5.6,
      h: 2.2,
      floors: 1,
      face: { style: 'ribbon', h: 0.6 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    { t: 'box', at: [-11.3,3.9,0], size: [0.5,3.5,11.6], color: 'c9cbcb' },
    { t: 'box', at: [-11.58,6.25,0], size: [0.04,0.28,7.2], color: '2f4a72' },
    { t: 'box', at: [-11.58,5.75,0], size: [0.04,0.2,5.8], color: '2f4a72' },
    { t: 'box', at: [-11.58,5.3,0], size: [0.04,0.24,8.4], color: '2f4a72' },
    { t: 'relief', mass: 0, edge: 7, x: 14.4, y: 0.2, w: 11, h: 3.6, d: 0.06, color: 'c9b98f' },
    { t: 'door', mass: 0, edge: 7, x: 11, y: 0.35, w: 1.7, h: 2.6, head: 'flat', lights: [2,1] },
    { t: 'door', mass: 0, edge: 7, x: 14.4, y: 0.35, w: 1.7, h: 2.6, head: 'flat', lights: [2,1] },
    { t: 'door', mass: 0, edge: 7, x: 17.8, y: 0.35, w: 1.7, h: 2.6, head: 'flat', lights: [2,1] },
    { t: 'canopy', mass: 0, edge: 7, x: 14.4, w: 11.6, depth: 2.4, y: 3.85, color: 'dcdcd8' },
    {
      t: 'rods',
      color: 'e2e2de',
      lines: [
        [[-13.3,0,-5.4],[-13.3,3.9,-5.4],0.09],
        [[-13.3,0,-2.7],[-13.3,3.9,-2.7],0.09],
        [[-13.3,0,0],[-13.3,3.9,0],0.09],
        [[-13.3,0,2.7],[-13.3,3.9,2.7],0.09],
        [[-13.3,0,5.4],[-13.3,3.9,5.4],0.09]
      ]
    },
    { t: 'box', at: [-12.6,0,0], size: [3,0.3,13], color: 'c6c3ba' },
    { t: 'box', at: [-14.45,0,0], size: [0.7,0.15,13], color: 'bdbab1' }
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
