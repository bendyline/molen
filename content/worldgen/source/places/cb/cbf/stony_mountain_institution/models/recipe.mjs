// Stony Mountain Institution: Stony Mountain penitentiary: the old limestone administration block with gabled end pavilions and a tall domed cupola, beside long low ranges with pale metal roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'stony_mountain_institution',
  title: 'Stony Mountain Institution',
  anchor: [-97.22509099,50.08182932],
  heading: 0,
  description: 'Stony Mountain penitentiary: the old limestone administration block with gabled end pavilions and a tall domed cupola, beside long low ranges with pale metal roofs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 2,
  ground: false,
  tone: { wall: 'b8ab90', wall2: 'c3bba4', trim: 'd8d2c0', roof: 'a8b0b0', base: '8f8674', glass: '2c3238', door: '3c322a' },
  mat: { wall: 'stone_limestone', wall2: 'concrete_plain', roof: 'metal_standing_seam' },
  masses: [
    {
      of: { rect: [-25,13,30,17,0] },
      h: 13,
      floors: 3,
      face: { style: 'victorian', bay: 3.2, w: 1.15, h: 0.62, trim: 'd8d2c0', frame: '4a4a48' },
      courses: [1],
      cornice: 'classical',
      roof: { type: 'hip', pitch: 26, over: 0.5 }
    },
    {
      of: { rect: [-38,14.5,10,23,0] },
      y: 0.02,
      h: 13.2,
      floors: 3,
      face: { style: 'victorian', bay: 3.2, w: 1.15, h: 0.62, trim: 'd8d2c0', frame: '4a4a48' },
      cornice: 'classical',
      roof: { type: 'gable', pitch: 32, dir: 90, over: 0.45 }
    },
    {
      of: { rect: [-12,14.5,10,23,0] },
      y: 0.03,
      h: 13.2,
      floors: 3,
      face: { style: 'victorian', bay: 3.2, w: 1.15, h: 0.62, trim: 'd8d2c0', frame: '4a4a48' },
      cornice: 'classical',
      roof: { type: 'gable', pitch: 32, dir: 90, over: 0.45 }
    },
    {
      of: { rect: [16,14.5,46,15,0] },
      h: 8,
      y: 0.05,
      floors: 2,
      slot: 'wall2',
      face: { style: 'slits', bay: 3 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 20, over: 0.5 }
    },
    {
      of: { rect: [14,-12,46,22,0] },
      h: 6.6,
      y: 0.06,
      floors: 2,
      slot: 'wall2',
      face: { style: 'slits', bay: 3.4 },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 18, over: 0.4 }
    },
    {
      of: { rect: [40.5,6,5,16,0] },
      h: 6,
      y: 0.07,
      floors: 1,
      face: 'blank',
      slot: 'wall2',
      roof: { type: 'flat', parapet: 0.4 }
    },
    {
      of: { rect: [-36.5,2.4,12,6,0] },
      h: 7,
      y: 0.08,
      floors: 2,
      face: { style: 'victorian', bay: 3.2, w: 1.15, h: 0.62, trim: 'd8d2c0', frame: '4a4a48' },
      roof: { type: 'hip', pitch: 26 }
    },
    {
      of: { circle: [-25,15,4.2,8,22.5] },
      y: 13,
      h: 10.5,
      floors: 1,
      base: false,
      face: { style: 'arched', bay: 3, w: 1.3, h: 0.5, sillAt: 0.38, n: 1 },
      cornice: 'classical',
      roof: { type: 'dome', rise: 5.6, color: '3a3d3c', finial: 'spire', finialH: 3 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, w: 2.4, h: 3.8, steps: 4, head: 'round', surround: 'arch', color: '3c322a' },
    {
      t: 'tower',
      at: [-48,30],
      r: 2.4,
      n: 8,
      h: 9,
      stages: [3,1],
      belfry: { n: 1, w: 1, h: 0.6 },
      top: 'pyramid',
      topH: 2.4,
      topColor: '8d9696',
      y: 0.02
    },
    {
      t: 'tower',
      at: [46,30],
      r: 2.4,
      n: 8,
      h: 9,
      stages: [3,1],
      belfry: { n: 1, w: 1, h: 0.6 },
      top: 'pyramid',
      topH: 2.4,
      topColor: '8d9696',
      y: 0.02
    },
    { t: 'wall', path: [[-45.6,30],[-13,30]], h: 3.2, thick: 0.4, color: 'a89c84' },
    { t: 'wall', path: [[-7,30],[43.6,30]], h: 3.2, thick: 0.4, color: 'a89c84' }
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
