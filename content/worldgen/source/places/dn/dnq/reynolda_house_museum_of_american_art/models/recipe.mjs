// Reynolda House Museum of American Art: Reynolda House in Winston-Salem, the long low country house of the Reynolds family, now an art museum: cream walls under green tile roofs, a garden porch on white columns in front of dark green glazed doors, a row of windows with green shutters and two small gables, and wings angled to each side.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'reynolda_house_museum_of_american_art',
  title: 'Reynolda House Museum of American Art',
  anchor: [-80.28272703,36.1258009],
  heading: -10.954,
  description: 'Reynolda House in Winston-Salem, the long low country house of the Reynolds family, now an art museum: cream walls under green tile roofs, a garden porch on white columns in front of dark green glazed doors, a row of windows with green shutters and two small gables, and wings angled to each side.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'd9d2bd', trim: 'eae5d6', roof: '54705a', base: 'a8a292', door: '2c4a3a', glass: '2f3c40' },
  mat: { wall: 'stucco', roof: 'tile_flat' },
  masses: [
    {
      of: { rect: [-0.3,-2.75,31.2,17.5,0] },
      h: 6.8,
      floors: [3.7,3.1],
      face: {
        style: 'georgian',
        bay: 3.4,
        w: 1.4,
        h: 0.55,
        sillAt: 0.3,
        lights: [3,3],
        frame: 'eee9da',
        edge: 1,
        rows: {
          "0": {
            style: 'modern',
            bay: 3.2,
            w: 2.3,
            h: 0.82,
            sillAt: 0.03,
            lights: [4,5],
            frame: '2c4a3a',
            glass: '26332e',
            edge: 0.8
          },
          "1": { shutters: { color: '2f5240', kind: 'louvre' } }
        }
      },
      faces: {
        "0": {
          style: 'modern',
          bay: 3.2,
          w: 2.3,
          h: 0.82,
          sillAt: 0.03,
          lights: [4,5],
          frame: '2c4a3a',
          glass: '26332e',
          edge: 0.8,
          rows: { "1": { style: 'blank', shutters: { color: '2f5240', kind: 'louvre' } } }
        }
      },
      cornice: 'eaves',
      roof: { type: 'gable', pitch: 28, dir: 0, over: 0.6 }
    },
    {
      of: { ring: [[15.4,3.6],[35.1,8.9],[37.3,0.2],[15.4,-5.5]] },
      y: 0.02,
      h: 6,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 3.4,
        w: 1.4,
        h: 0.55,
        sillAt: 0.3,
        lights: [3,3],
        frame: 'eee9da',
        edge: 1,
        rows: {
          "0": {
            style: 'modern',
            bay: 3.2,
            w: 2.3,
            h: 0.82,
            sillAt: 0.03,
            lights: [4,5],
            frame: '2c4a3a',
            glass: '26332e',
            edge: 0.8
          },
          "1": { shutters: { color: '2f5240', kind: 'louvre' } }
        }
      },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 33, over: 0.6 }
    },
    {
      of: { ring: [[-34.6,11.4],[-16,4.7],[-16,-5.3],[-37.8,2.4]] },
      y: 0.02,
      h: 6,
      floors: 2,
      face: {
        style: 'georgian',
        bay: 3.4,
        w: 1.4,
        h: 0.55,
        sillAt: 0.3,
        lights: [3,3],
        frame: 'eee9da',
        edge: 1,
        rows: {
          "0": {
            style: 'modern',
            bay: 3.2,
            w: 2.3,
            h: 0.82,
            sillAt: 0.03,
            lights: [4,5],
            frame: '2c4a3a',
            glass: '26332e',
            edge: 0.8
          },
          "1": { shutters: { color: '2f5240', kind: 'louvre' } }
        }
      },
      cornice: 'eaves',
      roof: { type: 'hip', pitch: 33, over: 0.6 }
    }
  ],
  parts: [
    { t: 'veranda', mass: 0, edges: [0], depth: 4, h: 3.5, bay: 3.2, r: 0.26, order: 'doric', roof: 0.9 },
    {
      t: 'window',
      head: 'flat',
      surround: 'none',
      at: [-13.3,6.06],
      deg: 0,
      y: 4.05,
      w: 1.4,
      h: 1.9,
      lights: [3,3],
      frame: 'eee9da'
    },
    { t: 'box', at: [-14.360000000000001,4.05,6.1], size: [0.55,1.9,0.12], color: '2c4a3a', near: 1 },
    { t: 'box', at: [-12.24,4.05,6.1], size: [0.55,1.9,0.12], color: '2c4a3a', near: 1 },
    {
      t: 'window',
      head: 'flat',
      surround: 'none',
      at: [-10.3,6.06],
      deg: 0,
      y: 4.05,
      w: 1.4,
      h: 1.9,
      lights: [3,3],
      frame: 'eee9da'
    },
    { t: 'box', at: [-11.360000000000001,4.05,6.1], size: [0.55,1.9,0.12], color: '2c4a3a', near: 1 },
    { t: 'box', at: [-9.24,4.05,6.1], size: [0.55,1.9,0.12], color: '2c4a3a', near: 1 },
    {
      t: 'window',
      head: 'flat',
      surround: 'none',
      at: [-6.9,6.06],
      deg: 0,
      y: 4.05,
      w: 1.4,
      h: 1.9,
      lights: [3,3],
      frame: 'eee9da'
    },
    { t: 'box', at: [-7.960000000000001,4.05,6.1], size: [0.55,1.9,0.12], color: '2c4a3a', near: 1 },
    { t: 'box', at: [-5.84,4.05,6.1], size: [0.55,1.9,0.12], color: '2c4a3a', near: 1 },
    {
      t: 'window',
      head: 'flat',
      surround: 'none',
      at: [6.3,6.06],
      deg: 0,
      y: 4.05,
      w: 1.4,
      h: 1.9,
      lights: [3,3],
      frame: 'eee9da'
    },
    { t: 'box', at: [5.24,4.05,6.1], size: [0.55,1.9,0.12], color: '2c4a3a', near: 1 },
    { t: 'box', at: [7.359999999999999,4.05,6.1], size: [0.55,1.9,0.12], color: '2c4a3a', near: 1 },
    {
      t: 'window',
      head: 'flat',
      surround: 'none',
      at: [9.7,6.06],
      deg: 0,
      y: 4.05,
      w: 1.4,
      h: 1.9,
      lights: [3,3],
      frame: 'eee9da'
    },
    { t: 'box', at: [8.639999999999999,4.05,6.1], size: [0.55,1.9,0.12], color: '2c4a3a', near: 1 },
    { t: 'box', at: [10.76,4.05,6.1], size: [0.55,1.9,0.12], color: '2c4a3a', near: 1 },
    {
      t: 'window',
      head: 'flat',
      surround: 'none',
      at: [12.7,6.06],
      deg: 0,
      y: 4.05,
      w: 1.4,
      h: 1.9,
      lights: [3,3],
      frame: 'eee9da'
    },
    { t: 'box', at: [11.639999999999999,4.05,6.1], size: [0.55,1.9,0.12], color: '2c4a3a', near: 1 },
    { t: 'box', at: [13.76,4.05,6.1], size: [0.55,1.9,0.12], color: '2c4a3a', near: 1 },
    { t: 'box', at: [-0.3,3.95,6.04], size: [11.2,2.3,0.1], color: 'eae5d6' },
    { t: 'window', at: [-4.7,6.12], deg: 0, y: 4.15, w: 1.9, h: 1.95, head: 'segment', lights: [4,3], frame: 'eee9da' },
    { t: 'window', at: [-2.5,6.12], deg: 0, y: 4.15, w: 1.9, h: 1.95, head: 'segment', lights: [4,3], frame: 'eee9da' },
    { t: 'window', at: [-0.3,6.12], deg: 0, y: 4.15, w: 1.9, h: 1.95, head: 'segment', lights: [4,3], frame: 'eee9da' },
    {
      t: 'window',
      at: [1.9000000000000001,6.12],
      deg: 0,
      y: 4.15,
      w: 1.9,
      h: 1.95,
      head: 'segment',
      lights: [4,3],
      frame: 'eee9da'
    },
    {
      t: 'window',
      at: [4.1000000000000005,6.12],
      deg: 0,
      y: 4.15,
      w: 1.9,
      h: 1.95,
      head: 'segment',
      lights: [4,3],
      frame: 'eee9da'
    },
    { t: 'gable', mass: 0, edge: 0, u: 0.17, w: 7, rise: 2.1, h: 0.4, out: 0.3 },
    { t: 'gable', mass: 0, edge: 0, u: 0.83, w: 7, rise: 2.1, h: 0.4, out: 0.3 },
    { t: 'chimneys', at: [[-13,-3,13,1.8,1],[13,-3,13,1.8,1]], color: '8c5446' }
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
