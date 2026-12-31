// Groote Kerk, Galle: The Dutch Reformed Groote Kerk in Galle Fort: a whitewashed cross-shaped church with tall curving Dutch gables with a round recess and small pinnacles, round-headed openings and red tiled roofs.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'groote_kerk_galle',
  title: 'Groote Kerk, Galle',
  anchor: [80.2171258,6.0281498],
  heading: 161,
  description: 'The Dutch Reformed Groote Kerk in Galle Fort: a whitewashed cross-shaped church with tall curving Dutch gables with a round recess and small pinnacles, round-headed openings and red tiled roofs.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 3,
  ground: false,
  tone: { wall: 'eeebe2', trim: 'f6f3ea', roof: 'a55a40', base: 'd5d0c4', glass: '303844', door: '3c2a20' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', trim: 'plaster_lime' },
  masses: [
    {
      of: {
        ring: [[-7.9,8.6],[-5.3,12.9],[3.5,12.8],[6.6,9.2],[10.8,9.1],[10.5,-12.1],[3.5,-12],[3.7,-9.7],[-4.5,-9.7],[-6.6,-6.3],[-11.9,-6.3],[-11.7,8.6]]
      },
      h: 8.4,
      floors: 1,
      face: { style: 'arched', bay: 5.4, w: 1.5, h: 0.62, sillAt: 0.2, surround: 'arch', trim: 'f6f3ea' },
      base: { h: 0.6, out: 0.12 },
      cornice: 'classical',
      corniceColor: 'f6f3ea',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [-0.6,1.2,22.4,14.6,0] },
      y: 8.4,
      h: 0.3,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 34, dir: 0, over: 0.3, verge: 'none', gableColor: 'eeebe2' }
    },
    {
      of: { rect: [-0.5,0.4,9,22,0] },
      y: 8.4,
      h: 0.33,
      floors: 1,
      face: 'blank',
      cornice: 'none',
      roof: { type: 'gable', pitch: 38, dir: 90, over: 0.3, gableColor: 'eeebe2', verge: 'coped' }
    }
  ],
  parts: [
    {
      t: 'front',
      mass: 1,
      edge: 3,
      shape: [[0,1],[0.1,0.99],[0.2,0.86],[0.24,0.68],[0.4,0.58],[0.48,0.42],[0.55,0.27],[0.74,0.22],[0.82,0.08],[1,0.07]],
      h: 8,
      thick: 0.8,
      urns: true,
      finial: 'spire',
      finialH: 1.4
    },
    {
      t: 'front',
      mass: 1,
      edge: 1,
      shape: [[0,1],[0.1,0.99],[0.2,0.86],[0.24,0.68],[0.4,0.58],[0.48,0.42],[0.55,0.27],[0.74,0.22],[0.82,0.08],[1,0.07]],
      h: 8,
      thick: 0.8,
      urns: true,
      finial: 'spire',
      finialH: 1.4
    },
    { t: 'rose', mass: 1, edge: 3, y: 3, r: 1.1, petals: 8 },
    { t: 'rose', mass: 1, edge: 1, y: 3, r: 1.1, petals: 8 },
    { t: 'door', mass: 0, edge: 10, w: 2.4, h: 4.6, head: 'round', hood: 'pediment' },
    { t: 'box', at: [-12,8.4,-6.2], size: [0.8,1.4,0.8], color: 'f6f3ea' },
    { t: 'finial', at: [-12,-6.2], y: 9.8, kind: 'ball', h: 0.9, color: 'f6f3ea' },
    { t: 'box', at: [-11.8,8.4,8.5], size: [0.8,1.4,0.8], color: 'f6f3ea' },
    { t: 'finial', at: [-11.8,8.5], y: 9.8, kind: 'ball', h: 0.9, color: 'f6f3ea' },
    { t: 'box', at: [10.7,8.4,-12], size: [0.8,1.4,0.8], color: 'f6f3ea' },
    { t: 'finial', at: [10.7,-12], y: 9.8, kind: 'ball', h: 0.9, color: 'f6f3ea' },
    { t: 'box', at: [10.7,8.4,9], size: [0.8,1.4,0.8], color: 'f6f3ea' },
    { t: 'finial', at: [10.7,9], y: 9.8, kind: 'ball', h: 0.9, color: 'f6f3ea' }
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
