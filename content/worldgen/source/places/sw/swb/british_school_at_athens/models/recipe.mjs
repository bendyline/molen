// British School at Athens: The British School at Athens: a two storey rendered building with a tiled hipped roof. No outside photograph was found, so its front is an estimate that follows the mapped outline.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'british_school_at_athens',
  title: 'British School at Athens',
  anchor: [23.7475544,37.9793662],
  heading: 0,
  description: 'The British School at Athens: a two storey rendered building with a tiled hipped roof. No outside photograph was found, so its front is an estimate that follows the mapped outline.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [{"ring":[[-8.94,8.12],[8.95,8.12],[8.95,-8.12],[-8.94,-8.12]]}], parts: [] };

const design = {
  tone: { wall: 'd9c49a', trim: 'ece4d0', roof: 'a5654c', base: 'b0a18a', door: '4f3b2c', glass: '39444c' },
  mat: { wall: 'stucco', roof: 'tile_ceramic' },
  masses: [
    {
      of: 'plan',
      h: 7.8,
      floors: [4.1,3.7],
      face: {
        style: 'georgian',
        bay: 2.9,
        w: 1.15,
        h: 0.6,
        lights: [2,3],
        surround: 'flat',
        shutters: { color: '5d6b55', kind: 'louvre', w: 0.42 }
      },
      base: { h: 0.8, out: 0.08 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 0.8,
      roof: { type: 'hip', pitch: 24, over: 0.5 }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, w: 1.5, h: 3, y: 0.5, hood: 'pediment', surround: 'flat' },
    { t: 'steps', mass: 0, edge: 0, n: 3, w: 2.6, h: 0.5, out: 1 },
    { t: 'chimneys', at: [[-4,-1.5,11.6,0.7,0.9],[4,-1.5,11.6,0.7,0.9]], color: 'd9c49a', slot: 'wall2' }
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
