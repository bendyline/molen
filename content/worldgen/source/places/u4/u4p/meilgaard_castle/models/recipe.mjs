// Meilgaard Castle: Meilgaard manor on its moated island: three whitewashed wings under steep red tile roofs with white stepped gables, and a gate tower with a green copper cap and open lantern spire in the middle of the front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'meilgaard_castle',
  title: 'Meilgaard Castle',
  anchor: [10.65872063,56.50308993],
  heading: -84.644,
  description: 'Meilgaard manor on its moated island: three whitewashed wings under steep red tile roofs with white stepped gables, and a gate tower with a green copper cap and open lantern spire in the middle of the front.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [],
  parts: [],
  ground: {
    x: -23.5,
    z: -22.5,
    step: 6,
    nx: 9,
    h: [0.5,0.5,0.4,0.3,0.1,0,-0.1,-0.3,-0.4,0.6,0.5,0.4,0.3,0.2,0.1,-0.1,-0.2,-0.4,0.5,0.4,0.3,0.2,0.1,0,-0.1,-0.2,-0.4,0.4,0.3,0.2,0.1,0.1,0,-0.1,-0.2,-0.4,0.3,0.2,0.1,0,0,-0.1,-0.2,-0.3,-0.5,0.1,0,0,-0.1,-0.1,-0.2,-0.4,-0.5,-0.6,-0.1,-0.1,-0.1,-0.2,-0.3,-0.4,-0.5,-0.6,-0.8,-0.2,-0.2,-0.3,-0.4,-0.5,-0.6,-0.7,-0.8,-0.9,-0.4,-0.4,-0.4,-0.5,-0.6,-0.7,-0.8,-0.9,-1]
  }
};

const design = {
  front: 3,
  tone: { wall: 'e9e6de', trim: 'd8d4ca', roof: 'b05a3c', base: '8c877e', glass: '2f3a44', door: '4a3a30' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [-10.8,0,7.6,36.6,0] },
      h: 10.2,
      floors: 3,
      face: { bay: 3.3, w: 1.15, h: 0.55, lights: [2,3], surround: 'flat', trim: 'd8d4ca', frame: 'f0eee8' },
      base: { h: 1, out: 0.15 },
      courses: false,
      cornice: 'simple',
      roof: { type: 'gable', pitch: 45, dir: 90, verge: 'stepped', gableColor: 'e9e6de', over: 0.25 }
    },
    {
      of: { rect: [2.4,-13.3,33.2,9.6,0] },
      h: 10.2,
      floors: 3,
      face: { bay: 3.3, w: 1.15, h: 0.55, lights: [2,3], surround: 'flat', trim: 'd8d4ca', frame: 'f0eee8' },
      base: { h: 1, out: 0.15 },
      courses: false,
      cornice: 'simple',
      roof: { type: 'gable', pitch: 45, dir: 0, verge: 'stepped', gableColor: 'e9e6de', over: 0.25 },
      y: 0.02
    },
    {
      of: { rect: [1.8,13.9,32.6,9.2,0] },
      h: 10.2,
      floors: 3,
      face: { bay: 3.3, w: 1.15, h: 0.55, lights: [2,3], surround: 'flat', trim: 'd8d4ca', frame: 'f0eee8' },
      base: { h: 1, out: 0.15 },
      courses: false,
      cornice: 'simple',
      roof: { type: 'gable', pitch: 45, dir: 0, verge: 'stepped', gableColor: 'e9e6de', over: 0.25 },
      y: 0.02
    },
    {
      of: { rect: [-14,-10.5,2.4,4.6,0] },
      h: 10.2,
      floors: 3,
      face: { bay: 2.2, w: 1.15, h: 0.55, lights: [2,3], surround: 'flat', trim: 'd8d4ca', frame: 'f0eee8' },
      cornice: 'none',
      roof: { type: 'none' },
      y: 0.02
    },
    {
      of: { rect: [-13.1,-10.5,4.2,4.6,0] },
      y: 10.2,
      h: 1.6,
      floors: 1,
      face: { bay: 2.2, w: 0.9, h: 0.7, lights: [2,3], surround: 'flat', trim: 'd8d4ca', frame: 'f0eee8' },
      faces: { "0": 'blank', "2": 'blank' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 45, dir: 0, verge: 'stepped', gableColor: 'e9e6de' }
    },
    {
      of: { rect: [-14,11,2.4,4.6,0] },
      h: 10.2,
      floors: 3,
      face: { bay: 2.2, w: 1.15, h: 0.55, lights: [2,3], surround: 'flat', trim: 'd8d4ca', frame: 'f0eee8' },
      cornice: 'none',
      roof: { type: 'none' },
      y: 0.02
    },
    {
      of: { rect: [-13.1,11,4.2,4.6,0] },
      y: 10.2,
      h: 1.6,
      floors: 1,
      face: { bay: 2.2, w: 0.9, h: 0.7, lights: [2,3], surround: 'flat', trim: 'd8d4ca', frame: 'f0eee8' },
      faces: { "0": 'blank', "2": 'blank' },
      cornice: 'none',
      roof: { type: 'gable', pitch: 45, dir: 0, verge: 'stepped', gableColor: 'e9e6de' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [-16,0.4],
      w: 6,
      h: 16,
      stages: [3,2.2],
      shrink: 0.97,
      belfry: false,
      cornice: 'classical',
      top: 'bell',
      topH: 3.4,
      topColor: '6f9c8a',
      finial: 'none',
      y: 0.02
    },
    { t: 'turned', at: [-16,0.4], slot: 'trim', color: '6f9c8a', layers: [[19.2,1.7],[19.6,1.3],[20.6,1.2]] },
    { t: 'box', at: [-15.05,20.6,0.4], size: [0.2,2.2,0.2], color: '3f4a46', deg: 0 },
    { t: 'box', at: [-15.32824855787278,20.6,1.07175144212722], size: [0.2,2.2,0.2], color: '3f4a46', deg: 0 },
    { t: 'box', at: [-16,20.6,1.35], size: [0.2,2.2,0.2], color: '3f4a46', deg: 0 },
    { t: 'box', at: [-16.67175144212722,20.6,1.07175144212722], size: [0.2,2.2,0.2], color: '3f4a46', deg: 0 },
    { t: 'box', at: [-16.95,20.6,0.40000000000000013], size: [0.2,2.2,0.2], color: '3f4a46', deg: 0 },
    { t: 'box', at: [-16.67175144212722,20.6,-0.27175144212722], size: [0.2,2.2,0.2], color: '3f4a46', deg: 0 },
    { t: 'box', at: [-16,20.6,-0.5499999999999999], size: [0.2,2.2,0.2], color: '3f4a46', deg: 0 },
    { t: 'box', at: [-15.32824855787278,20.6,-0.27175144212722024], size: [0.2,2.2,0.2], color: '3f4a46', deg: 0 },
    {
      t: 'turned',
      at: [-16,0.4],
      slot: 'trim',
      color: '6f9c8a',
      layers: [[22.8,1.35],[23.2,1.25],[23.9,0.7],[24.5,0.45],[25,0.55],[25.6,0.2],[28.4,0.06]]
    },
    { t: 'box', at: [-19.05,0,0.4], size: [0.2,3,2.4], color: '2a2420', deg: 0 },
    {
      t: 'chimneys',
      at: [[-10.8,-6,17,0.9,1.4,0],[-10.8,7,17,0.9,1.4,0],[6,-13.3,17.6,1.4,0.9,0],[6,13.9,17.4,1.4,0.9,0]]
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
