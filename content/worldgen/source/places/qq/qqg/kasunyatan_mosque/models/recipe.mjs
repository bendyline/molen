// The Scholar's Mosque: Kasunyatan Mosque in Banten: white walls, a broad low red tile roof with two small raised tiers, and a heavy square white tower with a tiled pyramid cap.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'kasunyatan_mosque',
  title: 'The Scholar\'s Mosque',
  anchor: [106.1571871,-6.050914],
  heading: 24,
  description: 'Kasunyatan Mosque in Banten: white walls, a broad low red tile roof with two small raised tiers, and a heavy square white tower with a tiled pyramid cap.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'e9e7e0', roof: 'a9563c', trim: 'd9d6cc', base: 'a9a39a', glass: '2b2a28', door: '3a2f28' },
  mat: { wall: 'stucco', roof: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [-1.4,4.2,17.6,18,0] },
      y: 0,
      h: 2.8,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      base: false,
      color: 'e9e7e0',
      roof: { type: 'hip', pitch: 28, over: 1.3, cap: '7f4434', top: 3 }
    },
    {
      of: { rect: [-1.4,4.2,6.6,6.6,0] },
      y: 5,
      h: 1.15,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      base: false,
      color: '5d3a2e',
      roof: { type: 'hip', pitch: 36, over: 0.9, cap: '7f4434' }
    },
    {
      of: { rect: [-1.4,4.2,2.7,2.7,0] },
      y: 7.75,
      h: 0.85,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      base: false,
      color: '5d3a2e',
      roof: { type: 'hip', pitch: 34, over: 0.7, cap: '7f4434' }
    },
    {
      of: { rect: [-1.2,-9.2,14,7.6,0] },
      y: 0,
      h: 3.4,
      floors: 1,
      face: { style: 'arched', bay: 1.5, w: 1.05, h: 0.6, sillAt: 0.2, surround: 'none' },
      cornice: 'none',
      base: false,
      color: 'e9e7e0',
      roof: { type: 'hip', pitch: 27, over: 0.7, cap: '7f4434' }
    },
    {
      of: { rect: [6.4,16.6,4.4,4.4,0] },
      y: 0.02,
      h: 8,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      base: false,
      color: 'e9e7e0',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [6.4,16.6,3.9,3.9,0] },
      y: 8,
      h: 3.4,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      base: false,
      color: 'e9e7e0',
      roof: { type: 'hip', pitch: 25, over: 0.95, cap: '7f4434' },
      corniceColor: 'e9e7e0'
    }
  ],
  parts: [
    { t: 'finial', at: [-1.4,4.2], y: 9.4, h: 1.1, kind: 'spire', color: '4a3a32' },
    { t: 'finial', at: [6.4,16.6], y: 12.6, h: 0.6, kind: 'ball', color: '4a3a32' },
    { t: 'box', at: [6.4,11.15,16.6], size: [4.05,0.22,4.05], deg: 0, color: '2f5a48' },
    { t: 'box', at: [7.5,0,-3.2], size: [0.45,2.75,0.7], deg: 0, color: '9a5446' },
    { t: 'box', at: [7.5,0,1.2], size: [0.45,2.75,0.7], deg: 0, color: '9a5446' },
    { t: 'box', at: [7.5,0,7.4], size: [0.45,2.75,0.7], deg: 0, color: '9a5446' },
    { t: 'box', at: [7.5,0,11.6], size: [0.45,2.75,0.7], deg: 0, color: '9a5446' },
    { t: 'box', at: [7.43,0,-1], size: [0.12,2.2,1.7], deg: 0, color: '3a302a' },
    { t: 'box', at: [7.43,0,4.2], size: [0.12,2.2,1.7], deg: 0, color: '3a302a' },
    { t: 'box', at: [7.43,0,9.4], size: [0.12,2.2,1.7], deg: 0, color: '3a302a' },
    { t: 'colonnade', mass: 0, edges: [1], depth: 1.1, h: 2.55, bay: 3.2, r: 0.09, color: '5b3a2c', roof: 0 },
    {
      t: 'sculpt',
      near: 1,
      at: [10.4,-4],
      y: 0,
      h: 1.1,
      color: '8a4a34',
      slot: 'paint',
      detail: 0.5,
      shapes: [
        { ball: [0,0.4,0], r: [0.55,0.42,0.5] },
        { ball: [0.4,0.28,0.1], r: 0.32 },
        { ball: [-0.42,0.3,-0.1], r: 0.34 },
        { ball: [0.05,0.68,0], r: 0.3 }
      ]
    },
    {
      t: 'sculpt',
      near: 1,
      at: [10.4,-1.6],
      y: 0,
      h: 1.4,
      color: '4e6b3a',
      slot: 'paint',
      detail: 0.5,
      shapes: [
        { ball: [0,0.4,0], r: [0.55,0.42,0.5] },
        { ball: [0.4,0.28,0.1], r: 0.32 },
        { ball: [-0.42,0.3,-0.1], r: 0.34 },
        { ball: [0.05,0.68,0], r: 0.3 }
      ]
    },
    {
      t: 'sculpt',
      near: 1,
      at: [10.4,0.8],
      y: 0,
      h: 1.1,
      color: '4e6b3a',
      slot: 'paint',
      detail: 0.5,
      shapes: [
        { ball: [0,0.4,0], r: [0.55,0.42,0.5] },
        { ball: [0.4,0.28,0.1], r: 0.32 },
        { ball: [-0.42,0.3,-0.1], r: 0.34 },
        { ball: [0.05,0.68,0], r: 0.3 }
      ]
    },
    {
      t: 'sculpt',
      near: 1,
      at: [10.4,3.2],
      y: 0,
      h: 1.4,
      color: '8a4a34',
      slot: 'paint',
      detail: 0.5,
      shapes: [
        { ball: [0,0.4,0], r: [0.55,0.42,0.5] },
        { ball: [0.4,0.28,0.1], r: 0.32 },
        { ball: [-0.42,0.3,-0.1], r: 0.34 },
        { ball: [0.05,0.68,0], r: 0.3 }
      ]
    },
    {
      t: 'sculpt',
      near: 1,
      at: [10.4,5.6],
      y: 0,
      h: 1.1,
      color: '4e6b3a',
      slot: 'paint',
      detail: 0.5,
      shapes: [
        { ball: [0,0.4,0], r: [0.55,0.42,0.5] },
        { ball: [0.4,0.28,0.1], r: 0.32 },
        { ball: [-0.42,0.3,-0.1], r: 0.34 },
        { ball: [0.05,0.68,0], r: 0.3 }
      ]
    },
    {
      t: 'sculpt',
      near: 1,
      at: [10.4,8],
      y: 0,
      h: 1.4,
      color: '4e6b3a',
      slot: 'paint',
      detail: 0.5,
      shapes: [
        { ball: [0,0.4,0], r: [0.55,0.42,0.5] },
        { ball: [0.4,0.28,0.1], r: 0.32 },
        { ball: [-0.42,0.3,-0.1], r: 0.34 },
        { ball: [0.05,0.68,0], r: 0.3 }
      ]
    },
    {
      t: 'sculpt',
      near: 1,
      at: [10.4,10.4],
      y: 0,
      h: 1.1,
      color: '8a4a34',
      slot: 'paint',
      detail: 0.5,
      shapes: [
        { ball: [0,0.4,0], r: [0.55,0.42,0.5] },
        { ball: [0.4,0.28,0.1], r: 0.32 },
        { ball: [-0.42,0.3,-0.1], r: 0.34 },
        { ball: [0.05,0.68,0], r: 0.3 }
      ]
    },
    {
      t: 'sculpt',
      near: 1,
      at: [10.4,12.6],
      y: 0,
      h: 1.4,
      color: '4e6b3a',
      slot: 'paint',
      detail: 0.5,
      shapes: [
        { ball: [0,0.4,0], r: [0.55,0.42,0.5] },
        { ball: [0.4,0.28,0.1], r: 0.32 },
        { ball: [-0.42,0.3,-0.1], r: 0.34 },
        { ball: [0.05,0.68,0], r: 0.3 }
      ]
    },
    { t: 'window', at: [8.65,16.6], deg: -90, y: 5, w: 0.6, h: 1.1, head: 'round' },
    { t: 'box', at: [8.38,9.3,15.850000000000001], size: [0.06,0.95,0.12], deg: 0, color: '54514c', near: 2 },
    { t: 'box', at: [8.63,7.2,15.400000000000002], size: [0.06,0.3,0.22], deg: 0, color: '54514c', near: 2 },
    { t: 'box', at: [8.38,9.3,16.150000000000002], size: [0.06,0.95,0.12], deg: 0, color: '54514c', near: 2 },
    { t: 'box', at: [8.63,7.2,15.88], size: [0.06,0.3,0.22], deg: 0, color: '54514c', near: 2 },
    { t: 'box', at: [8.38,9.3,16.450000000000003], size: [0.06,0.95,0.12], deg: 0, color: '54514c', near: 2 },
    { t: 'box', at: [8.63,7.2,16.360000000000003], size: [0.06,0.3,0.22], deg: 0, color: '54514c', near: 2 },
    { t: 'box', at: [8.38,9.3,16.75], size: [0.06,0.95,0.12], deg: 0, color: '54514c', near: 2 },
    { t: 'box', at: [8.63,7.2,16.84], size: [0.06,0.3,0.22], deg: 0, color: '54514c', near: 2 },
    { t: 'box', at: [8.38,9.3,17.05], size: [0.06,0.95,0.12], deg: 0, color: '54514c', near: 2 },
    { t: 'box', at: [8.63,7.2,17.32], size: [0.06,0.3,0.22], deg: 0, color: '54514c', near: 2 },
    { t: 'box', at: [8.38,9.3,17.35], size: [0.06,0.95,0.12], deg: 0, color: '54514c', near: 2 },
    { t: 'box', at: [8.63,7.2,17.8], size: [0.06,0.3,0.22], deg: 0, color: '54514c', near: 2 },
    { t: 'box', at: [5.65,9.3,18.58], size: [0.12,0.95,0.06], deg: 0, color: '54514c', near: 2 },
    { t: 'box', at: [5.2,7.2,18.83], size: [0.22,0.3,0.06], deg: 0, color: '54514c', near: 2 },
    { t: 'box', at: [5.95,9.3,18.58], size: [0.12,0.95,0.06], deg: 0, color: '54514c', near: 2 },
    { t: 'box', at: [5.680000000000001,7.2,18.83], size: [0.22,0.3,0.06], deg: 0, color: '54514c', near: 2 },
    { t: 'box', at: [6.25,9.3,18.58], size: [0.12,0.95,0.06], deg: 0, color: '54514c', near: 2 },
    { t: 'box', at: [6.16,7.2,18.83], size: [0.22,0.3,0.06], deg: 0, color: '54514c', near: 2 },
    { t: 'box', at: [6.550000000000001,9.3,18.58], size: [0.12,0.95,0.06], deg: 0, color: '54514c', near: 2 },
    { t: 'box', at: [6.640000000000001,7.2,18.83], size: [0.22,0.3,0.06], deg: 0, color: '54514c', near: 2 },
    { t: 'box', at: [6.8500000000000005,9.3,18.58], size: [0.12,0.95,0.06], deg: 0, color: '54514c', near: 2 },
    { t: 'box', at: [7.12,7.2,18.83], size: [0.22,0.3,0.06], deg: 0, color: '54514c', near: 2 },
    { t: 'box', at: [7.15,9.3,18.58], size: [0.12,0.95,0.06], deg: 0, color: '54514c', near: 2 },
    { t: 'box', at: [7.6000000000000005,7.2,18.83], size: [0.22,0.3,0.06], deg: 0, color: '54514c', near: 2 }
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
