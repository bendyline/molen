// London Museum of Water & Steam: The London Museum of Water and Steam at Kew Bridge: tall engine houses of yellow-brown stock brick with round-arched windows under slate gables, a gabled entrance with three arches, and the very tall Italianate standpipe tower.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'london_museum_of_water_steam',
  title: 'London Museum of Water & Steam',
  anchor: [-0.29054743,51.48894087],
  heading: -20.556,
  description: 'The London Museum of Water and Steam at Kew Bridge: tall engine houses of yellow-brown stock brick with round-arched windows under slate gables, a gabled entrance with three arches, and the very tall Italianate standpipe tower.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 20,
  tone: { wall: 'ab9270', trim: 'c9bb9c', roof: '555b63', base: '8c775c', glass: '36454e', door: '2d2a28' },
  mat: { wall: 'brick', roof: 'slate', base: 'brick' },
  masses: [
    {
      of: { rect: [-7.8,-7.5,19,38,0] },
      h: 12.5,
      floors: 1,
      face: { style: 'arched', bay: 6, w: 2.8, h: 0.7, sillAt: 0.14, lights: [4,6], surround: 'arch', frame: 'd8d2c2' },
      base: { h: 1.4, out: 0.12 },
      cornice: 'classical',
      roof: { type: 'gable', pitch: 28, dir: 90, over: 0.5, gableColor: 'ab9270', maxGable: 22 }
    },
    {
      of: { rect: [9.1,-10.8,14.6,22.6,0] },
      y: 0.02,
      h: 13.5,
      floors: 1,
      face: { style: 'arched', bay: 5, w: 2.4, h: 0.72, sillAt: 0.12, lights: [3,7], surround: 'arch', frame: 'd8d2c2' },
      base: { h: 1.4, out: 0.12 },
      cornice: 'classical',
      roof: { type: 'gable', pitch: 28, dir: 90, over: 0.5, gableColor: 'ab9270', maxGable: 22 }
    },
    {
      of: { rect: [-13.2,18,28,16,0] },
      y: 0.02,
      h: 7,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 1.8, h: 0.65, frame: 'd8d2c2' },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 26, dir: 0, over: 0.4, gableColor: 'ab9270' }
    },
    {
      of: { rect: [21.3,10.3,14.9,19,0] },
      y: 0.02,
      h: 5.6,
      floors: 1,
      face: { style: 'arched', bay: 4.6, w: 1.6, h: 0.65, frame: 'd8d2c2' },
      faces: { "1": 'blank' },
      base: false,
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 27, dir: 0, over: 0.3, gableColor: 'ab9270', maxGable: 20 }
    }
  ],
  parts: [
    { t: 'door', mass: 3, edge: 1, w: 3, h: 3.6, head: 'segment' },
    {
      t: 'window',
      mass: 3,
      edge: 1,
      x: 3.9000000000000004,
      y: 0.9,
      w: 2.4,
      h: 3.8,
      head: 'round',
      lights: [4,5],
      color: 'e4e0d4'
    },
    { t: 'window', mass: 3, edge: 1, x: 15.1, y: 0.9, w: 2.4, h: 3.8, head: 'round', lights: [4,5], color: 'e4e0d4' },
    { t: 'rose', mass: 3, edge: 1, x: 6.9, y: 6.4, r: 0.5, petals: 4 },
    { t: 'rose', mass: 3, edge: 1, x: 12.1, y: 6.4, r: 0.5, petals: 4 },
    { t: 'box', at: [28.95,2.6,7.300000000000001], size: [0.14,4.4,1.5], color: '86553c' },
    { t: 'box', at: [28.95,2.6,13.3], size: [0.14,4.4,1.5], color: '86553c' },
    { t: 'box', at: [29.08,4.2,7.300000000000001], size: [0.12,1.3,1.5], color: '1f4f9a' },
    { t: 'box', at: [29.08,4.2,13.3], size: [0.12,1.3,1.5], color: '1f4f9a' },
    {
      t: 'tower',
      at: [22.4,33.2],
      w: 8.4,
      d: 8.4,
      h: 44,
      stages: [4,3],
      shrink: 0.9,
      belfry: { n: 3, w: 1, h: 4.6 },
      cornice: 'classical',
      top: 'none'
    },
    { t: 'box', at: [22.4,45.5,33.2], size: [8.4,1,8.4], color: 'c9bb9c' },
    { t: 'turned', at: [22.4,33.2], layers: [[46,2.6],[55,2.3],[55.4,2.9],[56,2.9]], n: 8, color: 'ab9270' },
    { t: 'turned', at: [22.4,33.2], layers: [[56,2.4],[58.5,1.2],[61,0.15]], n: 8, color: '555b63' },
    { t: 'turned', at: [-20,-20], layers: [[0,1.1],[22,0.8],[22.5,1]], n: 12, color: '4c3c34' }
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
