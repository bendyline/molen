// Aston Hall: Jacobean red brick mansion with shaped gables, a U-shaped forecourt, rows of chimney stacks and three square towers under ribbed white lead cupolas.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'aston_hall',
  title: 'Aston Hall',
  anchor: [-1.88434853,52.50646915],
  heading: -82.405,
  description: 'Jacobean red brick mansion with shaped gables, a U-shaped forecourt, rows of chimney stacks and three square towers under ribbed white lead cupolas.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -31.1,
    z: -29.7,
    step: 6,
    nx: 12,
    h: [0.2,0.2,0.3,0.3,0.3,0.3,0.3,0.3,0.2,0.1,0.1,0.1,0.2,0.2,0.3,0.3,0.3,0.3,0.3,0.3,0.2,0.1,0.1,0.1,0.1,0.2,0.2,0.3,0.3,0.3,0.2,0.2,0.2,0.1,0.1,0,0.1,0.1,0.2,0.2,0.3,0.3,0.2,0.2,0.1,0.1,0,-0.1,0,0,0.1,0.1,0.2,0.2,0.1,0.1,0,-0.1,-0.1,-0.2,-0.1,-0.1,0,0,0,0,0,0,-0.1,-0.2,-0.3,-0.4,-0.2,-0.2,-0.1,-0.1,-0.1,-0.2,-0.2,-0.2,-0.2,-0.3,-0.4,-0.5,-0.4,-0.3,-0.3,-0.3,-0.3,-0.3,-0.3,-0.4,-0.4,-0.5,-0.6,-0.7,-0.6,-0.5,-0.4,-0.4,-0.5,-0.5,-0.5,-0.5,-0.5,-0.6,-0.7,-0.9,-0.7,-0.7,-0.6,-0.6,-0.6,-0.6,-0.6,-0.7,-0.7,-0.8,-0.9,-1.1,-0.9,-0.9,-0.8,-0.8,-0.8,-0.8,-0.8,-0.8,-0.9,-1,-1.1,-1.3]
  }
};

const design = {
  front: 0,
  tone: { wall: '8c4f33', trim: 'b99b76', roof: '5d6066', base: '94785c', glass: '3c4650', door: '4a3528', gold: '6d7074' },
  mat: { wall: 'brick', trim: 'stone_sandstone', roof: 'slate', base: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [0.55,-17.3,22,16.2,0] },
      h: 10.2,
      floors: [5.6,4.6],
      face: { style: 'tudor', bay: 3, w: 1.6, h: 0.62, lights: [3,3] },
      base: { h: 0.9 },
      courses: true,
      quoins: true,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 1 }
    },
    {
      of: { ring: [[-23.6,8.7],[-9.6,8.7],[-9.7,-25.4],[-23.6,-25.4]] },
      h: 10.2,
      floors: [5.2,5],
      face: { style: 'tudor', bay: 4.4, w: 2, h: 0.5 },
      base: { h: 0.9 },
      courses: true,
      quoins: true,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 1.1 }
    },
    {
      of: { ring: [[10.6,8.7],[23.7,8.6],[22.4,-25.6],[10.8,-25.5]] },
      h: 10.2,
      floors: [5.2,5],
      face: { style: 'tudor', bay: 4.4, w: 2, h: 0.5 },
      base: { h: 0.9 },
      courses: true,
      quoins: true,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 1.1 }
    },
    {
      of: { rect: [-14.6,-8.6,9.6,33.4,0] },
      y: 10.2,
      h: 3.4,
      floors: 1,
      face: { style: 'tudor', bay: 5, w: 1.9, h: 0.5 },
      roof: { type: 'gable', pitch: 26, dir: 90, over: 0.1, verge: 'none' }
    },
    {
      of: { rect: [15.4,-8.6,9.2,33.4,0] },
      y: 10.2,
      h: 3.4,
      floors: 1,
      face: { style: 'tudor', bay: 5, w: 1.9, h: 0.5 },
      roof: { type: 'gable', pitch: 26, dir: 90, over: 0.1, verge: 'none' }
    },
    {
      of: { rect: [0.5,-20,21.4,10.4,0] },
      y: 10.2,
      h: 2.6,
      floors: 1,
      face: { style: 'tudor', bay: 5, w: 1.7, h: 0.5 },
      roof: { type: 'gable', pitch: 34, dir: 0, over: 0.1, verge: 'none' }
    },
    {
      of: { rect: [-24.9,-8.5,3.6,8.8,0] },
      h: 10.2,
      floors: [5.2,5],
      face: { style: 'tudor', bay: 3.9, w: 2.2, h: 0.7, lights: [3,4] },
      base: { h: 0.9 },
      courses: true,
      quoins: true,
      cornice: 'simple',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { ring: [[21.4,25.9],[27.1,25.9],[26.8,-4.8],[21.3,-4.8]] },
      h: 4.4,
      floors: 1,
      face: { style: 'tudor', bay: 4.4, w: 1.7, h: 0.4 },
      roof: { type: 'flat', parapet: 0.5 }
    },
    {
      of: { ring: [[22,-4.6],[25.6,-4.7],[25.4,-19.5],[22,-19.5]] },
      h: 5.2,
      floors: 1,
      face: { style: 'tudor', bay: 4.4, w: 1.9, h: 0.5 },
      roof: { type: 'flat', parapet: 0.5 }
    }
  ],
  parts: [
    {
      near: 1,
      t: 'front',
      mass: 1,
      edge: 0,
      x: 8.200000000000001,
      y: 10.2,
      w: 8.6,
      h: 7.2,
      shape: [[0,1],[0.14,0.97],[0.22,0.9],[0.27,0.8],[0.4,0.72],[0.52,0.6],[0.56,0.46],[0.72,0.4],[0.84,0.3],[0.86,0.12],[1,0.12]],
      thick: 0.6,
      out: 0.12,
      finial: 'ball',
      finialH: 1.4
    },
    {
      near: 1,
      t: 'window',
      mass: 1,
      edge: 0,
      x: 8.200000000000001,
      y: 11.6,
      w: 2,
      h: 2,
      head: 'flat',
      lights: [4,2],
      d: 0.12
    },
    {
      near: 2,
      t: 'window',
      mass: 1,
      edge: 0,
      x: 8.200000000000001,
      y: 15,
      w: 0.7,
      h: 0.9,
      head: 'round',
      lights: [1,1],
      d: 0.12
    },
    {
      near: 1,
      t: 'bay',
      mass: 1,
      edge: 0,
      x: 8.200000000000001,
      w: 4,
      depth: 1,
      h: 10.6,
      floors: 2,
      face: { style: 'tudor', bay: 99, n: 1, w: 2.4, h: 0.56, edge: 0.15 },
      cornice: 'simple'
    },
    {
      near: 1,
      t: 'front',
      mass: 2,
      edge: 0,
      x: 5.6,
      y: 10.2,
      w: 8.6,
      h: 7.2,
      shape: [[0,1],[0.14,0.97],[0.22,0.9],[0.27,0.8],[0.4,0.72],[0.52,0.6],[0.56,0.46],[0.72,0.4],[0.84,0.3],[0.86,0.12],[1,0.12]],
      thick: 0.6,
      out: 0.12,
      finial: 'ball',
      finialH: 1.4
    },
    { near: 1, t: 'window', mass: 2, edge: 0, x: 5.6, y: 11.6, w: 2, h: 2, head: 'flat', lights: [4,2], d: 0.12 },
    { near: 2, t: 'window', mass: 2, edge: 0, x: 5.6, y: 15, w: 0.7, h: 0.9, head: 'round', lights: [1,1], d: 0.12 },
    {
      near: 1,
      t: 'bay',
      mass: 2,
      edge: 0,
      x: 5.6,
      w: 4,
      depth: 1,
      h: 10.6,
      floors: 2,
      face: { style: 'tudor', bay: 99, n: 1, w: 2.4, h: 0.56, edge: 0.15 },
      cornice: 'simple'
    },
    {
      near: 1,
      t: 'front',
      mass: 1,
      edge: 3,
      x: 29.900000000000002,
      y: 10.2,
      w: 6.6,
      h: 5.6,
      shape: [[0,1],[0.14,0.97],[0.22,0.9],[0.27,0.8],[0.4,0.72],[0.52,0.6],[0.56,0.46],[0.72,0.4],[0.84,0.3],[0.86,0.12],[1,0.12]],
      thick: 0.5,
      out: 0.1,
      finial: 'ball',
      finialH: 1.1,
      holes: [{"x":0,"y":1.1,"w":1.7,"h":1.6,"head":"flat","glass":"3c4650"}]
    },
    {
      near: 1,
      t: 'front',
      mass: 1,
      edge: 3,
      x: 5.100000000000001,
      y: 10.2,
      w: 7.4,
      h: 5.6,
      shape: [[0,1],[0.14,0.97],[0.22,0.9],[0.27,0.8],[0.4,0.72],[0.52,0.6],[0.56,0.46],[0.72,0.4],[0.84,0.3],[0.86,0.12],[1,0.12]],
      thick: 0.5,
      out: 0.1,
      finial: 'ball',
      finialH: 1.1,
      holes: [{"x":0,"y":1.1,"w":1.7,"h":1.6,"head":"flat","glass":"3c4650"}]
    },
    {
      near: 1,
      t: 'front',
      mass: 6,
      edge: 3,
      y: 10.2,
      w: 8.4,
      h: 6,
      shape: [[0,1],[0.14,0.97],[0.22,0.9],[0.27,0.8],[0.4,0.72],[0.52,0.6],[0.56,0.46],[0.72,0.4],[0.84,0.3],[0.86,0.12],[1,0.12]],
      thick: 0.6,
      out: 0.02,
      finial: 'ball',
      finialH: 1.2,
      holes: [{"x":0,"y":1.6,"w":1.8,"h":1.7,"head":"flat","glass":"3c4650"}]
    },
    {
      near: 1,
      t: 'front',
      mass: 2,
      edge: 1,
      x: 5,
      y: 10.2,
      w: 6.4,
      h: 5.4,
      shape: [[0,1],[0.14,0.97],[0.22,0.9],[0.27,0.8],[0.4,0.72],[0.52,0.6],[0.56,0.46],[0.72,0.4],[0.84,0.3],[0.86,0.12],[1,0.12]],
      thick: 0.5,
      out: 0.1,
      finial: 'ball',
      finialH: 1.1,
      holes: [{"x":0,"y":1.1,"w":1.7,"h":1.6,"head":"flat","glass":"3c4650"}]
    },
    {
      near: 1,
      t: 'front',
      mass: 2,
      edge: 1,
      x: 14,
      y: 10.2,
      w: 6.4,
      h: 5.4,
      shape: [[0,1],[0.14,0.97],[0.22,0.9],[0.27,0.8],[0.4,0.72],[0.52,0.6],[0.56,0.46],[0.72,0.4],[0.84,0.3],[0.86,0.12],[1,0.12]],
      thick: 0.5,
      out: 0.1,
      finial: 'ball',
      finialH: 1.1,
      holes: [{"x":0,"y":1.1,"w":1.7,"h":1.6,"head":"flat","glass":"3c4650"}]
    },
    {
      near: 1,
      t: 'front',
      mass: 2,
      edge: 1,
      x: 22.5,
      y: 10.2,
      w: 6.4,
      h: 5.4,
      shape: [[0,1],[0.14,0.97],[0.22,0.9],[0.27,0.8],[0.4,0.72],[0.52,0.6],[0.56,0.46],[0.72,0.4],[0.84,0.3],[0.86,0.12],[1,0.12]],
      thick: 0.5,
      out: 0.1,
      finial: 'ball',
      finialH: 1.1,
      holes: [{"x":0,"y":1.1,"w":1.7,"h":1.6,"head":"flat","glass":"3c4650"}]
    },
    {
      near: 1,
      t: 'front',
      mass: 2,
      edge: 1,
      x: 30,
      y: 10.2,
      w: 6.4,
      h: 5.4,
      shape: [[0,1],[0.14,0.97],[0.22,0.9],[0.27,0.8],[0.4,0.72],[0.52,0.6],[0.56,0.46],[0.72,0.4],[0.84,0.3],[0.86,0.12],[1,0.12]],
      thick: 0.5,
      out: 0.1,
      finial: 'ball',
      finialH: 1.1,
      holes: [{"x":0,"y":1.1,"w":1.7,"h":1.6,"head":"flat","glass":"3c4650"}]
    },
    {
      near: 1,
      t: 'front',
      mass: 0,
      edge: 0,
      x: 3.75,
      y: 10.2,
      w: 4,
      h: 4.4,
      shape: [[0,1],[0.14,0.97],[0.22,0.9],[0.27,0.8],[0.4,0.72],[0.52,0.6],[0.56,0.46],[0.72,0.4],[0.84,0.3],[0.86,0.12],[1,0.12]],
      thick: 0.45,
      out: 0.1,
      finial: 'ball',
      finialH: 1,
      holes: [{"x":0,"y":0.9,"w":1.4,"h":1.5,"head":"flat","glass":"3c4650"}]
    },
    {
      near: 1,
      t: 'front',
      mass: 0,
      edge: 0,
      x: 18.25,
      y: 10.2,
      w: 4,
      h: 4.4,
      shape: [[0,1],[0.14,0.97],[0.22,0.9],[0.27,0.8],[0.4,0.72],[0.52,0.6],[0.56,0.46],[0.72,0.4],[0.84,0.3],[0.86,0.12],[1,0.12]],
      thick: 0.45,
      out: 0.1,
      finial: 'ball',
      finialH: 1,
      holes: [{"x":0,"y":0.9,"w":1.4,"h":1.5,"head":"flat","glass":"3c4650"}]
    },
    {
      near: 2,
      t: 'front',
      mass: 0,
      edge: 2,
      x: 4,
      y: 10.2,
      w: 5.4,
      h: 5,
      shape: [[0,1],[0.14,0.97],[0.22,0.9],[0.27,0.8],[0.4,0.72],[0.52,0.6],[0.56,0.46],[0.72,0.4],[0.84,0.3],[0.86,0.12],[1,0.12]],
      thick: 0.45,
      out: 0.1,
      finial: 'ball',
      finialH: 1,
      holes: [{"x":0,"y":1,"w":1.5,"h":1.5,"head":"flat","glass":"3c4650"}]
    },
    {
      near: 2,
      t: 'front',
      mass: 0,
      edge: 2,
      x: 11,
      y: 10.2,
      w: 5.4,
      h: 5,
      shape: [[0,1],[0.14,0.97],[0.22,0.9],[0.27,0.8],[0.4,0.72],[0.52,0.6],[0.56,0.46],[0.72,0.4],[0.84,0.3],[0.86,0.12],[1,0.12]],
      thick: 0.45,
      out: 0.1,
      finial: 'ball',
      finialH: 1,
      holes: [{"x":0,"y":1,"w":1.5,"h":1.5,"head":"flat","glass":"3c4650"}]
    },
    {
      near: 2,
      t: 'front',
      mass: 0,
      edge: 2,
      x: 18,
      y: 10.2,
      w: 5.4,
      h: 5,
      shape: [[0,1],[0.14,0.97],[0.22,0.9],[0.27,0.8],[0.4,0.72],[0.52,0.6],[0.56,0.46],[0.72,0.4],[0.84,0.3],[0.86,0.12],[1,0.12]],
      thick: 0.45,
      out: 0.1,
      finial: 'ball',
      finialH: 1,
      holes: [{"x":0,"y":1,"w":1.5,"h":1.5,"head":"flat","glass":"3c4650"}]
    },
    {
      near: 1,
      t: 'arcade',
      mass: 1,
      edge: 3,
      depth: 0.55,
      thick: 0.45,
      h: 4.6,
      open: 3.9,
      bay: 3.2,
      w: 2.4,
      u0: 21.8,
      u1: 34,
      roof: 0,
      color: '8c4f33'
    },
    {
      near: 1,
      t: 'arcade',
      mass: 1,
      edge: 3,
      depth: 0.55,
      thick: 0.45,
      h: 4.6,
      open: 3.9,
      bay: 3.2,
      w: 2.4,
      u0: 0.1,
      u1: 12.6,
      roof: 0,
      color: '8c4f33'
    },
    {
      t: 'tower',
      at: [-8.7,-0.3],
      w: 4.6,
      h: 16.8,
      stages: [5.2,5,3.4,3.2],
      shrink: 1,
      face: { style: 'tudor', bay: 99, n: 1, w: 1.6, h: 0.5 },
      belfry: { style: 'tudor', n: 1, w: 1.8, h: 0.42, head: 'flat', surround: 'hood', glass: '3c4650', lights: [4,2] },
      quoins: true,
      top: 'none'
    },
    {
      t: 'turned',
      slot: 'roof2',
      color: 'd0d3d5',
      n: 14,
      at: [-8.7,-0.3],
      layers: [[16.75,2.256],[17.14,2.35],[17.686,2.256],[18.232,1.88],[18.7,1.316],[19.168,0.752],[19.714,0.329],[20.65,0.07]]
    },
    { t: 'finial', at: [-8.7,20.4,-0.3], h: 1.7, kind: 'ball' },
    {
      t: 'tower',
      at: [11.5,-1.4],
      w: 4.6,
      h: 16.8,
      stages: [5.2,5,3.4,3.2],
      shrink: 1,
      face: { style: 'tudor', bay: 99, n: 1, w: 1.6, h: 0.5 },
      belfry: { style: 'tudor', n: 1, w: 1.8, h: 0.42, head: 'flat', surround: 'hood', glass: '3c4650', lights: [4,2] },
      quoins: true,
      top: 'none'
    },
    {
      t: 'turned',
      slot: 'roof2',
      color: 'd0d3d5',
      n: 14,
      at: [11.5,-1.4],
      layers: [[16.75,2.256],[17.14,2.35],[17.686,2.256],[18.232,1.88],[18.7,1.316],[19.168,0.752],[19.714,0.329],[20.65,0.07]]
    },
    { t: 'finial', at: [11.5,20.4,-1.4], h: 1.7, kind: 'ball' },
    {
      t: 'tower',
      at: [0.5,-11.2],
      w: 3.6,
      y: 10.2,
      h: 6.2,
      stages: [2.6,3.6],
      shrink: 1,
      face: { style: 'tudor', bay: 99, n: 1, w: 1.5, h: 0.5 },
      belfry: { none: true },
      clock: { r: 0.85, at: 0.72 },
      quoins: true,
      top: 'none'
    },
    {
      t: 'turned',
      slot: 'roof2',
      color: 'd0d3d5',
      n: 12,
      at: [0.5,-11.2],
      layers: [[16.35,1.9],[16.6,1.95],[17.2,1.55],[17.6,0.95],[18.6,0.9],[18.65,1.15],[19,1],[19.5,0.45],[20.2,0.08]]
    },
    { t: 'finial', at: [0.5,20.1,-11.2], h: 1.4, kind: 'ball' },
    {
      near: 1,
      t: 'chimneys',
      at: [[-16.6,2.6,17.6,0.7,0.75],[-15.549999999999999,2.6,17.6,0.7,0.75],[-14.5,2.6,17.6,0.7,0.75],[-13.45,2.6,17.6,0.7,0.75],[13,2.6,17.6,0.7,0.75],[14.05,2.6,17.6,0.7,0.75],[15.1,2.6,17.6,0.7,0.75],[16.15,2.6,17.6,0.7,0.75]],
      color: '86442c',
      trim: '9c5a40',
      pots: 0
    },
    {
      t: 'chimneys',
      at: [[-14,-17,18,2.4,0.8],[14.6,-17,18,2.4,0.8],[-6.8,-20,17,2,0.8],[7.6,-20,17,2,0.8],[-22,-8.4,17.2,0.9,2.4],[20.4,-12,17.8,0.9,1.8]],
      color: '86442c',
      trim: '9c5a40',
      pots: 0
    },
    {
      t: 'portal',
      mass: 0,
      edge: 0,
      w: 3.4,
      h: 4.8,
      d: 0.6,
      doorW: 1.6,
      doorH: 3,
      rise: 1.2,
      color: 'b99b76',
      slot: 'trim'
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
