// Hilversum Town Hall: Town hall of 1931 by Willem Dudok: interlocking blocks of yellow brick with thin flat roofs round a courtyard, long bands of windows and a slender tower above the pond.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'hilversum_town_hall',
  title: 'Hilversum Town Hall',
  anchor: [5.16954679,52.22934915],
  heading: -2.045,
  description: 'Town hall of 1931 by Willem Dudok: interlocking blocks of yellow brick with thin flat roofs round a courtyard, long bands of windows and a slender tower above the pond.',
  estimates: ["Walls and buildings are seated one by one on the published terrain heights round the anchor (Qualla world 2026-10). Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[-47.31,39.73],[-19.29,39.45],[-17.86,35.29],[3.4,34.21],[3.49,36.78],[6.24,36.7],[6.01,33.03],[21.75,32.86],[21.71,29.01],[47.13,29.37],[46.99,18.02],[43.51,17.89],[43.61,20.46],[22.19,20.61],[21.84,-5.38],[25.16,-6.19],[25.05,-8.2],[43.37,-8.83],[43.27,-11.39],[46.75,-11.27],[46.82,-18.4],[20.64,-18.24],[20.74,-15.68],[-15.67,-16.06],[-15.47,-37.1],[-19.04,-39.23],[-22.78,-37],[-22.7,-34.24],[-26.37,-34.19],[-26.18,-8.57],[-27.84,-8.44],[-26.47,30.21],[-46.97,30.22]],
      holes: [
        [[-15.82,-1.43],[-15.05,18],[6.73,17.68],[6.88,-1.72],[-2.85,-0.78],[-2.87,-5.36],[-5.62,-5.27],[-5.6,-0.69]]
      ]
    }
  ],
  parts: [],
  ground: {
    x: -51.4,
    z: -43.7,
    step: 6,
    nx: 19,
    h: [1.8,1.7,1.6,1.5,1.3,1.2,1.1,1,0.8,0.6,0.4,0.2,0.1,-0.1,-0.2,-0.2,-0.3,-0.4,-0.4,1.7,1.6,1.5,1.4,1.2,1.1,1,0.9,0.7,0.5,0.3,0.2,0,-0.2,-0.2,-0.3,-0.4,-0.5,-0.5,1.5,1.5,1.4,1.3,1.1,1,0.9,0.7,0.6,0.4,0.2,0.1,-0.1,-0.2,-0.3,-0.4,-0.4,-0.5,-0.5,1.4,1.3,1.3,1.2,1,0.9,0.8,0.6,0.4,0.3,0.1,0,-0.2,-0.3,-0.4,-0.5,-0.5,-0.5,-0.6,1.3,1.3,1.1,1,0.9,0.8,0.7,0.5,0.4,0.2,0.1,-0.1,-0.3,-0.4,-0.5,-0.6,-0.5,-0.6,-0.6,1.2,1.2,1,0.9,0.8,0.7,0.6,0.4,0.3,0.1,0,-0.2,-0.3,-0.5,-0.6,-0.6,-0.6,-0.6,-0.7,1.1,1,0.9,0.8,0.7,0.5,0.4,0.3,0.2,0,-0.1,-0.3,-0.4,-0.5,-0.6,-0.6,-0.7,-0.7,-0.8,1,0.9,0.8,0.7,0.6,0.4,0.3,0.3,0.1,0,-0.2,-0.3,-0.4,-0.5,-0.6,-0.6,-0.7,-0.8,-0.8,0.9,0.8,0.7,0.6,0.5,0.3,0.3,0.2,0,-0.1,-0.3,-0.4,-0.5,-0.6,-0.7,-0.7,-0.8,-0.8,-0.8,0.9,0.8,0.7,0.6,0.4,0.3,0.2,0.1,0,-0.2,-0.3,-0.5,-0.6,-0.6,-0.7,-0.8,-0.8,-0.8,-0.9,0.8,0.7,0.6,0.5,0.4,0.3,0.1,0,-0.1,-0.2,-0.4,-0.5,-0.6,-0.7,-0.7,-0.8,-0.8,-0.9,-0.9,0.8,0.7,0.6,0.4,0.4,0.3,0.1,0,-0.1,-0.2,-0.4,-0.5,-0.6,-0.7,-0.7,-0.8,-0.9,-0.9,-0.9,0.8,0.6,0.5,0.4,0.4,0.3,0.1,0,-0.1,-0.2,-0.4,-0.5,-0.6,-0.7,-0.7,-0.8,-0.9,-0.9,-0.9,0.8,0.6,0.5,0.4,0.3,0.3,0.1,0,-0.1,-0.2,-0.4,-0.5,-0.6,-0.6,-0.7,-0.8,-0.9,-0.9,-0.9,0.8,0.7,0.6,0.4,0.3,0.3,0.2,0.1,-0.1,-0.2,-0.3,-0.4,-0.5,-0.6,-0.6,-0.7,-0.8,-0.9,-0.9,0.9,0.8,0.6,0.5,0.4,0.3,0.2,0.1,0,-0.2,-0.2,-0.3,-0.4,-0.5,-0.6,-0.7,-0.7,-0.8,-0.9]
  }
};

const design = {
  front: 6,
  tone: { wall: 'd9b878', trim: 'e6dfcc', roof: '7d7a72', base: '6e5a44', glass: '3a3f42', door: '3a3a3c', gold: '4a6fae' },
  mat: { wall: 'brick', trim: 'concrete_plain', roof: 'gravel', base: 'brick' },
  masses: [
    {
      of: 'plan',
      h: 5.4,
      floors: 1,
      face: { style: 'ribbon', h: 0.26, sillAt: 0.5, mullion: 2.6, edge: 1.4 },
      base: { h: 0.5, out: 0.06 },
      roof: { type: 'flat', parapet: 0.35, coping: 'e6dfcc' }
    },
    {
      of: { ring: [[-26.3,29],[22,29],[22,-15.9],[-26.3,-15.9]], holes: [[[-15.6,18],[7,18],[7,-1],[-15.6,-1]]] },
      h: 10.2,
      floors: [5.4,4.8],
      face: { style: 'ribbon', h: 0.26, sillAt: 0.46, mullion: 2.2, edge: 1.2, rows: { "0": null } },
      base: false,
      roof: { type: 'flat', parapet: 0.3, coping: 'e6dfcc' }
    },
    {
      of: { rect: [4,27,35.8,14.2,0] },
      h: 16.6,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'flat', parapet: 0.3, coping: 'efe9da' }
    },
    {
      of: { rect: [6,26,29,7,0] },
      y: 16.6,
      h: 1.1,
      floors: 1,
      face: { style: 'ribbon', h: 0.5, sillAt: 0.2, mullion: 1.4 },
      roof: { type: 'flat', parapet: 0.2, coping: 'efe9da' }
    },
    {
      of: { rect: [-17.4,23.2,9.4,13,0] },
      h: 21.6,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'flat', parapet: 0.3, coping: 'efe9da' }
    },
    {
      of: { rect: [-22.6,29.4,8.4,13.4,0] },
      h: 14.4,
      floors: [5.4,4.4,4.6],
      face: { style: 'ribbon', h: 0.28, sillAt: 0.42, mullion: 1.1, edge: 1.6, rows: { "0": null, "2": null } },
      base: false,
      roof: { type: 'flat', parapet: 0.3, coping: 'efe9da' }
    },
    {
      of: { rect: [-18,34.4,5.2,5.2,0] },
      h: 12.2,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'flat', parapet: 0.25, coping: 'efe9da' }
    },
    {
      of: { rect: [4.9,34.9,3.4,4.4,0] },
      h: 11.6,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'flat', parapet: 0.25, coping: 'efe9da' }
    },
    { of: { rect: [18.3,15.6,6.9,7.2,0] }, h: 41.4, floors: 1, face: 'blank', base: false, roof: { type: 'flat' } },
    {
      of: { rect: [18.3,15.6,7.1,7.4,0] },
      y: 41.4,
      h: 4.4,
      floors: 1,
      face: 'blank',
      color: 'cfae72',
      roof: { type: 'flat', parapet: 0.25, coping: 'efe9da' }
    },
    {
      of: { ring: [[-26.2,-8.6],[-15.7,-16],[-15.4,-36.9],[-19,-39.1],[-22.8,-36.9],[-26.2,-34]] },
      h: 8.6,
      floors: [5.4,3.2],
      face: { style: 'ribbon', h: 0.36, sillAt: 0.3, mullion: 2, edge: 1.2, rows: { "0": null } },
      base: false,
      roof: { type: 'flat', parapet: 0.3, coping: 'e6dfcc' }
    },
    {
      of: { rect: [19.6,-4,6,6.4,0] },
      h: 13.4,
      floors: 1,
      face: 'blank',
      base: false,
      roof: { type: 'flat', parapet: 0.3, coping: 'efe9da' }
    }
  ],
  parts: [
    { t: 'relief', mass: 2, edge: 0, x: 6.6, y: 8.4, w: 1.5, h: 4.6, d: 0.06, slot: 'glass', color: '34393c' },
    { t: 'relief', mass: 2, edge: 0, x: 5.55, y: 8, w: 0.55, h: 7, d: 0.5, slot: 'wall', color: 'cfae6e' },
    { t: 'relief', mass: 2, edge: 0, x: 9.8, y: 8.4, w: 1.5, h: 4.6, d: 0.06, slot: 'glass', color: '34393c' },
    { t: 'relief', mass: 2, edge: 0, x: 8.75, y: 8, w: 0.55, h: 7, d: 0.5, slot: 'wall', color: 'cfae6e' },
    { t: 'relief', mass: 2, edge: 0, x: 13, y: 8.4, w: 1.5, h: 4.6, d: 0.06, slot: 'glass', color: '34393c' },
    { t: 'relief', mass: 2, edge: 0, x: 11.95, y: 8, w: 0.55, h: 7, d: 0.5, slot: 'wall', color: 'cfae6e' },
    { t: 'relief', mass: 2, edge: 0, x: 9.6, y: 7.7, w: 9.4, h: 0.3, d: 0.6 },
    {
      near: 1,
      t: 'relief',
      mass: 2,
      edge: 0,
      x: 23.4,
      y: 7.3,
      w: 0.95,
      h: 1.05,
      d: 0.06,
      slot: 'glass',
      color: '34393c'
    },
    {
      near: 1,
      t: 'relief',
      mass: 2,
      edge: 0,
      x: 26.2,
      y: 7.3,
      w: 0.95,
      h: 1.05,
      d: 0.06,
      slot: 'glass',
      color: '34393c'
    },
    { near: 1, t: 'relief', mass: 2, edge: 0, x: 29, y: 7.3, w: 0.95, h: 1.05, d: 0.06, slot: 'glass', color: '34393c' },
    {
      near: 1,
      t: 'relief',
      mass: 2,
      edge: 0,
      x: 31.8,
      y: 7.3,
      w: 0.95,
      h: 1.05,
      d: 0.06,
      slot: 'glass',
      color: '34393c'
    },
    {
      near: 1,
      t: 'relief',
      mass: 2,
      edge: 0,
      x: 34.2,
      y: 7.3,
      w: 0.95,
      h: 1.05,
      d: 0.06,
      slot: 'glass',
      color: '34393c'
    },
    { near: 1, t: 'relief', mass: 2, edge: 1, x: 4, y: 7.3, w: 0.95, h: 1.05, d: 0.06, slot: 'glass', color: '34393c' },
    { near: 1, t: 'relief', mass: 2, edge: 1, x: 7, y: 7.3, w: 0.95, h: 1.05, d: 0.06, slot: 'glass', color: '34393c' },
    { t: 'boxes', slot: 'trim', color: 'f0ece0', at: [[13.8,4.2,35.6,17.6,0.35,6]] },
    { t: 'boxes', slot: 'glass', color: '34393c', at: [[13.8,0.5,33.3,15.4,3.6,0.7]] },
    { t: 'boxes', slot: 'wall', at: [[22,0,36.4,0.6,4.2,3]] },
    { t: 'relief', mass: 8, edge: 0, u: 0.24, y: 34.6, w: 0.72, h: 5.6, d: 0.05, slot: 'glass', color: '2f3436' },
    { t: 'relief', mass: 8, edge: 0, u: 0.41, y: 34.6, w: 0.72, h: 5.6, d: 0.05, slot: 'glass', color: '2f3436' },
    { t: 'relief', mass: 8, edge: 0, u: 0.59, y: 34.6, w: 0.72, h: 5.6, d: 0.05, slot: 'glass', color: '2f3436' },
    { t: 'relief', mass: 8, edge: 0, u: 0.76, y: 34.6, w: 0.72, h: 5.6, d: 0.05, slot: 'glass', color: '2f3436' },
    { t: 'relief', mass: 8, edge: 1, u: 0.24, y: 34.6, w: 0.72, h: 5.6, d: 0.05, slot: 'glass', color: '2f3436' },
    { t: 'relief', mass: 8, edge: 1, u: 0.41, y: 34.6, w: 0.72, h: 5.6, d: 0.05, slot: 'glass', color: '2f3436' },
    { t: 'relief', mass: 8, edge: 1, u: 0.59, y: 34.6, w: 0.72, h: 5.6, d: 0.05, slot: 'glass', color: '2f3436' },
    { t: 'relief', mass: 8, edge: 1, u: 0.76, y: 34.6, w: 0.72, h: 5.6, d: 0.05, slot: 'glass', color: '2f3436' },
    { t: 'relief', mass: 8, edge: 2, u: 0.24, y: 34.6, w: 0.72, h: 5.6, d: 0.05, slot: 'glass', color: '2f3436' },
    { t: 'relief', mass: 8, edge: 2, u: 0.41, y: 34.6, w: 0.72, h: 5.6, d: 0.05, slot: 'glass', color: '2f3436' },
    { t: 'relief', mass: 8, edge: 2, u: 0.59, y: 34.6, w: 0.72, h: 5.6, d: 0.05, slot: 'glass', color: '2f3436' },
    { t: 'relief', mass: 8, edge: 2, u: 0.76, y: 34.6, w: 0.72, h: 5.6, d: 0.05, slot: 'glass', color: '2f3436' },
    { t: 'relief', mass: 8, edge: 3, u: 0.24, y: 34.6, w: 0.72, h: 5.6, d: 0.05, slot: 'glass', color: '2f3436' },
    { t: 'relief', mass: 8, edge: 3, u: 0.41, y: 34.6, w: 0.72, h: 5.6, d: 0.05, slot: 'glass', color: '2f3436' },
    { t: 'relief', mass: 8, edge: 3, u: 0.59, y: 34.6, w: 0.72, h: 5.6, d: 0.05, slot: 'glass', color: '2f3436' },
    { t: 'relief', mass: 8, edge: 3, u: 0.76, y: 34.6, w: 0.72, h: 5.6, d: 0.05, slot: 'glass', color: '2f3436' },
    {
      t: 'boxes',
      slot: 'wall',
      color: '4a72b4',
      at: [[20.6,41.5,19.42,2.9,2.7,0.5],[21.95,41.5,18,0.5,2.7,2.9],[16,41.5,11.78,2.9,2.7,0.5],[14.65,41.5,13.2,0.5,2.7,2.9]]
    },
    { near: 2, t: 'fins', mass: 9, edges: [0,1,2,3], bay: 0.75, w: 0.22, d: 0.16, slot: 'wall', color: 'c39f60' },
    {
      near: 2,
      t: 'boxes',
      slot: 'trim',
      color: 'e9c25a',
      at: [[20.6,42.75,19.7,0.14,1.1,0.08],[20.9,42.75,19.7,0.7,0.14,0.08],[22.23,42.75,18,0.08,1.1,0.14],[22.23,42.75,17.7,0.08,0.14,0.7]]
    },
    { near: 1, t: 'relief', mass: 4, edge: 0, x: 2, y: 18.4, w: 0.55, h: 1.3, d: 0.05, slot: 'glass', color: '34393c' },
    { near: 1, t: 'relief', mass: 4, edge: 0, x: 3.4, y: 18.4, w: 0.55, h: 1.3, d: 0.05, slot: 'glass', color: '34393c' },
    { near: 1, t: 'relief', mass: 4, edge: 0, x: 4.8, y: 18.4, w: 0.55, h: 1.3, d: 0.05, slot: 'glass', color: '34393c' },
    { near: 1, t: 'relief', mass: 4, edge: 0, x: 6.2, y: 18.4, w: 0.55, h: 1.3, d: 0.05, slot: 'glass', color: '34393c' },
    { near: 1, t: 'relief', mass: 4, edge: 0, x: 7.6, y: 18.4, w: 0.55, h: 1.3, d: 0.05, slot: 'glass', color: '34393c' },
    { t: 'boxes', slot: 'trim', at: [[18.3,41.2,15.6,8.2,0.28,8.5]] }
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
