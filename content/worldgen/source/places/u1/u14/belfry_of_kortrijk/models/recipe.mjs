// Belfry of Kortrijk: The Belfry of Kortrijk on the Grote Markt: a square brick tower on a stone foot with four slender corner turrets under slate spires, a clock, an open octagonal bell lantern with two gilded figures and a tall central spire.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'belfry_of_kortrijk',
  title: 'Belfry of Kortrijk',
  anchor: [3.26560867,50.82756797],
  heading: 12,
  description: 'The Belfry of Kortrijk on the Grote Markt: a square brick tower on a stone foot with four slender corner turrets under slate spires, a clock, an open octagonal bell lantern with two gilded figures and a tall central spire.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: { wall: '8f5f4a', trim: 'c2b59a', roof: '40464e', base: '9a9284', glass: '2c3338', door: '7a2f26', gold: 'd1a542' },
  mat: { wall: 'brick', roof: 'slate', base: 'stone_ashlar' },
  masses: [
    {
      of: { rect: [0.2,0.2,6.3,6.3,0] },
      h: 5.2,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: { h: 0.5, out: 0.1 },
      cornice: 'band',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0.2,0.2,6.14,6.14,0] },
      y: 5.2,
      h: 13.6,
      floors: [3.6,3.4,3.4,3.2],
      face: {
        style: 'gothic',
        bay: 1.7,
        w: 0.7,
        h: 0.55,
        n: 2,
        head: 'flat',
        surround: 'lintel',
        rows: { "2": 'blank', "3": { head: 'pointed', h: 0.68 } }
      },
      base: false,
      courses: [1,2,3],
      cornice: 'corbel',
      quoins: 'c2b59a',
      roof: { type: 'flat', parapet: 0.7, coping: 'c2b59a' }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, w: 2.2, h: 3.6, head: 'pointed', surround: 'arch', color: '7a2f26' },
    { t: 'clock', at: [0.2,3.37], deg: 0, y: 15.4, r: 0.85 },
    { t: 'clock', at: [3.37,0.2], deg: -90, y: 15.4, r: 0.85 },
    { t: 'clock', at: [0.2,-2.97], deg: -180, y: 15.4, r: 0.85 },
    { t: 'clock', at: [-2.97,0.2], deg: 90, y: 15.4, r: 0.85 },
    { t: 'boxes', near: 1, slot: 'trim', color: 'c2b59a', at: [[0.2,12.9,3.33,2.2,1.7,0.22,0]] },
    {
      t: 'boxes',
      near: 2,
      slot: 'trim',
      color: 'a89a80',
      at: [[0.2,13.15,3.44,1.1,1.15,0.1,0],[-0.55,13.2,3.44,0.35,1.1,0.1,0],[0.95,13.2,3.44,0.35,1.1,0.1,0]]
    },
    {
      t: 'turned',
      at: [-2.7,-2.7],
      layers: [[16.6,0.25],[17.6,0.78],[21.6,0.78],[21.8,0.92],[22.1,0.92]],
      slot: 'wall',
      color: '8f5f4a',
      n: 8
    },
    { t: 'turned', at: [-2.7,-2.7], layers: [[22.1,0.95],[23,0.55],[26.3,0.05]], slot: 'roof', color: '40464e', n: 8 },
    { t: 'finial', at: [-2.7,26.2,-2.7], h: 0.9, kind: 'ball' },
    {
      t: 'turned',
      at: [3.1,-2.7],
      layers: [[16.6,0.25],[17.6,0.78],[21.6,0.78],[21.8,0.92],[22.1,0.92]],
      slot: 'wall',
      color: '8f5f4a',
      n: 8
    },
    { t: 'turned', at: [3.1,-2.7], layers: [[22.1,0.95],[23,0.55],[26.3,0.05]], slot: 'roof', color: '40464e', n: 8 },
    { t: 'finial', at: [3.1,26.2,-2.7], h: 0.9, kind: 'ball' },
    {
      t: 'turned',
      at: [3.1,3.1],
      layers: [[16.6,0.25],[17.6,0.78],[21.6,0.78],[21.8,0.92],[22.1,0.92]],
      slot: 'wall',
      color: '8f5f4a',
      n: 8
    },
    { t: 'turned', at: [3.1,3.1], layers: [[22.1,0.95],[23,0.55],[26.3,0.05]], slot: 'roof', color: '40464e', n: 8 },
    { t: 'finial', at: [3.1,26.2,3.1], h: 0.9, kind: 'ball' },
    {
      t: 'turned',
      at: [-2.7,3.1],
      layers: [[16.6,0.25],[17.6,0.78],[21.6,0.78],[21.8,0.92],[22.1,0.92]],
      slot: 'wall',
      color: '8f5f4a',
      n: 8
    },
    { t: 'turned', at: [-2.7,3.1], layers: [[22.1,0.95],[23,0.55],[26.3,0.05]], slot: 'roof', color: '40464e', n: 8 },
    { t: 'finial', at: [-2.7,26.2,3.1], h: 0.9, kind: 'ball' },
    {
      t: 'turned',
      at: [0.2,0.2],
      layers: [[18.8,2.35],[21.3,2.25],[21.55,2.55],[21.8,2.55]],
      slot: 'roof',
      color: '40464e',
      n: 8
    },
    {
      t: 'rods',
      color: '6e4034',
      lines: [
        [[1.96,21.8,0.93],[1.96,24.4,0.93],0.16],
        [[0.93,21.8,1.96],[0.93,24.4,1.96],0.16],
        [[-0.53,21.8,1.96],[-0.53,24.4,1.96],0.16],
        [[-1.56,21.8,0.93],[-1.56,24.4,0.93],0.16],
        [[-1.56,21.8,-0.53],[-1.56,24.4,-0.53],0.16],
        [[-0.53,21.8,-1.56],[-0.53,24.4,-1.56],0.16],
        [[0.93,21.8,-1.56],[0.93,24.4,-1.56],0.16],
        [[1.96,21.8,-0.53],[1.96,24.4,-0.53],0.16]
      ]
    },
    {
      t: 'rods',
      near: 1,
      color: '6e4034',
      lines: [
        [[1.96,23.6,0.93],[1.45,24.3,1.45],0.09],
        [[1.45,24.3,1.45],[0.93,23.6,1.96],0.09],
        [[1.96,22.6,0.93],[0.93,22.6,1.96],0.06],
        [[0.93,23.6,1.96],[0.2,24.3,1.96],0.09],
        [[0.2,24.3,1.96],[-0.53,23.6,1.96],0.09],
        [[0.93,22.6,1.96],[-0.53,22.6,1.96],0.06],
        [[-0.53,23.6,1.96],[-1.04,24.3,1.45],0.09],
        [[-1.04,24.3,1.45],[-1.56,23.6,0.93],0.09],
        [[-0.53,22.6,1.96],[-1.56,22.6,0.93],0.06],
        [[-1.56,23.6,0.93],[-1.56,24.3,0.2],0.09],
        [[-1.56,24.3,0.2],[-1.56,23.6,-0.53],0.09],
        [[-1.56,22.6,0.93],[-1.56,22.6,-0.53],0.06],
        [[-1.56,23.6,-0.53],[-1.04,24.3,-1.04],0.09],
        [[-1.04,24.3,-1.04],[-0.53,23.6,-1.56],0.09],
        [[-1.56,22.6,-0.53],[-0.53,22.6,-1.56],0.06],
        [[-0.53,23.6,-1.56],[0.2,24.3,-1.56],0.09],
        [[0.2,24.3,-1.56],[0.93,23.6,-1.56],0.09],
        [[-0.53,22.6,-1.56],[0.93,22.6,-1.56],0.06],
        [[0.93,23.6,-1.56],[1.45,24.3,-1.04],0.09],
        [[1.45,24.3,-1.04],[1.96,23.6,-0.53],0.09],
        [[0.93,22.6,-1.56],[1.96,22.6,-0.53],0.06],
        [[1.96,23.6,-0.53],[1.96,24.3,0.2],0.09],
        [[1.96,24.3,0.2],[1.96,23.6,0.93],0.09],
        [[1.96,22.6,-0.53],[1.96,22.6,0.93],0.06]
      ]
    },
    {
      t: 'turned',
      at: [0.2,0.2],
      layers: [[22.4,0.25],[22.6,0.75],[23.4,0.55],[23.7,0.15]],
      color: '4f5a44',
      n: 10,
      near: 1
    },
    { t: 'rods', near: 1, color: '3a302a', lines: [[[0.2,23.6,0.2],[0.2,24.5,0.2],0.08]] },
    {
      t: 'statue',
      at: [-0.45,1.9],
      y: 21.8,
      h: 1.5,
      pose: 'stand',
      arms: ["out","down"],
      wear: 'dress',
      color: 'd4aa48',
      base: 'd4aa48',
      pedestal: [0,0],
      near: 1
    },
    {
      t: 'statue',
      at: [0.85,1.9],
      y: 21.8,
      h: 1.5,
      pose: 'stand',
      arms: ["down","out"],
      wear: 'coat',
      color: 'd4aa48',
      base: 'd4aa48',
      pedestal: [0,0],
      near: 1
    },
    {
      t: 'turned',
      at: [0.2,0.2],
      layers: [[24.4,2.35],[24.7,2.45],[25.5,1.35],[25.9,1.05]],
      slot: 'roof',
      color: '40464e',
      n: 8
    },
    {
      t: 'turned',
      at: [0.2,0.2],
      layers: [[25.9,0.8],[26.8,0.8],[27,1.15],[27.7,0.62],[30.6,0.06]],
      slot: 'roof',
      color: '40464e',
      n: 8
    },
    { t: 'finial', at: [0.2,30.5,0.2], h: 1.2, kind: 'vane' },
    {
      t: 'boxes',
      color: 'ded9cc',
      at: [[5.6,0,1,2.4,1.1,8.4,-5.3],[5.5,1.1,1,1.4,1.5,6,-5.3],[5.4,2.6,1,1.3,2.2,2.4,-5.3]]
    },
    {
      t: 'statue',
      at: [5.5,1],
      y: 4.8,
      h: 2.2,
      pose: 'stand',
      arms: ["raise","down"],
      wear: 'robe',
      color: 'e4e0d4',
      base: 'e4e0d4',
      pedestal: [0,0],
      deg: 90,
      near: 1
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
