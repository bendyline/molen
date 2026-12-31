// Evangelistria Church, Piraeus: Evangelistria Church in Piraeus: an ochre neoclassical Greek Orthodox church with white trim, two matching bell towers with paired arched openings, a gabled centre with tall arched windows and a triple arched entrance on columns.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'evangelistria_church_piraeus',
  title: 'Evangelistria Church, Piraeus',
  anchor: [23.65367543,37.94452653],
  heading: 123.69006753,
  description: 'Evangelistria Church in Piraeus: an ochre neoclassical Greek Orthodox church with white trim, two matching bell towers with paired arched openings, a gabled centre with tall arched windows and a triple arched entrance on columns.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'c9a86c', trim: 'eae4d4', roof: 'a5624a', base: 'b3aa98', glass: '39404a', door: '4a2e22' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [0,-0.3,10,37.6,0] },
      h: 14.6,
      floors: [6.4,8],
      face: {
        style: 'arched',
        bay: 4,
        w: 1.6,
        h: 0.6,
        sillAt: 0.22,
        lights: [3,4],
        surround: 'arch',
        frame: 'eae4d4',
        rows: { "0": 'blank' }
      },
      faces: { "0": 'blank', "2": 'blank' },
      courses: [1],
      cornice: 'simple',
      corniceColor: 'eae4d4',
      roof: { type: 'gable', pitch: 17, over: 0.45, verge: 'board', dir: 90, maxGable: 20 }
    },
    {
      of: { rect: [0,-4.3,21.4,10,0] },
      h: 12.6,
      floors: 2,
      face: { style: 'arched', bay: 3.4, w: 1.3, h: 0.6, sillAt: 0.22, lights: [3,4], surround: 'arch', frame: 'eae4d4' },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'eae4d4',
      roof: { type: 'gable', pitch: 17, over: 0.45, verge: 'board', dir: 0 }
    },
    {
      of: { rect: [-7.4,8.6,4.9,16,0] },
      h: 10.8,
      floors: [5.6,5],
      face: { style: 'arched', bay: 3.6, w: 1.2, h: 0.62, sillAt: 0.22, lights: [3,4], surround: 'arch', frame: 'eae4d4' },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'eae4d4',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [7.4,8.6,4.9,16,0] },
      h: 10.8,
      floors: [5.6,5],
      face: { style: 'arched', bay: 3.6, w: 1.2, h: 0.62, sillAt: 0.22, lights: [3,4], surround: 'arch', frame: 'eae4d4' },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'eae4d4',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [-6.9,-13.2,4,8,0] },
      h: 10,
      floors: 2,
      face: { style: 'arched', bay: 3, w: 1.1, h: 0.55, sillAt: 0.22, lights: [3,4], surround: 'arch', frame: 'eae4d4' },
      cornice: 'classical',
      corniceColor: 'eae4d4',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [6.9,-13.2,4,8,0] },
      h: 10,
      floors: 2,
      face: { style: 'arched', bay: 3, w: 1.1, h: 0.55, sillAt: 0.22, lights: [3,4], surround: 'arch', frame: 'eae4d4' },
      cornice: 'classical',
      corniceColor: 'eae4d4',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [-10.9,14.2,5.9,6.6,0] },
      y: 0,
      h: 16.2,
      floors: [6.4,5,4],
      face: {
        style: 'arched',
        bay: 3,
        w: 1.4,
        h: 0.62,
        sillAt: 0.22,
        lights: [3,4],
        surround: 'arch',
        frame: 'eae4d4',
        n: 1,
        rows: { "0": { h: 0.6 }, "2": 'blank' }
      },
      base: { h: 0.8, out: 0.15 },
      courses: [1,2],
      cornice: 'classical',
      corniceColor: 'eae4d4',
      roof: { type: 'flat', parapet: 0.3 }
    },
    {
      of: { rect: [10.9,14.2,5.9,6.6,0] },
      y: 0,
      h: 16.2,
      floors: [6.4,5,4],
      face: {
        style: 'arched',
        bay: 3,
        w: 1.4,
        h: 0.62,
        sillAt: 0.22,
        lights: [3,4],
        surround: 'arch',
        frame: 'eae4d4',
        n: 1,
        rows: { "0": { h: 0.6 }, "2": 'blank' }
      },
      base: { h: 0.8, out: 0.15 },
      courses: [1,2],
      cornice: 'classical',
      corniceColor: 'eae4d4',
      roof: { type: 'flat', parapet: 0.3 }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-10.9,14.2],
      w: 4.7,
      d: 4.7,
      y: 16.4,
      h: 5,
      stages: [1],
      belfry: { n: 2, w: 1.15, h: 0.62 },
      top: 'gable',
      topH: 1.3,
      topColor: 'a5624a'
    },
    { t: 'finial', at: [-10.9,14.2], y: 22.6, h: 1.1, kind: 'cross' },
    {
      t: 'tower',
      at: [10.9,14.2],
      w: 4.7,
      d: 4.7,
      y: 16.4,
      h: 5,
      stages: [1],
      belfry: { n: 2, w: 1.15, h: 0.62 },
      top: 'gable',
      topH: 1.3,
      topColor: 'a5624a'
    },
    { t: 'finial', at: [10.9,14.2], y: 22.6, h: 1.1, kind: 'cross' },
    {
      t: 'arcade',
      mass: 0,
      edge: 0,
      depth: 1.8,
      h: 5.4,
      bay: 3.1,
      w: 2.3,
      open: 4.6,
      thick: 0.45,
      head: 'round',
      color: 'eae4d4',
      roofColor: 'a5624a'
    },
    { t: 'door', mass: 0, edge: 0, x: 1.9, w: 1.6, h: 3.8, head: 'round' },
    { t: 'door', mass: 0, edge: 0, x: 5, w: 1.6, h: 3.8, head: 'round' },
    { t: 'door', mass: 0, edge: 0, x: 8.1, w: 1.6, h: 3.8, head: 'round' },
    { t: 'window', mass: 0, edge: 0, x: 2.6, y: 7.2, w: 1, h: 3.2, head: 'round' },
    { t: 'window', mass: 0, edge: 0, x: 5, y: 7.2, w: 1.8, h: 4.6, head: 'round' },
    { t: 'window', mass: 0, edge: 0, x: 7.4, y: 7.2, w: 1, h: 3.2, head: 'round' },
    { t: 'steps', mass: 0, edge: 0, n: 6, w: 12, h: 1, out: 4.4 },
    { t: 'door', mass: 6, edge: 0, w: 1.6, h: 3.2, head: 'round', hood: 'pediment' },
    { t: 'door', mass: 7, edge: 0, w: 1.6, h: 3.2, head: 'round', hood: 'pediment' },
    { t: 'finial', at: [0,18.3], y: 16.1, h: 1.3, kind: 'cross' }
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
