// Abbeville Opera House: The Abbeville Opera House on Court Square: a three-storey red brick block with banded ground floor, brick quoins, white sash windows under stone-keyed lintels, a small columned doorcase lettered Opera House, and the tall stage house behind.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'abbeville_opera_house',
  title: 'Abbeville Opera House',
  anchor: [-82.3778781,34.1776199],
  heading: 0.656661,
  description: 'The Abbeville Opera House on Court Square: a three-storey red brick block with banded ground floor, brick quoins, white sash windows under stone-keyed lintels, a small columned doorcase lettered Opera House, and the tall stage house behind.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-25.28,12.16],[25.12,12.33],[25.09,-12.32],[-25.26,-12.15]]}], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: '9a5240', trim: 'd8d0bc', base: '7e4434', roof: '6a6a68', glass: '2a3236', door: '4a2a22' },
  mat: { wall: 'brick', roof: 'membrane', trim: 'stone_limestone' },
  masses: [
    {
      of: 'plan',
      h: 13,
      floors: [4.4,4.4,4.2],
      face: {
        style: 'georgian',
        bay: 3.1,
        w: 1.25,
        h: 0.68,
        frame: 'ece8de',
        lights: [1,2],
        surround: 'lintel',
        trim: 'd8d0bc',
        rows: {
          "2": { style: 'georgian', bay: 3.1, w: 1.7, h: 0.55, frame: 'ece8de', lights: [3,2], surround: 'flat', trim: 'd8d0bc' }
        }
      },
      faces: {
        "3": {
          style: 'georgian',
          bay: 3.1,
          w: 1.25,
          h: 0.68,
          frame: 'ece8de',
          lights: [1,2],
          surround: 'lintel',
          trim: 'd8d0bc',
          n: 7,
          edge: 0.8,
          skip: [3],
          rows: {
            "2": { style: 'georgian', bay: 3.1, w: 1.8, h: 0.55, frame: 'ece8de', lights: [3,2], surround: 'flat', trim: 'd8d0bc' }
          }
        }
      },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.5,
      corniceColor: 'd8d0bc',
      dentils: true,
      quoins: '7e4434',
      base: { h: 0.6, out: 0.1 },
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { rect: [14.95,0,19.9,24.2,0] },
      y: 13,
      h: 6.5,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'band',
      color: '9a5240',
      corniceColor: 'd8d0bc',
      roof: { type: 'flat', parapet: 0.6 }
    }
  ],
  parts: [
    { t: 'relief', near: 1, mass: 0, edge: 3, x: 4.6, y: 0.9, w: 8.6, h: 0.14, d: 0.1, color: '7e4434' },
    { t: 'relief', near: 1, mass: 0, edge: 3, x: 4.6, y: 1.7, w: 8.6, h: 0.14, d: 0.1, color: '7e4434' },
    { t: 'relief', near: 1, mass: 0, edge: 3, x: 4.6, y: 2.5, w: 8.6, h: 0.14, d: 0.1, color: '7e4434' },
    { t: 'relief', near: 1, mass: 0, edge: 3, x: 4.6, y: 3.3, w: 8.6, h: 0.14, d: 0.1, color: '7e4434' },
    { t: 'relief', near: 1, mass: 0, edge: 3, x: 19.7, y: 0.9, w: 8.6, h: 0.14, d: 0.1, color: '7e4434' },
    { t: 'relief', near: 1, mass: 0, edge: 3, x: 19.7, y: 1.7, w: 8.6, h: 0.14, d: 0.1, color: '7e4434' },
    { t: 'relief', near: 1, mass: 0, edge: 3, x: 19.7, y: 2.5, w: 8.6, h: 0.14, d: 0.1, color: '7e4434' },
    { t: 'relief', near: 1, mass: 0, edge: 3, x: 19.7, y: 3.3, w: 8.6, h: 0.14, d: 0.1, color: '7e4434' },
    {
      t: 'portal',
      mass: 0,
      edge: 3,
      w: 4.6,
      h: 4.6,
      d: 0.6,
      rise: 0,
      doorW: 2.2,
      doorH: 3.2,
      color: 'd8d0bc',
      roofColor: 'd8d0bc'
    },
    { t: 'box', at: [-26.1,4.6,0], size: [2,0.4,5.4], color: 'd8d0bc' },
    { t: 'sign', at: [-25.92,0], deg: 90, y: 3.55, h: 0.55, w: 4.2, text: 'OPERA HOUSE', color: '5a3a2a' },
    { t: 'window', mass: 0, edge: 3, y: 5.4, w: 3.8, h: 2.7, head: 'flat', lights: [3,2], frame: 'ece8de' },
    { t: 'rods', color: 'e8e6e0', lines: [[[-25.6,3.6,-3.4],[-27.3,4.9,-3.4],0.06]] },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'a3303a',
      faces: [[[-27.3,4.9,-3.4],[-26.4,4.2,-3.4],[-26.4,2.9,-3.4],[-27.3,3.4,-3.4]]]
    },
    { t: 'rods', color: 'e8e6e0', lines: [[[-25.6,3.6,3.4],[-27.3,4.9,3.4],0.06]] },
    {
      t: 'sheet',
      slot: 'trim',
      color: 'e6e4dc',
      faces: [[[-27.3,4.9,3.4],[-26.4,4.2,3.4],[-26.4,2.9,3.4],[-27.3,3.4,3.4]]]
    },
    { t: 'rods', color: '26282a', lines: [[[-29.5,0,-7],[-29.5,4.2,-7],0.1]] },
    { t: 'turned', at: [-29.5,-7], color: 'efe8cc', layers: [[4.2,0.18],[4.5,0.32],[4.8,0.08]] },
    { t: 'rods', color: '26282a', lines: [[[-29.5,0,7],[-29.5,4.2,7],0.1]] },
    { t: 'turned', at: [-29.5,7], color: 'efe8cc', layers: [[4.2,0.18],[4.5,0.32],[4.8,0.08]] }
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
