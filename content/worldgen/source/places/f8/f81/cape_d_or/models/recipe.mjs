// Cape d'Or: The lighthouse at Cape d Or on the Bay of Fundy: a square white tower with a red lantern and gallery beside a low flat-roofed fog signal building.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cape_d_or',
  title: 'Cape d\'Or',
  anchor: [-64.77428,45.2909411],
  heading: 0,
  description: 'The lighthouse at Cape d Or on the Bay of Fundy: a square white tower with a red lantern and gallery beside a low flat-roofed fog signal building.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  bury: 4,
  tone: {
    wall: 'f0f1f1',
    trim: 'e8eaea',
    roof: '3f4246',
    base: 'd9dada',
    glass: '3f4a52',
    door: 'e8eaea',
    metal: 'c8202a',
    wall2: 'eceeee'
  },
  mat: { wall: 'stucco', wall2: 'wood_vertical', trim: 'metal_painted', roof: 'membrane', base: 'concrete_plain' },
  masses: [
    {
      of: { rect: [2.75,0.5,3.5,3.5,0] },
      h: 7.6,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: '8a8d90' }
    },
    {
      of: { rect: [3.8,-5.85,6,9.2,0] },
      h: 3.35,
      floors: 1,
      slot: 'wall2',
      color: 'eceeee',
      face: 'blank',
      base: { h: 0.25, out: 0.05 },
      cornice: 'none',
      roof: { type: 'flat', parapet: 0, color: '3f4246' }
    },
    {
      of: { rect: [3.8,-5.85,6.5,9.7,0] },
      y: 3.35,
      h: 0.24,
      floors: 1,
      slot: 'roof',
      color: '33363a',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: '3f4246' }
    }
  ],
  parts: [
    { t: 'window', mass: 1, edge: 3, x: 7.6, y: 1.7, w: 0.62, h: 0.95, head: 'flat', lights: [1,2], surround: 'flat' },
    { t: 'door', mass: 1, edge: 1, w: 1, h: 2.1 },
    { t: 'box', at: [2.75,7.6,0.5], size: [4.3,0.34,4.3], slot: 'trim', color: 'dfe1e1' },
    {
      t: 'turned',
      at: [2.75,0.5],
      n: 8,
      deg: 22.5,
      slot: 'trim',
      color: 'c8202a',
      layers: [[7.94,1.28],[9.05,1.28],[9.05,1.18]]
    },
    { t: 'turned', at: [2.75,0.5], n: 8, deg: 22.5, slot: 'glass', color: '4a555c', layers: [[9.05,1.12],[10.05,1.12]] },
    {
      t: 'rods',
      color: 'c8202a',
      lines: [
        [[3.86,9,0.96],[3.86,10.1,0.96],0.06],
        [[3.21,9,1.61],[3.21,10.1,1.61],0.06],
        [[2.29,9,1.61],[2.29,10.1,1.61],0.06],
        [[1.64,9,0.96],[1.64,10.1,0.96],0.06],
        [[1.64,9,0.04],[1.64,10.1,0.04],0.06],
        [[2.29,9,-0.61],[2.29,10.1,-0.61],0.06],
        [[3.21,9,-0.61],[3.21,10.1,-0.61],0.06],
        [[3.86,9,0.04],[3.86,10.1,0.04],0.06]
      ]
    },
    {
      t: 'turned',
      at: [2.75,0.5],
      n: 8,
      deg: 22.5,
      slot: 'trim',
      color: 'c8202a',
      layers: [[10.05,1.42],[10.2,1.42],[10.7,0.4],[10.8,0.22],[10.95,0.34],[11.12,0.3],[11.2,0.05]]
    },
    {
      t: 'rods',
      color: 'c8202a',
      lines: [
        [[0.75,8.4,-1.5],[4.75,8.4,-1.5],0.035],
        [[0.75,8.95,-1.5],[4.75,8.95,-1.5],0.035],
        [[0.75,7.94,-1.5],[0.75,8.95,-1.5],0.03],
        [[2.07,7.94,-1.5],[2.07,8.95,-1.5],0.03],
        [[3.43,7.94,-1.5],[3.43,8.95,-1.5],0.03],
        [[4.75,8.4,-1.5],[4.75,8.4,2.5],0.035],
        [[4.75,8.95,-1.5],[4.75,8.95,2.5],0.035],
        [[4.75,7.94,-1.5],[4.75,8.95,-1.5],0.03],
        [[4.75,7.94,-0.18],[4.75,8.95,-0.18],0.03],
        [[4.75,7.94,1.18],[4.75,8.95,1.18],0.03],
        [[4.75,8.4,2.5],[0.75,8.4,2.5],0.035],
        [[4.75,8.95,2.5],[0.75,8.95,2.5],0.035],
        [[4.75,7.94,2.5],[4.75,8.95,2.5],0.03],
        [[3.43,7.94,2.5],[3.43,8.95,2.5],0.03],
        [[2.07,7.94,2.5],[2.07,8.95,2.5],0.03],
        [[0.75,8.4,2.5],[0.75,8.4,-1.5],0.035],
        [[0.75,8.95,2.5],[0.75,8.95,-1.5],0.035],
        [[0.75,7.94,2.5],[0.75,8.95,2.5],0.03],
        [[0.75,7.94,1.18],[0.75,8.95,1.18],0.03],
        [[0.75,7.94,-0.18],[0.75,8.95,-0.18],0.03]
      ]
    },
    { t: 'box', at: [-8.2,-0.3,-2.6], size: [2.1,1.25,3.1], slot: 'trim', color: 'cf2430', deg: 8 },
    { t: 'box', at: [-8.2,0.95,-2.6], size: [0.5,0.3,1.1], slot: 'trim', color: '2f3236', deg: 8 },
    { t: 'box', at: [-8.2,1.25,-2.6], size: [0.6,1.7,0.55], slot: 'trim', color: 'eef0f0', deg: 8 }
  ]
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
