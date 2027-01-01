// Goulandris Natural History Museum: A cream-yellow Kifisia villa: a low wing with a terrace railing, and above it an upper storey with two steep red-tiled gables with deep red bargeboards.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'goulandris_natural_history_museum',
  title: 'Goulandris Natural History Museum',
  anchor: [23.81465208,38.07437663],
  heading: -59.744,
  description: 'A cream-yellow Kifisia villa: a low wing with a terrace railing, and above it an upper storey with two steep red-tiled gables with deep red bargeboards.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-36.29,6.24],[-25.04,5.94],[-24.9,8.04],[-2.19,7.31],[-2.11,10.26],[26.89,9.12],[26.74,5.14],[36.3,4.73],[36.02,-6],[24.77,-5.7],[24.8,-7.07],[18.7,-6.78],[18.89,-5.53],[3.24,-4.83],[2.78,-10.28],[-1.99,-9.13],[-2.87,-9.71],[-7.4,-8.15],[-7.69,-7.7],[-26.61,-7.02],[-26.71,-8.59],[-36.79,-8.15]]
    }
  ],
  parts: []
};

const design = {
  front: 4,
  tone: { wall: 'e6d3a2', trim: 'f4efe2', roof: 'a8492f', base: 'a89478', door: '6a4a36' },
  mat: { wall: 'plaster_lime', roof: 'tile_ceramic', base: 'stone_drywall' },
  masses: [
    {
      of: 'plan',
      h: 5.2,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.25,
        h: 0.66,
        sillAt: 0.14,
        surround: 'flat',
        lights: [2,3],
        trim: 'f4efe2',
        frame: 'eeeae0',
        glass: '56605c',
        shutters: { color: 'e2e2de', kind: 'louvre' }
      },
      base: { h: 1.3, out: 0.12 },
      cornice: 'classical',
      roof: { type: 'flat', color: 'bdb5a4' }
    },
    {
      of: { rect: [3.8,2.4,8.2,13.6,0] },
      y: 5.2,
      h: 4.8,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.25,
        h: 0.66,
        sillAt: 0.14,
        surround: 'flat',
        lights: [2,3],
        trim: 'f4efe2',
        frame: 'eeeae0',
        glass: '56605c',
        shutters: { color: 'e2e2de', kind: 'louvre' }
      },
      cornice: 'classical',
      roof: { type: 'gable', pitch: 36, dir: 90, over: 0.9, verge: 'board', gableColor: 'e9d6a6' }
    },
    {
      of: { rect: [18.2,2.4,8.2,13.6,0] },
      y: 5.2,
      h: 4.8,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.25,
        h: 0.66,
        sillAt: 0.14,
        surround: 'flat',
        lights: [2,3],
        trim: 'f4efe2',
        frame: 'eeeae0',
        glass: '56605c',
        shutters: { color: 'e2e2de', kind: 'louvre' }
      },
      cornice: 'classical',
      roof: { type: 'gable', pitch: 36, dir: 90, over: 0.9, verge: 'board', gableColor: 'e9d6a6' }
    },
    {
      of: { rect: [11,0.4,6.4,9.6,0] },
      y: 5.2,
      h: 4.8,
      floors: 1,
      face: {
        style: 'georgian',
        bay: 3,
        w: 1.25,
        h: 0.66,
        sillAt: 0.14,
        surround: 'flat',
        lights: [2,3],
        trim: 'f4efe2',
        frame: 'eeeae0',
        glass: '56605c',
        shutters: { color: 'e2e2de', kind: 'louvre' }
      },
      cornice: 'classical',
      roof: { type: 'hip', pitch: 30, over: 0.6 }
    }
  ],
  parts: [
    { t: 'balustrade', mass: 0, edges: 'all', y: 5.2, h: 0.9, kind: 'iron' },
    { t: 'rods', color: '7c2f22', lines: [[[3.8,13.15,9.95],[-1.1000000000000005,9.6,9.95],0.22]] },
    { t: 'rods', color: '7c2f22', lines: [[[3.8,13.15,9.95],[8.7,9.6,9.95],0.22]] },
    { t: 'rods', color: '7c2f22', lines: [[[18.2,13.15,9.95],[13.299999999999999,9.6,9.95],0.22]] },
    { t: 'rods', color: '7c2f22', lines: [[[18.2,13.15,9.95],[23.1,9.6,9.95],0.22]] },
    { t: 'box', at: [3.8,10.4,9.25], size: [1.1,1.5,0.1], color: '6c736c', deg: 0 },
    { t: 'box', at: [18.2,10.4,9.25], size: [1.1,1.5,0.1], color: '6c736c', deg: 0 },
    { t: 'door', mass: 0, edge: 4, x: 14, w: 1.8, h: 3, hood: true },
    { t: 'chimneys', at: [[11,-2,13.4,0.8,0.8]], color: 'e6d3a2' }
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
