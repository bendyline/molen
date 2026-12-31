// Tyntesfield: A Victorian Gothic Revival house near Bristol in warm Bath stone, with many gables, clustered chimneys, an arched porch and a tall chapel with a rounded east end.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'tyntesfield',
  title: 'Tyntesfield',
  anchor: [-2.71160849,51.44061392],
  heading: -71.565,
  description: 'A Victorian Gothic Revival house near Bristol in warm Bath stone, with many gables, clustered chimneys, an arched porch and a tall chapel with a rounded east end.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -33.8,
    z: -30,
    step: 6,
    nx: 13,
    h: [-2.6,-2,-1.5,-1,-0.6,-0.2,0.1,0.5,0.9,1.6,2.4,3.4,4.4,-2.6,-2,-1.4,-1,-0.6,-0.3,0.1,0.4,0.9,1.5,2.4,3.2,4.4,-2.6,-2,-1.4,-0.9,-0.6,-0.2,0.1,0.4,0.9,1.5,2.3,3.2,4.4,-2.5,-1.9,-1.4,-0.9,-0.5,-0.2,0.1,0.5,0.9,1.5,2.3,3.3,4.4,-2.4,-1.8,-1.3,-0.9,-0.5,-0.2,0.1,0.5,0.9,1.5,2.2,3.3,4.4,-2.4,-1.8,-1.3,-0.9,-0.5,-0.2,0.1,0.5,0.9,1.6,2.3,3.4,4.5,-2.3,-1.8,-1.3,-0.9,-0.6,-0.2,0.1,0.5,1,1.6,2.4,3.4,4.7,-2.3,-1.8,-1.4,-1,-0.6,-0.2,0.1,0.4,1,1.7,2.6,3.5,4.8,-2.4,-1.8,-1.3,-0.9,-0.6,-0.3,0.1,0.5,1.2,1.9,2.7,3.7,5,-2.4,-1.7,-1.3,-0.9,-0.6,-0.2,0.2,0.7,1.3,2.1,3,4,5.3,-2.4,-1.8,-1.3,-0.9,-0.5,-0.2,0.3,0.9,1.5,2.3,3.2,4.3,5.6,-2.5,-1.8,-1.3,-0.9,-0.4,0,0.4,1,1.7,2.6,3.5,4.7,5.9,-2.5,-1.9,-1.3,-0.8,-0.4,0.1,0.6,1.3,2,2.9,3.9,5.1,6.3,-2.6,-1.9,-1.3,-0.8,-0.3,0.2,0.8,1.5,2.2,3.2,4.3,5.5,6.8,-2.6,-1.9,-1.3,-0.7,-0.2,0.4,1,1.7,2.6,3.5,4.7,5.8,7.2]
  }
};

const design = {
  tone: { wall: 'd9bd86', trim: 'e6d3a6', roof: '96574a', base: 'c4a670', glass: '3c464c', door: '4a3222' },
  mat: { wall: 'stone_limestone', trim: 'stone_limestone', roof: 'tile_flat', base: 'stone_limestone' },
  masses: [
    {
      of: { rect: [-21.2,-1.2,13.6,47.4,1] },
      h: 9.8,
      floors: [5,4.8],
      face: {
        style: 'tudor',
        bay: 4.4,
        w: 2.1,
        h: 0.56,
        lights: [3,2],
        stoneBars: true,
        surround: 'flat',
        trim: 'e6d3a6',
        frame: 'e6d3a6'
      },
      base: { h: 0.8 },
      courses: [1],
      cornice: 'corbel',
      corniceScale: 0.8,
      roof: { type: 'gable', pitch: 48, dir: 91, over: 0.2, verge: 'coped', trim: 'e6d3a6', maxGable: 30 }
    },
    {
      of: {
        ring: [[-15,-2],[2,-2],[2,8.9],[0.4,10],[-0.6,11.2],[-3.3,11.2],[-4.2,10],[-4.9,11.2],[-7.3,11.2],[-8,10],[-8.9,11.2],[-11,11.2],[-12.3,8.9],[-15,8.9]]
      },
      h: 9.8,
      floors: [5,4.8],
      face: {
        style: 'tudor',
        bay: 2,
        w: 1.8,
        h: 0.56,
        lights: [3,2],
        stoneBars: true,
        surround: 'flat',
        trim: 'e6d3a6',
        frame: 'e6d3a6',
        edge: 0.12
      },
      base: { h: 0.8 },
      courses: [1],
      cornice: 'corbel',
      corniceScale: 0.8,
      roof: { type: 'flat', parapet: 0.8, color: 'a59a80' }
    },
    {
      of: { rect: [-5.5,3.2,22,10.6,0] },
      h: 11,
      floors: [5,6],
      face: {
        style: 'tudor',
        bay: 4.4,
        w: 2.1,
        h: 0.56,
        lights: [3,2],
        stoneBars: true,
        surround: 'flat',
        trim: 'e6d3a6',
        frame: 'e6d3a6'
      },
      base: { h: 0.8 },
      courses: false,
      cornice: 'corbel',
      corniceScale: 0.8,
      roof: { type: 'gable', pitch: 46, dir: 0, over: 0.2, verge: 'coped', trim: 'e6d3a6', maxGable: 30 }
    },
    {
      of: { rect: [-3.5,-7.2,26,10.4,0] },
      h: 9.8,
      floors: [5,4.8],
      face: {
        style: 'tudor',
        bay: 4.4,
        w: 2.1,
        h: 0.56,
        lights: [3,2],
        stoneBars: true,
        surround: 'flat',
        trim: 'e6d3a6',
        frame: 'e6d3a6'
      },
      base: { h: 0.8 },
      courses: [1],
      cornice: 'corbel',
      corniceScale: 0.8,
      roof: { type: 'gable', pitch: 46, dir: 0, over: 0.2, verge: 'coped', trim: 'e6d3a6', maxGable: 30 }
    },
    {
      of: { rect: [5.2,9.2,7.3,31,0] },
      h: 8.6,
      floors: [4.4,4.2],
      face: {
        style: 'tudor',
        bay: 4.4,
        w: 2.1,
        h: 0.56,
        lights: [3,2],
        stoneBars: true,
        surround: 'flat',
        trim: 'e6d3a6',
        frame: 'e6d3a6'
      },
      base: { h: 0.8 },
      courses: [1],
      cornice: 'corbel',
      corniceScale: 0.8,
      roof: { type: 'gable', pitch: 48, dir: 90, over: 0.2, verge: 'coped', trim: 'e6d3a6', maxGable: 30 }
    },
    {
      of: { rect: [12.3,8.7,7.2,30,0] },
      h: 8.6,
      floors: [4.4,4.2],
      face: {
        style: 'tudor',
        bay: 4.4,
        w: 2.1,
        h: 0.56,
        lights: [3,2],
        stoneBars: true,
        surround: 'flat',
        trim: 'e6d3a6',
        frame: 'e6d3a6'
      },
      base: { h: 0.8 },
      courses: [1],
      cornice: 'corbel',
      corniceScale: 0.8,
      roof: { type: 'gable', pitch: 48, dir: 90, over: 0.2, verge: 'coped', trim: 'e6d3a6', maxGable: 30 }
    },
    {
      of: { rect: [4.5,-15.8,25,8.4,-1] },
      h: 9,
      floors: [4.6,4.4],
      face: {
        style: 'tudor',
        bay: 4.4,
        w: 2.1,
        h: 0.56,
        lights: [3,2],
        stoneBars: true,
        surround: 'flat',
        trim: 'e6d3a6',
        frame: 'e6d3a6'
      },
      base: { h: 0.8 },
      courses: [1],
      cornice: 'corbel',
      corniceScale: 0.8,
      roof: { type: 'gable', pitch: 46, dir: -1, over: 0.2, verge: 'coped', trim: 'e6d3a6', maxGable: 30 }
    },
    {
      of: { rect: [23,-15.8,13.6,19,1] },
      h: 7.4,
      floors: 2,
      face: {
        style: 'tudor',
        bay: 4.4,
        w: 2.1,
        h: 0.56,
        lights: [3,2],
        stoneBars: true,
        surround: 'flat',
        trim: 'e6d3a6',
        frame: 'e6d3a6'
      },
      base: { h: 0.8 },
      courses: [1],
      cornice: 'corbel',
      corniceScale: 0.8,
      roof: { type: 'hip', pitch: 40, over: 0.2 }
    },
    {
      of: { ring: [[21.1,21.8],[20.7,40.4],[22.3,43],[27.1,43.1],[29.1,40.7],[29.6,21.9]] },
      h: 12.4,
      floors: [4.4,8],
      face: {
        style: 'gothic',
        bay: 4.4,
        w: 2,
        h: 0.76,
        lights: [2,3],
        surround: 'arch',
        rows: { "0": { style: 'tudor', bay: 4.4, w: 1.5, h: 0.42 } }
      },
      base: { h: 1 },
      courses: [1],
      cornice: 'corbel',
      roof: { type: 'hip', pitch: 62, over: 0.2, crest: true, gables: [5] }
    },
    {
      of: { rect: [-16.2,24.6,5.4,5,0] },
      h: 5.6,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 50, dir: 90, over: 0.2, verge: 'coped', trim: 'e6d3a6', maxGable: 30 }
    }
  ],
  parts: [
    {
      t: 'gate',
      at: [18.9,23.2],
      deg: 0,
      w: 5,
      h: 6.2,
      thick: 3,
      arches: [{"w":2.8,"h":4.4,"head":"pointed"}],
      crenel: { w: 0.8, gap: 0.5, h: 0.6 },
      cornice: 'none'
    },
    { t: 'relief', mass: 9, edge: 0, y: 0.1, w: 2.9, h: 4.6, d: 0.05, slot: 'glass', color: '2c2622', near: 0 },
    { t: 'door', mass: 9, edge: 0, w: 2.8, h: 4.6, head: 'pointed', surround: 'arch', color: '2f2620', d: 0.1 },
    {
      t: 'gable',
      mass: 2,
      edge: 0,
      x: 4.699999999999999,
      w: 3,
      h: 2.3,
      rise: 2.7,
      out: 0.18,
      near: 1,
      window: { w: 1.9, h: 2, y: 0.6, head: 'flat', lights: [3,2] }
    },
    {
      t: 'gable',
      mass: 2,
      edge: 0,
      x: 9.6,
      w: 3,
      h: 2.3,
      rise: 2.7,
      out: 0.18,
      near: 1,
      window: { w: 1.9, h: 2, y: 0.6, head: 'pointed', lights: [3,2] }
    },
    {
      t: 'gable',
      mass: 2,
      edge: 0,
      x: 14.2,
      w: 3,
      h: 2.3,
      rise: 2.7,
      out: 0.18,
      near: 1,
      window: { w: 1.9, h: 2, y: 0.6, head: 'flat', lights: [3,2] }
    },
    {
      t: 'gable',
      mass: 2,
      edge: 0,
      x: 18.7,
      w: 3,
      h: 2.3,
      rise: 2.7,
      out: 0.18,
      near: 1,
      window: { w: 1.9, h: 2, y: 0.6, head: 'flat', lights: [3,2] }
    },
    {
      t: 'gable',
      mass: 0,
      edge: 3,
      x: 10.7,
      w: 5,
      h: 2,
      rise: 4.4,
      out: 0.18,
      near: 1,
      window: { w: 2.2, h: 2.2, y: 0.4, head: 'pointed', lights: [3,2] }
    },
    {
      t: 'gable',
      mass: 0,
      edge: 3,
      x: 21.7,
      w: 5,
      h: 2,
      rise: 4.4,
      out: 0.18,
      near: 1,
      window: { w: 2.2, h: 2.2, y: 0.4, head: 'pointed', lights: [3,2] }
    },
    {
      t: 'gable',
      mass: 0,
      edge: 3,
      x: 31.7,
      w: 5,
      h: 2,
      rise: 4.4,
      out: 0.18,
      near: 1,
      window: { w: 2.2, h: 2.2, y: 0.4, head: 'pointed', lights: [3,2] }
    },
    {
      t: 'bay',
      mass: 0,
      edge: 3,
      x: 10.7,
      w: 4.6,
      depth: 1.5,
      y: 0,
      h: 9.6,
      shape: 'cant',
      floors: 2,
      face: {
        style: 'tudor',
        bay: 2,
        w: 1.6,
        h: 0.56,
        lights: [3,2],
        stoneBars: true,
        surround: 'flat',
        trim: 'e6d3a6',
        frame: 'e6d3a6'
      },
      near: 1
    },
    {
      t: 'bay',
      mass: 0,
      edge: 3,
      x: 21.7,
      w: 4.6,
      depth: 1.5,
      y: 0,
      h: 9.6,
      shape: 'cant',
      floors: 2,
      face: {
        style: 'tudor',
        bay: 2,
        w: 1.6,
        h: 0.56,
        lights: [3,2],
        stoneBars: true,
        surround: 'flat',
        trim: 'e6d3a6',
        frame: 'e6d3a6'
      },
      near: 1
    },
    {
      t: 'bay',
      mass: 0,
      edge: 3,
      x: 31.7,
      w: 4.6,
      depth: 1.5,
      y: 0,
      h: 9.6,
      shape: 'cant',
      floors: 2,
      face: {
        style: 'tudor',
        bay: 2,
        w: 1.6,
        h: 0.56,
        lights: [3,2],
        stoneBars: true,
        surround: 'flat',
        trim: 'e6d3a6',
        frame: 'e6d3a6'
      },
      near: 1
    },
    {
      t: 'bay',
      mass: 0,
      edge: 0,
      u: 0.36,
      w: 4.4,
      depth: 1.4,
      h: 4.8,
      shape: 'cant',
      floors: 1,
      face: {
        style: 'tudor',
        bay: 2,
        w: 1.6,
        h: 0.56,
        lights: [3,2],
        stoneBars: true,
        surround: 'flat',
        trim: 'e6d3a6',
        frame: 'e6d3a6'
      },
      near: 1
    },
    {
      t: 'bay',
      mass: 5,
      edge: 0,
      u: 0.5,
      w: 4,
      depth: 0.9,
      h: 4.4,
      shape: 'box',
      floors: 1,
      face: {
        style: 'tudor',
        bay: 3,
        w: 2.6,
        h: 0.56,
        lights: [3,2],
        stoneBars: true,
        surround: 'flat',
        trim: 'e6d3a6',
        frame: 'e6d3a6'
      },
      near: 1
    },
    { t: 'balustrade', mass: 1, edges: 'all', near: 2 },
    {
      t: 'turned',
      at: [1.3,24.3],
      n: 8,
      deg: 22.5,
      slot: 'wall',
      color: 'd9bd86',
      near: 0,
      capBottom: false,
      layers: [[0,1.4],[12.4,1.4]]
    },
    {
      t: 'turned',
      at: [1.3,24.3],
      n: 8,
      deg: 22.5,
      slot: 'roof',
      color: '96574a',
      near: 0,
      capBottom: false,
      layers: [[12.4,1.6239999999999999],[18.8,0.03]]
    },
    {
      t: 'turned',
      at: [20.9,22.4],
      n: 8,
      deg: 22.5,
      slot: 'wall',
      color: 'd9bd86',
      near: 0,
      capBottom: false,
      layers: [[0,1.1],[19,1.1]]
    },
    {
      t: 'turned',
      at: [20.9,22.4],
      n: 8,
      deg: 22.5,
      slot: 'roof',
      color: '96574a',
      near: 0,
      capBottom: false,
      layers: [[19,1.276],[26.6,0.03]]
    },
    {
      t: 'turned',
      at: [-27.4,21.6],
      n: 8,
      deg: 22.5,
      slot: 'wall',
      color: 'd9bd86',
      near: 0,
      capBottom: false,
      layers: [[0,1.2],[12,1.2]]
    },
    {
      t: 'turned',
      at: [-27.4,21.6],
      n: 8,
      deg: 22.5,
      slot: 'roof',
      color: '96574a',
      near: 0,
      capBottom: false,
      layers: [[12,1.392],[16.6,0.03]]
    },
    { t: 'buttresses', mass: 8, edges: [0,1,2,3,4], bay: 4.4, w: 0.7, d: 1.1, h: 12, pinnacle: 2.6, near: 1 },
    {
      t: 'chimneys',
      color: 'dcc797',
      pots: 0,
      at: [[-21.2,16,19.6,1.9,0.85,0],[-21.2,4,19.6,1.9,0.85,0],[-21.2,-12,19.6,1.9,0.85,0],[-14.6,3,19.4,1.9,0.85,0],[-4.6,3,19.4,1.9,0.85,0],[1.4,3,19.4,1.9,0.85,0],[-9,-7,18.6,1.9,0.85,0],[5,-7,18.6,1.9,0.85,0],[8.8,14,16,1.9,0.85,0],[8.8,2,16,1.9,0.85,0],[2,-15.8,17,1.9,0.85,0],[12,-15.8,17,1.9,0.85,0]]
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
