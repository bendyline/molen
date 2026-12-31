// Khutyn Monastery: The Saviour Transfiguration Cathedral of Khutyn Monastery: a tall white cube with flat pilaster strips and arched windows, five silver onion domes on white drums, three apses to the east and a low porch and gallery to the west.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'khutyn_monastery',
  title: 'Khutyn Monastery',
  anchor: [31.3954902,58.5876198],
  heading: 115,
  description: 'The Saviour Transfiguration Cathedral of Khutyn Monastery: a tall white cube with flat pilaster strips and arched windows, five silver onion domes on white drums, three apses to the east and a low porch and gallery to the west.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -22.2,
    z: -22.1,
    step: 6,
    nx: 8,
    h: [-2.1,-1.2,-0.4,0.2,0.4,0.7,1,0.9,-1.8,-0.9,-0.2,0.3,0.7,1.3,1.4,1.4,-1.6,-1,-0.5,0,0.6,1.2,1.4,1.4,-1.9,-1.3,-0.7,-0.2,0.3,0.9,1.2,0.9,-2.2,-1.6,-1,-0.4,0.1,0.5,0.6,0.4,-2.4,-1.9,-1.3,-0.7,-0.2,0.3,0.1,-0.1,-3,-2.4,-1.5,-1.1,-0.8,-0.5,-0.4,-0.7,-3.8,-3.1,-2.3,-1.9,-1.6,-1.3,-1,-1.2,-4.2,-3.6,-3,-2.7,-2.4,-2.1,-1.8,-1.8,-4.4,-4.1,-3.8,-3.5,-3.2,-2.9,-2.6,-2.4,-5.2,-4.9,-4.6,-4,-3.5,-3.5,-3.4,-3.1]
  }
};

const design = {
  front: 0,
  tone: { wall: 'e4e2da', trim: 'f2f0ea', roof: '8e969c', base: 'c8c4ba', glass: '343a42', door: 'c98f8a' },
  mat: { wall: 'plaster_lime', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [0,0,28,27,0] },
      h: 19,
      floors: [9,10],
      face: {
        style: 'arched',
        bay: 6.4,
        w: 1.2,
        h: 0.36,
        sillAt: 0.32,
        frame: 'e4e2da',
        surround: 'hood',
        trim: 'e4e2da',
        glass: '343a42',
        rows: { "0": { h: 0.32, sillAt: 0.4 } }
      },
      pilasters: { bay: 7, w: 1, d: 0.3, color: 'eeece4' },
      cornice: 'corbel',
      corniceColor: 'f2f0ea',
      roof: { type: 'hip', pitch: 17, over: 0.45 }
    },
    {
      of: { apse: [0,-13.4,4.4,-90,6,0.6] },
      y: 0.02,
      near: 0,
      h: 15.5,
      floors: 1,
      face: {
        style: 'arched',
        bay: 3,
        w: 0.8,
        h: 0.36,
        sillAt: 0.3,
        frame: 'e4e2da',
        surround: 'hood',
        trim: 'e4e2da',
        glass: '343a42'
      },
      cornice: 'corbel',
      roof: { type: 'saucer', rise: 2, over: 0.3 }
    },
    {
      of: { apse: [-9,-13.4,3.4,-90,6,0.6] },
      y: 0.02,
      near: 1,
      h: 13,
      floors: 1,
      face: {
        style: 'arched',
        bay: 3,
        w: 0.8,
        h: 0.36,
        sillAt: 0.3,
        frame: 'e4e2da',
        surround: 'hood',
        trim: 'e4e2da',
        glass: '343a42'
      },
      cornice: 'corbel',
      roof: { type: 'saucer', rise: 2, over: 0.3 }
    },
    {
      of: { apse: [9,-13.4,3.4,-90,6,0.6] },
      y: 0.02,
      near: 1,
      h: 13,
      floors: 1,
      face: {
        style: 'arched',
        bay: 3,
        w: 0.8,
        h: 0.36,
        sillAt: 0.3,
        frame: 'e4e2da',
        surround: 'hood',
        trim: 'e4e2da',
        glass: '343a42'
      },
      cornice: 'corbel',
      roof: { type: 'saucer', rise: 2, over: 0.3 }
    },
    {
      of: { rect: [-1.7,22.8,10.3,9.6,0] },
      h: 7.4,
      floors: 1,
      face: { style: 'arched', bay: 3.4, w: 1.4, h: 0.45, frame: 'e4e2da', trim: 'e4e2da', surround: 'arch' },
      cornice: 'corbel',
      roof: { type: 'gable', pitch: 30, dir: 90, over: 0.4, gableColor: 'e4e2da' }
    },
    {
      near: 1,
      of: { rect: [-15.6,9,4.2,18,0] },
      h: 6,
      floors: 1,
      face: { style: 'arched', bay: 3, w: 1.6, h: 0.5, frame: 'e4e2da', trim: 'e4e2da', surround: 'arch' },
      cornice: 'simple',
      roof: { type: 'shed', down: 180, pitch: 20 }
    },
    {
      of: { circle: [0,-1,3.8,12,15] },
      y: 22,
      h: 8.4,
      floors: 1,
      face: {
        style: 'arched',
        bay: 2.8499999999999996,
        w: 0.9119999999999999,
        h: 0.6,
        sillAt: 0.16,
        frame: 'e4e2da',
        trim: 'e4e2da',
        surround: 'arch',
        edge: 0.05
      },
      base: false,
      cornice: 'corbel',
      roof: { type: 'onion', rise: 7.9799999999999995, over: 0.3, color: 'b4bcc4' }
    },
    {
      of: { circle: [-9.8,-9,2.3,12,15] },
      y: 21,
      h: 5.2,
      floors: 1,
      face: {
        style: 'arched',
        bay: 1.7249999999999999,
        w: 0.5519999999999999,
        h: 0.6,
        sillAt: 0.16,
        frame: 'e4e2da',
        trim: 'e4e2da',
        surround: 'arch',
        edge: 0.05
      },
      base: false,
      cornice: 'corbel',
      roof: { type: 'onion', rise: 4.83, over: 0.3, color: 'b4bcc4' }
    },
    {
      of: { circle: [9.8,-9,2.3,12,15] },
      y: 21,
      h: 5.2,
      floors: 1,
      face: {
        style: 'arched',
        bay: 1.7249999999999999,
        w: 0.5519999999999999,
        h: 0.6,
        sillAt: 0.16,
        frame: 'e4e2da',
        trim: 'e4e2da',
        surround: 'arch',
        edge: 0.05
      },
      base: false,
      cornice: 'corbel',
      roof: { type: 'onion', rise: 4.83, over: 0.3, color: 'b4bcc4' }
    },
    {
      of: { circle: [-9.8,8,2.3,12,15] },
      y: 21,
      h: 5.2,
      floors: 1,
      face: {
        style: 'arched',
        bay: 1.7249999999999999,
        w: 0.5519999999999999,
        h: 0.6,
        sillAt: 0.16,
        frame: 'e4e2da',
        trim: 'e4e2da',
        surround: 'arch',
        edge: 0.05
      },
      base: false,
      cornice: 'corbel',
      roof: { type: 'onion', rise: 4.83, over: 0.3, color: 'b4bcc4' }
    },
    {
      of: { circle: [9.8,8,2.3,12,15] },
      y: 21,
      h: 5.2,
      floors: 1,
      face: {
        style: 'arched',
        bay: 1.7249999999999999,
        w: 0.5519999999999999,
        h: 0.6,
        sillAt: 0.16,
        frame: 'e4e2da',
        trim: 'e4e2da',
        surround: 'arch',
        edge: 0.05
      },
      base: false,
      cornice: 'corbel',
      roof: { type: 'onion', rise: 4.83, over: 0.3, color: 'b4bcc4' }
    }
  ],
  parts: [
    { t: 'turned', at: [0,-1], layers: [[38.19,0.18],[38.69,0.34],[39.19,0.06]], color: 'b4bcc4', n: 8, near: 1 },
    { t: 'finial', at: [0,-1], y: 39.089999999999996, kind: 'cross', h: 1.6 },
    { t: 'turned', at: [-9.8,-9], layers: [[30.915,0.18],[31.415,0.34],[31.915,0.06]], color: 'b4bcc4', n: 8, near: 1 },
    { t: 'finial', at: [-9.8,-9], y: 31.814999999999998, kind: 'cross', h: 1.6 },
    { t: 'turned', at: [9.8,-9], layers: [[30.915,0.18],[31.415,0.34],[31.915,0.06]], color: 'b4bcc4', n: 8, near: 1 },
    { t: 'finial', at: [9.8,-9], y: 31.814999999999998, kind: 'cross', h: 1.6 },
    { t: 'turned', at: [-9.8,8], layers: [[30.915,0.18],[31.415,0.34],[31.915,0.06]], color: 'b4bcc4', n: 8, near: 1 },
    { t: 'finial', at: [-9.8,8], y: 31.814999999999998, kind: 'cross', h: 1.6 },
    { t: 'turned', at: [9.8,8], layers: [[30.915,0.18],[31.415,0.34],[31.915,0.06]], color: 'b4bcc4', n: 8, near: 1 },
    { t: 'finial', at: [9.8,8], y: 31.814999999999998, kind: 'cross', h: 1.6 },
    { t: 'front', mass: 0, edge: 0, u: 0.14, shape: 'arch', w: 5.8, h: 2.3, thick: 0.35, color: 'e4e2da', near: 1 },
    { t: 'front', mass: 0, edge: 0, u: 0.38, shape: 'arch', w: 5.8, h: 2.3, thick: 0.35, color: 'e4e2da', near: 1 },
    { t: 'front', mass: 0, edge: 0, u: 0.62, shape: 'arch', w: 5.8, h: 2.3, thick: 0.35, color: 'e4e2da', near: 1 },
    { t: 'front', mass: 0, edge: 0, u: 0.86, shape: 'arch', w: 5.8, h: 2.3, thick: 0.35, color: 'e4e2da', near: 1 },
    { t: 'front', mass: 0, edge: 1, u: 0.14, shape: 'arch', w: 5.8, h: 2.3, thick: 0.35, color: 'e4e2da', near: 1 },
    { t: 'front', mass: 0, edge: 1, u: 0.38, shape: 'arch', w: 5.8, h: 2.3, thick: 0.35, color: 'e4e2da', near: 1 },
    { t: 'front', mass: 0, edge: 1, u: 0.62, shape: 'arch', w: 5.8, h: 2.3, thick: 0.35, color: 'e4e2da', near: 1 },
    { t: 'front', mass: 0, edge: 1, u: 0.86, shape: 'arch', w: 5.8, h: 2.3, thick: 0.35, color: 'e4e2da', near: 1 },
    { t: 'front', mass: 0, edge: 2, u: 0.14, shape: 'arch', w: 5.8, h: 2.3, thick: 0.35, color: 'e4e2da', near: 1 },
    { t: 'front', mass: 0, edge: 2, u: 0.38, shape: 'arch', w: 5.8, h: 2.3, thick: 0.35, color: 'e4e2da', near: 1 },
    { t: 'front', mass: 0, edge: 2, u: 0.62, shape: 'arch', w: 5.8, h: 2.3, thick: 0.35, color: 'e4e2da', near: 1 },
    { t: 'front', mass: 0, edge: 2, u: 0.86, shape: 'arch', w: 5.8, h: 2.3, thick: 0.35, color: 'e4e2da', near: 1 },
    { t: 'front', mass: 0, edge: 3, u: 0.14, shape: 'arch', w: 5.8, h: 2.3, thick: 0.35, color: 'e4e2da', near: 1 },
    { t: 'front', mass: 0, edge: 3, u: 0.38, shape: 'arch', w: 5.8, h: 2.3, thick: 0.35, color: 'e4e2da', near: 1 },
    { t: 'front', mass: 0, edge: 3, u: 0.62, shape: 'arch', w: 5.8, h: 2.3, thick: 0.35, color: 'e4e2da', near: 1 },
    { t: 'front', mass: 0, edge: 3, u: 0.86, shape: 'arch', w: 5.8, h: 2.3, thick: 0.35, color: 'e4e2da', near: 1 },
    { t: 'door', mass: 4, edge: 0, w: 2, h: 3.2, head: 'ogee', surround: 'arch', steps: 3, color: 'c98f8a' }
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
