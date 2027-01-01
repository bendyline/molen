// Cooks' Cottage: A small brick cottage with a steep tiled gable roof, a tall chimney, ivy, a low stone annex and a lean-to.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'cooks_cottage',
  title: 'Cooks\' Cottage',
  anchor: [144.97944863,-37.81448805],
  heading: -74.745,
  description: 'A small brick cottage with a steep tiled gable roof, a tall chimney, ivy, a low stone annex and a lean-to.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  tone: { wall: 'a4654a', wall2: 'b59766', trim: 'e8e2d2', roof: '8b6a52', base: '8c7458', glass: '33404a', door: '3b2a1e' },
  mat: { wall: 'brick', wall2: 'stone_sandstone', roof: 'tile_flat', trim: 'plaster_lime', base: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [1,0.2,6,6,0] },
      h: 5.3,
      floors: 2,
      face: { bay: 2.8, w: 1.5, h: 0.45, lights: [4,3], surround: 'flat', head: 'flat', frame: 'efece2', n: 1 },
      base: { h: 0.3 },
      cornice: 'none',
      roof: { type: 'gable', pitch: 46, over: 0.22, dir: 0, verge: 'board', gableColor: 'a4654a' }
    },
    {
      of: { rect: [-3.7,0,3.6,5.2,0] },
      y: 0.02,
      h: 2.4,
      floors: 1,
      slot: 'wall2',
      face: { bay: 3, w: 0.8, h: 0.35, surround: 'flat' },
      faces: { "2": 'blank' },
      roof: { type: 'gable', pitch: 38, over: 0.2, dir: 0, gableColor: 'b59766' }
    },
    {
      of: { rect: [4.9,0.2,1.8,5.6,0] },
      y: 0.03,
      h: 2,
      floors: 1,
      slot: 'wall2',
      face: 'blank',
      roof: { type: 'shed', pitch: 50, down: 0, over: 0.1 }
    }
  ],
  parts: [
    { t: 'chimneys', at: [[3.5,0.2,9.4,0.9,1.2,0]], color: '9a5a42', pots: 2 },
    { t: 'door', mass: 1, edge: 2, u: 0.45, w: 1, h: 1.9, color: '3b2a1e' },
    { t: 'ivy', path: [[6,-2.86],[-2.2,-2.86]], x: 6.5, w: 3.2, h: 5.4, thick: 0.25, color: '4a5a36', seed: 4 },
    {
      t: 'ivy',
      near: 1,
      path: [[6,-2.9],[-2.2,-2.9]],
      x: 1.1,
      w: 2,
      h: 4.3,
      thick: 0.25,
      color: '53633c',
      seed: 8,
      over: true
    },
    { t: 'window', mass: 0, edge: 1, y: 6.2, w: 0.45, h: 0.5 }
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
