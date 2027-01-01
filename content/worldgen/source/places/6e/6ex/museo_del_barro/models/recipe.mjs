// Museo del Barro: Museum of Paraguayan clay, folk and contemporary art in Asunción. Low flat-roofed halls of orange-red brick with a stepped triangular opening stand round a small tiled forecourt, closed at the back by a bright blue wall with a tall doorway.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'museo_del_barro',
  title: 'Museo del Barro',
  anchor: [-57.55926995,-25.28168634],
  heading: 68.199,
  description: 'Museum of Paraguayan clay, folk and contemporary art in Asunción. Low flat-roofed halls of orange-red brick with a stepped triangular opening stand round a small tiled forecourt, closed at the back by a bright blue wall with a tall doorway.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[4.71,3.85],[4.81,-3.67],[-5.12,-3.57],[-4.97,4.05]]}], parts: [] };

const design = {
  front: 0,
  ground: false,
  bury: 3.2,
  tone: { wall: 'bd6343', wall2: '2c55b8', roof: '8d857b', trim: 'd9d3c8', base: 'a4553a', glass: '3a2b26', door: '8f3a34' },
  mat: { wall: 'brick', wall2: 'stucco', roof: 'membrane', trim: 'concrete_plain', base: 'brick' },
  masses: [
    {
      of: { ring: [[-21.4,-9.5],[-20.9,-3],[-14.2,-3.2],[-13.8,2.5],[-20.5,2.3],[-20.1,7],[3.6,5.8],[9.5,6.4],[20.1,-10.6]] },
      h: 5.1,
      floors: 1,
      face: { style: 'slits', bay: 6, w: 0.8, h: 0.4 },
      faces: { "0": 'blank', "1": 'blank', "2": 'blank', "3": 'blank', "4": 'blank' },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { ring: [[-21.55,-9.62],[-21.05,-3.32],[-12.7,-3.45],[-12.7,-9.5]] },
      h: 5.2,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { ring: [[-20.45,2.35],[-20.05,6.9],[-11.2,6.5],[-11.5,2.6],[-18.6,2.35]] },
      grow: 0.06,
      h: 5.4,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.2 }
    },
    {
      of: 'plan',
      h: 7.2,
      floors: 1,
      face: { style: 'ribbon', h: 0.16, sillAt: 0.76 },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [-14.05,-0.35,0.5,5.6,-3.5] },
      h: 5.5,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', slot: 'wall2', color: '2c55b8' }
    },
    {
      of: { rect: [-18,-0.3,8.4,5.2,-3.5] },
      y: -1.7,
      h: 0.82,
      floors: 1,
      slot: 'base',
      color: 'ab5f45',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', slot: 'base', color: 'ab5f45' }
    }
  ],
  parts: [
    { t: 'bands', mass: 2, ys: [5], h: 0.5, out: 0.3, color: '7c2f38' },
    {
      t: 'sheet',
      slot: 'door',
      color: '8f3a34',
      faces: [[[-14.54,-0.77,0.05],[-14.49,-0.77,-0.95],[-14.49,1.8,-0.95],[-14.54,1.8,0.05]]]
    },
    {
      t: 'sheet',
      slot: 'wall2',
      color: '1c3888',
      faces: [
        [[-14.42,5.1,-3.05],[-14.49,5.1,-1.5],[-14.49,2.2,-1.5],[-14.42,4.1,-3.05]],
        [[-14.56,5.1,0.55],[-14.63,5.1,2.1],[-14.63,4.3,2.1],[-14.56,2.4,0.55]],
        [[-14.51,5.1,-1.1],[-14.53,5.1,-0.95],[-14.53,2.5,-0.95],[-14.51,2.5,-1.1]],
        [[-14.53,5.1,-0.2],[-14.55,5.1,-0.05],[-14.55,2.5,-0.05],[-14.53,2.5,-0.2]]
      ]
    },
    { t: 'relief', mass: 1, edge: 0, x: 2.5, w: 4.6, y: -0.55, h: 0.46, d: 0.07, slot: 'glass', color: '48342c' },
    { t: 'relief', mass: 1, edge: 0, x: 2.22, w: 3.9, y: -0.1, h: 0.46, d: 0.07, slot: 'glass', color: '3a2b26' },
    { t: 'relief', mass: 1, edge: 0, x: 1.94, w: 3.2, y: 0.35, h: 0.46, d: 0.07, slot: 'glass', color: '48342c' },
    { t: 'relief', mass: 1, edge: 0, x: 2.7, w: 4.7, y: 2.4, h: 0.46, d: 0.07, slot: 'glass', color: '3a2b26' },
    { t: 'relief', mass: 1, edge: 0, x: 2.7, w: 3.9, y: 2.85, h: 0.46, d: 0.07, slot: 'glass', color: '48342c' },
    { t: 'relief', mass: 1, edge: 0, x: 2.7, w: 3.1, y: 3.3, h: 0.46, d: 0.07, slot: 'glass', color: '3a2b26' },
    { t: 'relief', mass: 1, edge: 0, x: 2.7, w: 2.3, y: 3.75, h: 0.46, d: 0.07, slot: 'glass', color: '48342c' },
    { t: 'relief', mass: 1, edge: 0, x: 2.7, w: 1.5, y: 4.2, h: 0.46, d: 0.07, slot: 'glass', color: '3a2b26' },
    { t: 'relief', mass: 1, edge: 0, x: 2.7, w: 0.7, y: 4.6, h: 0.46, d: 0.07, slot: 'glass', color: '48342c' },
    { t: 'relief', mass: 1, edge: 0, w: 5.7, y: 1.5, h: 0.55, d: 0.12, color: 'd9d3c8' },
    { t: 'relief', mass: 1, edge: 0, x: 2.5, w: 5, y: 0.8, h: 0.72, d: 0.07, slot: 'glass', color: '3a2b26' }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
