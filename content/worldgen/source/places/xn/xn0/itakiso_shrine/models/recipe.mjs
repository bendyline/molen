// Itakiso shrine: Itakiso Shrine in Wakayama: a low dark timber worship hall on a stone base with stone steps, a raised middle roof over lattice doors with gold fittings and white lanterns, and behind it the small bark-roofed sanctuaries with crossed finials.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'itakiso_shrine',
  title: 'Itakiso shrine',
  anchor: [135.24998371,34.20170343],
  heading: 0,
  description: 'Itakiso Shrine in Wakayama: a low dark timber worship hall on a stone base with stone steps, a raised middle roof over lattice doors with gold fittings and white lanterns, and behind it the small bark-roofed sanctuaries with crossed finials.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 1,
  eastern: 'jp',
  ground: false,
  tone: { wall: '5c4232', trim: '35281f', roof: '6a5c4c', base: '9a968c', glass: '3a2a20', door: '3a2a1c' },
  mat: { wall: 'wood_vertical', roof: 'shingle_cedar', trim: 'wood_painted_lap', base: 'stone_drywall' },
  masses: [
    {
      of: { rect: [-4.4,-0.3,10.4,8,0] },
      h: 0.8,
      floors: 1,
      slot: 'base',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-4,-0.3,6.6,7.4,0] },
      y: 0.8,
      h: 2.8,
      floors: 1,
      face: { style: 'shoji', bay: 1.5, w: 1.1, h: 0.6, sillAt: 0.25, frame: '35281f', glass: '3a2a20' },
      base: false,
      cornice: 'none',
      roof: { type: 'hip', pitch: 24, over: 1.1, color: '7f8a88' }
    },
    {
      of: { rect: [-6.4,-0.3,3.4,4.6,0] },
      y: 3.6,
      h: 1,
      floors: 1,
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flared', rise: 1.5, over: 1.3, lift: 0.35, color: '6a5c4c' }
    },
    {
      of: { rect: [4.6,-0.55,8.4,4,0] },
      y: 0.02,
      h: 2.8,
      floors: 1,
      face: { style: 'shoji', bay: 1.6, w: 1.2, h: 0.5, frame: '35281f', glass: '3a2a20' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 28, dir: 0, over: 0.5, color: '7f8a88', gableColor: '5c4232' }
    },
    {
      of: { rect: [12,0.6,4.1,5.1,0] },
      h: 1.1700000000000002,
      floors: 1,
      color: '9a968c',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: '9a968c' }
    },
    {
      of: { rect: [12,0.6,3,3.5999999999999996,0] },
      y: 1.1700000000000002,
      h: 2.9899999999999998,
      floors: 1,
      face: { style: 'shoji', bay: 1.4, w: 1, h: 0.7, frame: '35281f', glass: '4a3426' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.8, gableColor: '5c4232', color: '6a5c4c' }
    },
    {
      of: { rect: [-2.6,-6.6,3.1,3.3,0] },
      h: 0.7200000000000001,
      floors: 1,
      color: '9a968c',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: '9a968c' }
    },
    {
      of: { rect: [-2.6,-6.6,2,1.7999999999999998,0] },
      y: 0.7200000000000001,
      h: 1.8399999999999999,
      floors: 1,
      face: { style: 'shoji', bay: 1.4, w: 1, h: 0.7, frame: '35281f', glass: '4a3426' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.8, gableColor: '5c4232', color: '6a5c4c' }
    },
    {
      of: { rect: [-2.3,6.4,3.1,3.1,0] },
      h: 0.7200000000000001,
      floors: 1,
      color: '9a968c',
      face: 'blank',
      base: false,
      cornice: 'none',
      roof: { type: 'flat', color: '9a968c' }
    },
    {
      of: { rect: [-2.3,6.4,2,1.6,0] },
      y: 0.7200000000000001,
      h: 1.8399999999999999,
      floors: 1,
      face: { style: 'shoji', bay: 1.4, w: 1, h: 0.7, frame: '35281f', glass: '4a3426' },
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.8, gableColor: '5c4232', color: '6a5c4c' }
    }
  ],
  parts: [
    { t: 'box', at: [-7.33,0.8,-0.3], size: [0.1,2.4,3.6], color: '35281f' },
    { near: 1, t: 'box', at: [-7.4,1.2,-1.6500000000000001], size: [0.06,1.9,0.07], color: 'c9a43c' },
    { near: 1, t: 'box', at: [-7.42,2.2,-1.6500000000000001], size: [0.05,0.12,0.5], color: 'c9a43c' },
    { near: 1, t: 'box', at: [-7.42,1.5,-1.6500000000000001], size: [0.05,0.12,0.5], color: 'c9a43c' },
    { near: 1, t: 'box', at: [-7.4,1.2,-0.75], size: [0.06,1.9,0.07], color: 'c9a43c' },
    { near: 1, t: 'box', at: [-7.42,2.2,-0.75], size: [0.05,0.12,0.5], color: 'c9a43c' },
    { near: 1, t: 'box', at: [-7.42,1.5,-0.75], size: [0.05,0.12,0.5], color: 'c9a43c' },
    { near: 1, t: 'box', at: [-7.4,1.2,0.15000000000000002], size: [0.06,1.9,0.07], color: 'c9a43c' },
    { near: 1, t: 'box', at: [-7.42,2.2,0.15000000000000002], size: [0.05,0.12,0.5], color: 'c9a43c' },
    { near: 1, t: 'box', at: [-7.42,1.5,0.15000000000000002], size: [0.05,0.12,0.5], color: 'c9a43c' },
    { near: 1, t: 'box', at: [-7.4,1.2,1.05], size: [0.06,1.9,0.07], color: 'c9a43c' },
    { near: 1, t: 'box', at: [-7.42,2.2,1.05], size: [0.05,0.12,0.5], color: 'c9a43c' },
    { near: 1, t: 'box', at: [-7.42,1.5,1.05], size: [0.05,0.12,0.5], color: 'c9a43c' },
    { t: 'turned', at: [-7.9,-2.5], layers: [[1.9,0.12],[2.1,0.3],[2.7,0.3],[2.9,0.12]], color: 'ece8dc', n: 8, near: 1 },
    { t: 'turned', at: [-7.9,1.9], layers: [[1.9,0.12],[2.1,0.3],[2.7,0.3],[2.9,0.12]], color: 'ece8dc', n: 8, near: 1 },
    {
      t: 'rods',
      lines: [[[-7.75,3.15,-2.2],[-7.75,2.85,-0.3],0.1],[[-7.75,2.85,-0.3],[-7.75,3.15,1.6],0.1]],
      color: 'c8b478',
      near: 1
    },
    { t: 'box', at: [-8.6,0.8,-2.4], size: [0.24,3,0.24], color: '5c4232' },
    { t: 'box', at: [-8.6,0.8,1.8], size: [0.24,3,0.24], color: '5c4232' },
    { t: 'box', at: [-9.75,0,-0.3], size: [0.34,0.8,4.4], color: '9a968c' },
    { t: 'box', at: [-10.07,0,-0.3], size: [0.34,0.6000000000000001,4.4], color: '9a968c' },
    { t: 'box', at: [-10.39,0,-0.3], size: [0.34,0.4,4.4], color: '9a968c' },
    { t: 'box', at: [-10.71,0,-0.3], size: [0.34,0.19999999999999996,4.4], color: '9a968c' },
    {
      t: 'rods',
      lines: [
        [[11.2,5.6,-1.25],[12.8,6.8999999999999995,-1.25],0.09],
        [[12.8,5.6,-1.3199999999999998],[11.2,6.8999999999999995,-1.3199999999999998],0.09],
        [[11.2,5.6,-1.15],[12.8,6.8999999999999995,-1.15],0.09],
        [[12.8,5.6,-1.08],[11.2,6.8999999999999995,-1.08],0.09]
      ],
      color: '6a5c4c'
    },
    {
      t: 'rods',
      lines: [
        [[11.2,5.6,2.35],[12.8,6.8999999999999995,2.35],0.09],
        [[12.8,5.6,2.28],[11.2,6.8999999999999995,2.28],0.09],
        [[11.2,5.6,2.4499999999999997],[12.8,6.8999999999999995,2.4499999999999997],0.09],
        [[12.8,5.6,2.52],[11.2,6.8999999999999995,2.52],0.09]
      ],
      color: '6a5c4c'
    },
    { t: 'box', at: [12,5.5,0.6], size: [0.35,0.3,4.4], color: '35281f' },
    {
      near: 1,
      t: 'turned',
      at: [-11,-4.4],
      layers: [[0,0.35],[0.2,0.15],[1.2,0.13],[1.35,0.34],[1.8,0.28],[1.95,0.42],[2.3,0.05]],
      color: '9a968c',
      n: 8
    },
    {
      near: 1,
      t: 'turned',
      at: [-11,3.8],
      layers: [[0,0.35],[0.2,0.15],[1.2,0.13],[1.35,0.34],[1.8,0.28],[1.95,0.42],[2.3,0.05]],
      color: '9a968c',
      n: 8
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
