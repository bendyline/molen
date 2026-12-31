// Waag (Alkmaar): The weigh house of Alkmaar: a brick chapel whose east end became a Renaissance front of 1582 in banded stone with a scrolled gable, and a brick tower with a white octagon and an open lantern above it.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'waag_alkmaar',
  title: 'Waag (Alkmaar)',
  anchor: [4.75007951,52.63134313],
  heading: 29.745,
  description: 'The weigh house of Alkmaar: a brick chapel whose east end became a Renaissance front of 1582 in banded stone with a scrolled gable, and a brick tower with a white octagon and an open lantern above it.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 6,
  deg: 0,
  tone: {
    wall: '8d8472',
    wall2: '86685a',
    trim: 'd6ccb0',
    roof: '4b5056',
    base: '7f7767',
    glass: '333c44',
    door: '2f4238',
    gold: 'c79a3b'
  },
  mat: { wall: 'stone_limestone', wall2: 'brick', trim: 'stone_limestone', roof: 'slate' },
  masses: [
    {
      of: { rect: [11.25,-1.15,8.9,12.5,0] },
      h: 10.2,
      floors: [4.3,5.9],
      face: {
        bay: 3.9,
        w: 1.75,
        h: 0.56,
        lights: [2,3],
        surround: 'flat',
        rows: { "0": { style: 'arched', bay: 3.9, w: 1.7, h: 0.7, sillAt: 0.03, glass: '2f4238', lights: [2,2] } }
      },
      base: { h: 0.5 },
      courses: true,
      cornice: 'classical',
      corniceScale: 0.8,
      dentils: true,
      quoins: 'd9cfb2',
      roof: { type: 'gable', dir: 0, pitch: 41, over: 0.15, verge: 'none', gableColor: '8d8472' }
    },
    {
      of: { rect: [1.7,-1.1,10.2,13.8,0] },
      h: 8.8,
      floors: [4,4.8],
      slot: 'wall2',
      face: { bay: 5, w: 1.1, h: 0.42, lights: [2,3], surround: 'flat' },
      faces: { "2": 'blank' },
      base: { h: 0.6 },
      roof: { type: 'gable', dir: 90, pitch: 57, verge: 'coped', over: 0.15 }
    },
    {
      of: { rect: [-9.75,-1.9,12.8,12.5,0] },
      h: 7.6,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 3.75, w: 1.6, h: 0.56, sillAt: 0.06, lights: [2,4], surround: 'arch' },
      faces: { "3": { style: 'gothic', n: 1, w: 2.6, h: 0.7, bay: 9 } },
      base: { h: 0.6 },
      cornice: 'eaves',
      roof: { type: 'gable', dir: 0, pitch: 48, verge: 'coped', over: 0.25 }
    },
    {
      of: { rect: [-1.3,7,4.3,4.8,0] },
      h: 10.4,
      floors: 3,
      slot: 'wall2',
      face: { bay: 9, w: 0.7, h: 0.4, lights: [1,2], surround: 'none' },
      roof: { type: 'hip', pitch: 48, over: 0.2 }
    },
    {
      of: { rect: [1.8,-1.1,6.7,6.7,0] },
      y: 24,
      h: 0.55,
      floors: 1,
      slot: 'trim',
      color: 'ebe8de',
      face: 'blank',
      cornice: 'corbel',
      corniceColor: 'ebe8de',
      roof: { type: 'flat', color: '8f9496' }
    },
    {
      of: { circle: [1.8,-1.1,2.75,8,22.5] },
      y: 24.5,
      h: 6.3,
      floors: [3.6,2.7],
      slot: 'trim',
      color: 'e4e2d8',
      face: { style: 'arched', bay: 9, w: 1.05, h: 0.7, lights: [2,3] },
      faces: {  },
      cornice: 'classical',
      corniceScale: 0.7,
      corniceColor: 'ebe8de',
      courses: true,
      roof: { type: 'flat', color: '8f9496' }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 0,
      edge: 1,
      h: 8.2,
      thick: 0.6,
      out: 0.1,
      shape: [[0,1],[0.06,0.97],[0.1,0.87],[0.14,0.87],[0.14,0.74],[0.2,0.67],[0.3,0.63],[0.36,0.63],[0.36,0.37],[0.46,0.36],[0.54,0.3],[0.62,0.2],[0.74,0.17],[0.86,0.17],[0.88,0.06],[1,0.04]],
      urns: [-0.8,0.8,-0.33,0.33],
      color: '9b917c'
    },
    { t: 'relief', near: 1, mass: 0, edge: 1, y: 13.5, w: 3.5, h: 2, d: 0.24, color: 'c3cdd0' },
    { t: 'relief', near: 1, mass: 0, edge: 1, y: 13.7, w: 2.2, h: 1.5, d: 0.3, color: '9fae9a' },
    { t: 'relief', near: 1, mass: 0, edge: 1, y: 10.5, w: 2.4, h: 2.4, d: 0.42, color: 'b5a988' },
    { t: 'relief', near: 1, mass: 0, edge: 1, x: 1.8499999999999996, y: 10.6, w: 0.5, h: 1, d: 0.36, color: 'cfc4a6' },
    { t: 'relief', near: 1, mass: 0, edge: 1, x: 3.65, y: 10.6, w: 0.5, h: 2.2, d: 0.36, color: 'cfc4a6' },
    { t: 'relief', near: 1, mass: 0, edge: 1, x: 8.85, y: 10.6, w: 0.5, h: 2.2, d: 0.36, color: 'cfc4a6' },
    { t: 'relief', near: 1, mass: 0, edge: 1, x: 10.65, y: 10.6, w: 0.5, h: 1, d: 0.36, color: 'cfc4a6' },
    { t: 'statue', near: 1, at: [15.55,-1.15], y: 18.35, h: 1.7, pedestal: [0.5,0.01], color: 'c9bfa3' },
    { t: 'relief', near: 2, mass: 0, edge: 0, x: 4.45, y: 4.75, w: 1.2, h: 0.46, d: 0.05, color: 'd9cfb2' },
    { t: 'relief', near: 2, mass: 0, edge: 0, x: 4.45, y: 5.75, w: 1.2, h: 0.46, d: 0.05, color: 'd9cfb2' },
    { t: 'relief', near: 2, mass: 0, edge: 0, x: 4.45, y: 6.75, w: 1.2, h: 0.46, d: 0.05, color: 'd9cfb2' },
    { t: 'relief', near: 2, mass: 0, edge: 0, x: 4.45, y: 7.75, w: 1.2, h: 0.46, d: 0.05, color: 'd9cfb2' },
    { t: 'relief', near: 2, mass: 0, edge: 0, x: 4.45, y: 8.75, w: 1.2, h: 0.46, d: 0.05, color: 'd9cfb2' },
    { t: 'relief', near: 2, mass: 0, edge: 1, x: 4.35, y: 4.75, w: 0.75, h: 0.46, d: 0.05, color: 'd9cfb2' },
    { t: 'relief', near: 2, mass: 0, edge: 1, x: 8.15, y: 4.75, w: 0.75, h: 0.46, d: 0.05, color: 'd9cfb2' },
    { t: 'relief', near: 2, mass: 0, edge: 1, x: 4.35, y: 5.75, w: 0.75, h: 0.46, d: 0.05, color: 'd9cfb2' },
    { t: 'relief', near: 2, mass: 0, edge: 1, x: 8.15, y: 5.75, w: 0.75, h: 0.46, d: 0.05, color: 'd9cfb2' },
    { t: 'relief', near: 2, mass: 0, edge: 1, x: 4.35, y: 6.75, w: 0.75, h: 0.46, d: 0.05, color: 'd9cfb2' },
    { t: 'relief', near: 2, mass: 0, edge: 1, x: 8.15, y: 6.75, w: 0.75, h: 0.46, d: 0.05, color: 'd9cfb2' },
    { t: 'relief', near: 2, mass: 0, edge: 1, x: 4.35, y: 7.75, w: 0.75, h: 0.46, d: 0.05, color: 'd9cfb2' },
    { t: 'relief', near: 2, mass: 0, edge: 1, x: 8.15, y: 7.75, w: 0.75, h: 0.46, d: 0.05, color: 'd9cfb2' },
    { t: 'relief', near: 2, mass: 0, edge: 1, x: 4.35, y: 8.75, w: 0.75, h: 0.46, d: 0.05, color: 'd9cfb2' },
    { t: 'relief', near: 2, mass: 0, edge: 1, x: 8.15, y: 8.75, w: 0.75, h: 0.46, d: 0.05, color: 'd9cfb2' },
    { t: 'relief', near: 2, mass: 0, edge: 2, x: 4.45, y: 4.75, w: 1.2, h: 0.46, d: 0.05, color: 'd9cfb2' },
    { t: 'relief', near: 2, mass: 0, edge: 2, x: 4.45, y: 5.75, w: 1.2, h: 0.46, d: 0.05, color: 'd9cfb2' },
    { t: 'relief', near: 2, mass: 0, edge: 2, x: 4.45, y: 6.75, w: 1.2, h: 0.46, d: 0.05, color: 'd9cfb2' },
    { t: 'relief', near: 2, mass: 0, edge: 2, x: 4.45, y: 7.75, w: 1.2, h: 0.46, d: 0.05, color: 'd9cfb2' },
    { t: 'relief', near: 2, mass: 0, edge: 2, x: 4.45, y: 8.75, w: 1.2, h: 0.46, d: 0.05, color: 'd9cfb2' },
    {
      t: 'colonnade',
      mass: 0,
      edge: 0,
      h: 3.05,
      depth: 2.4,
      bay: 3.2,
      r: 0.07,
      inset: 0.1,
      beam: 0.22,
      rise: 0.85,
      color: 'd5d2c6',
      roofColor: 'a9aca8'
    },
    {
      t: 'colonnade',
      mass: 0,
      edge: 1,
      h: 3.05,
      depth: 2.4,
      bay: 3.2,
      r: 0.07,
      inset: 0.1,
      beam: 0.22,
      rise: 0.85,
      color: 'd5d2c6',
      roofColor: 'a9aca8'
    },
    {
      t: 'colonnade',
      mass: 0,
      edge: 2,
      h: 3.05,
      depth: 2.4,
      bay: 3.2,
      r: 0.07,
      inset: 0.1,
      beam: 0.22,
      rise: 0.85,
      color: 'd5d2c6',
      roofColor: 'a9aca8'
    },
    { t: 'window', near: 1, mass: 1, edge: 2, y: 8.2, w: 1.3, h: 3.6, head: 'round', lights: [2,4], trim: 'd6ccb0' },
    { t: 'window', near: 1, mass: 1, edge: 2, y: 4.4, w: 1.2, h: 1.9, head: 'segment', lights: [2,2], trim: 'd6ccb0' },
    { t: 'door', mass: 1, edge: 2, x: 8.4, w: 1.2, h: 2.4, surround: 'flat' },
    { t: 'window', near: 1, mass: 1, edge: 2, x: 2, y: 1.2, w: 1, h: 1.6, head: 'flat', lights: [2,2], trim: 'e6e2d6' },
    { t: 'window', near: 1, mass: 1, edge: 2, x: 3.7, y: 1.2, w: 1, h: 1.6, head: 'flat', lights: [2,2], trim: 'e6e2d6' },
    { t: 'buttresses', near: 1, mass: 2, edges: [0,2], n: 3, w: 0.85, d: 1.1, h: 6.2 },
    {
      t: 'tower',
      at: [1.8,-1.1],
      w: 5.7,
      h: 24,
      slot: 'wall2',
      color: '926a58',
      stages: [17,7],
      shrink: 1,
      faces: { "0": null },
      belfry: { bay: 2.2, n: 2, w: 0.95, h: 0.62, sillAt: 0.16, surround: 'arch', head: 'round', trim: 'b98468' },
      cornice: 'corbel',
      top: 'none'
    },
    { t: 'balustrade', mass: 4, edges: 'all', y: 0.55, d: -0.15, color: 'f1efe7' },
    {
      t: 'turned',
      near: 1,
      at: [-1.4000000000000001,-4.300000000000001],
      slot: 'trim',
      color: 'f1efe7',
      n: 6,
      layers: [[24.4,0.2],[26,0.2],[26.1,0.3],[27.6,0.02]]
    },
    {
      t: 'turned',
      near: 1,
      at: [5,-4.300000000000001],
      slot: 'trim',
      color: 'f1efe7',
      n: 6,
      layers: [[24.4,0.2],[26,0.2],[26.1,0.3],[27.6,0.02]]
    },
    {
      t: 'turned',
      near: 1,
      at: [5,2.1],
      slot: 'trim',
      color: 'f1efe7',
      n: 6,
      layers: [[24.4,0.2],[26,0.2],[26.1,0.3],[27.6,0.02]]
    },
    {
      t: 'turned',
      near: 1,
      at: [-1.4000000000000001,2.1],
      slot: 'trim',
      color: 'f1efe7',
      n: 6,
      layers: [[24.4,0.2],[26,0.2],[26.1,0.3],[27.6,0.02]]
    },
    { t: 'clock', near: 1, mass: 5, edge: 0, y: 5.05, r: 0.92, d: 0.16 },
    { t: 'clock', near: 1, mass: 5, edge: 2, y: 5.05, r: 0.92, d: 0.16 },
    { t: 'clock', near: 1, mass: 5, edge: 4, y: 5.05, r: 0.92, d: 0.16 },
    { t: 'clock', near: 1, mass: 5, edge: 6, y: 5.05, r: 0.92, d: 0.16 },
    {
      t: 'cupola',
      at: [1.8,-1.1],
      y: 30.8,
      r: 2.05,
      n: 8,
      columns: 8,
      drum: 4.5,
      wins: 0,
      rise: 1.6,
      shape: 'bell',
      color: '5d6467',
      trim: 'dcd9cf',
      dome: '7d8588',
      finial: false
    },
    {
      t: 'cupola',
      at: [1.8,-1.1],
      y: 36.6,
      r: 1.05,
      n: 8,
      columns: 6,
      drum: 2.1,
      wins: 0,
      rise: 1.9,
      shape: 'onion',
      color: '5d6467',
      trim: 'dcd9cf',
      dome: '7d8588',
      finial: 'vane',
      finialH: 2.2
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
