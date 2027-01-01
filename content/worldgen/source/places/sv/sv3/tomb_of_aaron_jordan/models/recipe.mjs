// Tomb of Aaron (Jordan): The white-domed shrine on the summit of Jebel Harun: a square block of rough stone, whitewashed below, with small square windows and a single dome set to one side of the flat roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tomb_of_aaron_jordan',
  title: 'Tomb of Aaron (Jordan)',
  anchor: [35.40638091,30.3169728],
  heading: -26,
  description: 'The white-domed shrine on the summit of Jebel Harun: a square block of rough stone, whitewashed below, with small square windows and a single dome set to one side of the flat roof.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-7.4,4.84],[4.97,7.71],[7.14,-5.56],[-5.8,-8.44]]}], parts: [] };

const design = {
  front: 0,
  masses: [
    { of: 'plan', h: 5.9, face: 'blank', roof: { type: 'flat', parapet: 0.35, coping: true }, cornice: 'none' },
    {
      of: 'plan',
      grow: 0.09,
      h: 2.6,
      color: 'd9d3c4',
      face: 'blank',
      roof: { type: 'flat' },
      cornice: 'none',
      base: false
    }
  ],
  parts: [
    {
      t: 'cupola',
      at: [2.4,-1.6],
      y: 5.9,
      r: 2.35,
      drum: 0.7,
      rise: 2.5,
      shape: 'dome',
      n: 16,
      wins: 0,
      columns: 0,
      lantern: false,
      dome: 'e4e1d8',
      color: 'dcd8cc'
    },
    { t: 'finial', at: [2.4,9.05,-1.6], h: 1.3, kind: 'crescent', color: '8a7440' },
    { t: 'door', mass: 0, edge: 1, u: 0.5, w: 1.3, h: 2.3, head: 'round', color: '4a3a2a' },
    { t: 'window', mass: 0, edge: 0, u: 0.22, y: 4.1, w: 0.55, h: 0.75, head: 'flat', glass: '1d1a16', frame: '6e5c45' },
    { t: 'window', mass: 0, edge: 0, u: 0.66, y: 4.1, w: 0.55, h: 0.75, head: 'flat', glass: '1d1a16', frame: '6e5c45' },
    { t: 'window', mass: 0, edge: 1, u: 0.2, y: 4.1, w: 0.55, h: 0.75, head: 'flat', glass: '1d1a16', frame: '6e5c45' },
    { t: 'window', mass: 0, edge: 2, u: 0.3, y: 4.1, w: 0.55, h: 0.75, head: 'flat', glass: '1d1a16', frame: '6e5c45' },
    { t: 'window', mass: 0, edge: 2, u: 0.7, y: 4.1, w: 0.55, h: 0.75, head: 'flat', glass: '1d1a16', frame: '6e5c45' },
    { t: 'window', mass: 0, edge: 3, u: 0.5, y: 4.1, w: 0.55, h: 0.75, head: 'flat', glass: '1d1a16', frame: '6e5c45' },
    { t: 'wall', path: [[-10.5,1],[-10.2,9.6],[-1,11.6],[8.5,12.4]], h: 1.3, thick: 0.6, color: '8c735a', ragged: 0.25 },
    { t: 'steps', at: [-7.6,7.4], w: 2.4, h: 1.2, n: 5, out: 1.8, color: '8c735a' }
  ],
  tone: { wall: '9c8667', trim: '9c8667', base: '8c735a', roof: 'b3a58c', glass: '1d1a16', door: '4a3a2a' },
  mat: { wall: 'stone_drywall', trim: 'stone_sandstone', base: 'stone_drywall', roof: 'gravel' },
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
