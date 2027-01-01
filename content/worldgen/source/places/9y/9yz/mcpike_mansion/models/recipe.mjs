// McPike Mansion: The McPike Mansion in Alton: a red brick Italianate house with paired and tripled round-arched windows, a broad white bracketed cornice, a gray mansard with three white arched dormers, a white and blue veranda across the front and a white conservatory bay on the south side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'mcpike_mansion',
  title: 'McPike Mansion',
  anchor: [-90.18363891,38.90606207],
  heading: 0,
  description: 'The McPike Mansion in Alton: a red brick Italianate house with paired and tripled round-arched windows, a broad white bracketed cornice, a gray mansard with three white arched dormers, a white and blue veranda across the front and a white conservatory bay on the south side.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -14.9,
    z: -11.4,
    step: 6,
    nx: 7,
    h: [-1.3,-0.6,0.1,0.5,0.9,1.1,1.2,-1.6,-0.8,0,0.4,0.7,1,1.1,-1.8,-1,-0.2,0.2,0.5,0.8,1,-2,-1.2,-0.4,0,0.4,0.6,0.9,-2.1,-1.4,-0.7,-0.3,0.1,0.4,0.7,-2.2,-1.6,-1,-0.6,-0.1,0.2,0.6]
  }
};

const design = {
  front: 1,
  tone: { wall: '915246', wall2: 'e6e3d8', trim: 'e8e5da', base: 'a89c86', roof: '6c7078', glass: '2e363c', door: '3a2e2a' },
  mat: { wall: 'brick', wall2: 'wood_painted_lap', roof: 'slate' },
  masses: [
    {
      of: { ring: [[-1.2,6],[7.8,6],[7.8,-6.4],[-1.2,-6.4]] },
      h: 10,
      floors: [5.4,4.6],
      face: {
        style: 'arched',
        bay: 2.6,
        w: 0.85,
        h: 2.6,
        head: 'round',
        surround: 'arch',
        trim: 'e8e5da',
        frame: 'e8e5dc',
        lights: [1,2],
        sillAt: 0.12
      },
      faces: { "1": 'blank' },
      base: { h: 1.1, out: 0.1, color: 'a89c86' },
      courses: [1],
      cornice: 'classical',
      corniceColor: 'e8e5da',
      corniceScale: 1.7,
      dentils: true,
      roof: { type: 'mansard', lower: 1.3, lowerRise: 2.6, upper: 16, cap: 'e8e5da' }
    },
    {
      of: { ring: [[-10.3,4.1],[-1.2,4.3],[-1.2,-3.2],[-10.3,-3.3]] },
      h: 8,
      floors: 2,
      face: {
        style: 'arched',
        bay: 2.6,
        w: 0.85,
        h: 2.6,
        head: 'round',
        surround: 'arch',
        trim: 'e8e5da',
        frame: 'e8e5dc',
        lights: [1,2],
        sillAt: 0.12
      },
      base: { h: 1.1, out: 0.08 },
      cornice: 'classical',
      corniceColor: 'e8e5da',
      roof: { type: 'hip', pitch: 22, over: 0.4 }
    },
    {
      of: { ring: [[0.8,7.6],[2,8.3],[3.4,8.3],[4.6,7.6],[4.6,6],[0.8,6]] },
      h: 4.8,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 1.3, w: 0.8, h: 0.7, head: 'round', frame: 'e8e5dc', sillAt: 0.22 },
      base: { h: 1.1, out: 0.08, color: 'a89c86' },
      cornice: 'classical',
      corniceColor: 'e8e5da',
      roof: { type: 'hip', pitch: 18, over: 0.2 },
      y: 0.02
    }
  ],
  parts: [
    { t: 'window', mass: 0, edge: 1, u: 0.879, y: 1.6, w: 0.85, h: 3, head: 'round', surround: 'arch', trim: 'e8e5da' },
    { t: 'window', mass: 0, edge: 1, u: 0.782, y: 1.6, w: 0.85, h: 3, head: 'round', surround: 'arch', trim: 'e8e5da' },
    { t: 'window', mass: 0, edge: 1, u: 0.218, y: 1.6, w: 0.85, h: 3, head: 'round', surround: 'arch', trim: 'e8e5da' },
    { t: 'window', mass: 0, edge: 1, u: 0.121, y: 1.6, w: 0.85, h: 3, head: 'round', surround: 'arch', trim: 'e8e5da' },
    { t: 'window', mass: 0, edge: 1, u: 0.879, y: 6.1, w: 0.85, h: 2.6, head: 'round', surround: 'arch', trim: 'e8e5da' },
    { t: 'window', mass: 0, edge: 1, u: 0.782, y: 6.1, w: 0.85, h: 2.6, head: 'round', surround: 'arch', trim: 'e8e5da' },
    { t: 'window', mass: 0, edge: 1, u: 0.218, y: 6.1, w: 0.85, h: 2.6, head: 'round', surround: 'arch', trim: 'e8e5da' },
    { t: 'window', mass: 0, edge: 1, u: 0.121, y: 6.1, w: 0.85, h: 2.6, head: 'round', surround: 'arch', trim: 'e8e5da' },
    { t: 'window', mass: 0, edge: 1, u: 0.585, y: 6.1, w: 0.8, h: 2.7, head: 'round', surround: 'arch', trim: 'e8e5da' },
    { t: 'window', mass: 0, edge: 1, u: 0.5, y: 6.1, w: 0.8, h: 2.7, head: 'round', surround: 'arch', trim: 'e8e5da' },
    { t: 'window', mass: 0, edge: 1, u: 0.415, y: 6.1, w: 0.8, h: 2.7, head: 'round', surround: 'arch', trim: 'e8e5da' },
    { t: 'dormers', mass: 0, edge: 1, n: 3, w: 1.6, h: 2.1, in: 0.1, roof: 'round', y: 0.35 },
    { t: 'dormers', mass: 0, edges: [0,2], n: 2, w: 1.3, h: 1.9, in: 0.1, roof: 'round', y: 0.35 },
    { t: 'boxes', at: [[9.15,0,-0.2,2.7,1.1,13.4]], color: 'b0a48c' },
    {
      t: 'boxes',
      at: [[10.3,1.1,-6.76,0.18,3.7,0.18],[10.3,1.1,-6.4399999999999995,0.18,3.7,0.18],[10.3,1.1,-4.16,0.18,3.7,0.18],[10.3,1.1,-3.84,0.18,3.7,0.18],[10.3,1.1,-2.06,0.18,3.7,0.18],[10.3,1.1,-1.74,0.18,3.7,0.18],[10.3,1.1,1.34,0.18,3.7,0.18],[10.3,1.1,1.66,0.18,3.7,0.18],[10.3,1.1,3.44,0.18,3.7,0.18],[10.3,1.1,3.7600000000000002,0.18,3.7,0.18],[10.3,1.1,6.04,0.18,3.7,0.18],[10.3,1.1,6.36,0.18,3.7,0.18]],
      color: 'e8e5da'
    },
    { t: 'boxes', at: [[10.3,4.55,-0.2,0.3,0.45,13.4]], color: 'e8e5da' },
    { t: 'boxes', at: [[10.32,4.72,-0.2,0.3,0.12,13.45]], color: '3d4a66' },
    {
      t: 'boxes',
      at: [[10.3,4.2,-7.05,0.1,0.35,0.5],[10.3,4.2,-6.1499999999999995,0.1,0.35,0.5],[10.3,4.2,-4.45,0.1,0.35,0.5],[10.3,4.2,-3.55,0.1,0.35,0.5],[10.3,4.2,-2.35,0.1,0.35,0.5],[10.3,4.2,-1.45,0.1,0.35,0.5],[10.3,4.2,1.05,0.1,0.35,0.5],[10.3,4.2,1.95,0.1,0.35,0.5],[10.3,4.2,3.15,0.1,0.35,0.5],[10.3,4.2,4.05,0.1,0.35,0.5],[10.3,4.2,5.75,0.1,0.35,0.5],[10.3,4.2,6.65,0.1,0.35,0.5]],
      color: 'e8e5da'
    },
    { t: 'sheet', faces: [[[7.8,5.5,-6.6],[7.8,5.5,6.2],[10.7,5,6.7],[10.7,5,-7.1]]], color: '54585e', slot: 'roof' },
    { t: 'boxes', at: [[10.3,1.9,-4.3,0.1,0.1,4.6],[10.3,1.9,3.9,0.1,0.1,4.6]], color: 'e8e5da' },
    { t: 'door', mass: 0, edge: 1, u: 0.5, w: 1.7, h: 3.3, y: 1.1, head: 'round', surround: 'arch' },
    { t: 'steps', at: [11.3,-0.20000000000000018], deg: -90, w: 2.6, n: 6, h: 1.1, out: 0.5 },
    { t: 'chimneys', at: [[1,-5.2,14.6,1.2,0.8,0],[1,4.8,14.6,1.2,0.8,0]], color: '915246', pots: false }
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
