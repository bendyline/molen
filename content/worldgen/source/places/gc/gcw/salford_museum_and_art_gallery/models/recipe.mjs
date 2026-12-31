// Salford Museum and Art Gallery: Salford Museum and Art Gallery in Peel Park: a red-brick Italianate building with tall round-arched windows, a heavy cornice under a blank attic, raised end pavilions with pediments and a stone entrance porch of three arches with a balcony.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'salford_museum_and_art_gallery',
  title: 'Salford Museum and Art Gallery',
  anchor: [-2.27178179,53.48519332],
  heading: 14.036,
  description: 'Salford Museum and Art Gallery in Peel Park: a red-brick Italianate building with tall round-arched windows, a heavy cornice under a blank attic, raised end pavilions with pediments and a stone entrance porch of three arches with a balcony.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  ground: false,
  front: 0,
  tone: { wall: '98493a', trim: 'bda384', roof: '5b5f66', base: '6e3c32', glass: '303d46', door: '6e2224' },
  mat: { wall: 'brick', roof: 'slate', base: 'brick' },
  masses: [
    {
      of: { rect: [-4.15,2,48.3,28.6,0] },
      h: 11,
      floors: [7.4,3.6],
      face: {
        style: 'arched',
        bay: 3.8,
        w: 2.2,
        h: 0.7,
        sillAt: 0.2,
        surround: 'arch',
        lights: [2,3],
        frame: 'e4e0d4',
        rows: { "1": 'blank' }
      },
      faces: { "2": 'blank' },
      base: { h: 1.4, out: 0.12 },
      courses: [1],
      cornice: 'corbel',
      corniceScale: 1.6,
      roof: { type: 'flat', parapet: 0.8, coping: true }
    },
    {
      of: { rect: [-22.2,3,12.4,30.8,0] },
      y: 0.02,
      h: 12.6,
      floors: [7.4,5.2],
      face: {
        style: 'arched',
        bay: 3.8,
        w: 2,
        h: 0.68,
        sillAt: 0.2,
        surround: 'arch',
        lights: [2,3],
        frame: 'e4e0d4',
        rows: { "1": 'blank' }
      },
      faces: { "0": 'blank' },
      base: { h: 1.4, out: 0.12 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [14.4,3.4,12.2,31.2,0] },
      y: 0.02,
      h: 12.6,
      floors: [7.4,5.2],
      face: {
        style: 'arched',
        bay: 3.8,
        w: 2,
        h: 0.68,
        sillAt: 0.2,
        surround: 'arch',
        lights: [2,3],
        frame: 'e4e0d4',
        rows: { "1": 'blank' }
      },
      base: { h: 1.4, out: 0.12 },
      courses: [1],
      cornice: 'classical',
      corniceScale: 1.3,
      roof: { type: 'flat', parapet: 0.6 }
    },
    {
      of: { rect: [-22.2,16.6,9,3.4,0] },
      y: 0.02,
      h: 16,
      floors: [7.4,4.6,4],
      face: 'blank',
      faces: {
        "0": { style: 'arched', n: 5, w: 0.8, h: 0.66, sillAt: 0.14, surround: 'arch', rows: { "0": 'blank', "1": 'blank' } }
      },
      base: false,
      cornice: 'classical',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.35, gableColor: '98493a' }
    },
    {
      of: { rect: [14.4,17.4,9,3,0] },
      y: 0.02,
      h: 15,
      floors: [7.4,4,3.6],
      face: { style: 'arched', n: 3, w: 1.6, h: 0.66, sillAt: 0.2, surround: 'arch', frame: 'e4e0d4' },
      faces: {
        "0": {
          style: 'arched',
          n: 5,
          w: 0.8,
          h: 0.66,
          sillAt: 0.14,
          surround: 'arch',
          rows: { "0": { style: 'arched', n: 3, w: 1.6, h: 0.7 }, "1": { style: 'arched', n: 3, w: 1.4, h: 0.7 } }
        }
      },
      base: { h: 1.4, out: 0.1 },
      cornice: 'classical',
      roof: { type: 'gable', pitch: 27, dir: 90, over: 0.35, gableColor: '98493a' }
    },
    {
      of: { rect: [-4,2,30,14,0] },
      y: 11,
      h: 2.2,
      face: 'blank',
      slot: 'trim',
      color: '9fb0b6',
      base: false,
      cornice: 'none',
      roof: { type: 'gable', pitch: 24, dir: 0, over: 0.1, color: 'b4c4c8', gableColor: '9fb0b6' }
    }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 3,
      edge: 0,
      w: 2.1,
      open: 4.8,
      depth: 2.6,
      h: 6.4,
      bay: 2.8,
      head: 'round',
      thick: 0.5,
      color: 'bda384'
    },
    { t: 'balustrade', mass: 3, edges: [0], y: 7.4 },
    { t: 'door', mass: 3, edge: 0, w: 2, h: 3.8, head: 'round' },
    { t: 'window', mass: 3, edge: 0, y: 7.6, w: 1.5, h: 2.6, color: 'bda384' }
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
