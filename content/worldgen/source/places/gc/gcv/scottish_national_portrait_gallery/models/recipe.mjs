// Scottish National Portrait Gallery: A red sandstone Gothic Revival gallery on Queen Street in Edinburgh, with pointed windows, a gabled entrance between slim turrets, and octagonal corner turrets with tall pinnacles.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'scottish_national_portrait_gallery',
  title: 'Scottish National Portrait Gallery',
  anchor: [-3.19360122,55.95548356],
  heading: -16.928,
  description: 'A red sandstone Gothic Revival gallery on Queen Street in Edinburgh, with pointed windows, a gabled entrance between slim turrets, and octagonal corner turrets with tall pinnacles.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -44.2,
    z: -15,
    step: 6,
    nx: 16,
    h: [-2.1,-2,-1.9,-1.7,-1.6,-1.4,-1.2,-1,-0.7,-0.6,-0.5,-0.5,-0.5,-0.7,-0.9,-1.1,-2,-1.9,-1.8,-1.6,-1.4,-1.1,-0.8,-0.5,-0.3,-0.2,0,0,0.1,-0.1,-0.3,-0.6,-2,-1.9,-1.7,-1.4,-1.2,-0.9,-0.6,-0.2,0,0.2,0.4,0.4,0.4,0.3,0.1,-0.1,-2,-1.9,-1.7,-1.4,-1.1,-0.7,-0.4,0,0.3,0.5,0.7,0.7,0.7,0.6,0.4,0.2,-2,-1.9,-1.6,-1.3,-0.9,-0.5,-0.2,0.2,0.6,0.8,1,1,1,0.9,0.7,0.5,-2,-1.8,-1.5,-1.2,-0.8,-0.4,0,0.4,0.8,1.1,1.2,1.3,1.3,1.2,1,0.8,-1.8,-1.7,-1.3,-1,-0.7,-0.2,0.2,0.7,1.1,1.3,1.5,1.6,1.6,1.5,1.3,1.1]
  }
};

const design = {
  tone: { wall: 'b07660', trim: 'bd8670', roof: '5a6067', base: '96604e', glass: '33383e', door: '46291f' },
  mat: { wall: 'stone_sandstone', trim: 'stone_sandstone', roof: 'slate', base: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [-0.1,0.3,77.2,17.4,0] },
      h: 17.2,
      floors: [5.4,6.4,4.6],
      face: {
        style: 'gothic',
        bay: 3.1,
        w: 1.6,
        h: 0.74,
        lights: [2,3],
        surround: 'arch',
        trim: 'bd8670',
        rows: {
          "0": { style: 'tudor', bay: 3.1, w: 1.7, h: 0.52, lights: [2,2], surround: 'hood', trim: 'bd8670' },
          "2": { style: 'lancet', bay: 1.55, w: 0.7, h: 0.5, sillAt: 0.2, lights: [1,1], surround: 'arch', trim: 'bd8670' }
        }
      },
      base: { h: 1.2 },
      courses: [1,2],
      cornice: 'corbel',
      corniceScale: 1.2,
      roof: { type: 'hip', pitch: 46, over: 0, top: 6.4, crest: true }
    },
    {
      of: { rect: [0,-7.6,7,4.4,0] },
      h: 19.4,
      floors: [7,8,4],
      face: 'blank',
      base: { h: 1.2 },
      courses: [1,2],
      cornice: 'none',
      roof: { type: 'gable', dir: 90, pitch: 62, over: 0.1, verge: 'coped', trim: 'bd8670' }
    },
    {
      of: { rect: [-0.3,9.2,27.6,2.8,0] },
      h: 17.2,
      floors: [5.4,6.4,4.6],
      face: {
        style: 'gothic',
        bay: 3.1,
        w: 1.6,
        h: 0.74,
        lights: [2,3],
        surround: 'arch',
        trim: 'bd8670',
        rows: {
          "0": { style: 'tudor', bay: 3.1, w: 1.7, h: 0.52, lights: [2,2], surround: 'hood', trim: 'bd8670' },
          "2": { style: 'lancet', bay: 1.55, w: 0.7, h: 0.5, sillAt: 0.2, lights: [1,1], surround: 'arch', trim: 'bd8670' }
        }
      },
      base: { h: 1.2 },
      courses: [1,2],
      cornice: 'corbel',
      corniceScale: 1.2,
      roof: { type: 'flat', parapet: 0.9 }
    }
  ],
  parts: [
    { t: 'portal', mass: 1, edge: 2, w: 5, h: 7.4, d: 1, doorW: 2.6, doorH: 5, rise: 3, head: 'pointed', steps: 3 },
    { t: 'window', mass: 1, edge: 2, y: 9, w: 3.8, h: 7, head: 'pointed', lights: [4,4], surround: 'arch' },
    { t: 'rose', mass: 1, edge: 2, y: 19.6, r: 1.1, petals: 6 },
    {
      t: 'turned',
      at: [-38.5,-8.4],
      n: 8,
      deg: 22.5,
      slot: 'wall',
      color: 'b07660',
      near: 0,
      capBottom: false,
      layers: [[0,1.6],[21,1.6]]
    },
    {
      t: 'turned',
      at: [-38.5,-8.4],
      n: 8,
      deg: 22.5,
      slot: 'roof',
      color: 'a56d58',
      near: 0,
      capBottom: false,
      layers: [[21,1.8559999999999999],[29.4,0.03]]
    },
    {
      t: 'turned',
      at: [38.4,-8.4],
      n: 8,
      deg: 22.5,
      slot: 'wall',
      color: 'b07660',
      near: 0,
      capBottom: false,
      layers: [[0,1.6],[21,1.6]]
    },
    {
      t: 'turned',
      at: [38.4,-8.4],
      n: 8,
      deg: 22.5,
      slot: 'roof',
      color: 'a56d58',
      near: 0,
      capBottom: false,
      layers: [[21,1.8559999999999999],[29.4,0.03]]
    },
    {
      t: 'turned',
      at: [-38.5,9.2],
      n: 8,
      deg: 22.5,
      slot: 'wall',
      color: 'b07660',
      near: 0,
      capBottom: false,
      layers: [[0,1.6],[21,1.6]]
    },
    {
      t: 'turned',
      at: [-38.5,9.2],
      n: 8,
      deg: 22.5,
      slot: 'roof',
      color: 'a56d58',
      near: 0,
      capBottom: false,
      layers: [[21,1.8559999999999999],[29.4,0.03]]
    },
    {
      t: 'turned',
      at: [38.4,9.2],
      n: 8,
      deg: 22.5,
      slot: 'wall',
      color: 'b07660',
      near: 0,
      capBottom: false,
      layers: [[0,1.6],[21,1.6]]
    },
    {
      t: 'turned',
      at: [38.4,9.2],
      n: 8,
      deg: 22.5,
      slot: 'roof',
      color: 'a56d58',
      near: 0,
      capBottom: false,
      layers: [[21,1.8559999999999999],[29.4,0.03]]
    },
    {
      t: 'turned',
      at: [-4.3,-9.5],
      n: 8,
      deg: 22.5,
      slot: 'wall',
      color: 'b07660',
      near: 0,
      capBottom: false,
      layers: [[0,0.95],[22,0.95]]
    },
    {
      t: 'turned',
      at: [-4.3,-9.5],
      n: 8,
      deg: 22.5,
      slot: 'roof',
      color: 'a56d58',
      near: 0,
      capBottom: false,
      layers: [[22,1.1019999999999999],[28.6,0.03]]
    },
    {
      t: 'turned',
      at: [4.3,-9.5],
      n: 8,
      deg: 22.5,
      slot: 'wall',
      color: 'b07660',
      near: 0,
      capBottom: false,
      layers: [[0,0.95],[22,0.95]]
    },
    {
      t: 'turned',
      at: [4.3,-9.5],
      n: 8,
      deg: 22.5,
      slot: 'roof',
      color: 'a56d58',
      near: 0,
      capBottom: false,
      layers: [[22,1.1019999999999999],[28.6,0.03]]
    },
    {
      t: 'turned',
      at: [-38.5,-8.4],
      n: 8,
      deg: 22.5,
      near: 2,
      slot: 'trim',
      color: 'bd8670',
      layers: [[8,1.62],[8.25,1.86],[8.55,1.62]]
    },
    {
      t: 'turned',
      at: [-38.5,-8.4],
      n: 8,
      deg: 22.5,
      near: 1,
      slot: 'trim',
      color: 'bd8670',
      layers: [[17,1.62],[17.25,1.86],[17.55,1.62]]
    },
    {
      t: 'turned',
      at: [-38.5,-8.4],
      n: 8,
      deg: 22.5,
      near: 2,
      slot: 'trim',
      color: 'bd8670',
      layers: [[20.6,1.62],[20.85,1.86],[21.150000000000002,1.62]]
    },
    {
      t: 'turned',
      at: [38.4,-8.4],
      n: 8,
      deg: 22.5,
      near: 2,
      slot: 'trim',
      color: 'bd8670',
      layers: [[8,1.62],[8.25,1.86],[8.55,1.62]]
    },
    {
      t: 'turned',
      at: [38.4,-8.4],
      n: 8,
      deg: 22.5,
      near: 1,
      slot: 'trim',
      color: 'bd8670',
      layers: [[17,1.62],[17.25,1.86],[17.55,1.62]]
    },
    {
      t: 'turned',
      at: [38.4,-8.4],
      n: 8,
      deg: 22.5,
      near: 2,
      slot: 'trim',
      color: 'bd8670',
      layers: [[20.6,1.62],[20.85,1.86],[21.150000000000002,1.62]]
    },
    {
      t: 'turned',
      at: [-38.5,9.2],
      n: 8,
      deg: 22.5,
      near: 2,
      slot: 'trim',
      color: 'bd8670',
      layers: [[8,1.62],[8.25,1.86],[8.55,1.62]]
    },
    {
      t: 'turned',
      at: [-38.5,9.2],
      n: 8,
      deg: 22.5,
      near: 1,
      slot: 'trim',
      color: 'bd8670',
      layers: [[17,1.62],[17.25,1.86],[17.55,1.62]]
    },
    {
      t: 'turned',
      at: [-38.5,9.2],
      n: 8,
      deg: 22.5,
      near: 2,
      slot: 'trim',
      color: 'bd8670',
      layers: [[20.6,1.62],[20.85,1.86],[21.150000000000002,1.62]]
    },
    {
      t: 'turned',
      at: [38.4,9.2],
      n: 8,
      deg: 22.5,
      near: 2,
      slot: 'trim',
      color: 'bd8670',
      layers: [[8,1.62],[8.25,1.86],[8.55,1.62]]
    },
    {
      t: 'turned',
      at: [38.4,9.2],
      n: 8,
      deg: 22.5,
      near: 1,
      slot: 'trim',
      color: 'bd8670',
      layers: [[17,1.62],[17.25,1.86],[17.55,1.62]]
    },
    {
      t: 'turned',
      at: [38.4,9.2],
      n: 8,
      deg: 22.5,
      near: 2,
      slot: 'trim',
      color: 'bd8670',
      layers: [[20.6,1.62],[20.85,1.86],[21.150000000000002,1.62]]
    },
    { t: 'buttresses', mass: 0, edges: [2], bay: 6.2, w: 0.75, d: 0.75, h: 17.4, pinnacle: 3.2, near: 1 },
    { t: 'buttresses', mass: 0, edges: [0], bay: 6.2, w: 0.7, d: 0.6, h: 17, pinnacle: 2.6, near: 2 },
    { t: 'buttresses', mass: 0, edges: [1,3], n: 2, w: 0.7, d: 0.6, h: 17.2, pinnacle: 2.8, near: 2 },
    { t: 'balustrade', mass: 0, edges: 'all', near: 2, color: 'bd8670' },
    {
      t: 'gable',
      mass: 0,
      edge: 1,
      w: 7,
      h: 1.6,
      rise: 5.6,
      out: 0.2,
      window: { w: 2.4, h: 3, y: 0.4, head: 'pointed', lights: [3,2] }
    },
    {
      t: 'gable',
      mass: 0,
      edge: 3,
      w: 7,
      h: 1.6,
      rise: 5.6,
      out: 0.2,
      window: { w: 2.4, h: 3, y: 0.4, head: 'pointed', lights: [3,2] }
    },
    {
      t: 'gable',
      mass: 0,
      edge: 2,
      x: 58.1,
      w: 5.6,
      h: 1.6,
      rise: 4.6,
      out: 0.2,
      near: 1,
      window: { w: 2, h: 2.8, y: 0.4, head: 'pointed', lights: [3,2] }
    },
    {
      t: 'gable',
      mass: 0,
      edge: 2,
      x: 19.1,
      w: 5.6,
      h: 1.6,
      rise: 4.6,
      out: 0.2,
      near: 1,
      window: { w: 2, h: 2.8, y: 0.4, head: 'pointed', lights: [3,2] }
    }
  ],
  bury: 0.93
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
