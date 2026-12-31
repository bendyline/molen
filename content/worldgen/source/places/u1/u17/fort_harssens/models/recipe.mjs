// Fort Harssens: Turret battery of the 1880s on the harbour spit at Den Helder. Low red-brick casemates with arched, barred openings join two round gun emplacements; a later round tower stands on one of them.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'fort_harssens',
  title: 'Fort Harssens',
  anchor: [4.7815004,52.9639573],
  heading: 129,
  description: 'Turret battery of the 1880s on the harbour spit at Den Helder. Low red-brick casemates with arched, barred openings join two round gun emplacements; a later round tower stands on one of them.',
  estimates: ["Outline and wall positions follow the mapped building and 2 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [
    {
      ring: [[11.17,6.12],[9.39,3.63],[5.56,1.19],[1.99,1.07],[-1.73,-3.8],[-2.83,-10.31],[-3.95,-10.55],[-3.32,-12.92],[-4.93,-13.47],[-3.29,-16.88],[-7.57,-18.73],[-14.99,-18.75],[-12.89,-10.73],[-15.26,-9.95],[-17.9,-6.91],[-18.91,-3.3],[-17.19,1.09],[-13.28,3.94],[-8.11,3.46],[-4.82,0.09],[-2.21,3.31],[-3.16,3.85],[-5.13,7.99],[-5.2,12.2],[-2.93,16.15],[0.68,18.32],[5.15,18.4],[9.32,16.41],[11.15,13.54],[17.52,15.1],[18.01,7.99],[16.29,3.6]]
    },
    { ring: [[17.13,11.48],[17.14,8.92],[12.93,8.87],[12.92,11.43]] }
  ]
};

const design = {
  front: 9,
  tone: { wall: 'a9684e', wall2: 'dcdcd6', roof: '8a9268', trim: 'cbbfae', base: '8d8a83', glass: '33424b', door: '3a332d' },
  mat: { wall: 'brick', wall2: 'concrete_panel', roof: 'gravel', trim: 'stone_limestone', base: 'concrete_plain' },
  masses: [
    {
      of: 'part:0',
      h: 3.6,
      floors: 1,
      face: { style: 'arched', bay: 1.9, w: 0.85, h: 0.4, sillAt: 0.3, lights: [2,3], glass: '2a2c2d', edge: 0.35 },
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', color: '8a9268', parapet: 0.25, coping: 'b8b0a2' }
    },
    {
      of: {
        ring: [[5.6,1.2],[2,1.1],[-3.2,3.9],[-5.1,8],[-5.2,12.2],[-2.9,16.2],[0.7,18.3],[5.2,18.4],[9.3,16.4],[11.8,12.3],[11.8,7.7],[9.4,3.6]]
      },
      grow: -0.12,
      y: 3.6,
      h: 15.4,
      floors: [4,3.6,3.6,4.2],
      slot: 'wall2',
      face: {
        style: 'ribbon',
        h: 0.36,
        sillAt: 0.34,
        mullion: 1.5,
        edge: 0.2,
        rows: { "0": { none: true }, "3": { h: 0.62, sillAt: 0.2 } }
      },
      base: false,
      courses: true,
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.9, color: '8f9294' }
    },
    {
      of: { circle: [3.4,9.7,3.4] },
      y: 19,
      h: 2.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'curtain', h: 0.6, sillAt: 0.26, edge: 0.1 },
      base: false,
      cornice: 'modern',
      roof: { type: 'flat', color: '8f9294' }
    },
    {
      of: 'part:1',
      grow: -0.05,
      h: 14,
      floors: 4,
      slot: 'wall2',
      face: { style: 'slits', bay: 2, w: 0.7, h: 0.5 },
      base: false,
      cornice: 'modern',
      roof: { type: 'flat', parapet: 0.3, color: '8f9294' }
    },
    {
      of: {
        ring: [[-6.9,2.7],[-3.8,-3.2],[-4.8,-7.3],[-7.5,-10.4],[-10,-11.2],[-15.3,-9.9],[-18.8,-5.5],[-18.9,-3.3],[-17.2,1.1],[-13.3,3.9]]
      },
      grow: -0.35,
      y: 3.6,
      h: 1.5,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      roof: { type: 'flat', color: 'a4a198' }
    }
  ],
  parts: [
    { t: 'canopy', mass: 1, edge: 7, w: 3, depth: 4.6, y: 8.8, thick: 3, slot: 'wall2', color: 'd2d3ce' },
    {
      t: 'turned',
      at: [-11.3,-3.7],
      layers: [[5,3.6],[5.5,3.5],[6,2.6],[6.25,1.2],[6.3,0.2]],
      slot: 'base',
      color: '7f8485'
    },
    {
      t: 'rods',
      color: 'c9ccca',
      lines: [[[3.4,21.4,9.7],[3.4,28,9.7],0.09],[[2.2,24.6,9.7],[4.6,24.6,9.7],0.07],[[5.2,21.4,8.4],[5.2,25,8.4],0.05]]
    },
    { t: 'box', at: [3.4,25.4,9.7], size: [2.8,0.3,0.35], slot: 'trim', color: 'e6e6e0' },
    { t: 'door', mass: 0, edge: 15, w: 1.8, h: 2.6, head: 'round', surround: 'arch', trim: 'ece6da' },
    { t: 'door', mass: 0, edge: 4, w: 1.8, h: 2.6, head: 'round', surround: 'arch', trim: 'ece6da' }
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
