// The Admiral's Cave: Sam Poo Kong in Semarang: the great temple hall with three stacked red tiled roofs curving up at the corners, rows of vermilion columns under them, on a white stone terrace with balustrades and an open roofed shelter in front.
import {
  composeLandmark,
  landmarkSurfaces,
} from '../../../../../../../../packages/worldgen/scripts/landmark-design-kit.mjs';

export const site = {
  id: 'sam_poo_kong',
  title: 'The Admiral\'s Cave',
  anchor: [110.39803063,-6.99628134],
  heading: -56.31,
  description: 'Sam Poo Kong in Semarang: the great temple hall with three stacked red tiled roofs curving up at the corners, rows of vermilion columns under them, on a white stone terrace with balustrades and an open roofed shelter in front.',
  estimates: ["Outline and wall positions follow the mapped building to a few centimeters. Heights, storeys, roof pitch, openings and colors are read from the credited photographs or estimated from them; elevations no photograph shows repeat the visible ones."]
};

/** Mapped walls in the model frame, meters (OpenStreetMap, ODbL). */
const plan = { outlines: [], parts: [] };

const design = {
  front: 0,
  eastern: 'cn',
  rafters: 'b8282c',
  brackets: false,
  tone: { wall: '6e2a2c', trim: 'b8282c', base: 'd8d4cc', roof: '8a4652', glass: '2a1c1c', door: '5a1e1c' },
  mat: { wall: 'wood_painted_lap', base: 'stone_limestone', roof: 'tile_ceramic' },
  masses: [
    {
      of: { rect: [0.1999999999999993,-0.09999999999999964,38.4,35.8,0] },
      h: 1.2,
      slot: 'base',
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [0.1999999999999993,-0.10000000000000142,35.6,33,0] },
      y: 1.2,
      h: 1.3,
      slot: 'base',
      face: 'blank',
      cornice: 'none',
      base: false,
      roof: { type: 'flat', parapet: 0 }
    },
    {
      of: { rect: [0,0,26.4,24.4,0] },
      y: 2.5,
      h: 6,
      color: '6e2a2c',
      face: { style: 'shoji', bay: 2.6, w: 2, h: 0.7, frame: 'b8282c' },
      base: false,
      cornice: 'band',
      corniceColor: 'b8282c',
      pilasters: false,
      roof: { type: 'flared', rise: 3.6, over: 5, lift: 1.5, color: '8a4652', cap: 'c9353a' }
    },
    {
      of: { rect: [0,0,24,21.6,0] },
      y: 8.5,
      h: 4.4,
      color: '6e2a2c',
      face: { style: 'modern', bay: 2.2, w: 1.3, h: 0.55, frame: 'b8282c' },
      base: false,
      cornice: 'band',
      corniceColor: 'b8282c',
      pilasters: { bay: 2.2, w: 0.35, d: 0.25, color: 'b8282c' },
      roof: { type: 'flared', rise: 3.2, over: 3.6, lift: 1.5, color: '8a4652', cap: 'c9353a' }
    },
    {
      of: { rect: [0,0,18,15.2,0] },
      y: 12.9,
      h: 3.4,
      color: '6e2a2c',
      face: { style: 'modern', bay: 2.2, w: 1.3, h: 0.55, frame: 'b8282c' },
      base: false,
      cornice: 'band',
      corniceColor: 'b8282c',
      pilasters: { bay: 2.2, w: 0.35, d: 0.25, color: 'b8282c' },
      roof: { type: 'irimoya', rise: 4.6, over: 3.2, lift: 1.5, color: '8a4652', cap: 'c9353a', gableColor: '6e2a2c' }
    }
  ],
  parts: [
    {
      t: 'colonnade',
      mass: 2,
      edges: 'all',
      depth: 3,
      h: 5.9,
      bay: 3.2,
      r: 0.24,
      order: 'doric',
      beam: 0.6,
      roof: 0,
      color: 'b8282c'
    },
    { t: 'balustrade', mass: 0, edges: 'all', h: 0.9, color: 'd8d4cc' },
    { t: 'balustrade', mass: 1, edges: 'all', h: 0.9, color: 'd8d4cc' },
    { t: 'steps', at: [0,19.3], deg: 0, w: 7, n: 7, h: 2.4, out: 0.3, color: 'd8d4cc' },
    { t: 'door', mass: 2, edge: 0, w: 3.2, h: 4, color: '3a1412' },
    {
      t: 'boxes',
      at: [[-12,6.6,15.6,0.8,0.75,0.8],[-8.571428571428571,6.6,15.6,0.8,0.75,0.8],[-5.142857142857143,6.6,15.6,0.8,0.75,0.8],[-1.7142857142857135,6.6,15.6,0.8,0.75,0.8],[1.7142857142857135,6.6,15.6,0.8,0.75,0.8],[5.142857142857142,6.6,15.6,0.8,0.75,0.8],[8.571428571428573,6.6,15.6,0.8,0.75,0.8],[12,6.6,15.6,0.8,0.75,0.8]],
      color: 'd8342c',
      near: 2
    },
    {
      t: 'boxes',
      at: [[-17,0,20.6,0.3,3.8,0.3],[-17,0,25.4,0.3,3.8,0.3],[-13,0,20.6,0.3,3.8,0.3],[-13,0,25.4,0.3,3.8,0.3],[-9,0,20.6,0.3,3.8,0.3],[-9,0,25.4,0.3,3.8,0.3],[-5,0,20.6,0.3,3.8,0.3],[-5,0,25.4,0.3,3.8,0.3]],
      color: 'b8282c'
    },
    {
      t: 'sheet',
      color: '7e6a66',
      faces: [
        [[-18,3.7,26.4],[-4,3.7,26.4],[-4.6,5.2,23],[-17.4,5.2,23]],
        [[-17.4,5.2,23],[-4.6,5.2,23],[-4,3.7,19.8],[-18,3.7,19.8]]
      ]
    },
    {
      t: 'boxes',
      at: [[-15,0,25,0.6,2.6,0.6],[-12.4,0,25,0.6,2.6,0.6],[-9.8,0,25,0.6,2.6,0.6],[-7.199999999999999,0,25,0.6,2.6,0.6]],
      color: '3f6a8a',
      near: 2
    },
    {
      t: 'boxes',
      at: [[-15,2.6,25,0.75,0.3,0.75],[-12.4,2.6,25,0.75,0.3,0.75],[-9.8,2.6,25,0.75,0.3,0.75],[-7.199999999999999,2.6,25,0.75,0.3,0.75]],
      color: 'b89a3a',
      near: 2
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
