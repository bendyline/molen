// Wendish-German double church: The Wendish-German double church of Vetschau: two white plastered churches side by side with red tiled roofs and arched windows, sharing a square tower of fieldstone and brick with an eight-sided clock storey and a dark baroque cap with a lantern.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'wendish_german_double_church',
  title: 'Wendish-German double church',
  anchor: [14.07266937,51.78379854],
  heading: 94.39870535,
  description: 'The Wendish-German double church of Vetschau: two white plastered churches side by side with red tiled roofs and arched windows, sharing a square tower of fieldstone and brick with an eight-sided clock storey and a dark baroque cap with a lantern.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: 'e6e2d8', trim: 'd8d2c4', roof: 'a25840', base: '8c857a', glass: '303a42', door: '4a3424' },
  mat: { wall: 'plaster_lime', roof: 'tile_flat', trim: 'plaster_lime' },
  masses: [
    {
      of: { rect: [-6.9,-2.9,13.8,24,0] },
      h: 8,
      floors: 1,
      face: { style: 'arched', bay: 6, w: 1.8, h: 0.6, sillAt: 0.22, frame: 'b0aca0', lights: [2,5] },
      base: { h: 0.5, out: 0.1 },
      cornice: 'simple',
      corniceColor: 'e6e2d8',
      roof: { type: 'gable', pitch: 48, dir: 90, over: 0.45, gableColor: 'e6e2d8', verge: 'board' }
    },
    {
      of: { rect: [6.1,-2.9,12,24,0] },
      h: 7.4,
      floors: 1,
      face: { style: 'arched', bay: 6, w: 1.8, h: 0.6, sillAt: 0.22, frame: 'b0aca0', lights: [2,5] },
      base: { h: 0.5, out: 0.1 },
      cornice: 'simple',
      corniceColor: 'e6e2d8',
      roof: { type: 'gable', pitch: 48, dir: 90, over: 0.45, gableColor: 'e6e2d8', verge: 'board' }
    },
    {
      of: { ring: [[-6.2,-14.8],[-6.2,-18.4],[2.3,-18.6],[2.4,-14.6]] },
      h: 6.5,
      floors: 1,
      face: { style: 'arched', bay: 3.4, w: 1.1, h: 0.5, sillAt: 0.22, frame: 'b0aca0', lights: [2,5] },
      roof: { type: 'hip', pitch: 46, over: 0.5 }
    },
    {
      of: { rect: [-6.6,11,5,4,0] },
      h: 3.2,
      floors: 1,
      face: 'blank',
      roof: { type: 'gable', pitch: 40, dir: 90, over: 0.4, gableColor: 'e6e2d8' }
    }
  ],
  parts: [
    {
      t: 'tower',
      at: [4.7,14],
      w: 9,
      h: 20,
      stages: [1.4,1,0.8],
      shrink: 0.98,
      color: '8a7868',
      belfry: { n: 2, w: 0.9, h: 0.5, head: 'round' },
      top: 'none'
    },
    {
      t: 'tower',
      at: [4.7,14],
      r: 4.3,
      n: 8,
      y: 19.9,
      h: 6.6,
      color: '96604c',
      belfry: false,
      cornice: 'simple',
      top: 'bell',
      topH: 4.4,
      topColor: '43474d'
    },
    {
      t: 'tower',
      at: [4.7,14],
      r: 1.5,
      n: 8,
      y: 30.4,
      h: 2.4,
      color: '43474d',
      belfry: { n: 1, w: 0.7, h: 0.66, head: 'round' },
      top: 'onion',
      topH: 2.4,
      topColor: '43474d',
      finial: 'spire'
    },
    { t: 'door', mass: 3, edge: 0, w: 1.4, h: 2.2 },
    { t: 'clock', at: [4.7,18.12], deg: 0, y: 23.6, r: 1.15, near: 1 },
    { t: 'clock', at: [8.82,14], deg: 90, y: 23.6, r: 1.15, near: 1 },
    { t: 'clock', at: [4.7,9.88], deg: 180, y: 23.6, r: 1.15, near: 1 },
    { t: 'clock', at: [0.58,14], deg: -90, y: 23.6, r: 1.15, near: 1 },
    { t: 'window', mass: 0, edge: 2, y: 9.6, w: 1.4, h: 1.4, head: 'round' },
    { t: 'finial', at: [-6.9,-14.8], y: 15.5, kind: 'vane', h: 1.3, color: 'c9a13c' },
    { t: 'boxes', at: [[4.7,0,18.56,1.6,2.8,0.14]], color: 'e0dcd0' }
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
