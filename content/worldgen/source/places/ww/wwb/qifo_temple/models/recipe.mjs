// Qifo Temple: Qifo Temple on Mount Wutai: halls with red columns, painted beams and grey tiled roofs with upturned corners, and a seven-storey white hexagonal marble pagoda.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'qifo_temple',
  title: 'Qifo Temple',
  anchor: [113.60656,39.023088],
  heading: 0,
  description: 'Qifo Temple on Mount Wutai: halls with red columns, painted beams and grey tiled roofs with upturned corners, and a seven-storey white hexagonal marble pagoda.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -14.2,
    z: -35.4,
    step: 6,
    nx: 6,
    h: [-8.3,-5.8,-3.2,0,3.1,6.2,-7.4,-4.7,-1.9,1,4,6.9,-6.8,-3.9,-1,1.8,4.6,7.4,-6.7,-3.6,-0.6,2.2,5,7.7,-6.6,-3.4,-0.2,2.6,5.4,8,-7.3,-3.9,-0.5,2.1,4.8,7.3,-8,-4.4,-1,1.5,4,6.5,-9,-5.5,-2.1,0.3,2.8,5.2,-10.4,-7.2,-4.1,-1.7,0.8,3.2,-11.8,-9,-6.1,-3.7,-1.2,1.2]
  }
};

const design = {
  front: 0,
  tone: { wall: '8e8c86', trim: 'c9a44a', roof: '56595e', base: 'b8b4aa', door: '9e2f28', glass: '33261e', gold: 'd2a838' },
  mat: { wall: 'brick', roof: 'tile_ceramic', base: 'stone_granite' },
  masses: [
    { of: { rect: [0,-11,19,11,0] }, h: 0.8, color: 'b8b4aa', face: 'blank', roof: { type: 'flat' } },
    {
      of: { rect: [0,-11.6,17,8,0] },
      y: 0.8,
      h: 5,
      floors: 1,
      color: '9e2f28',
      face: { style: 'shoji', bay: 2.2, w: 1.7, h: 0.72, sillAt: 0.04, frame: 'c28a34' },
      base: false,
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [0,-11,17.4,9.4,0] },
      y: 5.8,
      h: 0.9,
      color: '3f6e68',
      face: 'blank',
      base: false,
      cornice: 'band',
      corniceColor: 'c9a44a',
      roof: { type: 'irimoya', rise: 4.2, over: 1.3, lift: 0.7, gablet: 0.55, gableColor: '9e2f28' }
    },
    { of: { rect: [0,9,11,8,0] }, h: 0.8, color: 'b8b4aa', face: 'blank', roof: { type: 'flat' } },
    {
      of: { rect: [0,8.4,9,5,0] },
      y: 0.8,
      h: 3.8,
      floors: 1,
      color: '9e2f28',
      face: { style: 'shoji', bay: 2.2, w: 1.7, h: 0.72, sillAt: 0.04, frame: 'c28a34' },
      base: false,
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { rect: [0,9,9.4,6.4,0] },
      y: 4.6,
      h: 0.9,
      color: '3f6e68',
      face: 'blank',
      base: false,
      cornice: 'band',
      corniceColor: 'c9a44a',
      roof: { type: 'irimoya', rise: 3.2, over: 1.3, lift: 0.7, gablet: 0.55, gableColor: '9e2f28' }
    },
    { of: { circle: [0,-27,4.6,6,0] }, h: 1.4, color: 'b8b4aa', face: 'blank', roof: { type: 'flat' } },
    {
      of: { circle: [0,-27,3.8,6,0] },
      y: 1.4,
      h: 0.8,
      color: 'd9d5ca',
      face: 'blank',
      base: false,
      roof: { type: 'flat' }
    },
    {
      of: { circle: [0,-27,3.2,6,0] },
      y: 2.2,
      h: 2.2,
      floors: 1,
      color: 'd9d5ca',
      face: { style: 'arched', bay: 3, w: 0.8, h: 0.62, n: 1, surround: 'arch', trim: 'ece9e0', glass: '4a463e' },
      base: false,
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { circle: [0,-27,3.75,6,0] },
      y: 4.4,
      h: 0.2,
      color: 'c4c0b4',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 30, top: 0.3, color: '9a9890' }
    },
    {
      of: { circle: [0,-27,2.96,6,0] },
      y: 4.9,
      h: 2.2,
      floors: 1,
      color: 'd9d5ca',
      face: { style: 'arched', bay: 3, w: 0.8, h: 0.62, n: 1, surround: 'arch', trim: 'ece9e0', glass: '4a463e' },
      base: false,
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { circle: [0,-27,3.51,6,0] },
      y: 7.1000000000000005,
      h: 0.2,
      color: 'c4c0b4',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 30, top: 0.3, color: '9a9890' }
    },
    {
      of: { circle: [0,-27,2.72,6,0] },
      y: 7.6000000000000005,
      h: 2.2,
      floors: 1,
      color: 'd9d5ca',
      face: { style: 'arched', bay: 3, w: 0.8, h: 0.62, n: 1, surround: 'arch', trim: 'ece9e0', glass: '4a463e' },
      base: false,
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { circle: [0,-27,3.2700000000000005,6,0] },
      y: 9.8,
      h: 0.2,
      color: 'c4c0b4',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 30, top: 0.3, color: '9a9890' }
    },
    {
      of: { circle: [0,-27,2.4800000000000004,6,0] },
      y: 10.3,
      h: 2.2,
      floors: 1,
      color: 'd9d5ca',
      face: { style: 'arched', bay: 3, w: 0.8, h: 0.62, n: 1, surround: 'arch', trim: 'ece9e0', glass: '4a463e' },
      base: false,
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { circle: [0,-27,3.0300000000000002,6,0] },
      y: 12.5,
      h: 0.2,
      color: 'c4c0b4',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 30, top: 0.3, color: '9a9890' }
    },
    {
      of: { circle: [0,-27,2.24,6,0] },
      y: 13,
      h: 2.2,
      floors: 1,
      color: 'd9d5ca',
      face: { style: 'arched', bay: 3, w: 0.8, h: 0.62, n: 1, surround: 'arch', trim: 'ece9e0', glass: '4a463e' },
      base: false,
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { circle: [0,-27,2.79,6,0] },
      y: 15.2,
      h: 0.2,
      color: 'c4c0b4',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 30, top: 0.3, color: '9a9890' }
    },
    {
      of: { circle: [0,-27,2,6,0] },
      y: 15.7,
      h: 2.2,
      floors: 1,
      color: 'd9d5ca',
      face: { style: 'arched', bay: 3, w: 0.8, h: 0.62, n: 1, surround: 'arch', trim: 'ece9e0', glass: '4a463e' },
      base: false,
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { circle: [0,-27,2.55,6,0] },
      y: 17.9,
      h: 0.2,
      color: 'c4c0b4',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 30, top: 0.3, color: '9a9890' }
    },
    {
      of: { circle: [0,-27,1.7600000000000002,6,0] },
      y: 18.400000000000002,
      h: 2.2,
      floors: 1,
      color: 'd9d5ca',
      face: { style: 'arched', bay: 3, w: 0.8, h: 0.62, n: 1, surround: 'arch', trim: 'ece9e0', glass: '4a463e' },
      base: false,
      cornice: 'none',
      roof: { type: 'none' }
    },
    {
      of: { circle: [0,-27,2.3100000000000005,6,0] },
      y: 20.6,
      h: 0.2,
      color: 'c4c0b4',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 30, top: 0.3, color: '9a9890' }
    },
    {
      of: { circle: [0,-27,1.5,6,0] },
      y: 21.1,
      h: 0.8,
      color: '8f8d86',
      face: 'blank',
      base: false,
      roof: { type: 'cone', rise: 1.6, finial: 'spire' }
    }
  ],
  parts: [
    { t: 'column', at: [-8.7,-6.1], y: 0.8, h: 5, r: 0.22, color: 'b8322a' },
    { t: 'column', at: [-5.22,-6.1], y: 0.8, h: 5, r: 0.22, color: 'b8322a' },
    { t: 'column', at: [-1.7400000000000002,-6.1], y: 0.8, h: 5, r: 0.22, color: 'b8322a' },
    { t: 'column', at: [1.7400000000000002,-6.1], y: 0.8, h: 5, r: 0.22, color: 'b8322a' },
    { t: 'column', at: [5.219999999999999,-6.1], y: 0.8, h: 5, r: 0.22, color: 'b8322a' },
    { t: 'column', at: [8.7,-6.1], y: 0.8, h: 5, r: 0.22, color: 'b8322a' },
    { t: 'column', at: [-4.7,12.4], y: 0.8, h: 3.8, r: 0.22, color: 'b8322a' },
    { t: 'column', at: [-1.5666666666666669,12.4], y: 0.8, h: 3.8, r: 0.22, color: 'b8322a' },
    { t: 'column', at: [1.5666666666666664,12.4], y: 0.8, h: 3.8, r: 0.22, color: 'b8322a' },
    { t: 'column', at: [4.7,12.4], y: 0.8, h: 3.8, r: 0.22, color: 'b8322a' },
    { t: 'door', mass: 1, edge: 0, w: 2.6, h: 3.8 },
    { t: 'door', mass: 4, edge: 0, w: 1.8, h: 2.8 },
    { t: 'box', at: [0,4.3,-5.95], size: [2.6,1,0.18], color: '24201c', deg: 0 },
    { t: 'box', at: [0,3.5,12.6], size: [1.8,0.75,0.18], color: '24201c', deg: 0 },
    { t: 'steps', mass: 0, edge: 0, n: 4, w: 5, h: 0.8, out: 1.6 },
    { t: 'statue', at: [-9,1], h: 4.2, pedestal: [1.8,1.8], color: 'd2a838' }
  ],
  eastern: 'cn',
  bury: 0.9
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
