// Lanier Mansion: Greek Revival mansion of tan-red brick: three storeys under a deep white entablature with small attic windows, white corner pilasters, a white doorcase, an octagonal white cupola and a lower service wing.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'lanier_mansion',
  title: 'Lanier Mansion',
  anchor: [-85.38591052,38.73528772],
  heading: 14.036,
  description: 'Greek Revival mansion of tan-red brick: three storeys under a deep white entablature with small attic windows, white corner pilasters, a white doorcase, an octagonal white cupola and a lower service wing.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'a8724a', trim: 'eeebe2', base: '8f877a', roof: '807d76', glass: '39434d', door: 'e8e4da' },
  mat: { wall: 'brick', roof: 'membrane', trim: 'wood_painted_lap' },
  masses: [
    {
      of: { ring: [[3.8,-10.7],[-14.4,-10.7],[-14.4,10.4],[3.8,10.4]] },
      h: 10.4,
      floors: [4.2,3.8,2.4],
      face: { style: 'georgian', bay: 5.4, w: 1.7, h: 0.68, surround: 'flat', edge: 1.2, rows: { "2": { h: 0.5, sillAt: 0.2 } } },
      base: { h: 1, out: 0.12 },
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[3.95,-10.85],[-14.55,-10.85],[-14.55,10.55],[3.95,10.55]] },
      y: 10.4,
      h: 2.4,
      color: 'eeebe2',
      slot: 'trim',
      face: { style: 'modern', bay: 3.6, w: 0.8, h: 0.7, sillAt: 0.28 },
      base: false,
      cornice: 'classical',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { ring: [[14.5,-5.7],[3.8,-5.7],[3.8,1.5],[14.5,1.5]] },
      h: 6,
      floors: 2,
      face: { style: 'georgian', bay: 2.6, w: 1.1, h: 0.6, surround: 'flat' },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.3 },
      y: 0.02
    }
  ],
  parts: [
    {
      t: 'boxes',
      slot: 'trim',
      color: 'eeebe2',
      at: [[-14,0,-10.82,1,10.4,0.22],[3.4,0,-10.82,1,10.4,0.22],[-14,0,10.52,1,10.4,0.22],[3.4,0,10.52,1,10.4,0.22]]
    },
    { t: 'portico', mass: 0, edge: 0, w: 4.2, depth: 1.2, h: 4, n: 2, r: 0.24, order: 'ionic', ped: 0, color: 'eeebe2' },
    { t: 'door', mass: 0, edge: 0, w: 1.7, h: 3, y: 0.4, surround: 'flat', color: '4a3a30' },
    { t: 'balustrade', mass: 2, edges: [0,1,2,3], y: 6.3, h: 0.9, color: 'eeebe2' },
    {
      t: 'cupola',
      at: [-5.3,0],
      y: 12.8,
      r: 2.6,
      n: 8,
      drum: 2.4,
      rise: 0.7,
      shape: 'saucer',
      dome: 'e6e2d8',
      wins: 8,
      color: 'eeebe2'
    },
    { t: 'chimneys', at: [[-13,-6,15,1,0.8],[2.4,-6,15,1,0.8],[-13,6,15,1,0.8],[2.4,6,15,1,0.8]] },
    { t: 'steps', mass: 0, edge: 0, w: 4, out: 2.4, n: 5 }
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
