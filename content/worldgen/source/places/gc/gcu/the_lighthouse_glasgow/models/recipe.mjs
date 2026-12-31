// The Lighthouse, Glasgow: Former Glasgow Herald building in Mitchell Street, designed by Charles Rennie Mackintosh and opened in 1895, later the Lighthouse design center: a sandstone warehouse with shaped dormers and an octagonal corner tower that swells below its curved pointed roof.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'the_lighthouse_glasgow',
  title: 'The Lighthouse, Glasgow',
  anchor: [-4.2554694,55.8596403],
  heading: -84.472,
  description: 'Former Glasgow Herald building in Mitchell Street, designed by Charles Rennie Mackintosh and opened in 1895, later the Lighthouse design center: a sandstone warehouse with shaped dormers and an octagonal corner tower that swells below its curved pointed roof.',
  estimates: ["Outline and wall positions follow the mapped building and 1 of its mapped parts to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-18.86,1.31],[-21.74,1.09],[-21.6,9.49],[-12.35,9.44],[-12.47,15.18],[18.9,15.67],[20.42,-6.86],[21.86,-9.36],[21.71,-12.71],[19.09,-15.32],[-18.96,-13.66]]
    }
  ],
  parts: [
    {
      ring: [[20.42,-6.86],[21.86,-9.36],[21.71,-12.71],[19.09,-15.32],[15.26,-14.95],[12.6,-12.83],[13.05,-8.17],[15.57,-6.56]]
    }
  ]
};

const design = {
  front: 9,
  tone: {
    wall: 'b98f74',
    wall2: 'c49b80',
    roof: '5f666d',
    trim: 'c8a288',
    base: '94715c',
    glass: '36424b',
    door: '3f4a45',
    metal: '4f5a52'
  },
  mat: {
    wall: 'stone_sandstone',
    wall2: 'stone_sandstone',
    roof: 'slate',
    trim: 'stone_sandstone',
    base: 'stone_sandstone'
  },
  masses: [
    {
      of: 'plan',
      h: 18.6,
      floors: [4.6,3.8,3.6,3.4,3.2],
      face: {
        style: 'classical',
        bay: 3.15,
        w: 1.5,
        h: 0.6,
        head: 'flat',
        surround: 'flat',
        lights: [2,3],
        skip: [],
        rows: {
          "0": { style: 'shop', bay: 4.7, w: 3.5, h: 0.7, head: 'segment', skip: [] },
          "3": { head: 'segment', surround: 'hood', skip: [] },
          "4": { w: 1.7, h: 0.56, head: 'flat', surround: 'none', skip: [] }
        }
      },
      faces: {
        "0": 'blank',
        "1": 'blank',
        "3": 'blank',
        "4": { style: 'mill', bay: 3.4, w: 1.4, h: 0.5, surround: 'none' },
        "9": {
          style: 'classical',
          bay: 3.15,
          w: 1.5,
          h: 0.6,
          head: 'flat',
          surround: 'flat',
          lights: [2,3],
          skip: [0,1],
          rows: {
            "0": { style: 'shop', bay: 4.7, w: 3.5, h: 0.7, head: 'segment', skip: [0] },
            "3": { head: 'segment', surround: 'hood', skip: [0,1] },
            "4": { w: 1.7, h: 0.56, head: 'flat', surround: 'none', skip: [0,1] }
          }
        },
        "10": 'blank'
      },
      base: { h: 0.9 },
      courses: [1,3,4],
      cornice: 'classical',
      corniceScale: 1.1,
      pilasters: { bay: 9.4, w: 0.7, d: 0.22, slot: 'wall', color: 'c49b80', y: 4.8, edges: [9], under: 0 },
      roof: { type: 'mansard', lower: 2, lowerRise: 3.2, upper: 14, over: 0.25 }
    },
    {
      of: 'part:0',
      grow: 0.32,
      h: 25.6,
      floors: [4.6,3.8,3.6,3.4,3.2,3.5,3.5],
      face: {
        style: 'classical',
        n: 1,
        w: 0.8,
        h: 0.62,
        head: 'flat',
        surround: 'flat',
        lights: [1,3],
        rows: { "5": { style: 'blank' }, "6": { w: 0.5, h: 0.5 } }
      },
      base: { h: 0.9, out: 0.14 },
      courses: [1,5],
      cornice: 'none',
      roof: { type: 'none' }
    },
    { of: 'part:0', grow: 0.55, y: 25, h: 0.7, floors: 1, face: 'blank', cornice: 'none', roof: { type: 'flat' } },
    {
      of: 'part:0',
      grow: 0.85,
      y: 25.7,
      h: 2.3,
      floors: 1,
      slot: 'wall2',
      face: { style: 'classical', n: 1, w: 1.5, h: 0.5, head: 'segment', surround: 'flat', lights: [3,1] },
      cornice: 'corbel',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: 'part:0',
      grow: -0.35,
      y: 28,
      h: 1.4,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      cornice: 'simple',
      roof: { type: 'kicked', rise: 6.6, over: 0.35, ribs: true, finial: 'spire' }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 0,
      edge: 9,
      x: 7.2,
      w: 3.6,
      h: 3.9,
      thick: 0.7,
      shape: 'ogee',
      trim: 'c8a288',
      finial: 'ball',
      finialH: 0.7,
      holes: [{"x":0,"y":0.5,"w":1.5,"h":1.7,"head":"flat"}]
    },
    {
      t: 'front',
      mass: 0,
      edge: 9,
      x: 13.4,
      w: 3.6,
      h: 3.9,
      thick: 0.7,
      shape: 'ogee',
      trim: 'c8a288',
      finial: 'ball',
      finialH: 0.7,
      holes: [{"x":0,"y":0.5,"w":1.5,"h":1.7,"head":"flat"}]
    },
    {
      t: 'front',
      mass: 0,
      edge: 9,
      x: 19.6,
      w: 3.6,
      h: 3.9,
      thick: 0.7,
      shape: 'ogee',
      trim: 'c8a288',
      finial: 'ball',
      finialH: 0.7,
      holes: [{"x":0,"y":0.5,"w":1.5,"h":1.7,"head":"flat"}]
    },
    {
      t: 'front',
      mass: 0,
      edge: 9,
      x: 25.8,
      w: 3.6,
      h: 3.9,
      thick: 0.7,
      shape: 'ogee',
      trim: 'c8a288',
      finial: 'ball',
      finialH: 0.7,
      holes: [{"x":0,"y":0.5,"w":1.5,"h":1.7,"head":"flat"}]
    },
    {
      t: 'front',
      mass: 0,
      edge: 9,
      x: 32,
      w: 3.6,
      h: 3.9,
      thick: 0.7,
      shape: 'ogee',
      trim: 'c8a288',
      finial: 'ball',
      finialH: 0.7,
      holes: [{"x":0,"y":0.5,"w":1.5,"h":1.7,"head":"flat"}]
    },
    {
      t: 'front',
      mass: 0,
      edge: 5,
      x: 6,
      w: 3.4,
      h: 3.6,
      thick: 0.7,
      shape: 'ogee',
      trim: 'c8a288',
      finial: 'ball',
      finialH: 0.7,
      holes: [{"x":0,"y":0.5,"w":1.4,"h":1.6,"head":"flat"}]
    },
    {
      t: 'front',
      mass: 0,
      edge: 5,
      x: 13,
      w: 3.4,
      h: 3.6,
      thick: 0.7,
      shape: 'ogee',
      trim: 'c8a288',
      finial: 'ball',
      finialH: 0.7,
      holes: [{"x":0,"y":0.5,"w":1.4,"h":1.6,"head":"flat"}]
    },
    {
      t: 'front',
      mass: 0,
      edge: 5,
      x: 19,
      w: 3.4,
      h: 3.6,
      thick: 0.7,
      shape: 'ogee',
      trim: 'c8a288',
      finial: 'ball',
      finialH: 0.7,
      holes: [{"x":0,"y":0.5,"w":1.4,"h":1.6,"head":"flat"}]
    },
    { t: 'relief', mass: 0, edge: 5, x: 13, w: 4.4, y: 0.3, h: 7.6, d: 0.3, slot: 'glass', color: '3c5058' },
    { t: 'relief', mass: 0, edge: 5, x: 10.8, w: 0.16, y: 0.2, h: 7.9, d: 0.4, slot: 'trim', color: '55605c' },
    { t: 'relief', mass: 0, edge: 5, x: 12.25, w: 0.16, y: 0.2, h: 7.9, d: 0.4, slot: 'trim', color: '55605c' },
    { t: 'relief', mass: 0, edge: 5, x: 13.75, w: 0.16, y: 0.2, h: 7.9, d: 0.4, slot: 'trim', color: '55605c' },
    { t: 'relief', mass: 0, edge: 5, x: 15.2, w: 0.16, y: 0.2, h: 7.9, d: 0.4, slot: 'trim', color: '55605c' },
    { t: 'canopy', mass: 0, edge: 5, x: 13, w: 5, depth: 1.5, y: 3.5, thick: 0.25, color: '55605c' },
    { t: 'door', mass: 0, edge: 9, x: 19.6, w: 2.2, h: 3.3, head: 'round', surround: 'arch', color: '3f4a45' },
    { t: 'chimneys', at: [[-17.6,-8,26,1,2.6],[-17.6,1,26,1,2.2],[17.6,9,25.6,1,2.4]], color: 'b08469' },
    { t: 'box', at: [0,20,6.5], size: [7,4.6,6], slot: 'roof', color: '6d7478' }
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
