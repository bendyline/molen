// Sam Kee Building: Extremely shallow two-storey Chinatown commercial building of 1913: dark shopfronts below, four red upper bays projecting over the Pender Street sidewalk, a small arched pediment at the middle.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sam_kee_building',
  title: 'Sam Kee Building',
  anchor: [-123.10475024,49.28042648],
  heading: 15.47,
  description: 'Extremely shallow two-storey Chinatown commercial building of 1913: dark shopfronts below, four red upper bays projecting over the Pender Street sidewalk, a small arched pediment at the middle.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[14.97,0.42],[14.45,-1.46],[-13.95,-1.07],[-14.09,0.59]]}], parts: [] };

const design = {
  front: 1,
  tone: {
    wall: '8a3a2c',
    wall2: '2f4038',
    trim: '2c352f',
    roof: '555550',
    base: '2a302c',
    glass: '56676c',
    door: '7a2c22',
    gold: 'd1a84a'
  },
  mat: { wall: 'wood_painted_lap', wall2: 'wood_painted_lap', roof: 'membrane' },
  masses: [
    {
      of: 'plan',
      h: 3.5,
      floors: 1,
      slot: 'wall2',
      face: { style: 'shop', bay: 2.4, w: 2, frame: 'b03a2c' },
      faces: { "2": 'blank', "3": 'blank' },
      cornice: 'band',
      corniceColor: '8a3a2c',
      roof: { type: 'none' }
    },
    {
      of: 'plan',
      y: 3.5,
      h: 3.6,
      floors: 1,
      face: { style: 'victorian', bay: 1.4, w: 0.9, h: 0.6, surround: 'flat', trim: 'b86a4a', frame: 'd8c8a8' },
      faces: { "2": 'blank', "3": 'blank' },
      cornice: 'eaves',
      corniceColor: '6e2e24',
      roof: { type: 'flat', parapet: 0.9, coping: '2c352f' }
    }
  ],
  parts: [
    { t: 'bay', mass: 1, edge: 1, x: 2.9, w: 4.8, depth: 0.95, y: 0.15, h: 2.9, shape: 'box', floors: 1, roof: 'shed' },
    { t: 'bay', mass: 1, edge: 1, x: 9.3, w: 4.8, depth: 0.95, y: 0.15, h: 2.9, shape: 'box', floors: 1, roof: 'shed' },
    { t: 'bay', mass: 1, edge: 1, x: 19.2, w: 4.8, depth: 0.95, y: 0.15, h: 2.9, shape: 'box', floors: 1, roof: 'shed' },
    { t: 'bay', mass: 1, edge: 1, x: 25.6, w: 4.8, depth: 0.95, y: 0.15, h: 2.9, shape: 'box', floors: 1, roof: 'shed' },
    { t: 'relief', mass: 0, edge: 1, x: 0.6, y: 2.7, w: 0.22, h: 0.8, d: 0.8, color: 'a84a34' },
    { t: 'relief', mass: 0, edge: 1, x: 5.2, y: 2.7, w: 0.22, h: 0.8, d: 0.8, color: 'a84a34' },
    { t: 'relief', mass: 0, edge: 1, x: 7, y: 2.7, w: 0.22, h: 0.8, d: 0.8, color: 'a84a34' },
    { t: 'relief', mass: 0, edge: 1, x: 11.6, y: 2.7, w: 0.22, h: 0.8, d: 0.8, color: 'a84a34' },
    { t: 'relief', mass: 0, edge: 1, x: 16.9, y: 2.7, w: 0.22, h: 0.8, d: 0.8, color: 'a84a34' },
    { t: 'relief', mass: 0, edge: 1, x: 21.5, y: 2.7, w: 0.22, h: 0.8, d: 0.8, color: 'a84a34' },
    { t: 'relief', mass: 0, edge: 1, x: 23.3, y: 2.7, w: 0.22, h: 0.8, d: 0.8, color: 'a84a34' },
    { t: 'relief', mass: 0, edge: 1, x: 27.9, y: 2.7, w: 0.22, h: 0.8, d: 0.8, color: 'a84a34' },
    { t: 'front', mass: 1, edge: 1, shape: 'arch', w: 4.2, h: 1.2, thick: 0.3 },
    { t: 'relief', mass: 1, edge: 1, y: 4.05, w: 1.4, h: 0.45, d: 0.45, color: 'd9ccaa' },
    { t: 'boxes', at: [[-13.2,4.2,-2.35,0.18,2.6,2.2,0]], slot: 'glass' },
    { t: 'boxes', slot: 'trim', color: 'b23a28', at: [[-13.2,4.6,-2.35,0.26,0.8,1.9,0]] },
    { t: 'boxes', slot: 'trim', color: 'e8dcc0', at: [[-13.2,5.75,-2.35,0.26,0.6,1.9,0]] }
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
