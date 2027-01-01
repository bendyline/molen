// Ramsey Grammar School: A long school in dark brown brick with stone bands and slate roofs: a low middle range with a carved stone doorway and a white clock turret stands between two taller halls with round-headed windows.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'ramsey_grammar_school',
  title: 'Ramsey Grammar School',
  anchor: [-4.39562421,54.31962503],
  heading: 6.71,
  description: 'A long school in dark brown brick with stone bands and slate roofs: a low middle range with a carved stone doorway and a white clock turret stands between two taller halls with round-headed windows.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-22.68,15.22],[-22.48,39.23],[30.42,38.79],[30.34,30.55],[41.03,30.53],[40.92,16.16],[31.99,16.33],[31.88,19.85],[20.84,19.92],[20.85,15.54],[4.75,15.85],[4.74,6.74],[12.1,6.75],[12.11,5.35],[26.14,5.27],[26.23,3.16],[35.33,2.96],[34.92,-30.31],[45.77,-30.53],[45.59,-39.45],[16.88,-39.05],[16.86,-37.82],[-13.61,-37.4],[-13.78,-38.78],[-44.58,-38.31],[-44.52,-28.85],[-25.07,-29.03],[-24.77,-5.57],[-45.61,-5.4],[-45.5,5.99],[-10.83,5.59],[-10.86,6.83],[-0.88,6.7],[-0.79,14.93]],
      holes: [[[-13.62,-21.08],[-13.35,-6.92],[-5.14,-7.18],[-5.2,-9.09],[-1.32,-9.03],[-1.56,-21.45]]]
    }
  ],
  parts: [],
  ground: {
    x: -49.7,
    z: -43.8,
    step: 6,
    nx: 18,
    h: [-1,-1,-1,-0.9,-0.9,-0.9,-0.9,-0.9,-0.8,-0.8,-0.8,-0.9,-1,-1.1,-1.1,-1.2,-1.3,-1.3,-0.8,-0.8,-0.8,-0.8,-0.8,-0.7,-0.7,-0.7,-0.7,-0.7,-0.8,-0.8,-0.9,-1,-1,-1.1,-1.2,-1.3,-0.6,-0.7,-0.6,-0.6,-0.6,-0.6,-0.6,-0.5,-0.5,-0.6,-0.7,-0.7,-0.8,-0.9,-1,-1.1,-1.2,-1.3,-0.4,-0.5,-0.4,-0.5,-0.4,-0.4,-0.4,-0.4,-0.4,-0.5,-0.6,-0.6,-0.7,-0.8,-0.9,-1,-1.2,-1.3,-0.2,-0.2,-0.2,-0.3,-0.3,-0.3,-0.2,-0.3,-0.3,-0.4,-0.5,-0.6,-0.7,-0.8,-0.9,-1,-1.1,-1.2,0,0,-0.1,-0.1,-0.1,-0.1,-0.1,-0.2,-0.2,-0.3,-0.4,-0.5,-0.6,-0.8,-0.8,-0.9,-1,-1.2,0.1,0.2,0.1,0.1,0.1,0.1,0,0,-0.1,-0.2,-0.3,-0.4,-0.5,-0.7,-0.8,-0.9,-1,-1.1,0.3,0.3,0.3,0.2,0.2,0.1,0.1,0.1,0,-0.1,-0.2,-0.3,-0.5,-0.6,-0.8,-0.9,-1,-1.1,0.5,0.5,0.5,0.4,0.3,0.3,0.3,0.2,0.1,0,-0.2,-0.3,-0.4,-0.6,-0.8,-0.9,-1,-1.1,0.6,0.6,0.6,0.5,0.4,0.4,0.4,0.3,0.2,0.1,-0.1,-0.2,-0.4,-0.6,-0.7,-0.8,-1,-1.1,0.8,0.7,0.6,0.6,0.6,0.5,0.5,0.4,0.3,0.2,0,-0.1,-0.3,-0.5,-0.6,-0.8,-0.9,-1.1,0.9,0.8,0.7,0.7,0.7,0.7,0.6,0.4,0.3,0.2,0.1,-0.1,-0.2,-0.4,-0.6,-0.7,-0.9,-1,1,0.9,0.8,0.8,0.8,0.7,0.6,0.5,0.4,0.3,0.1,-0.1,-0.2,-0.4,-0.5,-0.7,-0.9,-1,1.1,1,0.9,0.9,0.9,0.8,0.6,0.6,0.5,0.3,0.1,0,-0.2,-0.4,-0.5,-0.7,-0.8,-1,1.2,1.1,1,1,1,0.8,0.7,0.6,0.5,0.3,0.2,0,-0.2,-0.3,-0.5,-0.7,-0.8,-1,1.2,1.2,1.1,1,1,0.9,0.8,0.7,0.5,0.4,0.2,0,-0.2,-0.3,-0.5,-0.6,-0.8,-1]
  }
};

const design = {
  front: 2,
  tone: { wall: '6f5d52', trim: 'b7ad98', roof: '5d6066', base: '665a50', glass: '3b454c', door: '4a3a2e', metal: '77828a' },
  mat: { wall: 'brick', roof: 'slate', trim: 'stone_limestone', paint: 'wood_painted_lap' },
  masses: [
    {
      of: 'plan',
      h: 4.3,
      floors: 1,
      face: {
        style: 'classical',
        bay: 2.85,
        w: 1.3,
        h: 1.75,
        sillAt: 0.24,
        head: 'flat',
        surround: 'lintel',
        lights: [3,4],
        frame: 'eceae2',
        trim: 'b7ad98'
      },
      faces: { "18": 'blank', "19": 'blank', "23": 'blank', "24": 'blank' },
      cornice: 'band',
      corniceColor: 'b7ad98',
      courses: false,
      roof: { type: 'hip', pitch: 27, over: 0.25, top: 9 }
    },
    {
      of: { rect: [-29.1,-33.6,31.4,9.9,0] },
      h: 6.3,
      floors: 1,
      face: 'blank',
      cornice: 'classical',
      corniceColor: 'b7ad98',
      corniceScale: 0.8,
      courses: false,
      roof: { type: 'hip', pitch: 33, over: 0.25 }
    },
    {
      of: { rect: [31.3,-34.4,29.2,9.5,0] },
      h: 6.3,
      floors: 1,
      face: 'blank',
      cornice: 'classical',
      corniceColor: 'b7ad98',
      corniceScale: 0.8,
      courses: false,
      roof: { type: 'hip', pitch: 33, over: 0.25 }
    },
    {
      of: { rect: [1.6,-35.6,9.4,5.2,0] },
      h: 4.55,
      floors: 1,
      face: 'blank',
      cornice: 'band',
      corniceColor: 'b7ad98',
      roof: { type: 'hip', pitch: 33, over: 0.1 }
    }
  ],
  parts: [
    {
      t: 'window',
      head: 'round',
      at: [-33.65,-39.06],
      deg: 180,
      y: 1.55,
      w: 1.45,
      h: 3,
      lights: [4,6],
      surround: 'arch',
      frame: 'eceae2',
      trim: '8a7a68'
    },
    {
      t: 'window',
      head: 'round',
      at: [-30.55,-39.06],
      deg: 180,
      y: 1.55,
      w: 1.45,
      h: 3,
      lights: [4,6],
      surround: 'arch',
      frame: 'eceae2',
      trim: '8a7a68'
    },
    {
      t: 'window',
      head: 'round',
      at: [-27.45,-39.06],
      deg: 180,
      y: 1.55,
      w: 1.45,
      h: 3,
      lights: [4,6],
      surround: 'arch',
      frame: 'eceae2',
      trim: '8a7a68'
    },
    {
      t: 'window',
      head: 'round',
      at: [-24.35,-39.06],
      deg: 180,
      y: 1.55,
      w: 1.45,
      h: 3,
      lights: [4,6],
      surround: 'arch',
      frame: 'eceae2',
      trim: '8a7a68'
    },
    { t: 'box', at: [-29,6.2,-38.95], size: [14.5,1.05,0.5], color: 'b7ad98', slot: 'trim' },
    { t: 'box', at: [-29,7.2,-38.95], size: [3.6,0.5,0.52], color: 'b7ad98', slot: 'trim', near: 1 },
    {
      t: 'window',
      head: 'round',
      at: [26.65,-39.61],
      deg: 180,
      y: 1.55,
      w: 1.45,
      h: 3,
      lights: [4,6],
      surround: 'arch',
      frame: 'eceae2',
      trim: '8a7a68'
    },
    {
      t: 'window',
      head: 'round',
      at: [29.75,-39.61],
      deg: 180,
      y: 1.55,
      w: 1.45,
      h: 3,
      lights: [4,6],
      surround: 'arch',
      frame: 'eceae2',
      trim: '8a7a68'
    },
    {
      t: 'window',
      head: 'round',
      at: [32.85,-39.61],
      deg: 180,
      y: 1.55,
      w: 1.45,
      h: 3,
      lights: [4,6],
      surround: 'arch',
      frame: 'eceae2',
      trim: '8a7a68'
    },
    {
      t: 'window',
      head: 'round',
      at: [35.95,-39.61],
      deg: 180,
      y: 1.55,
      w: 1.45,
      h: 3,
      lights: [4,6],
      surround: 'arch',
      frame: 'eceae2',
      trim: '8a7a68'
    },
    { t: 'box', at: [31.3,6.2,-39.5], size: [14.5,1.05,0.5], color: 'b7ad98', slot: 'trim' },
    { t: 'box', at: [31.3,7.2,-39.5], size: [3.6,0.5,0.52], color: 'b7ad98', slot: 'trim', near: 1 },
    { t: 'box', at: [1.6,5.4,-33], size: [2.7,2.5,2.7], color: '77828a', slot: 'metal' },
    { t: 'box', at: [1.6,7.9,-33], size: [2.1,3,2.1], color: 'eceae2', slot: 'paint' },
    { t: 'box', at: [1.6,10.9,-33], size: [2.7,0.25,2.7], color: 'eceae2', slot: 'paint' },
    { t: 'box', at: [1.6,11.15,-33], size: [2.2,0.3,2.2], color: 'eceae2', slot: 'paint', near: 1 },
    { t: 'rods', lines: [[[1.6,11.4,-33],[1.6,13.3,-33],0.04]], color: '8a8f92', near: 1 },
    { t: 'clock', at: [1.6,-31.93], deg: 0, y: 9.6, r: 0.72, near: 1 },
    { t: 'clock', at: [2.67,-33], deg: 270, y: 9.6, r: 0.72, near: 1 },
    { t: 'clock', at: [1.6,-34.07], deg: 180, y: 9.6, r: 0.72, near: 1 },
    { t: 'clock', at: [0.53,-33], deg: 90, y: 9.6, r: 0.72, near: 1 },
    {
      t: 'portal',
      at: [1.6,-37.900000000000006],
      deg: 180,
      w: 4.2,
      h: 4.7,
      d: 0.7,
      doorW: 1.9,
      doorH: 2.7,
      color: 'b7ad98',
      slot: 'trim'
    },
    { t: 'front', mass: 3, edge: 2, shape: 'baroque', w: 4.2, h: 1.5, thick: 0.4 },
    { t: 'chimneys', at: [[-7.6,-32.8,9.6,1.1,1.1,0],[10.6,-32.8,9.9,1.1,1.1,0]], color: '5f4d44', pots: true }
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
