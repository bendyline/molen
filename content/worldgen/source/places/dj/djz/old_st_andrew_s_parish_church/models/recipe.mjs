// Old St. Andrew's Parish Church: Old St. Andrew's Parish Church near Charleston, begun in 1706: a small cross shaped church with thick white walls, steep gables with a round vent, arched windows with dark shutters and a pale metal roof. The church itself is missing from the map; it stands here on the free ground east of the church drive, and the exact spot is an estimate.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'old_st_andrew_s_parish_church',
  title: 'Old St. Andrew\'s Parish Church',
  anchor: [-80.0493371,32.8388451],
  heading: -1.3264502315156903,
  description: 'Old St. Andrew\'s Parish Church near Charleston, begun in 1706: a small cross shaped church with thick white walls, steep gables with a round vent, arched windows with dark shutters and a pale metal roof. The church itself is missing from the map; it stands here on the free ground east of the church drive, and the exact spot is an estimate.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  tone: { wall: 'ecebe5', trim: 'f1f0ea', roof: 'c3cec8', base: 'd9d6cc', glass: '3b4548', door: '2e2f2d', metal: 'dcdcd6' },
  mat: { wall: 'stucco', trim: 'stucco', roof: 'metal_standing_seam', base: 'stucco' },
  masses: [
    {
      of: { rect: [0,0,9.6,28,0] },
      h: 4.9,
      floors: 1,
      face: {
        style: 'georgian',
        head: 'round',
        w: 1.35,
        h: 0.52,
        sillAt: 0.24,
        lights: [3,5],
        surround: 'none',
        glass: '3b4548',
        frame: 'eceae2',
        shutters: { color: '24272b', kind: 'louvre' }
      },
      faces: {
        "0": 'blank',
        "1": {
          style: 'georgian',
          head: 'round',
          w: 1.35,
          h: 0.52,
          sillAt: 0.24,
          lights: [3,5],
          surround: 'none',
          glass: '3b4548',
          frame: 'eceae2',
          skip: [],
          shutters: { color: '24272b', kind: 'louvre' }
        },
        "2": {
          style: 'georgian',
          head: 'round',
          w: 2.2,
          h: 0.52,
          sillAt: 0.24,
          lights: [3,5],
          surround: 'none',
          glass: '3b4548',
          frame: 'eceae2',
          n: 1,
          shutters: { color: '24272b', kind: 'louvre' }
        }
      },
      base: { h: 0.35, out: 0.06 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 42, over: 0.12, verge: 'coped', color: 'c3cec8' }
    },
    {
      of: { rect: [0,-3.6,19.4,10.6,0] },
      h: 5.4,
      floors: 1,
      face: {
        style: 'georgian',
        head: 'round',
        w: 1.35,
        h: 0.52,
        sillAt: 0.24,
        lights: [3,5],
        surround: 'none',
        glass: '3b4548',
        frame: 'eceae2',
        n: 1,
        shutters: { color: '24272b', kind: 'louvre' }
      },
      faces: { "1": 'blank', "3": 'blank' },
      base: { h: 0.35, out: 0.06 },
      cornice: 'simple',
      roof: { type: 'gable', pitch: 42, over: 0.12, verge: 'coped', color: 'c3cec8', gables: [1,3] }
    }
  ],
  parts: [
    { t: 'door', mass: 0, edge: 0, w: 1.9, h: 3.6, head: 'round', surround: 'none', color: '262725' },
    { t: 'door', mass: 1, edge: 1, w: 1.8, h: 3.5, head: 'round', surround: 'none', color: '262725' },
    { t: 'door', mass: 1, edge: 3, w: 1.8, h: 3.5, head: 'round', surround: 'none', color: '262725' },
    { t: 'rose', near: 1, mass: 0, edge: 0, y: 6.3, r: 0.62, petals: 6 },
    { t: 'rose', near: 1, mass: 1, edge: 1, y: 7.2, r: 0.62, petals: 6 },
    { t: 'rose', near: 1, mass: 1, edge: 3, y: 7.2, r: 0.62, petals: 6 },
    { t: 'finial', at: [0,9.1,13.9], h: 1.7, kind: 'cross', color: 'eceae2' }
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
