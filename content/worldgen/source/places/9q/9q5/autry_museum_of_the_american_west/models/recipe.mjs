// Autry Museum of the American West: The Autry Museum of the American West in Griffith Park: cream stucco wings under red tile edges, a tall brick-red entrance front with a great round arch, and a cream tower with red squares and an open top.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'autry_museum_of_the_american_west',
  title: 'Autry Museum of the American West',
  anchor: [-118.28126731,34.14857305],
  heading: -90,
  description: 'The Autry Museum of the American West in Griffith Park: cream stucco wings under red tile edges, a tall brick-red entrance front with a great round arch, and a cream tower with red squares and an open top.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = {
  outlines: [
    {
      ring: [[6.77,-36.16],[6.77,-31.71],[0.1,-31.46],[0.1,-36.4],[-38.95,-36.16],[-38.95,-34.92],[-46.85,-34.92],[-46.85,-39.37],[-58.96,-39.37],[-58.96,-25.04],[-64.15,-24.79],[-64.15,-22.32],[-58.71,-22.32],[-58.71,-18.86],[-46.85,-19.11],[-46.85,-20.34],[-38.95,-20.59],[-38.95,-18.86],[-35.73,-18.86],[-35.73,-15.65],[-11.27,-15.65],[-11.02,-9.96],[-12.26,-9.96],[-12.26,1.16],[-11.02,1.16],[-11.02,6.84],[-37.22,7.09],[-38.7,0.17],[-46.36,1.65],[-45.86,3.87],[-57.48,6.34],[-57.73,27.35],[-33.01,27.35],[-33.01,39.21],[-15.22,39.21],[-15.22,27.1],[-2.62,27.35],[-2.62,31.3],[8.5,31.3],[8.5,27.1],[27.53,27.1],[27.53,24.88],[43.59,24.88],[43.59,27.1],[64.1,27.1],[64.1,6.34],[51.25,6.34],[51.25,0.41],[52.73,0.41],[52.73,-9.47],[50.75,-9.47],[50.75,-15.15],[64.34,-15.4],[64.34,-36.4],[43.59,-36.16],[43.59,-30.97],[27.77,-30.72],[27.77,-36.4]]
    }
  ],
  parts: []
};

const design = {
  ground: false,
  tone: { wall: 'e6d5b4', trim: 'efe4c8', roof: '8f8578', base: 'a9573c', glass: '2c2f33', door: '6a3b22' },
  mat: { wall: 'stucco', roof: 'membrane', trim: 'stucco' },
  masses: [
    {
      of: 'plan',
      h: 8,
      floors: 2,
      face: { style: 'modern', bay: 6, w: 1.8, h: 0.4 },
      base: { h: 1, color: 'a9573c' },
      courses: [1],
      cornice: 'band',
      corniceColor: 'a9442f',
      roof: { type: 'flat', parapet: 0.7, coping: 'b8583c' }
    },
    {
      of: { rect: [-13.6,-4.4,2.8000000000000007,12,0] },
      h: 13,
      floors: 1,
      face: 'blank',
      color: 'b0603e',
      cornice: 'simple',
      corniceColor: '8c4630',
      roof: { type: 'flat', parapet: 0.4 },
      y: 0.02
    },
    {
      of: { rect: [-45,-28,6,6,0] },
      h: 19,
      floors: 1,
      face: 'blank',
      cornice: 'simple',
      corniceColor: 'a9442f',
      roof: { type: 'flat', parapet: 0.2 },
      y: 0.02
    },
    {
      of: { rect: [21,3,46,30,0] },
      y: 8,
      h: 3,
      floors: 1,
      face: 'blank',
      color: 'a9442f',
      roof: { type: 'flat', parapet: 0.5 },
      y4: 0
    }
  ],
  parts: [
    {
      t: 'arcade',
      mass: 1,
      edge: 3,
      depth: 0.5,
      thick: 0.7,
      h: 10.4,
      bay: 12,
      w: 7.4,
      open: 9.4,
      head: 'round',
      color: 'c4703f',
      roof: 0
    },
    { t: 'relief', mass: 1, edge: 3, y: 0.1, w: 7.2, h: 5.6, d: 0.05, slot: 'glass', color: '2c2f33' },
    { t: 'turned', at: [-15.06,-4.4], color: '2c2f33', n: 3, layers: [[5.6,0.02],[5.62,0.02]] },
    { t: 'relief', mass: 1, edge: 3, y: 5.7, w: 5.6, h: 1.8, d: 0.05, slot: 'glass', color: '2c2f33' },
    { t: 'relief', mass: 1, edge: 3, y: 7.5, w: 3.4, h: 0.9, d: 0.05, slot: 'glass', color: '2c2f33' },
    { t: 'relief', mass: 1, edge: 3, x: 4.5, y: 0.1, w: 0.18, h: 4.6, d: 0.14, color: '8a5a30' },
    { t: 'relief', mass: 1, edge: 3, x: 6, y: 0.1, w: 0.18, h: 4.6, d: 0.14, color: '8a5a30' },
    { t: 'relief', mass: 1, edge: 3, x: 7.5, y: 0.1, w: 0.18, h: 4.6, d: 0.14, color: '8a5a30' },
    { t: 'relief', mass: 1, edge: 3, y: 4.7, w: 3.3, h: 0.3, d: 0.14, color: '8a5a30' },
    { t: 'relief', mass: 1, edge: 3, y: 11.2, w: 8, h: 0.9, d: 0.12, color: 'd9a441' },
    { t: 'relief', mass: 1, edge: 3, x: 1.0999999999999996, y: 3, w: 1.5, h: 5.6, d: 0.14, color: 'e8e0c8' },
    { t: 'relief', mass: 1, edge: 3, x: 10.9, y: 3, w: 1.5, h: 5.6, d: 0.14, color: 'd8b23a' },
    {
      t: 'tower',
      at: [-45,-28],
      w: 4.6,
      h: 6,
      y: 19,
      stages: [1],
      belfry: { n: 1, w: 2.2, h: 0.6 },
      top: 'pyramid',
      topH: 1.6,
      topColor: 'a9442f'
    },
    { t: 'boxes', color: 'a9442f', at: [[-48.05,4,-28,0.1,1.2,1.2,0],[-45,4,-24.95,1.2,1.2,0.1,0]] },
    { t: 'boxes', color: 'a9442f', at: [[-48.05,7,-28,0.1,1.2,1.2,0],[-45,7,-24.95,1.2,1.2,0.1,0]] },
    { t: 'boxes', color: 'a9442f', at: [[-48.05,10,-28,0.1,1.2,1.2,0],[-45,10,-24.95,1.2,1.2,0.1,0]] },
    { t: 'boxes', color: 'a9442f', at: [[-48.05,13,-28,0.1,1.2,1.2,0],[-45,13,-24.95,1.2,1.2,0.1,0]] },
    { t: 'boxes', color: 'a9442f', at: [[-48.05,16,-28,0.1,1.2,1.2,0],[-45,16,-24.95,1.2,1.2,0.1,0]] },
    { t: 'flag', at: [-13.6,-10.6], y: 13.4, h: 4, color: '3f6f4a' },
    { t: 'flag', at: [-13.6,-5.3], y: 13.4, h: 4, color: '3f6f4a' },
    { t: 'flag', at: [-13.6,0], y: 13.4, h: 4, color: '3f6f4a' }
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
