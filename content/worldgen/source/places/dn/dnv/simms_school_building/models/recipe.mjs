// Simms School Building: The old Simms School in Huntington: tan brick pavilions flanking a porch of white columns with arched doors, an open upper gallery under a red tile roof, and plain brick wings.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'simms_school_building',
  title: 'Simms School Building',
  anchor: [-82.42630491,38.41398614],
  heading: -11.768,
  description: 'The old Simms School in Huntington: tan brick pavilions flanking a porch of white columns with arched doors, an open upper gallery under a red tile roof, and plain brick wings.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 8,
  ground: false,
  tone: { wall: 'b08055', trim: 'dfd8c6', roof: '706a62', base: '96705a', glass: '2e373c', door: 'dfd8c6' },
  mat: { wall: 'brick', roof: 'membrane' },
  masses: [
    {
      of: { rect: [-19.2,0,19.4,32,0] },
      h: 10.6,
      floors: [5.6,5],
      face: { style: 'georgian', bay: 3.8, w: 1.7, h: 0.5, lights: [3,3], surround: 'flat', trim: 'dfd8c6', frame: 'dfd8c6' },
      base: { h: 1.2, out: 0.1 },
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.8, coping: 'dfd8c6' }
    },
    {
      of: { rect: [11.3,-6.6,35.5,19.4,0] },
      h: 10.2,
      floors: [5.4,4.8],
      face: { style: 'georgian', bay: 3.8, w: 1.7, h: 0.5, lights: [3,3], surround: 'flat', trim: 'dfd8c6', frame: 'dfd8c6' },
      faces: { "0": 'blank' },
      base: false,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.7, coping: 'dfd8c6' }
    },
    {
      of: { rect: [-2.6,5.8,7.4,21,0] },
      h: 11.4,
      floors: [6,5.4],
      face: {
        style: 'georgian',
        bay: 3.8,
        w: 2.1,
        h: 0.5,
        lights: [3,3],
        surround: 'flat',
        trim: 'dfd8c6',
        frame: 'dfd8c6',
        n: 1,
        rows: { "0": { surround: 'pediment' } }
      },
      faces: { "2": 'blank' },
      base: { h: 1.6, out: 0.1 },
      cornice: 'classical',
      corniceColor: '8d6448',
      roof: { type: 'flat', parapet: 0.9, coping: 'dfd8c6' }
    },
    {
      of: { rect: [25.3,5.8,7.4,21,0] },
      h: 11.4,
      floors: [6,5.4],
      face: {
        style: 'georgian',
        bay: 3.8,
        w: 2.1,
        h: 0.5,
        lights: [3,3],
        surround: 'flat',
        trim: 'dfd8c6',
        frame: 'dfd8c6',
        n: 1,
        rows: { "0": { surround: 'pediment' } }
      },
      faces: { "2": 'blank' },
      base: { h: 1.6, out: 0.1 },
      cornice: 'classical',
      corniceColor: '8d6448',
      roof: { type: 'flat', parapet: 0.9, coping: 'dfd8c6' }
    }
  ],
  parts: [
    { t: 'box', at: [11.35,0,8.6], size: [20.5,1.6,11], color: '96705a' },
    { t: 'box', at: [11.35,1.6,3.35], size: [20.5,9,0.3], color: 'b08055' },
    { t: 'door', at: [2.8,3.55], y: 1.6, w: 2, h: 3.9, head: 'round', surround: 'arch' },
    { t: 'window', at: [2.8,3.55], y: 7.2, w: 1.4, h: 2.2, head: 'flat' },
    { t: 'door', at: [6.2,3.55], y: 1.6, w: 2, h: 3.9, head: 'round', surround: 'arch' },
    { t: 'window', at: [6.2,3.55], y: 7.2, w: 1.4, h: 2.2, head: 'flat' },
    { t: 'door', at: [9.6,3.55], y: 1.6, w: 2, h: 3.9, head: 'round', surround: 'arch' },
    { t: 'window', at: [9.6,3.55], y: 7.2, w: 1.4, h: 2.2, head: 'flat' },
    { t: 'door', at: [13,3.55], y: 1.6, w: 2, h: 3.9, head: 'round', surround: 'arch' },
    { t: 'window', at: [13,3.55], y: 7.2, w: 1.4, h: 2.2, head: 'flat' },
    { t: 'door', at: [16.4,3.55], y: 1.6, w: 2, h: 3.9, head: 'round', surround: 'arch' },
    { t: 'window', at: [16.4,3.55], y: 7.2, w: 1.4, h: 2.2, head: 'flat' },
    { t: 'door', at: [19.8,3.55], y: 1.6, w: 2, h: 3.9, head: 'round', surround: 'arch' },
    { t: 'window', at: [19.8,3.55], y: 7.2, w: 1.4, h: 2.2, head: 'flat' },
    { t: 'column', at: [4.1499999999999995,13.6], y: 1.6, h: 4.6, r: 0.26, color: 'dfd8c6', order: 'doric' },
    { t: 'column', at: [7.75,13.6], y: 1.6, h: 4.6, r: 0.26, color: 'dfd8c6', order: 'doric' },
    { t: 'column', at: [11.35,13.6], y: 1.6, h: 4.6, r: 0.26, color: 'dfd8c6', order: 'doric' },
    { t: 'column', at: [14.95,13.6], y: 1.6, h: 4.6, r: 0.26, color: 'dfd8c6', order: 'doric' },
    { t: 'column', at: [18.55,13.6], y: 1.6, h: 4.6, r: 0.26, color: 'dfd8c6', order: 'doric' },
    { t: 'box', at: [11.35,6.2,8.7], size: [20.5,0.8,10.6], color: 'dfd8c6' },
    {
      t: 'rods',
      color: 'dfd8c6',
      lines: [
        [[4.1499999999999995,7,13.6],[4.1499999999999995,9.7,13.6],0.1],
        [[7.75,7,13.6],[7.75,9.7,13.6],0.1],
        [[11.35,7,13.6],[11.35,9.7,13.6],0.1],
        [[14.95,7,13.6],[14.95,9.7,13.6],0.1],
        [[18.55,7,13.6],[18.55,9.7,13.6],0.1],
        [[1.1,8,13.6],[21.6,8,13.6],0.06]
      ]
    },
    { t: 'box', at: [11.35,9.7,8.9], size: [20.6,0.35,10.4], color: 'dfd8c6' },
    { t: 'sheet', faces: [[[1,10.05,14.5],[21.7,10.05,14.5],[21.7,11.5,10],[1,11.5,10]]], color: '8e4a3c' },
    { t: 'sign', at: [11.35,14], y: 6.35, h: 0.48, text: 'SIMMS SCHOOL BUILDING', color: '6d675a', w: 12, d: 0.06 },
    { t: 'steps', at: [11.35,14.3], w: 17, n: 7, h: 1.6, out: 0.3 },
    { t: 'front', mass: 2, edge: 0, shape: 'raised', w: 4, h: 1.6, thick: 0.4 },
    { t: 'front', mass: 3, edge: 0, shape: 'raised', w: 4, h: 1.6, thick: 0.4 }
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
