// Royal Air Force Museum Midlands: The visitor centre of the Royal Air Force Museum Midlands at Cosford: a long, low dark building with thin pale verticals and a tall glazed gable over the entrance.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'royal_air_force_museum_midlands',
  title: 'Royal Air Force Museum Midlands',
  anchor: [-2.3153995,52.6443361],
  heading: -0.236189,
  description: 'The visitor centre of the Royal Air Force Museum Midlands at Cosford: a long, low dark building with thin pale verticals and a tall glazed gable over the entrance.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [{"ring":[[-57.34,-35.77],[-83.8,19.98],[27.96,18.23],[58.74,35.43],[83.21,-22.45],[-32.15,-22.45]]}],
  parts: []
};

const design = {
  front: 4,
  ground: false,
  tone: { wall: '2d323b', wall2: '23272f', roof: '9aa0a5', trim: 'c9ced2', base: '55585c', glass: '3a4a58', door: '2f3a44' },
  mat: { wall: 'metal_painted', roof: 'metal_standing_seam', trim: 'metal_painted' },
  masses: [
    {
      of: 'plan',
      h: 7.2,
      floors: 1,
      face: 'blank',
      pilasters: { bay: 9.6, w: 0.22, d: 0.18, color: 'b9bfc4', edges: [4,3,1] },
      cornice: 'band',
      corniceColor: 'aab0b5',
      roof: { type: 'hip', pitch: 3, over: 0.3, color: '6d737a' }
    },
    {
      of: { rect: [22,-24,16,9,0] },
      h: 7.4,
      floors: 1,
      color: '262a32',
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 42, dir: 90, over: 0.5, verge: 'board', gableColor: '2b3440', color: '8f959b' }
    }
  ],
  parts: [
    { t: 'box', at: [22,3.6,-28.56], size: [13,3.4,0.08], slot: 'glass', color: '3a4a58' },
    {
      t: 'sheet',
      faces: [[[16.2,7.45,-28.58],[22,12.4,-28.58],[27.8,7.45,-28.58]]],
      slot: 'glass',
      color: '34414f',
      one: false
    },
    { t: 'box', at: [22,0.05,-28.56], size: [5.4,3,0.08], slot: 'glass', color: '445666' },
    { t: 'box', at: [22,3.1,-29.3], size: [6.6,0.25,1.8], color: 'c9ced2' },
    {
      t: 'boxes',
      at: [[-24,0,-22.75,0.24,3,0.2,0],[-12,0,-22.75,0.24,3,0.2,0],[0,0,-22.75,0.24,3,0.2,0],[12,0,-22.75,0.24,3,0.2,0],[34,0,-22.75,0.24,3,0.2,0],[46,0,-22.75,0.24,3,0.2,0],[58,0,-22.75,0.24,3,0.2,0],[70,0,-22.75,0.24,3,0.2,0]],
      color: '4c5560'
    },
    { t: 'window', at: [-20,-22.56], deg: 180, y: 0.9, w: 3.4, h: 1.5, lights: [4,1] },
    { t: 'window', at: [-4,-22.56], deg: 180, y: 0.9, w: 3.4, h: 1.5, lights: [4,1] },
    { t: 'window', at: [40,-22.56], deg: 180, y: 0.9, w: 3.4, h: 1.5, lights: [4,1] },
    { t: 'window', at: [56,-22.56], deg: 180, y: 0.9, w: 3.4, h: 1.5, lights: [4,1] },
    { t: 'window', at: [70,-22.56], deg: 180, y: 0.9, w: 3.4, h: 1.5, lights: [4,1] },
    {
      t: 'rods',
      color: 'd9dce0',
      lines: [
        [[13,0,-30.5],[13,6.4,-30.5],0.07],
        [[16,0,-30.5],[16,6.4,-30.5],0.07],
        [[28,0,-30.5],[28,6.4,-30.5],0.07],
        [[31,0,-30.5],[31,6.4,-30.5],0.07]
      ]
    },
    {
      t: 'boxes',
      at: [[13.45,3,-30.5,0.8,3.2,0.06,0],[16.45,3,-30.5,0.8,3.2,0.06,0],[28.45,3,-30.5,0.8,3.2,0.06,0],[31.45,3,-30.5,0.8,3.2,0.06,0]],
      color: 'b32a32'
    },
    {
      t: 'rods',
      color: '7c848c',
      lines: [
        [[-28,0,-27],[-28,8.6,-27],0.09],
        [[-28,8.6,-27],[-27.2,8.7,-27],0.07],
        [[-10,0,-27],[-10,8.6,-27],0.09],
        [[-10,8.6,-27],[-9.2,8.7,-27],0.07],
        [[46,0,-27],[46,8.6,-27],0.09],
        [[46,8.6,-27],[46.8,8.7,-27],0.07],
        [[66,0,-27],[66,8.6,-27],0.09],
        [[66,8.6,-27],[66.8,8.7,-27],0.07]
      ]
    },
    { t: 'bands', mass: 0, ys: [3.4], h: 0.12, d: 0.08, color: '555d68', near: 2 },
    { t: 'sign', at: [44,-22.62], deg: 180, y: 4.6, text: 'ROYAL AIR FORCE MUSEUM', h: 1.1, color: 'e9ecee' }
  ],
  bury: 2.4
};

export const surfaces = landmarkSurfaces(design);
const build = composeLandmark({ plan, design });
export const skyline = (out) => build(out, 0);
export const district = (out) => build(out, 1);
export const street = (out) => build(out, 2);
export const closeup = (out) => build(out, 3);
export const buildMaster = closeup;
