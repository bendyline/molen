// Club Fugazi: A cream classical hall on Green Street with stone piers framing a deep dark entrance, iron gates, green lanterns and a gilt bust.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'club_fugazi',
  title: 'Club Fugazi',
  anchor: [-122.4102768,37.7996445],
  heading: 0.151166,
  description: 'A cream classical hall on Green Street with stone piers framing a deep dark entrance, iron gates, green lanterns and a gilt bust.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-6.88,20.07],[6.77,19.77],[6.64,-20.11],[-6.74,-20]]}], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'd9ccaa', trim: 'eae0c6', roof: '8a857c', base: 'a89a7c', glass: '333c44', door: '1f1c1a', gold: 'c59a4a' },
  mat: { wall: 'stucco', roof: 'membrane', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 15,
      floors: [5.6,5,4.4],
      face: { bay: 3.4, w: 1.5, h: 0.6, surround: 'hood' },
      faces: { "0": { style: 'arched', n: 3, w: 1.9, h: 0.66, surround: 'arch', rows: { "0": 'blank' } }, "2": 'blank' },
      base: { h: 0.9, out: 0.1 },
      courses: [1],
      cornice: 'classical',
      dentils: true,
      pilasters: { bay: 4.5, w: 0.6, d: 0.18, edges: [0], y: 5.6 },
      roof: { type: 'flat', parapet: 1 }
    }
  ],
  parts: [
    { t: 'relief', mass: 0, edge: 0, w: 5, y: 0.02, h: 4.5, d: 0.12, color: '1b1917', slot: 'glass' },
    { t: 'relief', mass: 0, edge: 0, x: 3.73, w: 1.1, y: 0, h: 4.6, d: 0.55, color: 'eae0c6', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 0, x: 9.93, w: 1.1, y: 0, h: 4.6, d: 0.55, color: 'eae0c6', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 0, w: 7.6, y: 4.6, h: 0.7, d: 0.65, color: 'eae0c6', slot: 'trim' },
    { t: 'door', mass: 0, edge: 0, y: 0.7, w: 2.6, h: 3.1, color: '2a2420' },
    { t: 'steps', mass: 0, edge: 0, n: 4, w: 4.6, h: 0.7, out: 1.3 },
    { t: 'relief', mass: 0, edge: 0, x: 3.73, w: 0.55, y: 3.2, h: 0.95, d: 0.95, color: '4f8a78', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 0, x: 3.73, w: 0.75, y: 1.1, h: 1.6, d: 0.66, color: 'a5302a', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 0, x: 9.93, w: 0.55, y: 3.2, h: 0.95, d: 0.95, color: '4f8a78', slot: 'trim' },
    { t: 'relief', mass: 0, edge: 0, x: 9.93, w: 0.75, y: 1.1, h: 1.6, d: 0.66, color: 'a5302a', slot: 'trim' },
    { t: 'window', mass: 0, edge: 0, x: 1.5300000000000002, y: 1.2, w: 1.5, h: 2.8, head: 'round' },
    { t: 'window', mass: 0, edge: 0, x: 12.129999999999999, y: 1.2, w: 1.5, h: 2.8, head: 'round' },
    { t: 'boxes', slot: 'base', color: '3c3b3c', at: [[4.6,0,21,0.8,1.6,0.7]] },
    {
      t: 'turned',
      slot: 'trim',
      color: 'c59a4a',
      at: [4.6,21],
      layers: [[1.6,0.34],[2,0.36],[2.15,0.13],[2.3,0.2],[2.55,0.19],[2.7,0.02]],
      n: 8
    }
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
