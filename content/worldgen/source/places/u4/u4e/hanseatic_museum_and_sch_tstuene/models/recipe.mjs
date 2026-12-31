// Hanseatic Museum and Schøtstuene: Two houses at the corner of Bryggen: the wooden merchant house Finnegaarden with its red boarded gable, green window bands and tiled roof toward the harbor, and beside it the narrow yellow and red brick building with a row of round arches along the side street.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hanseatic_museum_and_sch_tstuene',
  title: 'Hanseatic Museum and Schøtstuene',
  anchor: [5.32588717,60.39595225],
  heading: 48.18,
  description: 'Two houses at the corner of Bryggen: the wooden merchant house Finnegaarden with its red boarded gable, green window bands and tiled roof toward the harbor, and beside it the narrow yellow and red brick building with a row of round arches along the side street.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  tone: {
    wall: 'c9503f',
    wall2: 'd9a04a',
    trim: '5d6e4b',
    roof: '5d463a',
    roof2: '8d8a84',
    base: '7c6f66',
    glass: '38423f',
    door: 'b34638'
  },
  mat: {
    wall: 'wood_painted_lap',
    wall2: 'plaster_lime',
    trim: 'wood_painted_lap',
    roof: 'tile_ceramic',
    roof2: 'membrane',
    base: 'stone_granite'
  },
  masses: [
    {
      of: { ring: [[4.2,-13.1],[-5.2,-12.8],[-4.7,12.6],[4.7,12.4]] },
      h: 9.2,
      floors: [2.8,3.2,3.2],
      face: { style: 'cottage', bay: 5.4, w: 1.2, h: 0.5, lights: [2,3], surround: 'flat', trim: '5d6e4b', rows: { "0": null } },
      faces: {
        "1": { style: 'cottage', n: 2, w: 1.2, h: 0.5, lights: [2,3], surround: 'flat', trim: '5d6e4b', rows: { "0": null } },
        "2": 'blank',
        "3": 'blank'
      },
      base: { h: 0.4, out: 0.05 },
      cornice: 'none',
      roof: { type: 'gable', rise: 6, over: 0.4, verge: 'board', gables: [0,2] }
    },
    {
      of: { ring: [[4.75,12.6],[9.7,12.5],[9.2,-13.2],[4.25,-13.1]] },
      h: 4,
      floors: 1,
      slot: 'wall2',
      face: { style: 'arched', bay: 1.6, w: 1, h: 0.74, sillAt: 0.06, lights: [1,2], surround: 'arch', trim: 'e2b264' },
      faces: {
        "0": { style: 'arched', n: 3, w: 0.95, h: 0.74, sillAt: 0.06, lights: [1,2], surround: 'arch', trim: 'e2b264', edge: 0.4 }
      },
      base: { h: 0.35, out: 0.08, color: 'c08d43' },
      cornice: 'simple',
      corniceColor: 'e0ab55',
      roof: { type: 'flat' }
    },
    {
      of: { ring: [[4.75,12.5],[9.6,12.4],[9.1,-13.1],[4.25,-13]] },
      y: 4,
      h: 6,
      floors: [3.4,2.6],
      color: 'a83e34',
      face: {
        style: 'cottage',
        bay: 3.2,
        w: 1.9,
        h: 0.5,
        sillAt: 0.22,
        lights: [4,2],
        surround: 'flat',
        trim: 'dcab58',
        rows: { "1": { bay: 3.2, w: 0.72, h: 0.5, lights: [1,2] } }
      },
      faces: { "0": { style: 'cottage', n: 3, w: 0.62, h: 0.56, lights: [1,2], surround: 'flat', trim: 'dcab58', edge: 0.5 } },
      base: false,
      cornice: 'corbel',
      corniceColor: 'd9a04a',
      pilasters: { bay: 3.2, w: 0.55, d: 0.34, caps: false, under: -1.5, color: 'd9a04a', slot: 'wall2' },
      roof: { type: 'flat', parapet: 0.7, coping: 'd9a04a', slot: 'roof2', color: '8d8a84' }
    }
  ],
  parts: [
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 1.7,
      y: 6.55,
      w: 2.1,
      h: 1.6,
      head: 'flat',
      surround: 'flat',
      lights: [4,3],
      trim: '5d6e4b',
      glass: '55624f'
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 4.8,
      y: 6.55,
      w: 2.1,
      h: 1.6,
      head: 'flat',
      surround: 'flat',
      lights: [4,3],
      trim: '5d6e4b',
      glass: '55624f'
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 7.8,
      y: 6.55,
      w: 2.1,
      h: 1.6,
      head: 'flat',
      surround: 'flat',
      lights: [4,3],
      trim: '5d6e4b',
      glass: '55624f'
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 1.7,
      y: 3.6,
      w: 2.4,
      h: 1.75,
      head: 'flat',
      surround: 'flat',
      lights: [4,3],
      trim: '5d6e4b',
      glass: '55624f'
    },
    {
      t: 'window',
      mass: 0,
      edge: 2,
      x: 6.3,
      y: 3.6,
      w: 5.2,
      h: 1.75,
      head: 'flat',
      surround: 'flat',
      lights: [10,3],
      trim: '5d6e4b',
      glass: '55624f'
    },
    { t: 'rose', mass: 0, edge: 2, y: 11.7, r: 0.42, petals: 4, trim: '5d6e4b', rim: '5d6e4b' },
    { t: 'relief', near: 1, mass: 0, edge: 2, y: 5.75, w: 9.3, h: 0.24, d: 0.14, color: '5d6e4b', slot: 'trim' },
    { t: 'relief', near: 1, mass: 0, edge: 2, y: 8.95, w: 9.3, h: 0.3, d: 0.14, color: '5d6e4b', slot: 'trim' },
    { t: 'relief', near: 1, mass: 0, edge: 2, x: 0.1, y: 0, w: 0.22, h: 9, d: 0.12, color: '5d6e4b', slot: 'trim' },
    { t: 'relief', near: 1, mass: 0, edge: 2, x: 9.3, y: 0, w: 0.22, h: 9, d: 0.12, color: '5d6e4b', slot: 'trim' },
    { t: 'door', mass: 0, edge: 2, x: 1.6, w: 1.3, h: 2.2, head: 'round', surround: 'flat', color: 'b8483c' },
    { t: 'relief', near: 1, mass: 0, edge: 2, x: 1.6, y: 2.75, w: 2.5, h: 0.22, d: 0.4, color: '5d6e4b', slot: 'trim' },
    { t: 'relief', near: 2, mass: 0, edge: 2, x: 1.6, y: 2.98, w: 1.6, h: 0.6, d: 0.22, color: 'efe6cf', slot: 'trim' },
    { t: 'relief', near: 2, mass: 0, edge: 2, x: 0.62, y: 0, w: 0.24, h: 2.75, d: 0.28, color: '5d6e4b', slot: 'trim' },
    { t: 'relief', near: 2, mass: 0, edge: 2, x: 2.58, y: 0, w: 0.24, h: 2.75, d: 0.28, color: '5d6e4b', slot: 'trim' },
    { t: 'door', near: 1, mass: 0, edge: 2, x: 6.1, w: 1.2, h: 1.9, surround: 'flat', color: '6a4b36' },
    {
      t: 'boxes',
      near: 1,
      slot: 'wall2',
      color: 'd9a04a',
      at: [[9.4,9.8,12.2,0.8,1.9,0.8,-0.5],[5,9.8,12.3,0.8,1.9,0.8,-0.5],[9.15,9.8,-12.9,0.7,1.6,0.7,-0.5]]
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
