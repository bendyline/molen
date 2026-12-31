// Tuam Town Hall: The Town Hall of Tuam on The Square: two storeys of gray limestone with pale dressings under a slate roof, and at one end a square clock tower with a statue niche, ending in an octagonal cupola with a small dome and vane.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tuam_town_hall',
  title: 'Tuam Town Hall',
  anchor: [-8.85137918,53.51469277],
  heading: 74.476,
  description: 'The Town Hall of Tuam on The Square: two storeys of gray limestone with pale dressings under a slate roof, and at one end a square clock tower with a statue niche, ending in an octagonal cupola with a small dome and vane.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-12.21,-4],[-12.33,3.7],[6.58,3.98],[6.64,3.07],[11.59,3.16],[11.64,-3.65]]}], parts: [] };

const design = {
  front: 5,
  ground: false,
  tone: { wall: '9a9a90', trim: 'd5d2c4', roof: '555d66', base: '7c7b73', glass: '313a40', door: '5a3a2c' },
  mat: { wall: 'stone_drywall', roof: 'slate' },
  masses: [
    {
      of: 'plan',
      h: 9.2,
      floors: [4.5,4.7],
      face: {
        style: 'georgian',
        bay: 4.2,
        w: 2.3,
        h: 0.6,
        lights: [4,3],
        surround: 'flat',
        trim: 'd5d2c4',
        frame: '39403c',
        rows: {
          "0": { style: 'georgian', bay: 4.2, w: 1.9, h: 0.62, lights: [3,3], surround: 'flat', trim: 'd5d2c4', frame: '2f3430' }
        }
      },
      faces: { "0": 'blank', "1": 'blank' },
      quoins: 'd5d2c4',
      base: { h: 0.5, out: 0.1 },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'd5d2c4',
      dentils: true,
      roof: { type: 'hip', pitch: 32, over: 0.15 }
    },
    {
      of: { rect: [-10.1,-2,4.6,4.6,0] },
      y: 0.02,
      h: 13.4,
      floors: [4.5,4.7,4.2],
      face: { style: 'arched', n: 1, w: 1.2, h: 0.66, surround: 'arch', trim: 'd5d2c4' },
      quoins: 'd5d2c4',
      base: { h: 0.5, out: 0.1 },
      courses: [1,2],
      cornice: 'classical',
      corniceColor: 'd5d2c4',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-10.1,-2,4.2,4.2,0] },
      y: 13.4,
      h: 3.6,
      floors: 1,
      slot: 'trim',
      face: 'blank',
      base: false,
      quoins: 'bdbab0',
      cornice: 'classical',
      corniceColor: 'd5d2c4',
      roof: { type: 'flat' }
    }
  ],
  parts: [
    { t: 'clock', at: [-10.1,-4.17], deg: 180, y: 15.2, r: 1.15 },
    { t: 'clock', at: [-12.27,-2], deg: 90, y: 15.2, r: 1.15 },
    { t: 'clock', at: [-7.93,-2], deg: -90, y: 15.2, r: 1.15 },
    { t: 'clock', at: [-10.1,0.16999999999999993], deg: 0, y: 15.2, r: 1.15 },
    { t: 'box', at: [-10.1,6.1,-4.35], size: [0.55,1.8,0.3], color: 'ece9de' },
    { t: 'box', at: [-10.1,5.6,-4.5], size: [1.1,0.35,0.6], color: 'd5d2c4' },
    {
      t: 'cupola',
      at: [-10.1,-2],
      y: 17,
      r: 1.8,
      n: 8,
      drum: 2.2,
      rise: 1.5,
      columns: true,
      dome: '4c545c',
      color: 'd5d2c4'
    },
    { t: 'finial', at: [-10.1,-2], y: 20.7, kind: 'spire', h: 2.4, color: '3a3d40' },
    { t: 'door', mass: 0, edge: 5, u: 0.5, w: 1.6, h: 3.2, head: 'round', surround: 'arch' },
    { t: 'chimneys', at: [[10.6,0,14,0.8,2,0]], pots: true }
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
