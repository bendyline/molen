// Chantry Chapel of St Mary the Virgin, Wakefield: Chantry Chapel of St Mary on Wakefield bridge: a small weathered sandstone chapel with a richly panelled west front of three doors between pinnacled corner turrets, a pierced parapet, three traceried windows along each side, an octagonal stair turret and a stepped stone base above the river.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'chantry_chapel_of_st_mary_the_virgin_wakefield',
  title: 'Chantry Chapel of St Mary the Virgin, Wakefield',
  anchor: [-1.48948033,53.67665754],
  heading: 90,
  description: 'Chantry Chapel of St Mary on Wakefield bridge: a small weathered sandstone chapel with a richly panelled west front of three doors between pinnacled corner turrets, a pierced parapet, three traceried windows along each side, an octagonal stair turret and a stepped stone base above the river.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  ground: false,
  tone: { wall: '8c795c', trim: 'a39274', roof: '5b5c5e', base: '6f6352', glass: '343b44', door: '2a201a' },
  mat: { wall: 'stone_sandstone', roof: 'metal_standing_seam', trim: 'stone_sandstone', base: 'stone_sandstone' },
  masses: [
    {
      of: { rect: [0,0,7,13.8,-2] },
      h: 2.2,
      floors: 1,
      face: 'blank',
      slot: 'base',
      cornice: 'simple',
      roof: { type: 'flat' }
    },
    {
      of: { rect: [0,0,6.3,13.1,-2] },
      y: 2.2,
      h: 6,
      floors: 1,
      face: {
        style: 'gothic',
        n: 3,
        w: 2.3,
        h: 0.66,
        sillAt: 0.2,
        head: 'pointed',
        lights: [3,4],
        surround: 'hood',
        frame: '4c4236',
        trim: 'a39274'
      },
      faces: {
        "0": 'blank',
        "2": {
          style: 'gothic',
          n: 1,
          w: 3.4,
          h: 0.72,
          sillAt: 0.2,
          head: 'pointed',
          lights: [3,4],
          surround: 'hood',
          frame: '4c4236',
          trim: 'a39274'
        }
      },
      cornice: 'corbel',
      corniceColor: 'a39274',
      roof: { type: 'flat', parapet: 0.9, crenel: { w: 0.45, gap: 0.3, h: 0.35 }, coping: 'a39274' }
    }
  ],
  parts: [
    { t: 'door', mass: 1, edge: 0, x: 1.15, w: 1.1, h: 2.9, head: 'pointed', surround: 'a39274', color: '241a14' },
    { t: 'door', mass: 1, edge: 0, x: 3.15, w: 1.1, h: 2.9, head: 'pointed', surround: 'a39274', color: '241a14' },
    { t: 'door', mass: 1, edge: 0, x: 5.15, w: 1.1, h: 2.9, head: 'pointed', surround: 'a39274', color: '241a14' },
    { t: 'relief', mass: 1, edge: 0, x: 0.19999999999999973, w: 0.22, y: 0, h: 6.6, d: 0.24, color: '6d604e' },
    { t: 'relief', mass: 1, edge: 0, x: 2.15, w: 0.22, y: 0, h: 6.6, d: 0.24, color: '6d604e' },
    { t: 'relief', mass: 1, edge: 0, x: 4.15, w: 0.22, y: 0, h: 6.6, d: 0.24, color: '6d604e' },
    { t: 'relief', mass: 1, edge: 0, x: 6.1, w: 0.22, y: 0, h: 6.6, d: 0.24, color: '6d604e' },
    { t: 'bands', mass: 1, edges: [0], ys: [3.45], h: 0.2, d: 0.14, color: 'a39274' },
    { t: 'bands', mass: 1, edges: [0], ys: [4.1], h: 0.2, d: 0.14, color: 'a39274' },
    { t: 'bands', mass: 1, edges: [0], ys: [5.55], h: 0.2, d: 0.14, color: 'a39274' },
    { t: 'window', mass: 1, edge: 0, x: 1.15, y: 4.35, w: 1.2, h: 1.1, head: 'pointed', frame: 'a39274', lights: [2,1] },
    { t: 'window', mass: 1, edge: 0, x: 3.15, y: 4.35, w: 1.2, h: 1.1, head: 'pointed', frame: 'a39274', lights: [2,1] },
    { t: 'window', mass: 1, edge: 0, x: 5.15, y: 4.35, w: 1.2, h: 1.1, head: 'pointed', frame: 'a39274', lights: [2,1] },
    {
      t: 'tower',
      at: [-3.15,6.55],
      r: 0.42,
      n: 8,
      y: 2.2,
      h: 8.6,
      belfry: false,
      top: 'spire',
      topH: 1.9,
      topColor: '6d604e',
      color: '6d604e'
    },
    {
      t: 'tower',
      at: [3.05,6.75],
      r: 0.42,
      n: 8,
      y: 2.2,
      h: 8.6,
      belfry: false,
      top: 'spire',
      topH: 1.9,
      topColor: '6d604e',
      color: '6d604e'
    },
    {
      t: 'tower',
      at: [3.3,-6.3],
      r: 0.3,
      n: 8,
      y: 2.2,
      h: 8.2,
      belfry: false,
      top: 'spire',
      topH: 1.9,
      topColor: '6d604e',
      color: '6d604e'
    },
    {
      t: 'tower',
      at: [-3.1,-6.1],
      r: 0.95,
      n: 8,
      y: 0,
      h: 11.8,
      belfry: { n: 1, w: 0.25, h: 0.4 },
      top: 'crenel',
      color: '8c795c'
    },
    { t: 'finial', at: [-1.1,6.75], y: 9.1, h: 0.8, kind: 'spire', near: 2 },
    { t: 'finial', at: [1.1,6.75], y: 9.1, h: 0.8, kind: 'spire', near: 2 },
    { t: 'steps', mass: 0, edge: 0, w: 5.2, h: 2.2, n: 9, out: 0.8, color: '8c7d66' }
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
