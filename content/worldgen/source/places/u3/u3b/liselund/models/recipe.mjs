// Liselund: Old Liselund (Gammel Slot) on Møn: a small whitewashed summer house on a T plan under one deep hipped thatch roof with eyebrow dormers. Slim columns carry the roof over a veranda round the long wing, and a slate spire on a little red and white lantern stands between two white chimneys.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'liselund',
  title: 'Liselund',
  anchor: [12.5244495,54.99906118],
  heading: -74.0546041,
  description: 'Old Liselund (Gammel Slot) on Møn: a small whitewashed summer house on a T plan under one deep hipped thatch roof with eyebrow dormers. Slim columns carry the roof over a veranda round the long wing, and a slate spire on a little red and white lantern stands between two white chimneys.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-0.93,-4.58],[-10.34,-3.85],[-11.55,-2.44],[-10.93,4.69],[-9.17,6.5],[-0.79,5.88],[-0.52,9.37],[9.82,8.74],[9.57,4.17],[11.32,4.03],[10.69,-3.8],[8.94,-3.66],[8.56,-8.72],[-1.22,-8.06]]
    }
  ],
  parts: [],
  ground: {
    x: -16.1,
    z: -13.3,
    step: 6,
    nx: 7,
    h: [0.6,-0.2,-0.9,-1.7,-2.4,-3.2,-4,1.1,0.4,-0.3,-1,-1.8,-2.6,-3.4,1.6,1,0.3,-0.4,-1.1,-1.9,-2.7,2.3,1.6,1,0.3,-0.5,-1.2,-2.1,2.9,2.3,1.6,0.9,0.2,-0.6,-1.4,3.6,3,2.4,1.7,1,0.1,-0.7]
  }
};

const design = {
  front: 8,
  tone: {
    wall: 'ece9df',
    trim: 'f0ede4',
    roof: '7d7365',
    base: 'b3ada0',
    glass: '3b4649',
    door: '9aa5a3',
    wall2: '8f3b30',
    roof2: '4a4f55'
  },
  mat: { wall: 'plaster_lime', roof: 'thatch', trim: 'wood_painted_lap', wall2: 'wood_painted_lap', roof2: 'slate' },
  masses: [
    {
      of: { ring: [[-1.2,-8.05],[8.55,-8.7],[8.95,-3.7],[9.6,4.2],[9.8,8.7],[-0.5,9.35]] },
      h: 3.75,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3.4,
        w: 1.25,
        h: 1.95,
        sillAt: 0.2,
        lights: [3,4],
        surround: 'flat',
        trim: 'dedace',
        frame: '9aa5a3'
      },
      base: { h: 0.45, out: 0.08 },
      cornice: 'none',
      roof: { type: 'flat', color: '7d7365' }
    },
    {
      of: { ring: [[8.9,-3.66],[10.69,-3.8],[11.32,4.03],[9.5,4.17]] },
      y: 0.02,
      h: 3.74,
      floors: 1,
      face: 'blank',
      base: { h: 0.45, out: 0.08 },
      cornice: 'none',
      roof: { type: 'flat', color: '7d7365' }
    },
    {
      of: { ring: [[-0.9,-2.5],[-9.3,-2],[-9,5.3],[-0.7,5]] },
      y: 0.03,
      h: 3.73,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.25,
        h: 2.6,
        sillAt: 0.03,
        lights: [3,4],
        surround: 'flat',
        trim: 'dedace',
        frame: '9aa5a3'
      },
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: '7d7365' }
    },
    {
      of: 'plan',
      y: 3.72,
      h: 0.22,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 45, over: 0.55 }
    },
    {
      of: 'plan',
      grow: -0.1,
      h: 0.12,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      roof: { type: 'flat', color: 'b3ada0' }
    }
  ],
  parts: [
    {
      t: 'turned',
      near: 1,
      at: [-4,-4.15],
      n: 10,
      slot: 'trim',
      color: '4a5355',
      layers: [[0.1,0.2],[0.35,0.15],[3.45,0.13],[3.75,0.2]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-6.8,-3.95],
      n: 10,
      slot: 'trim',
      color: '4a5355',
      layers: [[0.1,0.2],[0.35,0.15],[3.45,0.13],[3.75,0.2]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-9.9,-3.6],
      n: 10,
      slot: 'trim',
      color: '4a5355',
      layers: [[0.1,0.2],[0.35,0.15],[3.45,0.13],[3.75,0.2]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-11.2,-2.35],
      n: 10,
      slot: 'trim',
      color: '4a5355',
      layers: [[0.1,0.2],[0.35,0.15],[3.45,0.13],[3.75,0.2]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-10.95,1.2],
      n: 10,
      slot: 'trim',
      color: '4a5355',
      layers: [[0.1,0.2],[0.35,0.15],[3.45,0.13],[3.75,0.2]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-10.6,4.5],
      n: 10,
      slot: 'trim',
      color: '4a5355',
      layers: [[0.1,0.2],[0.35,0.15],[3.45,0.13],[3.75,0.2]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-9.05,6.15],
      n: 10,
      slot: 'trim',
      color: '4a5355',
      layers: [[0.1,0.2],[0.35,0.15],[3.45,0.13],[3.75,0.2]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-6,5.9],
      n: 10,
      slot: 'trim',
      color: '4a5355',
      layers: [[0.1,0.2],[0.35,0.15],[3.45,0.13],[3.75,0.2]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-3,5.75],
      n: 10,
      slot: 'trim',
      color: '4a5355',
      layers: [[0.1,0.2],[0.35,0.15],[3.45,0.13],[3.75,0.2]]
    },
    {
      t: 'door',
      mass: 1,
      edge: 1,
      x: 1.4500000000000002,
      w: 1.5,
      h: 2.75,
      head: 'segment',
      surround: 'none',
      lights: [2,4],
      color: '9aa5a3'
    },
    {
      t: 'door',
      mass: 1,
      edge: 1,
      x: 3.95,
      w: 1.5,
      h: 2.75,
      head: 'segment',
      surround: 'none',
      lights: [2,4],
      color: '9aa5a3'
    },
    {
      t: 'door',
      mass: 1,
      edge: 1,
      x: 6.45,
      w: 1.5,
      h: 2.75,
      head: 'segment',
      surround: 'none',
      lights: [2,4],
      color: '9aa5a3'
    },
    { t: 'steps', mass: 1, edge: 1, w: 7, n: 3, h: 0.45, out: 0.5, color: 'a8a296' },
    { t: 'chimneys', at: [[4.3,-3,11.6,1,0.9,0],[4.3,3.6,11.6,1,0.9,0]], pots: 0, color: 'ece9df' },
    { t: 'dormers', mass: 3, edge: 0, n: 2, w: 1.15, h: 0.55, in: 1.6, roof: 'round' },
    { t: 'dormers', mass: 3, edges: [9], n: 2, w: 1, h: 0.5, in: 1.6, roof: 'round' },
    { t: 'dormers', mass: 3, edges: [5], n: 2, w: 1.05, h: 0.5, in: 1.6, roof: 'round' },
    { t: 'turned', at: [4.3,0.3], n: 8, slot: 'trim', color: 'e9e5da', layers: [[8.4,0.85],[9.5,0.85],[9.55,1],[9.7,1]] },
    { t: 'turned', at: [4.3,0.3], n: 8, slot: 'glass', color: '3f4a4e', layers: [[9.7,0.52],[11.2,0.52]] },
    { t: 'turned', near: 1, at: [4.59,1], n: 5, slot: 'wall2', color: '8f3b30', layers: [[9.6,0.09],[11.25,0.09]] },
    { t: 'turned', near: 1, at: [5,0.59], n: 5, slot: 'wall2', color: '8f3b30', layers: [[9.6,0.09],[11.25,0.09]] },
    { t: 'turned', near: 1, at: [5,0.01], n: 5, slot: 'wall2', color: '8f3b30', layers: [[9.6,0.09],[11.25,0.09]] },
    { t: 'turned', near: 1, at: [4.59,-0.4], n: 5, slot: 'wall2', color: '8f3b30', layers: [[9.6,0.09],[11.25,0.09]] },
    { t: 'turned', near: 1, at: [4.01,-0.4], n: 5, slot: 'wall2', color: '8f3b30', layers: [[9.6,0.09],[11.25,0.09]] },
    { t: 'turned', near: 1, at: [3.6,0.01], n: 5, slot: 'wall2', color: '8f3b30', layers: [[9.6,0.09],[11.25,0.09]] },
    { t: 'turned', near: 1, at: [3.6,0.59], n: 5, slot: 'wall2', color: '8f3b30', layers: [[9.6,0.09],[11.25,0.09]] },
    { t: 'turned', near: 1, at: [4.01,1], n: 5, slot: 'wall2', color: '8f3b30', layers: [[9.6,0.09],[11.25,0.09]] },
    { t: 'turned', at: [4.3,0.3], n: 8, slot: 'wall2', color: '8f3b30', layers: [[11.2,0.95],[11.45,1.02]] },
    {
      t: 'turned',
      at: [4.3,0.3],
      n: 8,
      slot: 'roof2',
      color: '4a4f55',
      layers: [[11.45,1.1],[11.7,0.85],[12.6,0.42],[14.6,0.05]]
    },
    { t: 'finial', at: [4.3,0.3], y: 14.5, h: 0.9, kind: 'vane', near: 2 }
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
