// Wong Tai Sin Temple: Main hall and stone gateway of the Taoist Wong Tai Sin shrine in Kowloon. The hall has red columns and an orange-tiled hip-and-gable roof over a lower veranda roof; a grey four-pillar gateway with gilt characters stands in the forecourt.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'wong_tai_sin_temple_hong_kong',
  title: 'Wong Tai Sin Temple',
  anchor: [114.19354871,22.34282234],
  heading: 15,
  description: 'Main hall and stone gateway of the Taoist Wong Tai Sin shrine in Kowloon. The hall has red columns and an orange-tiled hip-and-gable roof over a lower veranda roof; a grey four-pillar gateway with gilt characters stands in the forecourt.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -48.7,
    z: -21.2,
    step: 6,
    nx: 10,
    h: [8.2,8.3,8.6,6.9,4.8,2.9,2.2,1.8,1.2,1.5,7.4,7.5,7.6,6.6,4.7,2.9,1.8,1.2,0.5,0.2,6.1,6.2,6.4,6.1,4.4,2.8,1.5,0.8,0.1,-0.5,4.6,4.9,5.2,5.6,4.2,2.9,1.7,0.9,0.1,-0.8,4.2,3.7,4.2,4.8,4.1,2.9,1.9,1,0.1,-0.8,3.6,2.6,3.2,3.9,3.8,2.9,2.1,1.2,0.1,-0.9,2.5,1.4,2.1,2.9,3.5,2.7,2,1.1,0.1,-1,1,0.1,1.1,2.1,3.2,2.6,1.8,1.1,0,-1.1,-0.3,-0.8,-0.1,1.1,2.5,2.4,1.7,0.9,0,-1.1,-1.7,-1.9,-1.4,0.1,1.5,2.1,1.4,0.7,-0.1,-1.2,-3.1,-3,-2.5,-1,0.4,1.6,1,0.4,-0.2,-1.2]
  }
};

const design = {
  bury: 1,
  front: 0,
  tone: {
    wall: 'a93a2c',
    wall2: 'aaa598',
    roof: 'dd8a42',
    roof2: '3f7f6c',
    trim: 'b23a2c',
    base: 'b9b4a8',
    glass: '3a2a24',
    door: '7d2a20',
    gold: 'e0b64c'
  },
  mat: {
    wall: 'stucco',
    wall2: 'stone_granite',
    roof: 'tile_glazed',
    roof2: 'tile_glazed',
    trim: 'wood_painted_lap',
    base: 'stone_granite'
  },
  masses: [
    {
      of: { rect: [-22.3,4.1,28.7,20.9,-34.25] },
      h: 8.3,
      floors: [5.6,2.7],
      face: {
        style: 'shoji',
        bay: 4.1,
        w: 3.1,
        h: 0.62,
        sillAt: 0.14,
        lights: [4,4],
        glass: '3a2a24',
        frame: 'c79a3b',
        rows: { "1": { w: 2.9, h: 0.34, sillAt: 0.2, lights: [6,1], glass: '2f6f62' } }
      },
      base: { h: 0.6 },
      roof: { type: 'irimoya', rise: 4.9, over: 1.9, lift: 0.5, gablet: 0.5, trim: 'c9703a', gableColor: 'a93a2c' }
    },
    { of: { rect: [-22.3,4.1,35,27.2,-34.25] }, h: 0.7, hidden: true }
  ],
  parts: [
    {
      t: 'colonnade',
      mass: 0,
      edges: [0,1,3],
      depth: 3,
      y: 0.7,
      h: 4,
      bay: 4.1,
      r: 0.3,
      order: 'doric',
      beam: 0.7,
      beamColor: '2f6f62',
      color: 'b23a2c',
      rise: 1.05,
      extend: true
    },
    { t: 'steps', mass: 1, edge: 0, w: 9, n: 4, h: 0.7, out: 0.4, color: 'b9b4a8' },
    { t: 'finial', at: [-22.3,13.6,4.1], h: 1.2, kind: 'ball', color: 'd88a3a' },
    {
      t: 'boxes',
      slot: 'roof',
      color: 'c9703a',
      at: [[-22.3,13.1,4.1,19.4,0.62,0.5,-34.25],[-30.07,13.6,9.39,0.9,0.9,0.55,-34.25],[-14.53,13.6,-1.19,0.9,0.9,0.55,-34.25]]
    },
    { t: 'box', at: [-14.58,3.5,15.44], size: [4.2,1,0.18], deg: -34.25, slot: 'trim', color: '3b2620' },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'e0b64c',
      at: [[-15.63,3.72,16.29,0.55,0.56,0.1,-34.25],[-14.89,3.72,15.79,0.55,0.56,0.1,-34.25],[-14.14,3.72,15.28,0.55,0.56,0.1,-34.25],[-13.4,3.72,14.77,0.55,0.56,0.1,-34.25]]
    },
    {
      t: 'boxes',
      slot: 'wall2',
      color: 'aaa598',
      at: [[-8.42,-0.8,33.37,0.72,6.7,0.72,-34.25],[-8.42,-0.8,33.37,1.08,1.5,1.7,-34.25]]
    },
    {
      t: 'boxes',
      slot: 'wall2',
      color: '817b6f',
      at: [[-8.42,5.88,33.37,0.66,0.5,0.66,-34.25],[-8.42,6.38,33.37,0.8,0.42,0.8,-34.25]]
    },
    { t: 'box', at: [-8.21,1.5,33.68], size: [0.2,2.9,0.06], deg: -34.25, slot: 'trim', color: 'd9b04a' },
    {
      t: 'boxes',
      slot: 'wall2',
      color: 'aaa598',
      at: [[-6.03,-0.8,31.73,0.76,7.7,0.76,-34.25],[-6.03,-0.8,31.73,1.12,1.5,1.7,-34.25]]
    },
    {
      t: 'boxes',
      slot: 'wall2',
      color: '817b6f',
      at: [[-6.03,6.88,31.73,0.7,0.5,0.7,-34.25],[-6.03,7.38,31.73,0.84,0.42,0.84,-34.25]]
    },
    { t: 'box', at: [-5.8,1.5,32.06], size: [0.2,3.9,0.06], deg: -34.25, slot: 'trim', color: 'd9b04a' },
    {
      t: 'boxes',
      slot: 'wall2',
      color: 'aaa598',
      at: [[-2.55,-0.8,29.37,0.76,7.7,0.76,-34.25],[-2.55,-0.8,29.37,1.12,1.5,1.7,-34.25]]
    },
    {
      t: 'boxes',
      slot: 'wall2',
      color: '817b6f',
      at: [[-2.55,6.88,29.37,0.7,0.5,0.7,-34.25],[-2.55,7.38,29.37,0.84,0.42,0.84,-34.25]]
    },
    { t: 'box', at: [-2.33,1.5,29.7], size: [0.2,3.9,0.06], deg: -34.25, slot: 'trim', color: 'd9b04a' },
    {
      t: 'boxes',
      slot: 'wall2',
      color: 'aaa598',
      at: [[-0.16,-0.8,27.74,0.72,6.7,0.72,-34.25],[-0.16,-0.8,27.74,1.08,1.5,1.7,-34.25]]
    },
    {
      t: 'boxes',
      slot: 'wall2',
      color: '817b6f',
      at: [[-0.16,5.88,27.74,0.66,0.5,0.66,-34.25],[-0.16,6.38,27.74,0.8,0.42,0.8,-34.25]]
    },
    { t: 'box', at: [0.06,1.5,28.05], size: [0.2,2.9,0.06], deg: -34.25, slot: 'trim', color: 'd9b04a' },
    {
      t: 'boxes',
      slot: 'wall2',
      color: 'b0ab9e',
      at: [[-4.29,5.45,30.55,3.5,1.25,0.42,-34.25],[-4.29,5.2,30.55,3.44,0.26,0.5,-34.25],[-4.29,6.7,30.55,3.9,0.2,0.66,-34.25],[-7.22,4.85,32.55,2.2,0.92,0.4,-34.25],[-1.36,4.85,28.55,2.2,0.92,0.4,-34.25],[-7.22,5.77,32.55,2.5,0.16,0.6,-34.25],[-1.36,5.77,28.55,2.5,0.16,0.6,-34.25]]
    },
    {
      t: 'boxes',
      slot: 'trim',
      color: 'd9b04a',
      at: [[-5.16,5.8,31.41,0.46,0.54,0.06,-34.25],[-4.5,5.8,30.96,0.46,0.54,0.06,-34.25],[-3.84,5.8,30.51,0.46,0.54,0.06,-34.25],[-3.17,5.8,30.06,0.46,0.54,0.06,-34.25],[-7.47,5.14,32.98,0.34,0.36,0.06,-34.25],[-6.73,5.14,32.48,0.34,0.36,0.06,-34.25],[-1.6,5.14,28.99,0.34,0.36,0.06,-34.25],[-0.86,5.14,28.48,0.34,0.36,0.06,-34.25]]
    },
    {
      t: 'turned',
      at: [-10.33,28.61],
      layers: [[2.5,0.12],[2.6,0.3],[2.95,0.46],[3.3,0.46],[3.65,0.3],[3.75,0.12]],
      slot: 'trim',
      color: 'cf2f2a'
    },
    { t: 'rods', color: '8f2a22', lines: [[[-10.33,-0.5,28.61],[-10.33,4.1,28.61],0.06]] },
    {
      t: 'turned',
      at: [-8.43,27.32],
      layers: [[2.5,0.12],[2.6,0.3],[2.95,0.46],[3.3,0.46],[3.65,0.3],[3.75,0.12]],
      slot: 'trim',
      color: 'cf2f2a'
    },
    { t: 'rods', color: '8f2a22', lines: [[[-8.43,-0.5,27.32],[-8.43,4.1,27.32],0.06]] },
    {
      t: 'turned',
      at: [-5.78,25.52],
      layers: [[2.5,0.12],[2.6,0.3],[2.95,0.46],[3.3,0.46],[3.65,0.3],[3.75,0.12]],
      slot: 'trim',
      color: 'cf2f2a'
    },
    { t: 'rods', color: '8f2a22', lines: [[[-5.78,-0.5,25.52],[-5.78,4.1,25.52],0.06]] },
    {
      t: 'turned',
      at: [-3.88,24.22],
      layers: [[2.5,0.12],[2.6,0.3],[2.95,0.46],[3.3,0.46],[3.65,0.3],[3.75,0.12]],
      slot: 'trim',
      color: 'cf2f2a'
    },
    { t: 'rods', color: '8f2a22', lines: [[[-3.88,-0.5,24.22],[-3.88,4.1,24.22],0.06]] }
  ],
  eastern: 'cn'
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
