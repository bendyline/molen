// Brentwood Cathedral: Brentwood Cathedral: a classical church by Quinlan Terry in gray-brown ragstone with white pilasters and round-headed windows, a semicircular columned porch in the middle of the north front, ball finials on the parapet and a small domed lantern over the raised middle.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'brentwood_cathedral',
  title: 'Brentwood Cathedral',
  anchor: [0.3065108,51.6196802],
  heading: 0.528586,
  description: 'Brentwood Cathedral: a classical church by Quinlan Terry in gray-brown ragstone with white pilasters and round-headed windows, a semicircular columned porch in the middle of the north front, ball finials on the parapet and a small domed lantern over the raised middle.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'aaa18c', trim: 'dedbd1', roof: '7d8288', base: '98907e', glass: '303a44', door: '262a28' },
  mat: { wall: 'stone_limestone', roof: 'metal_standing_seam', trim: 'plaster_lime' },
  masses: [
    {
      of: {
        ring: [[-17.9,-12.6],[16.7,-12.6],[16.9,14.3],[10.4,14.4],[10.3,17.4],[-5.3,17.7],[-5.3,16.1],[-11.4,15.7],[-10.5,7.2],[-18.1,7.3]]
      },
      h: 8.2,
      floors: 1,
      face: { style: 'arched', bay: 4, w: 1.9, h: 0.62, sillAt: 0.22, frame: 'cfccc2', surround: 'arch', trim: 'dedbd1' },
      base: { h: 0.9, out: 0.15 },
      pilasters: { bay: 4, w: 0.65, d: 0.18, color: 'dedbd1' },
      cornice: 'classical',
      corniceColor: 'dedbd1',
      roof: { type: 'flat', parapet: 0.8, coping: 'dedbd1' }
    },
    {
      of: { rect: [0,1.5,19,17,0] },
      y: 8.2,
      h: 4.4,
      floors: 1,
      face: { style: 'arched', bay: 3.1, w: 1.3, h: 0.55, sillAt: 0.25, frame: 'dedbd1' },
      color: 'b5ab90',
      cornice: 'classical',
      corniceColor: 'dedbd1',
      roof: { type: 'hip', pitch: 22, over: 0.5 }
    }
  ],
  parts: [
    { t: 'box', at: [-10.7,8.2,-12.75], size: [7.4,1.1,0.5], color: 'dedbd1' },
    { t: 'box', at: [9.9,8.2,-12.75], size: [7.4,1.1,0.5], color: 'dedbd1' },
    { t: 'sheet', faces: [[[-6.799999999999999,9.3,-13.03],[-14.6,9.3,-13.03],[-10.7,11.1,-13.03]]], color: 'dedbd1' },
    { t: 'sheet', faces: [[[13.8,9.3,-13.03],[6,9.3,-13.03],[9.9,11.1,-13.03]]], color: 'dedbd1' },
    { t: 'column', at: [-5.355282581475767,-14.445084971874738], h: 6, r: 0.36, order: 'doric', color: 'dedbd1' },
    { t: 'column', at: [-3.6783073766282905,-16.840053768033613], h: 6, r: 0.36, order: 'doric', color: 'dedbd1' },
    { t: 'column', at: [-1.2958655048003247,-17.851340343707854], h: 6, r: 0.36, order: 'doric', color: 'dedbd1' },
    { t: 'column', at: [0.0958655048003273,-17.851340343707854], h: 6, r: 0.36, order: 'doric', color: 'dedbd1' },
    { t: 'column', at: [2.4783073766282926,-16.84005376803361], h: 6, r: 0.36, order: 'doric', color: 'dedbd1' },
    { t: 'column', at: [4.155282581475768,-14.445084971874738], h: 6, r: 0.36, order: 'doric', color: 'dedbd1' },
    {
      t: 'turned',
      at: [-0.6,-12.9],
      layers: [[6,5.3],[6.9,5.3],[6.9,5.75],[7.25,5.75],[7.25,5.2],[8.5,5.2],[8.5,0.1]],
      color: 'dedbd1'
    },
    { t: 'door', edge: 0, x: 17.3, w: 2.1, h: 3.8, hood: 'pediment', color: '262a28' },
    { t: 'door', edge: 0, x: 32.4, w: 1.6, h: 3, hood: true },
    {
      t: 'boxes',
      at: [[-17.6,9.2,-12.45,0.45,0.35,0.45],[-13.9,9.2,-12.45,0.45,0.35,0.45],[-10.7,9.2,-12.45,0.45,0.35,0.45],[-7.2,9.2,-12.45,0.45,0.35,0.45],[-3.6,9.2,-12.45,0.45,0.35,0.45],[2.4,9.2,-12.45,0.45,0.35,0.45],[6.2,9.2,-12.45,0.45,0.35,0.45],[9.9,9.2,-12.45,0.45,0.35,0.45],[13.5,9.2,-12.45,0.45,0.35,0.45],[16.4,9.2,-12.45,0.45,0.35,0.45]],
      color: 'dedbd1',
      near: 1
    },
    { t: 'finial', at: [-17.6,-12.45], y: 9.5, kind: 'ball', h: 0.9, color: 'dedbd1', near: 1 },
    { t: 'finial', at: [-14.2,-12.45], y: 9.5, kind: 'ball', h: 0.9, color: 'dedbd1', near: 1 },
    { t: 'finial', at: [-7.2,-12.45], y: 9.5, kind: 'ball', h: 0.9, color: 'dedbd1', near: 1 },
    { t: 'finial', at: [-3.6,-12.45], y: 9.5, kind: 'ball', h: 0.9, color: 'dedbd1', near: 1 },
    { t: 'finial', at: [2.4,-12.45], y: 9.5, kind: 'ball', h: 0.9, color: 'dedbd1', near: 1 },
    { t: 'finial', at: [6.2,-12.45], y: 9.5, kind: 'ball', h: 0.9, color: 'dedbd1', near: 1 },
    { t: 'finial', at: [13.5,-12.45], y: 9.5, kind: 'ball', h: 0.9, color: 'dedbd1', near: 1 },
    { t: 'finial', at: [16.4,-12.45], y: 9.5, kind: 'ball', h: 0.9, color: 'dedbd1', near: 1 },
    {
      t: 'dome',
      at: [0,1.5],
      y: 14.6,
      r: 2.2,
      n: 8,
      drum: 3.6,
      columns: 8,
      rise: 1.9,
      ribs: 8,
      lantern: 1,
      lanternR: 0.4,
      finial: 'cross',
      finialH: 1.4,
      dome: '7d8288'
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
